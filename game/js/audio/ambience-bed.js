// Looping ambience: water lap, rain, wind, crickets and ice song.
export function createAmbience(ctx, destination) {
  let nodes = [];
  let current = '';
  function noiseSource() {
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    return source;
  }
  function stop() {
    for (const node of nodes) {
      try { node.stop ? node.stop() : node.disconnect(); } catch { /* already gone */ }
    }
    nodes = [];
    current = '';
  }
  function bed(filterFreq, gainValue, lfoRate, lfoDepth) {
    const source = noiseSource();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = ctx.createGain();
    gain.gain.value = gainValue;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = lfoRate;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = lfoDepth;
    lfo.connect(lfoGain).connect(gain.gain);
    source.connect(filter).connect(gain).connect(destination);
    source.start();
    lfo.start();
    nodes.push(source, lfo);
  }
  return {
    set(scene) {
      if (scene === current) return;
      stop();
      current = scene;
      if (scene === 'lake-day') bed(620, 0.16, 0.14, 0.06);
      else if (scene === 'lake-night') bed(480, 0.13, 0.1, 0.05);
      else if (scene === 'rain') bed(2400, 0.1, 0.3, 0.02);
      else if (scene === 'storm') { bed(900, 0.2, 0.07, 0.09); bed(2800, 0.08, 0.4, 0.03); }
      else if (scene === 'ice') bed(340, 0.1, 0.05, 0.04);
      else if (scene === 'shop') bed(300, 0.05, 0.08, 0.015);
    },
    stop,
  };
}
