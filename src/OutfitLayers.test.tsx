import React from 'react';
import { render } from '@testing-library/react';
import { GameState, outfitSlots, ObsOutfit, overlayPlayer, VoiceState } from './common/AmongUsState';
import { mergeOutfitImages, resolveOutfit, OutfitLayers } from './OutfitLayers';

const key = (n: number) => '055d7865-7e92-4e54-834b-3dda584eb87' + n;
const image = (n: number) => 'data:image/png;base64,AAA' + n;
const box = { top: '-52%', width: '140%', left: '-18px' };
const fallback = {
  base: 'base.png', hat_front: '', hat_back: '', skin: '', visor: '',
  dementions: { hat: box, skin: box, visor: box },
};
const outfit: ObsOutfit = {};
const images: Record<string, string> = {};
outfitSlots.forEach((slot, i) => {
  outfit[slot] = { key: key(i), ...box };
  images[key(i)] = image(i);
});
const empty: VoiceState = {
  overlayState: { gameState: GameState.LOBBY, players: [] }, otherTalking: {}, otherDead: {},
  localTalking: false, localIsAlive: true, mod: 'NoS',
};
const next = { ...empty, overlayState: { ...empty.overlayState, players: [{ outfit } as overlayPlayer] } };

test('keeps both hats and visors in game order and masks only the body and skin', () => {
  const first = mergeOutfitImages(empty, { ...next, outfitImages: images });
  const later = mergeOutfitImages(first, next);
  const data = resolveOutfit(outfit, later.outfitImages)!;
  const { container } = render(<OutfitLayers outfit={data} size={100} fallback={fallback} />);
  const layers = Array.from(container.querySelectorAll<HTMLElement>('[data-layer]'));
  expect(layers.map(node => node.dataset.layer)).toEqual(
    ['hatBack', 'hat2Back', 'body', 'base', 'skin', 'hat2', 'visor2', 'hat', 'visor']
  );
  expect(layers.map(node => Number(node.style.zIndex))).toEqual([4,5,6,6,7,10,20,30,40]);
  expect(layers[2].children).toHaveLength(2);
  expect(layers[2].style.maskImage).toContain(image(4));
  expect(layers[6].style.width).toBe('140%');
  expect(resolveOutfit(outfit, mergeOutfitImages(later, empty).outfitImages)).toBeUndefined();
});

test('loads partial and delayed layers and rejects untrusted data and positioning', () => {
  const first = mergeOutfitImages(empty, { ...next, outfitImages: { [key(0)]: image(0) } });
  expect(Object.keys(resolveOutfit(outfit, first.outfitImages)!)).toEqual(['hatBack']);
  const updated = mergeOutfitImages(first, { ...next, outfitImages: { [key(1)]: image(1) } });
  expect(Object.keys(resolveOutfit(outfit, updated.outfitImages)!)).toEqual(['hatBack','hat2Back']);
  const broken = { hat: { ...box, top: 'url(file:///bad)', key: key(0) } };
  expect(resolveOutfit(broken, first.outfitImages)).toBeUndefined();
  for (const bad of ['file:///bad', 'https://example.org/avatar', 'data:image/svg+xml;base64,AAAA', image(0) + 'A'.repeat(96000)]) {
    const result = mergeOutfitImages(empty, { ...next, outfitImages: { [key(0)]: bad } });
    expect(resolveOutfit(outfit, result.outfitImages)).toBeUndefined();
  }
  expect(resolveOutfit(undefined, first.outfitImages)).toBeUndefined();
});
