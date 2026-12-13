// A gentle music-box loop in C major pentatonic, seeded per day.
import { createRandom, hashSeed } from '../core/seeded-random.js';

const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

export function createMusicBox(ctx, destination) {
  let timer = null;
  let step = 0;
  let melody = [];
  function note(freq, gainValue, delay = 0) {
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gainValue, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.6);
    osc.connect(g).connect(destination);
    osc.start(t0);
    osc.stop(t0 + 1.7);
    const harm = ctx.createOscillator();
    const hg = ctx.createGain();
    harm.type = 'sine';
    harm.frequency.value = freq * 3;
    hg.gain.setValueAtTime(gainValue * 0.18, t0);
    hg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.5);
    harm.connect(hg).connect(destination);
    harm.start(t0);
    harm.stop(t0 + 0.55);
  }
  return {
    start(seed) {
      this.stop();
      const rng = createRandom(hashSeed(seed, 'music'));
      melody = [];
      let idx = 3;
      for (let i = 0; i < 32; i++) {
        idx = Math.max(0, Math.min(SCALE.length - 1, idx + rng.int(-2, 2)));
        melody.push(rng.next() < 0.22 ? null : SCALE[idx]);
      }
      step = 0;
      timer = window.setInterval(() => {
        const freq = melody[step % melody.length];
        if (freq) note(freq, 0.16);
        if (step % 8 === 0) note(SCALE[0] / 2, 0.1);
        step++;
      }, 620);
    },
    stop() {
      if (timer) window.clearInterval(timer);
      timer = null;
    },
  };
}
