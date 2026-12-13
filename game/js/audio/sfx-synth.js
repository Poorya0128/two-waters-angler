// Tiny synthesised sound effects. No audio files, everything is made here.
export function createSfx(ctx, destination) {
  function tone({ freq, freqEnd, type = 'sine', dur = 0.15, gain = 0.2, delay = 0 }) {
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }
  function noise({ dur = 0.2, gain = 0.15, filterFreq = 1200, type = 'lowpass', delay = 0 }) {
    const t0 = ctx.currentTime + delay;
    const length = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = filterFreq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    source.connect(filter).connect(g).connect(destination);
    source.start(t0);
  }
  const sounds = {
    cast: () => { noise({ dur: 0.32, gain: 0.1, filterFreq: 2400, type: 'bandpass' }); },
    splash: () => { noise({ dur: 0.28, gain: 0.16, filterFreq: 900 }); tone({ freq: 320, freqEnd: 120, dur: 0.18, gain: 0.06 }); },
    tap: () => tone({ freq: 660, freqEnd: 520, dur: 0.07, gain: 0.07 }),
    take: () => { tone({ freq: 880, dur: 0.1, gain: 0.12 }); tone({ freq: 1320, dur: 0.14, gain: 0.1, delay: 0.07 }); },
    hook: () => { tone({ freq: 220, freqEnd: 440, type: 'triangle', dur: 0.16, gain: 0.16 }); noise({ dur: 0.15, gain: 0.1, filterFreq: 1400 }); },
    cleanHook: () => { tone({ freq: 784, dur: 0.12, gain: 0.14 }); tone({ freq: 1175, dur: 0.2, gain: 0.12, delay: 0.08 }); },
    reelClick: () => noise({ dur: 0.03, gain: 0.05, filterFreq: 3200, type: 'highpass' }),
    drag: () => noise({ dur: 0.12, gain: 0.06, filterFreq: 2600, type: 'bandpass' }),
    snap: () => { noise({ dur: 0.08, gain: 0.22, filterFreq: 4000, type: 'highpass' }); tone({ freq: 1400, freqEnd: 300, dur: 0.16, gain: 0.1 }); },
    thrown: () => tone({ freq: 520, freqEnd: 260, type: 'triangle', dur: 0.24, gain: 0.1 }),
    landed: () => {
      noise({ dur: 0.4, gain: 0.14, filterFreq: 800 });
      [523, 659, 784].forEach((f, i) => tone({ freq: f, type: 'triangle', dur: 0.22, gain: 0.12, delay: i * 0.09 }));
    },
    coin: () => { tone({ freq: 1568, dur: 0.09, gain: 0.1 }); tone({ freq: 2093, dur: 0.16, gain: 0.09, delay: 0.06 }); },
    buy: () => { tone({ freq: 1047, dur: 0.1, gain: 0.12 }); tone({ freq: 1568, dur: 0.18, gain: 0.1, delay: 0.08 }); },
    uiClick: () => tone({ freq: 740, dur: 0.05, gain: 0.05 }),
    uiBack: () => tone({ freq: 520, dur: 0.06, gain: 0.05 }),
    page: () => noise({ dur: 0.18, gain: 0.07, filterFreq: 1800, type: 'bandpass' }),
    thunder: () => noise({ dur: 1.4, gain: 0.2, filterFreq: 220 }),
    leap: () => { noise({ dur: 0.3, gain: 0.14, filterFreq: 1100 }); },
    skitter: () => noise({ dur: 0.35, gain: 0.1, filterFreq: 3800, type: 'highpass' }),
    stamp: () => { noise({ dur: 0.09, gain: 0.18, filterFreq: 500 }); tone({ freq: 392, type: 'triangle', dur: 0.14, gain: 0.1 }); },
  };
  return {
    play(name) {
      if (sounds[name]) {
        try { sounds[name](); } catch { /* audio must never break the game */ }
      }
    },
  };
}
