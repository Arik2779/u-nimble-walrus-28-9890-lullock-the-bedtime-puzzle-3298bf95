// Dusk: the one number the whole evening follows. It rises only as pieces settle, never
// with wall time, and every colour and volume in the game is a blend along it, so the
// night deepens smoothly with no sudden jump in light or sound.
import { PALETTE } from './config.js';
import { cssColour, mixColour } from './random.js';

/** The palette at a given dusk, 0 for evening and 1 for deep night. */
export function duskPalette(dusk) {
  const t = Math.max(0, Math.min(1, dusk));
  return {
    skyTop: mixColour(PALETTE.skyTopDay, PALETTE.skyTopNight, t),
    skyBottom: mixColour(PALETTE.skyBottomDay, PALETTE.skyBottomNight, t),
    hill: mixColour(PALETTE.hillDay, PALETTE.hillNight, t),
    moon: mixColour(PALETTE.moonDay, PALETTE.moonNight, t),
    moonGlow: mixColour(PALETTE.moonGlowDay, PALETTE.moonGlowNight, t),
    outline: mixColour(PALETTE.outlineDay, PALETTE.outlineNight, t),
    text: mixColour(PALETTE.textDay, PALETTE.textNight, t),
    muted: mixColour(PALETTE.mutedDay, PALETTE.mutedNight, t),
    panel: mixColour(PALETTE.panelDay, PALETTE.panelNight, t),
  };
}

/** How bright the stars are at this dusk: they come out as the night deepens. */
export function starBrightness(dusk) {
  return 0.15 + 0.75 * dusk;
}

/** How loud the sound is at this dusk: the evening quiets toward near-silence. */
export function soundLevel(dusk) {
  return Math.max(0.08, 1 - 0.85 * dusk);
}

/** A piece's colour, dimmed by the dusk but never lost: settled pieces stay readable. */
export function pieceColour(piece, dusk, settled) {
  const dimmed = mixColour(piece.colour, [44, 46, 74], 0.45 * dusk);
  if (!settled) return cssColour(dimmed, 0.92);
  const glow = 0.25 + 0.55 * piece.glow;
  return cssColour(mixColour(dimmed, [245, 240, 220], glow * 0.35), 0.97);
}

/** The soft veil drawn over the whole scene at this dusk: the last stage of the dimming. */
export function veilAlpha(dusk) {
  return 0.28 * dusk * dusk;
}
