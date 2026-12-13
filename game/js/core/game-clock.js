// The day clock: minutes since midnight of the day's start, periods and formatting.
export const DAY_START = 300;
export const DAY_END = 1560;
export const PERIODS = [
  { id: 'dawn', name: 'Dawn', from: 300, to: 480 },
  { id: 'day', name: 'Day', from: 480, to: 1020 },
  { id: 'dusk', name: 'Dusk', from: 1020, to: 1200 },
  { id: 'night', name: 'Night', from: 1200, to: 1560 },
];

export function periodAt(minute) {
  for (const p of PERIODS) {
    if (minute >= p.from && minute < p.to) return p.id;
  }
  return 'night';
}
export function periodName(id) {
  const p = PERIODS.find((x) => x.id === id);
  return p ? p.name : id;
}
export function formatClock(minute) {
  const m = ((Math.floor(minute) % 1440) + 1440) % 1440;
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}
export function nextPeriodStart(minute) {
  for (const p of PERIODS) {
    if (minute < p.from) return p.from;
  }
  return null;
}
export function advanceClock(minute, realSeconds, timescale = 1) {
  return Math.min(DAY_END, minute + realSeconds * 2 * timescale);
}
