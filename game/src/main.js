// Boot and the one loop: input is read every frame, the puzzle advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The session moves between four screens: title, play, breath and goodnight.
// The ring turns only as fast as the hand or the keys turn it; the dusk follows the
// settled pieces, never the clock; the sound follows the dusk down to near-silence.
//
// ?seed=N fixes the night's stars and starting offsets. ?shot=start|play|breath|end
// (with &seed=N) stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot.
import { BREATH, RING, STEP } from './config.js';
import { createRandom } from './random.js';
import { createPuzzle, EVENT_COMPLETE, EVENT_SETTLE, secondsSinceComplete } from './puzzle.js';
import { createBreath } from './breath.js';
import { createSound } from './sound.js';
import { ACTION_CONFIRM, ACTION_MUTE, createInput } from './input.js';
import { createRenderer, SCREEN_BREATH, SCREEN_GOODNIGHT, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const puzzle = createPuzzle(createRandom(seed));
const breath = createBreath();
const sound = createSound();
const renderer = createRenderer(canvas);

function runShot(name) {
  const scene = stageShot(name, puzzle, breath);
  let painted = 0;
  function paint() {
    renderer.draw(puzzle, scene.screen, breath, sound.isMuted());
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, renderer.toField);
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes and each settle.
  function announce(message) {
    status.textContent = message;
  }

  function startSession() {
    puzzle.reset();
    breath.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    sound.begin();
    announce('Playing. Turn the ring slowly; let each piece find its place.');
  }

  function beginBreath() {
    screen = SCREEN_BREATH;
    breath.start();
    announce('The ring is complete. Breathe in, breathe out, three slow breaths.');
  }

  function endSession() {
    screen = SCREEN_GOODNIGHT;
    announce('Goodnight. The ring is complete.');
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = sound.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_CONFIRM) {
      sound.begin();
      if (screen === SCREEN_TITLE || screen === SCREEN_GOODNIGHT) startSession();
    }
  }

  function step() {
    // The ring turns from the keys, from a drag, or — after a while untouched — from
    // its own slow drift, which pauses near a settle so it never overshoots one.
    let turn = input.direction() * RING.keySpeed * STEP;
    turn += input.takeDragTurn();
    if (turn === 0 && screen === SCREEN_PLAY && puzzle.state.idle > RING.driftAfter) {
      const nearest = puzzle.nearestLoose();
      if (nearest === null || nearest.distance > 12) turn = RING.driftSpeed * STEP;
    }
    const events = puzzle.step(STEP, turn);
    if (events & EVENT_SETTLE) {
      sound.chime(puzzle.state.dusk);
      const left = 8 - puzzle.state.settled;
      announce(left === 0 ? 'The last piece is home.' : `${puzzle.state.settled} pieces home. ${left} still turning.`);
    }
    if (events & EVENT_COMPLETE) {
      // A short pause with the full ring lit, then the breathing cue begins.
      setTimeout(() => {
        if (screen === SCREEN_PLAY && puzzle.state.complete) beginBreath();
      }, BREATH.settlePause * 1000);
    }
    if (screen === SCREEN_BREATH) {
      if (breath.step(STEP)) endSession();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    input.setCanDrag(screen === SCREEN_PLAY);
    handleActions();
    sound.followDusk(puzzle.state.dusk);
    if (screen === SCREEN_TITLE) {
      // The title screen's ring rests: the night waits for the player.
      puzzle.step(STEP, 0);
    } else if (screen === SCREEN_PLAY || screen === SCREEN_BREATH) {
      while (accumulator >= STEP && (screen === SCREEN_PLAY || screen === SCREEN_BREATH)) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(puzzle, screen, breath, sound.isMuted());
  }

  // Leaving the tab pauses the drift rather than letting the ring turn unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) puzzle.state.idle = 0;
  });

  announce('Lullock. A bedtime puzzle. Press Space or click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

export { secondsSinceComplete };
