// Judges a strike: too soon, clean, hooked, or missed.
export function judgeStrike({ phase, takeElapsed, window }) {
  if (phase !== 'take') return { result: 'too-soon' };
  if (takeElapsed > window) return { result: 'missed' };
  const frac = takeElapsed / window;
  if (frac <= 0.45) return { result: 'clean', frac };
  return { result: 'hooked', frac };
}
