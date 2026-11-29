// Sound, generated only: a soft two-note pad that hums under the evening and a single
// low chime when a piece settles. No audio files, no network. The pad starts on the
// first gesture (the browser's autoplay rule) and its volume follows the dusk down to
// near-silence. A small mute toggle silences everything at once.
import { soundLevel } from './dusk.js';

export function createSound() {
  let context = null;
  let padGain = null;
  let master = null;
  let muted = false;
  let started = false;

  function ensure() {
    if (context !== null) return true;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0;
      master.connect(context.destination);
      padGain = context.createGain();
      padGain.gain.value = 0;
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 640;
      padGain.connect(filter);
      filter.connect(master);
      // Two slow sine voices a fifth apart, detuned just enough to breathe.
      for (const [frequency, gain] of [[110, 0.5], [164.81, 0.32], [220, 0.14]]) {
        const voice = context.createOscillator();
        voice.type = 'sine';
        voice.frequency.value = frequency;
        voice.detune.value = (Math.random() - 0.5) * 6;
        const voiceGain = context.createGain();
        voiceGain.gain.value = gain;
        voice.connect(voiceGain);
        voiceGain.connect(padGain);
        voice.start();
      }
      // A slow swell so the pad never starts with a click.
      const swell = context.createOscillator();
      swell.type = 'sine';
      swell.frequency.value = 0.07;
      const swellGain = context.createGain();
      swellGain.gain.value = 0.35;
      swell.connect(swellGain);
      swellGain.connect(padGain.gain);
      swell.start();
      started = true;
      return true;
    } catch {
      context = null;
      return false;
    }
  }

  /** Begin the pad on a user gesture; safe to call before any gesture (it waits). */
  function begin() {
    if (!ensure()) return;
    if (context.state === 'suspended') context.resume().catch(() => {});
  }

  /** Follow the dusk: called every frame with the current dusk, 0 to 1. */
  function followDusk(dusk) {
    if (!started || context === null || master === null) return;
    const level = muted ? 0 : 0.16 * soundLevel(dusk);
    master.gain.setTargetAtTime(level, context.currentTime, 0.8);
  }

  /** One low chime: a sine that fades over three slow seconds. */
  function chime(dusk) {
    if (!started || context === null || master === null || muted) return;
    const now = context.currentTime;
    const voice = context.createOscillator();
    voice.type = 'sine';
    voice.frequency.value = 523.25;
    const gain = context.createGain();
    const level = 0.22 * soundLevel(dusk);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(level, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3);
    voice.connect(gain);
    gain.connect(master);
    voice.start(now);
    voice.stop(now + 3.1);
    const fifth = context.createOscillator();
    fifth.type = 'sine';
    fifth.frequency.value = 783.99;
    const fifthGain = context.createGain();
    fifthGain.gain.setValueAtTime(0, now);
    fifthGain.gain.linearRampToValueAtTime(level * 0.4, now + 0.12);
    fifthGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
    fifth.connect(fifthGain);
    fifthGain.connect(master);
    fifth.start(now);
    fifth.stop(now + 2.5);
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  return { begin, followDusk, chime, toggleMute, isMuted: () => muted, isStarted: () => started };
}
