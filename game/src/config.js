// Every tuning number and colour for Lullock, in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below depends
// on the screen size. Nothing here is a score, a timer or a fail state: there is only
// the ring, the dusk and the breath.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The ring of the puzzle: eight soft pieces around one quiet moon. */
export const RING = {
  pieces: 8,
  centreX: 640,
  centreY: 360,
  innerRadius: 118,
  outerRadius: 218,
  /** Degrees of ring turn per second from a held arrow key: slow on purpose. */
  keySpeed: 14,
  /** Degrees per second the ring drifts on its own when untouched for a while. */
  driftSpeed: 1.1,
  /** Seconds of no input before the drift begins. */
  driftAfter: 6,
  /** Within this many degrees of home, a loose piece is gently pulled the rest of the way. */
  pullWithin: 14,
  /** Within this many degrees of home, a loose piece settles into its outline. */
  settleWithin: 5,
};

/** The closing breath: 4 seconds in, 6 seconds out, three slow breaths. */
export const BREATH = { inhale: 4, exhale: 6, count: 3, settlePause: 1.4 };

/** Dusk is driven by progress (pieces settled), never by wall time. */
export const DUSK = { smooth: 0.55 };

/** Eight small lights, one per piece, shown under the ring: progress, not a score. */
export const LIGHTS = 8;

/** Colours at dusk 0 (evening) and dusk 1 (deep night); dusk.js blends between them. */
export const PALETTE = {
  skyTopDay: [72, 86, 128],
  skyTopNight: [13, 16, 38],
  skyBottomDay: [168, 152, 178],
  skyBottomNight: [30, 32, 66],
  hillDay: [94, 100, 138],
  hillNight: [20, 23, 48],
  moonDay: [244, 238, 214],
  moonNight: [214, 210, 196],
  moonGlowDay: [240, 228, 190],
  moonGlowNight: [150, 160, 210],
  outlineDay: [210, 205, 225],
  outlineNight: [150, 152, 185],
  textDay: [244, 241, 235],
  textNight: [226, 224, 232],
  mutedDay: [196, 190, 208],
  mutedNight: [168, 168, 190],
  panelDay: [52, 58, 92],
  panelNight: [24, 26, 50],
};

/** The eight pieces, each with its own soft colour and its own small sky mark. */
export const PIECES = [
  { colour: [196, 176, 224], mark: 'crescent' },
  { colour: [232, 196, 168], mark: 'star' },
  { colour: [178, 208, 186], mark: 'dots' },
  { colour: [168, 196, 232], mark: 'star' },
  { colour: [232, 178, 190], mark: 'crescent' },
  { colour: [224, 208, 150], mark: 'dots' },
  { colour: [176, 220, 208], mark: 'star' },
  { colour: [214, 188, 232], mark: 'crescent' },
];

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';
