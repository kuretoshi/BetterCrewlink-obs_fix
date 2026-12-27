import React from 'react';
import { render } from '@testing-library/react';
import { OverlayWatermark } from './App';
import { GameState, ModsType } from './common/AmongUsState';

const mods: [ModsType, string][] = [
  ['NONE', 'tanuki-overlay-watermark'],
  ['NoS', 'tanuki-overlay-watermark_nos'],
  ['SUPER_NEW_ROLES', 'tanuki-overlay-watermark_snr'],
];

test.each(mods)('watermark follows game phases and keeps the %s CSS selector', (mod, selector) => {
  const frame = (gameState: GameState) => (
    <OverlayWatermark gameState={gameState} mod={mod} serverURL="https://example.test" version="3.2.83" />
  );
  const { container, rerender } = render(frame(GameState.LOBBY));
  const title = container.firstElementChild;
  expect(title).not.toHaveClass('tanuki-overlay-watermark_game');
  for (const phase of [GameState.TASKS, GameState.DISCUSSION, GameState.TASKS]) {
    rerender(frame(phase));
    expect(container.firstElementChild).toHaveClass(selector, 'tanuki-overlay-watermark_game');
  }
  rerender(frame(GameState.LOBBY));
  expect(container.firstElementChild).toHaveClass(selector);
  expect(container.firstElementChild).not.toHaveClass('tanuki-overlay-watermark_game');
});
