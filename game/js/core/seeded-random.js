// Deterministic random numbers (mulberry32) with a readable state, and seed hashing.
export function hashSeed(...parts) {
  const text = parts.join('|');
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return (h ^ (h >>> 15)) >>> 0;
}

export function createRandom(seed) {
  let state = seed >>> 0;
  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next,
    range(a, b) { return a + next() * (b - a); },
    int(a, b) { return a + Math.floor(next() * (b - a + 1)); },
    pick(list) { return list[Math.floor(next() * list.length)]; },
    weighted(list, weightOf) {
      let total = 0;
      for (const item of list) total += Math.max(0, weightOf(item));
      if (total <= 0) return list[0];
      let r = next() * total;
      for (const item of list) {
        r -= Math.max(0, weightOf(item));
        if (r < 0) return item;
      }
      return list[list.length - 1];
    },
    exponential(mean) {
      return -mean * Math.log(1 - next());
    },
    getState() { return state >>> 0; },
    setState(s) { state = s >>> 0; },
  };
}
