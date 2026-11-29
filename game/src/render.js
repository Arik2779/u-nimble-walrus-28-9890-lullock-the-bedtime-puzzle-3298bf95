// Drawing only: the puzzle's state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred, the margin filled with the night
// colour. Soft shapes only — a gradient sky, stars that come out as the night deepens,
// low hills, one quiet moon, the ring of eight pieces and their dim outlines — and
// canvas text for the panels. A low-contrast palette throughout, with the text kept
// light enough to stay readable as the scene darkens.
import { FIELD, FONT, FONT_UI, LIGHTS, RING } from './config.js';
import { cssColour, wrapAngle } from './random.js';
import { duskPalette, pieceColour, starBrightness, veilAlpha } from './dusk.js';
import { BREATH } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATH = 'breath';
export const SCREEN_GOODNIGHT = 'goodnight';

/** The gap, in degrees, left between neighbouring pieces so each reads on its own. */
const PIECE_GAP = 3;
const SLOT = 360 / LIGHTS;

function wedgePath(context, centreX, centreY, inner, outer, startAngle, endAngle) {
  context.beginPath();
  context.arc(centreX, centreY, outer, startAngle, endAngle);
  context.arc(centreX, centreY, inner, endAngle, startAngle, true);
  context.closePath();
}

function starPath(context, x, y, radius) {
  context.beginPath();
  for (let point = 0; point < 10; point += 1) {
    const r = point % 2 === 0 ? radius : radius * 0.42;
    const angle = -Math.PI / 2 + point * Math.PI / 5;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (point === 0) context.moveTo(px, py);
    else context.lineTo(px, py);
  }
  context.closePath();
}

