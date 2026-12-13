// Owns the audio context, the volume buses and the scene mix.
import { createSfx } from './sfx-synth.js';
import { createAmbience } from './ambience-bed.js';
import { createMusicBox } from './music-box.js';

export function createSoundEngine(getSettings) {
  let ctx = null;
  let buses = null;
  let sfx = null;
  let ambience = null;
  let music = null;
  let started = false;

  function ensure() {
    if (ctx) return true;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return false;
    }
    const master = ctx.createGain();
    master.connect(ctx.destination);
    const make = () => {
      const g = ctx.createGain();
      g.connect(master);
      return g;
    };
    buses = { master, music: make(), effects: make(), ambience: make() };
    sfx = createSfx(ctx, buses.effects);
    ambience = createAmbience(ctx, buses.ambience);
    music = createMusicBox(ctx, buses.music);
    applyVolumes();
    return true;
  }
  function applyVolumes() {
    if (!ctx) return;
    const s = getSettings();
    buses.master.gain.value = (s.master / 100) * 0.9;
    buses.music.gain.value = (s.music / 100) * 0.55;
    buses.effects.gain.value = s.effects / 100;
    buses.ambience.gain.value = (s.ambience / 100) * 0.8;
  }
  return {
    unlock(seed) {
      if (!ensure()) return;
      if (ctx.state === 'suspended') ctx.resume();
      if (!started) {
        started = true;
        music.start(seed);
      }
    },
    play(name) {
      if (ctx && sfx) sfx.play(name);
    },
    setScene(scene) {
      if (ctx && ambience) ambience.set(scene);
    },
    refreshVolumes: applyVolumes,
    get started() { return started; },
  };
}
