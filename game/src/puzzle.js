// The puzzle's rules and state, with no drawing and no browser in it: one ring of eight
// soft pieces around a quiet moon. The ring turns as one; a loose piece settles into its
// dim outline the moment the turn carries it home, and stays there while the rest of the
// ring keeps turning. step() advances one fixed step and returns what happened as bit
// flags, so the caller can react — a chime, a light — without the puzzle knowing about
// screens or sound. There is no fail state and nothing to lose.
import { BREATH, LIGHTS, PIECES, RING } from './config.js';
import { angleDifference, wrapAngle } from './random.js';

export const EVENT_SETTLE = 1;
export const EVENT_COMPLETE = 2;

/** How far apart, in degrees, two pieces' home slots must sit: 45, one eighth of a turn. */
const SLOT = 360 / RING.pieces;

function shuffleOffsets(random) {
  // Eight starting offsets, each at least a good turn from every other, so the pieces
  // settle one at a time as the ring turns, never two at once. (The gap must stay
  // well under 45 degrees: eight offsets cannot all sit further apart than that.)
  const MIN_GAP = 24;
  const offsets = [];
  let guard = 0;
  while (offsets.length < RING.pieces && guard < 10000) {
    guard += 1;
    const candidate = 20 + random() * 320;
    let clear = true;
    for (const taken of offsets) {
      if (Math.abs(angleDifference(taken, candidate)) < MIN_GAP) {
        clear = false;
        break;
      }
    }
    if (clear) offsets.push(candidate);
  }
  // The guard never trips with a 24-degree gap, but if it did, fill the rest spaced out.
  while (offsets.length < RING.pieces) offsets.push((offsets.length * 45 + 20) % 360);
  return offsets;
}

export function createPuzzle(random) {
  const pieces = [];
  const offsets = shuffleOffsets(random);
  for (let index = 0; index < RING.pieces; index += 1) {
    pieces.push({
      index,
      home: index * SLOT,
      offset: offsets[index],
      settled: false,
      glow: 0,
      colour: PIECES[index].colour,
      mark: PIECES[index].mark,
    });
  }
  const stars = [];
  for (let index = 0; index < 90; index += 1) {
    stars.push({
      x: random() * 1280,
      y: random() * 470,
      radius: 0.6 + random() * 1.5,
      phase: random() * Math.PI * 2,
      speed: 0.25 + random() * 0.5,
    });
  }
  const state = {
    pieces,
    stars,
    angle: 0,
    settled: 0,
    dusk: 0,
    elapsed: 0,
    idle: 0,
    complete: false,
    completeAt: 0,
  };

  function reset() {
    const fresh = shuffleOffsets(random);
    for (let index = 0; index < RING.pieces; index += 1) {
      pieces[index].offset = fresh[index];
      pieces[index].settled = false;
      pieces[index].glow = 0;
    }
    state.angle = 0;
    state.settled = 0;
    state.dusk = 0;
    state.elapsed = 0;
    state.idle = 0;
    state.complete = false;
    state.completeAt = 0;
  }

  /** Where a piece sits right now, in degrees: its home plus its offset plus the ring's turn. */
  function pieceAngle(piece) {
    return wrapAngle(piece.home + piece.offset + state.angle);
  }

  /** Degrees the ring still has to turn for `piece` to come home. */
  function degreesToHome(piece) {
    return angleDifference(pieceAngle(piece), piece.home);
  }

  /** The loose piece nearest its home, and how far away it is, or null when all are home. */
  function nearestLoose() {
    let best = null;
    let bestDistance = Infinity;
    for (const piece of pieces) {
      if (piece.settled) continue;
      const distance = Math.abs(degreesToHome(piece));
      if (distance < bestDistance) {
        bestDistance = distance;
        best = piece;
      }
    }
    return best === null ? null : { piece: best, distance: bestDistance };
  }

  /**
   * One fixed step. `turn` is degrees to rotate the ring this step (from drag, keys or
   * drift). A loose piece within reach of home is pulled the rest of the way and settles;
   * the dusk follows the settled count, smoothed so the night deepens gradually.
   */
  function step(dt, turn) {
    let events = 0;
    state.elapsed += dt;
    if (turn === 0) state.idle += dt;
    else state.idle = 0;
    state.angle = wrapAngle(state.angle + turn);

    for (const piece of pieces) {
      if (piece.settled) {
        piece.glow = Math.max(0, piece.glow - dt * 0.4);
        continue;
      }
      const away = degreesToHome(piece);
      if (Math.abs(away) <= RING.settleWithin) {
        piece.settled = true;
        piece.glow = 1;
        state.settled += 1;
        events |= EVENT_SETTLE;
        if (state.settled === LIGHTS && !state.complete) {
          state.complete = true;
          state.completeAt = state.elapsed;
          events |= EVENT_COMPLETE;
        }
      } else if (Math.abs(away) <= RING.pullWithin) {
        // Ease the last few degrees: the piece finds its outline instead of overshooting it.
        state.angle = wrapAngle(state.angle + away * 0.35);
      }
    }

    const targetDusk = state.settled / LIGHTS;
    const rate = 1 - Math.exp(-dt / 0.55);
    state.dusk += (targetDusk - state.dusk) * rate;
    if (Math.abs(targetDusk - state.dusk) < 0.001) state.dusk = targetDusk;
    return events;
  }

  return { state, reset, pieceAngle, degreesToHome, nearestLoose, step };
}

/** How long, in seconds, since the last piece settled. */
export function secondsSinceComplete(puzzle) {
  return puzzle.state.elapsed - puzzle.state.completeAt;
}

export { BREATH };
