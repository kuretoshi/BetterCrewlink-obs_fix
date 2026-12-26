import React from 'react';
import { ObsOutfit, OutfitSlot, outfitSlots, VoiceState } from './common/AmongUsState';
import type { HatDementions } from './common/cosmetics';

type Sprite = { src: string; placement?: HatDementions };
export type ResolvedOutfit = Partial<Record<OutfitSlot, Sprite>>;

// An OBS source can open mid-round. Keep only assets referenced in the current frame.
export function mergeOutfitImages(previous: VoiceState, next: VoiceState): VoiceState {
  const images: Record<string, string> = Object.create(null);
  for (const player of next.overlayState.players) {
    if (!player.outfit) continue;
    for (const slot of outfitSlots) {
      const key = player.outfit[slot]?.key;
      if (typeof key !== 'string' || !/^[a-f0-9-]{36}$/.test(key)) continue;
      const image = next.outfitImages?.[key];
      if (typeof image === 'string' && image.length <= 96000 &&
          /^data:image\/(png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(image)) {
        images[key] = image;
      } else if (previous.outfitImages?.[key]) {
        images[key] = previous.outfitImages[key];
      }
    }
  }
  return { ...next, outfitImages: images };
}

function length(value?: string): value is string {
  return typeof value === 'string' && value.length <= 28 && /^(?:0|-?\d{1,3}(?:\.\d+)?(?:px|%))$/.test(value);
}

export function resolveOutfit(outfit?: ObsOutfit, images?: Record<string, string>): ResolvedOutfit | undefined {
  if (!outfit || !images) return;
  const result: ResolvedOutfit = {};
  for (const slot of outfitSlots) {
    const layer = outfit[slot];
    if (!layer || typeof layer.key !== 'string') continue;
    const src = images[layer.key];
    if (!src) continue;
    const { top, width, left } = layer;
    if (slot === 'base' || slot === 'bodyMask') result[slot] = { src };
    else if (length(top) && length(width) && length(left)) result[slot] = { src, placement: { top, width, left } };
  }
  return Object.keys(result).length ? result : undefined;
}

interface Props {
  outfit: ResolvedOutfit;
  size: number;
  fallback: {
    base: string; hat_front: string; hat_back: string; skin: string; visor: string;
    dementions: { hat: HatDementions; skin: HatDementions; visor: HatDementions };
  };
}

// Match the game's Canvas stacking contexts: the NoS mask clips only the body and skin.
export function OutfitLayers({ outfit, fallback }: Props) {
  const layer = (slot: OutfitSlot, zIndex: number, src?: string, placement?: HatDementions) => {
    const image = outfit[slot]?.src || src;
    const box = outfit[slot]?.placement || placement;
    if (!image || !box) return null;
    return <img key={slot} data-layer={slot} src={image} alt=""
      onLoad={(event) => { event.currentTarget.hidden = false; }}
      onError={(event) => { event.currentTarget.hidden = true; }}
      style={{
        position: 'absolute', zIndex, width: box.width,
        top: 'calc(22% + ' + box.top + ')',
        left: 'calc(' + (box.left === '0' ? '0%' : box.left.replace(/px$/, '%')) + ' - 5.75%)',
      }} />;
  };
  const mask = outfit.bodyMask?.src;
  const maskPosition = '-23.75cqw -30cqw';
  const maskStyle: React.CSSProperties = mask ? {
    WebkitMaskImage: 'url(' + mask + ')', WebkitMaskSize: '140% auto',
    WebkitMaskPosition: maskPosition, WebkitMaskRepeat: 'no-repeat',
    maskImage: 'url(' + mask + ')', maskSize: '140% auto', maskPosition, maskRepeat: 'no-repeat',
  } : {};
  const base = outfit.base?.src || fallback.base;
  return (
    <>
      {layer('hatBack', 4, fallback.hat_back, fallback.dementions.hat)}
      {layer('hat2Back', 5)}
      <div data-layer="body" style={{ position: 'absolute', inset: 0, zIndex: 6, ...maskStyle }}>
        {base && <img data-layer="base" src={base} alt=""
          style={{ position: 'absolute', top: '22%', left: '-7%', width: '105%', zIndex: 6 }}
          onError={(event) => {
            if (fallback.base && event.currentTarget.src !== fallback.base) event.currentTarget.src = fallback.base;
          }} />}
        {layer('skin', 7, fallback.skin, fallback.dementions.skin)}
      </div>
      {layer('hat2', 10)}
      {layer('visor2', 20)}
      {layer('hat', 30, fallback.hat_front, fallback.dementions.hat)}
      {layer('visor', 40, fallback.visor, fallback.dementions.visor)}
    </>
  );
}
