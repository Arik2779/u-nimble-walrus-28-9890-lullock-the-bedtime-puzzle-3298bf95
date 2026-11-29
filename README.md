# Lullock — a bedtime puzzle that dims you to sleep

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Arik2779/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Arik2779/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

One slow ring of moonlit pieces. Turn it — drag around the moon, or hold the
arrow keys (or A / D) — and let each piece find its dim outline home. There is no
score, no timer, no fail state and no fast action: as the pieces settle, the
evening deepens and the sound quiets, and the session closes on three slow
breaths (4 seconds in, 6 seconds out) before a quiet goodnight.

## How to open it

```sh
node serve.ts
```

Then open http://localhost:8080 — or serve `game/` with any static server and open
`index.html`. No install, no network: every script, sound and font is a file under
`game/` (the sound is generated with WebAudio, so there are no audio files at all).

## How a session goes

1. **Title** — the ring rests under an evening sky. Click or press Space to begin.
2. **Play** — turn the ring slowly. A loose piece settles the moment the turn
   carries it home, with a soft chime and a small light. Eight lights mark the
   pieces home; the sky darkens, the stars come out and the pad quiets with
   every one. The ring also drifts on its own if you leave it alone for a while.
3. **Breath** — once the ring is complete, a circle breathes in and out three
   times, with the words beside it.
4. **Goodnight** — a quiet end screen. Press Space or tap to begin a new evening.

Press **M** any time to mute or unmute the sound. The sound starts on your first
gesture, as browsers require.

## Files

- `game/index.html` + `game/src/*.js` — the whole game, one clear job per file:
  `config.js` (tuning and palette), `puzzle.js` (the ring and its settling),
  `dusk.js` (the dimming and quieting curves), `sound.js` (the generated pad
  and chime), `breath.js` (the closing breathing cue), `input.js` (drag and
  keys), `render.js` (all drawing), `shots.js` (the screenshot scenes),
  `main.js` (boot and the loop), `random.js` (seeded randomness).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json`.
- `screenshots/` — renders of the game itself: the bright start, the dimmed
  middle, the breathing cue, and the goodnight screen.
- `serve.ts` — a tiny static server for local play. `shots.json` lists the
  screenshot scenes (`?shot=start|play|breath|end&seed=1`).

## License

MIT — see [LICENSE](LICENSE).
