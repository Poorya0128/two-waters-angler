// Sky colours for any minute of the day, with weather mixed in.
import { SKY_KEYS, FROSTLIGHT_NIGHT, WEATHER_MIX } from '../data/sky-palettes.js';
import { mixHex } from '../core/color-kit.js';
import { clamp } from '../core/math-kit.js';

const COLOR_FIELDS = ['zenith', 'upper', 'horizon', 'haze', 'rim', 'core', 'glow',
  'cloudLit', 'cloudShade', 'grade', 'waterMix'];
const NUM_FIELDS = ['light', 'stars', 'gradeAlpha', 'waterMixAmt'];

export function paletteAt(minute, waterId, weather) {
  const m = ((minute % 1440) + 1440) % 1440;
  // Keys wrap: night-deep at 180 sits between night (1320) and dawn (360).
  const keys = SKY_KEYS;
  let a = keys[keys.length - 1];
  let b = keys[0];
  let aMin = a.minute - 1440;
  let bMin = b.minute;
  for (let i = 0; i < keys.length; i++) {
    const cur = keys[i];
    const next = keys[(i + 1) % keys.length];
    const curMin = cur.minute;
    const nextMin = next.minute + (next.minute <= cur.minute ? 1440 : 0);
    const mm = m < curMin && i === 0 ? m + 1440 : m;
    if (mm >= curMin && mm < nextMin) {
      a = cur; b = next; aMin = curMin; bMin = nextMin;
      break;
    }
    if (i === keys.length - 1) {
      a = cur; b = next; aMin = curMin; bMin = nextMin;
    }
  }
  const mm = m < aMin ? m + 1440 : m;
  const t = clamp((mm - aMin) / Math.max(1, bMin - aMin), 0, 1);
  const pal = {};
  for (const f of COLOR_FIELDS) pal[f] = mixHex(a[f], b[f], t);
  for (const f of NUM_FIELDS) pal[f] = a[f] + (b[f] - a[f]) * t;
  pal.moon = t < 0.5 ? a.moon : b.moon;
  pal.minute = minute;

  if (waterId === 'frostlight' && pal.light < 0.55) {
    const k = clamp((0.55 - pal.light) / 0.25, 0, 1);
    pal.horizon = mixHex(pal.horizon, FROSTLIGHT_NIGHT.horizon, k);
    pal.haze = mixHex(pal.haze, FROSTLIGHT_NIGHT.haze, k);
  }
  const night = pal.light < 0.55;
  const mix = weather === 'fog' ? (night ? WEATHER_MIX.fogNight : WEATHER_MIX.fogDay)
    : WEATHER_MIX[weather];
  if (mix) {
    for (const f of ['zenith', 'upper', 'horizon', 'haze', 'cloudLit', 'cloudShade']) {
      pal[f] = mixHex(pal[f], mix.toward, mix.amount);
    }
    pal.light *= mix.lightMult;
    pal.stars *= 0.3;
  }
  return pal;
}

export function sunMoonAt(minute) {
  const m = minute;
  if (m >= 300 && m < 1200) {
    const t = (m - 300) / 900;
    return {
      body: 'sun', t,
      x: 120 + 720 * t,
      y: 262 - 190 * Math.sin(Math.PI * t),
      strength: Math.sin(Math.PI * clamp(t, 0, 1)),
    };
  }
  const t = ((m - 1200 + 1440) % 1440) / 540;
  return {
    body: 'moon', t: clamp(t, 0, 1),
    x: 170 + 620 * clamp(t, 0, 1),
    y: 250 - 165 * Math.sin(Math.PI * clamp(t, 0, 1)),
    strength: 1,
  };
}
