// The screenshot scenes behind ?shot=start|play|breath|end. Each one plays the real
// rules forward from a fresh puzzle for a fixed amount of turning, steered by a simple
// autopilot (turn the ring toward the loose piece nearest its home), so the frame is
// what a real session looks like at that point and the same seed always gives the
// same frame.
import { LIGHTS, RING, STEP } from './config.js';
import { EVENT_COMPLETE } from './puzzle.js';
import { BREATH_CYCLE } from './breath.js';
import { SCREEN_BREATH, SCREEN_GOODNIGHT, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Seconds the title scene idles before its frame: stars out, ring untouched. */
const START_SECONDS = 4;
/** How many pieces are home in the play scene: most of the ring settled, night deep. */
const PLAY_SETTLED = 5;
/** Seconds of turning allowed per scene before giving up (far more than needed). */
const TURN_LIMIT_SECONDS = 600;
/** The autopilot turns at the same slow key speed a player does. */
const TURN_SPEED = RING.keySpeed;

/** Turn the ring toward the loose piece nearest home, one fixed step at a time. */
function turnTowardHome(puzzle, dt) {
  const nearest = puzzle.nearestLoose();
  if (nearest === null) return 0;
  const piece = nearest.piece;
  const away = puzzle.degreesToHome(piece);
  const step = Math.sign(away) * Math.min(Math.abs(away), TURN_SPEED * dt);
  return step;
}

/** Turn until `count` pieces have settled, then let the dusk catch up. */
function settleCount(puzzle, count) {
  for (let index = 0; index < TURN_LIMIT_SECONDS / STEP; index += 1) {
    if (puzzle.state.settled >= count) break;
    puzzle.step(STEP, turnTowardHome(puzzle, STEP));
  }
  // Let the dusk ease the rest of the way to the settled count.
  for (let index = 0; index < 2 / STEP; index += 1) puzzle.step(STEP, 0);
}

/**
 * Set `puzzle` and `breath` to the named scene (start, play, breath or end; any other
 * name is start) and return the screen to draw over it.
 */
export function stageShot(name, puzzle, breath) {
  puzzle.reset();
  breath.reset();
  if (name === 'play') {
    settleCount(puzzle, PLAY_SETTLED);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'breath' || name === 'end') {
    settleCount(puzzle, LIGHTS);
    // The breath begins once the last piece settles.
    breath.start();
    if (name === 'breath') {
      // Halfway through the second breath: the circle near its fullest, mid-session.
      const target = BREATH_CYCLE + 2;
      for (let index = 0; index < target / STEP; index += 1) {
        puzzle.step(STEP, 0);
        breath.step(STEP);
      }
      return { screen: SCREEN_BREATH };
    }
    // Run all three breaths through to the quiet goodnight screen.
    for (let index = 0; index < (BREATH_CYCLE * 3 + 1) / STEP; index += 1) {
      puzzle.step(STEP, 0);
      if (breath.step(STEP)) break;
    }
    return { screen: SCREEN_GOODNIGHT };
  }
  for (let index = 0; index < START_SECONDS / STEP; index += 1) puzzle.step(STEP, 0);
  return { screen: SCREEN_TITLE };
}

export { EVENT_COMPLETE };
