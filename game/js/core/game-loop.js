// Fixed 1/60s update steps with an accumulator; one render per animation frame.
export function createGameLoop({ update, render, manual = false }) {
  const STEP = 1 / 60;
  let acc = 0;
  let last = 0;
  let raf = 0;
  let running = false;
  const frameTimes = [];

  function frame(now) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const t0 = performance.now();
    if (!last) last = now;
    let dt = (now - last) / 1000;
    last = now;
    if (dt > 0.25) dt = 0.25;
    if (!manual) {
      acc += dt;
      let steps = 0;
      while (acc >= STEP && steps < 5) {
        update(STEP);
        acc -= STEP;
        steps++;
      }
      if (steps === 5) acc = 0;
    }
    render();
    frameTimes.push(performance.now() - t0);
    if (frameTimes.length > 600) frameTimes.shift();
  }

  return {
    start() {
      if (running) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(frame);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    advance(n) {
      const t0 = performance.now();
      for (let i = 0; i < n; i++) update(STEP);
      render();
      frameTimes.push(performance.now() - t0);
      if (frameTimes.length > 600) frameTimes.shift();
    },
    frameStats() {
      if (!frameTimes.length) return { avg: 0, p95: 0, p99: 0, count: 0 };
      const sorted = [...frameTimes].sort((a, b) => a - b);
      const pick = (q) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
      const avg = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;
      return { avg, p95: pick(0.95), p99: pick(0.99), count: frameTimes.length };
    },
  };
}
