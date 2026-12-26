import React from 'react';
import { fireEvent, render } from '@testing-library/react';
import { AvatarOverlay, mergeDiscordImages } from './App';
import { GameState, VoiceState, overlayPlayer } from './common/AmongUsState';

jest.mock('./Avatar', () => ({ talking }: { talking: boolean }) => (
  <div data-testid="crew" data-talking={String(talking)} />
));

const key = 'f0841d6c-ccba-4fda-80e1-41e951bc2c35';
const image = 'data:image/webp;base64,AAAA';
const player = { id: 0, clientId: 1, isLocal: true, name: 'Local' } as overlayPlayer;
const frame: VoiceState = {
  overlayState: { gameState: GameState.LOBBY, players: [player] },
  otherTalking: {}, otherDead: {}, localTalking: false, localIsAlive: true, mod: 'NONE',
};
const linked = {
  ...frame, overlayState: { ...frame.overlayState, players: [{ ...player, discordAvatarKey: key }] },
};
const withImage = mergeDiscordImages(frame, { ...linked, discordImages: { [key]: image } });
const renderFrame = (data: VoiceState, compact = false) => (
  <AvatarOverlay gameState={data.overlayState} voiceState={data} compactOverlay={compact}
    position="right" mod="NONE" cosmeticImages={{}} />
);

test('OBS switches the main icon without retransmitting images and follows BCL speaking', () => {
  const { container, rerender, getByTestId } = render(renderFrame(withImage));
  const icon = container.querySelector('.overlay-discord-icon') as HTMLImageElement;
  expect(icon.src).toBe(image);
  expect(icon.hidden).toBe(true);
  fireEvent.load(icon);
  expect(icon.hidden).toBe(false);
  expect(container.querySelector('.discord-primary')).toBeNull();
  expect(icon.classList.contains('talking')).toBe(false);
  const talking = mergeDiscordImages(withImage, { ...linked, localTalking: true, discordPrimary: true });
  rerender(renderFrame(talking));
  expect(container.querySelector('.discord-primary .overlay-discord-icon.talking')).toBe(icon);
  expect(getByTestId('crew').dataset.talking).toBe('true');
  fireEvent.error(icon);
  expect(icon.hidden).toBe(true);
  rerender(renderFrame(mergeDiscordImages(talking, frame)));
  expect(container.querySelector('.overlay-discord-icon')).toBeNull();
  expect(container.querySelector('.player_wrapper > div:first-child > [data-testid="crew"]')).toBe(getByTestId('crew'));
  expect(container.querySelector('.overlay-avatar')).toBeNull();
  rerender(renderFrame(withImage, true));
  expect(container.querySelector('.player_wrapper')).toBeNull();
});

test('missing, disguised and untrusted images do not leak into the next frame', () => {
  const cleared = mergeDiscordImages(withImage, frame);
  expect(mergeDiscordImages(cleared, linked).discordImages?.[key]).toBeUndefined();
  for (const src of ['https://example.org/avatar', 'data:image/svg+xml;base64,AAAA', image + 'A'.repeat(20000)]) {
    expect(mergeDiscordImages(frame, { ...linked, discordImages: { [key]: src } }).discordImages?.[key]).toBeUndefined();
  }
  const hidden = {
    ...frame, otherTalking: { 1: true },
    overlayState: { ...frame.overlayState, hideNames: true,
      players: [{ ...player, isLocal: false, connected: true, hideVoice: true }] },
  };
  const { container, getByTestId } = render(renderFrame(hidden));
  expect(container.querySelector('.playername')).toBeNull();
  expect(getByTestId('crew').dataset.talking).toBe('false');
});
