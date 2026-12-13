// Sky colours for any minute of the day, smoothstep-blended with weather mixes (§3.5).
import { SKY_KEYS, FROSTLIGHT_NIGHT, WEATHER_MIX } from '../data/sky-palettes.js';
import { WY } from '../data/waters.js';
import { mixHex } from '../core/color-kit.js';
import { clamp, smoothstep } from '../core/math-kit.js';

const COLOR_FIELDS = [
  'zenith', 'upper', 'horizon', 'haze', 'rim', 'core', 'glow',
  'cloudLit', 'cloudShade', 'grade', 'waterMix',
];
const NUM_FIELDS = ['light', 'stars', 'gradeAlpha', 'waterMixAmt'];

export function paletteAt(minute, waterId, weather) {
  const m = ((minute % 1440) + 1440) % 1440;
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
  }
  const mm = m < aMin ? m + 1440 : m;
  const rawT = clamp((mm - aMin) / Math.max(1, bMin - aMin), 0, 1);
  const t = smoothstep(rawT);

  const pal = {};
  for (const f of COLOR_FIELDS) pal[f] = mixHex(a[f], b[f], t);
  for (const f of NUM_FIELDS) pal[f] = a[f] + (b[f] - a[f]) * t;
  pal.moon = t < 0.5 ? a.moon : b.moon;
  pal.minute = minute;

  // Frostlight Shelf night override (20:00 to 05:00).
  const mNight = m >= 1200 || m < 300;
  if (waterId === 'frostlight' && mNight) {
    pal.horizon = FROSTLIGHT_NIGHT.horizon;
    pal.haze = FROSTLIGHT_NIGHT.haze;
  } else if (waterId === 'frostlight' && m >= 1140 && m < 1200) {
    const k = smoothstep((m - 1140) / 60);
    pal.horizon = mixHex(pal.horizon, FROSTLIGHT_NIGHT.horizon, k);
    pal.haze = mixHex(pal.haze, FROSTLIGHT_NIGHT.haze, k);
  }

  const night = pal.light < 0.55;
  const mix = weather === 'fog'
    ? (night ? WEATHER_MIX.fogNight : WEATHER_MIX.fogDay)
    : WEATHER_MIX[weather];
  if (mix) {
    for (const f of ['zenith', 'upper', 'horizon', 'haze', 'cloudLit', 'cloudShade']) {
      pal[f] = mixHex(pal[f], mix.toward, mix.amount);
    }
    pal.light *= mix.lightMult;
    pal.stars *= weather === 'storm' ? 0.25 : 0.45;
  }
  return pal;
}

export function sunMoonAt(minute) {
  // Sun visible 05:40 (340) to 19:40 (1180) (§3.6).
  if (minute >= 340 && minute <= 1180) {
    const q = clamp((minute - 340) / 840, 0, 1);
    const arc = Math.sin(Math.PI * q);
    return {
      body: 'sun',
      q,
      x: 40 + 880 * q,
      y: WY - 36 - 210 * arc,
      radius: 26 + 10 * (1 - arc),
      alpha: 1,
    };
  }
  // Moon visible 19:30 (1170) to 05:30 (1770) (§3.6).
  const m = minute >= 1170 ? minute : minute + 1440;
  if (m >= 1170 && m <= 1770) {
    const q = clamp((m - 1170) / 600, 0, 1);
    const fadeIn = clamp(q / 0.04, 0, 1);
    const fadeOut = clamp((1 - q) / 0.04, 0, 1);
    return {
      body: 'moon',
      q,
      x: 60 + 840 * q,
      y: WY - 20 - 200 * Math.sin(Math.PI * q),
      radius: 18,
      alpha: Math.min(fadeIn, fadeOut),
    };
  }
  return { body: 'none', q: 0, x: 480, y: 120, radius: 18, alpha: 0 };
}
