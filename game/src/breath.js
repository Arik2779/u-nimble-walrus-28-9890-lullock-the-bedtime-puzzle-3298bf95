// The closing breathing cue: a slow circle that grows as you breathe in (4 seconds)
// and shrinks as you breathe out (6 seconds), three breaths, with the words beside it.
// It is a state machine stepped in fixed steps, so the screenshot scenes can run it
// forward exactly like the game does.
import { BREATH } from './config.js';

export const BREATH_IDLE = 'idle';
export const BREATH_IN = 'in';
export const BREATH_OUT = 'out';
export const BREATH_DONE = 'done';

/** The length of one full breath, inhale plus exhale, in seconds. */
export const BREATH_CYCLE = BREATH.inhale + BREATH.exhale;

export function createBreath() {
  const state = { phase: BREATH_IDLE, time: 0, breaths: 0, started: false };

  function start() {
    state.phase = BREATH_IN;
    state.time = 0;
    state.breaths = 0;
    state.started = true;
  }

  /** One fixed step; returns true on the frame the third breath ends. */
  function step(dt) {
    if (!state.started || state.phase === BREATH_DONE) return false;
    state.time += dt;
    const length = state.phase === BREATH_IN ? BREATH.inhale : BREATH.exhale;
    if (state.time < length) return false;
    state.time -= length;
    if (state.phase === BREATH_IN) {
      state.phase = BREATH_OUT;
      return false;
    }
    state.phase = BREATH_IN;
    state.breaths += 1;
    if (state.breaths >= BREATH.count) {
      state.phase = BREATH_DONE;
      return true;
    }
    return false;
  }

  /** 0 at the start of an inhale, 1 at its fullest, back to 0 at the end of an exhale. */
  function fullness() {
    if (state.phase === BREATH_IN) return state.time / BREATH.inhale;
    if (state.phase === BREATH_OUT) return 1 - state.time / BREATH.exhale;
    if (state.phase === BREATH_DONE) return 0;
    return 0.35;
  }

  function word() {
    if (state.phase === BREATH_IN) return 'breathe in';
    if (state.phase === BREATH_OUT) return 'breathe out';
    return '';
  }

  function reset() {
    state.phase = BREATH_IDLE;
    state.time = 0;
    state.breaths = 0;
    state.started = false;
  }

  return { state, start, step, fullness, word, reset };
}
