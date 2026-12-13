// Judges a strike: too soon, clean, hooked, or missed (§2.10).
export function judgeStrike({ phase, takeElapsed, window, recentTap = false }) {
  if (phase !== 'take') {
    return { result: recentTap ? 'too-soon' : 'too-soon' };
  }
  if (takeElapsed > window) return { result: 'missed' };
  const frac = takeElapsed / Math.max(0.01, window);
  if (frac <= 0.40) return { result: 'clean', frac, reaction: takeElapsed };
  return { result: 'hooked', frac, reaction: takeElapsed };
}