/** The small sky mark inside a piece: a crescent, a star, or three quiet dots. */
function drawMark(context, mark, x, y, size, colour) {
  context.fillStyle = colour;
  if (mark === 'crescent') {
    context.beginPath();
    context.arc(x, y, size, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = 'rgba(20, 22, 44, 0.55)';
    context.beginPath();
    context.arc(x + size * 0.45, y - size * 0.18, size * 0.85, 0, Math.PI * 2);
    context.fill();
  } else if (mark === 'star') {
    starPath(context, x, y, size * 1.05);
    context.fill();
  } else {
    for (const [dx, dy, r] of [[-size * 0.7, size * 0.35, size * 0.32], [0, -size * 0.5, size * 0.42], [size * 0.7, size * 0.35, size * 0.32]]) {
      context.beginPath();
      context.arc(x + dx, y + dy, r, 0, Math.PI * 2);
      context.fill();
    }
  }
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0, ratio: 1 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.ratio = ratio;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  window.addEventListener('resize', resize);
  resize();

  /** Convert a client point to logical playfield coordinates (for pointer input). */
  function toField(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) * (FIELD.width / rect.width),
      y: (clientY - rect.top) * (FIELD.height / rect.height),
    };
  }

  const fonts = new Map();
  function text(value, x, y, size, colour, align, font) {
    const key = `${size}|${font || FONT_UI}`;
    if (!fonts.has(key)) fonts.set(key, `${size}px ${font || FONT_UI}`);
    context.font = fonts.get(key);
    context.fillStyle = colour;
    context.textAlign = align || 'center';
    context.textBaseline = 'middle';
    context.fillText(value, x, y);
  }

  function drawSky(palette, dusk, elapsed) {
    const gradient = context.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, cssColour(palette.skyTop));
    gradient.addColorStop(1, cssColour(palette.skyBottom));
    context.fillStyle = gradient;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function drawStars(puzzle, dusk, elapsed) {
    const brightness = starBrightness(dusk);
    for (const star of puzzle.state.stars) {
      const twinkle = 0.75 + 0.25 * Math.sin(elapsed * star.speed + star.phase);
      context.fillStyle = `rgba(235, 238, 255, ${(brightness * twinkle).toFixed(3)})`;
      context.beginPath();
      context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawHills(palette) {
    context.fillStyle = cssColour(palette.hill);
    context.beginPath();
    context.moveTo(0, 640);
    context.quadraticCurveTo(320, 560, 640, 620);
    context.quadraticCurveTo(960, 680, 1280, 600);
    context.lineTo(1280, 720);
    context.lineTo(0, 720);
    context.closePath();
    context.fill();
  }

  function drawMoon(palette, dusk) {
    const glow = context.createRadialGradient(RING.centreX, RING.centreY, 60, RING.centreX, RING.centreY, 260);
    glow.addColorStop(0, cssColour(palette.moonGlow, 0.32 - 0.1 * dusk));
    glow.addColorStop(1, cssColour(palette.moonGlow, 0));
    context.fillStyle = glow;
    context.fillRect(RING.centreX - 260, RING.centreY - 260, 520, 520);
    context.fillStyle = cssColour(palette.moon);
    context.beginPath();
    context.arc(RING.centreX, RING.centreY, 62, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = cssColour(palette.moonGlow, 0.35);
    context.beginPath();
    context.arc(RING.centreX - 18, RING.centreY - 12, 12, 0, Math.PI * 2);
    context.arc(RING.centreX + 16, RING.centreY + 18, 8, 0, Math.PI * 2);
    context.fill();
  }

  function drawOutlines(palette) {
    context.strokeStyle = cssColour(palette.outline, 0.5);
    context.lineWidth = 1.5;
    context.setLineDash([7, 9]);
    for (let index = 0; index < LIGHTS; index += 1) {
      const start = (index * SLOT + PIECE_GAP / 2 - 90) * Math.PI / 180;
      const end = ((index + 1) * SLOT - PIECE_GAP / 2 - 90) * Math.PI / 180;
      wedgePath(context, RING.centreX, RING.centreY, RING.innerRadius, RING.outerRadius, start, end);
      context.stroke();
    }
    context.setLineDash([]);
  }

  function drawPieces(puzzle, dusk) {
    for (const piece of puzzle.state.pieces) {
      const angle = piece.settled ? piece.home : puzzle.pieceAngle(piece);
      const start = (angle + PIECE_GAP / 2 - 90) * Math.PI / 180;
      const end = (angle + SLOT - PIECE_GAP / 2 - 90) * Math.PI / 180;
      wedgePath(context, RING.centreX, RING.centreY, RING.innerRadius, RING.outerRadius, start, end);
      context.fillStyle = pieceColour(piece, dusk, piece.settled);
      context.fill();
      if (piece.glow > 0) {
        wedgePath(context, RING.centreX, RING.centreY, RING.innerRadius, RING.outerRadius, start, end);
        context.strokeStyle = `rgba(245, 240, 220, ${(0.7 * piece.glow).toFixed(3)})`;
        context.lineWidth = 2.5;
        context.stroke();
      }
      const mid = (angle + SLOT / 2 - 90) * Math.PI / 180;
      const markRadius = (RING.innerRadius + RING.outerRadius) / 2;
      const markX = RING.centreX + Math.cos(mid) * markRadius;
      const markY = RING.centreY + Math.sin(mid) * markRadius;
      drawMark(context, piece.mark, markX, markY, 15, 'rgba(250, 248, 242, 0.85)');
    }
  }

  function drawLights(puzzle, palette) {
    const gap = 34;
    const startX = FIELD.width / 2 - (LIGHTS - 1) * gap / 2;
    const y = 668;
    for (let index = 0; index < LIGHTS; index += 1) {
      const lit = index < puzzle.state.settled;
      context.fillStyle = lit ? cssColour(palette.text, 0.95) : cssColour(palette.muted, 0.45);
      context.beginPath();
      context.arc(startX + index * gap, y, lit ? 6 : 4.5, 0, Math.PI * 2);
      context.fill();
    }
  }

  function drawHint(puzzle, palette) {
    const settled = puzzle.state.settled;
    const line = settled === 0
      ? 'drag the ring slowly, or use the arrow keys — let each piece find its place'
      : settled < LIGHTS
        ? 'the night is deepening — keep turning, gently'
        : 'the ring is complete';
    text(line, FIELD.width / 2, 622, 19, cssColour(palette.muted), 'center', FONT_UI);
  }

  function drawSoundState(palette, muted) {
    const label = muted ? 'sound off — press M for sound' : 'sound on — press M to mute';
    text(label, FIELD.width - 28, 30, 14, cssColour(palette.muted), 'right', FONT_UI);
  }

  /** A centred heading over the ring: a large title and its lines beneath it. */
  function drawHeading(palette, title, lines, topY) {
    text(title, FIELD.width / 2, topY, 54, cssColour(palette.text), 'center', FONT);
    lines.forEach((line, index) => {
      text(line.text, FIELD.width / 2, topY + 48 + index * 30, line.size || 19, cssColour(line.muted ? palette.muted : palette.text), 'center', line.font || FONT_UI);
    });
  }

  function drawBreath(breath, palette) {
    const full = breath.fullness();
    const radius = 70 + full * 110;
    const glow = context.createRadialGradient(RING.centreX, RING.centreY, radius * 0.4, RING.centreX, RING.centreY, radius + 60);
    glow.addColorStop(0, cssColour(palette.moonGlow, 0.28));
    glow.addColorStop(1, cssColour(palette.moonGlow, 0));
    context.fillStyle = glow;
    context.fillRect(RING.centreX - radius - 60, RING.centreY - radius - 60, (radius + 60) * 2, (radius + 60) * 2);
    context.beginPath();
    context.arc(RING.centreX, RING.centreY, radius, 0, Math.PI * 2);
    context.fillStyle = cssColour(palette.moon, 0.9);
    context.fill();
    context.strokeStyle = cssColour(palette.outline, 0.6);
    context.lineWidth = 1.5;
    context.stroke();
    const word = breath.word();
    if (word) text(word, FIELD.width / 2, 560, 34, cssColour(palette.text), 'center', FONT);
    const done = breath.state.breaths;
    const total = BREATH.count;
    text(`breath ${Math.min(done + 1, total)} of ${total} — slow, in through the nose`, FIELD.width / 2, 606, 18, cssColour(palette.muted), 'center', FONT_UI);
  }

  /**
   * Paint one frame. `screen` is one of the SCREEN_* names; `breath` is the breathing
   * cue's state machine; `muted` decides the sound line in the corner.
   */
  function draw(puzzle, screen, breath, muted) {
    const dusk = puzzle.state.dusk;
    const palette = duskPalette(dusk);
    const elapsed = puzzle.state.elapsed;
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawSky(palette, dusk, elapsed);
    drawStars(puzzle, dusk, elapsed);
    drawHills(palette);
    if (screen === SCREEN_BREATH) {
      drawMoon(palette, dusk);
      drawBreath(breath, palette);
    } else if (screen === SCREEN_GOODNIGHT) {
      drawMoon(palette, dusk);
      drawPieces(puzzle, dusk);
      drawOutlines(palette);
      drawHeading(palette, 'goodnight', [
        { text: 'the ring is complete — sleep well', size: 21 },
        { text: 'press space or tap to begin a new evening', size: 18, muted: true },
      ], 52);
      drawLights(puzzle, palette);
    } else {
      drawMoon(palette, dusk);
      drawOutlines(palette);
      drawPieces(puzzle, dusk);
      drawLights(puzzle, palette);
      if (screen === SCREEN_TITLE) {
        drawHeading(palette, 'Lullock', [
          { text: 'a bedtime puzzle that dims you to sleep', size: 20, muted: true },
        ], 52);
        text('one slow ring of moonlit pieces — turn it, settle each piece home', FIELD.width / 2, 614, 19, cssColour(palette.text), 'center', FONT_UI);
        text('the night dims as you play, the sound quiets, and it ends on a breath — click or press space to begin', FIELD.width / 2, 642, 17, cssColour(palette.muted), 'center', FONT_UI);
      } else {
        text('Lullock', 28, 30, 20, cssColour(palette.text), 'left', FONT);
        drawHint(puzzle, palette);
      }
    }
    drawSoundState(palette, muted);
    // The veil: the last stage of the dimming, laid over everything at deep dusk.
    const veil = veilAlpha(dusk);
    if (veil > 0.001) {
      context.fillStyle = `rgba(8, 10, 26, ${veil.toFixed(3)})`;
      context.fillRect(0, 0, FIELD.width, FIELD.height);
    }
    context.setTransform(1, 0, 0, 1, 0, 0);
  }

  return { draw, toField, resize };
}
