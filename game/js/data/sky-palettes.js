// Sky palette keyframes, the Frostlight night override and weather mixes.
export const SKY_KEYS = [
  { id: 'night-deep', minute: 180, zenith: '#060A1A', upper: '#0E1733', horizon: '#1D2B52', haze: '#2A3F6B', light: 0.32, rim: '#9DB7FF', stars: 1.0, core: '#F4F1E3', glow: '#9DB7FF', cloudLit: '#3B4C7A', cloudShade: '#10182F', grade: '#3A4CFF', gradeAlpha: 0.10, waterMix: '#0E1A3A', waterMixAmt: 0.40, moon: true },
  { id: 'dawn', minute: 360, zenith: '#34447F', upper: '#8A78B4', horizon: '#F4AE9B', haze: '#FFD6B5', light: 0.82, rim: '#FFE1C2', stars: 0.25, core: '#FFF1D0', glow: '#FFC79A', cloudLit: '#FFD3C2', cloudShade: '#8C7DAE', grade: '#FFC2D1', gradeAlpha: 0.10, waterMix: '#F4AE9B', waterMixAmt: 0.16, moon: false },
  { id: 'morning', minute: 540, zenith: '#2F7FD0', upper: '#63ABE8', horizon: '#BFE6F7', haze: '#E8F6FB', light: 1.0, rim: '#FFF6DE', stars: 0, core: '#FFFDF2', glow: '#FFF2C4', cloudLit: '#FDFBF6', cloudShade: '#BACDE3', grade: '#FFF3D6', gradeAlpha: 0.05, waterMix: '#BFE6F7', waterMixAmt: 0.08, moon: false },
  { id: 'afternoon', minute: 960, zenith: '#3B7FC8', upper: '#7AB2E0', horizon: '#F2E2B8', haze: '#FFF0CF', light: 0.97, rim: '#FFE9B8', stars: 0, core: '#FFF7DA', glow: '#FFE3A0', cloudLit: '#FFF6E3', cloudShade: '#C4C3D6', grade: '#FFE7B8', gradeAlpha: 0.07, waterMix: '#F2E2B8', waterMixAmt: 0.10, moon: false },
  { id: 'dusk', minute: 1110, zenith: '#2B2A5A', upper: '#7A4B8C', horizon: '#F08A6A', haze: '#FFC27A', light: 0.76, rim: '#FFC48A', stars: 0.12, core: '#FFE2A8', glow: '#FF9E5E', cloudLit: '#FFB38A', cloudShade: '#6E4A7E', grade: '#FF9E6E', gradeAlpha: 0.12, waterMix: '#F08A6A', waterMixAmt: 0.20, moon: false },
  { id: 'blue-hour', minute: 1200, zenith: '#141C45', upper: '#3B3F7A', horizon: '#8A6A9E', haze: '#C78A8F', light: 0.48, rim: '#C9C4FF', stars: 0.60, core: '#F4F1E3', glow: '#B9C7FF', cloudLit: '#6A5E8E', cloudShade: '#1E2147', grade: '#6A6CFF', gradeAlpha: 0.10, waterMix: '#3B3F7A', waterMixAmt: 0.28, moon: true },
  { id: 'night', minute: 1320, zenith: '#070B1E', upper: '#121C3E', horizon: '#24345F', haze: '#33507A', light: 0.36, rim: '#A9C4FF', stars: 1.0, core: '#F4F1E3', glow: '#A9C4FF', cloudLit: '#4A5D8C', cloudShade: '#151E3A', grade: '#3A4CFF', gradeAlpha: 0.10, waterMix: '#121C3E', waterMixAmt: 0.36, moon: true },
];

export const FROSTLIGHT_NIGHT = { horizon: '#1E3A5F', haze: '#2C5A74' };

export const WEATHER_MIX = {
  drizzle: { toward: '#8A93A6', amount: 0.30, lightMult: 0.85 },
  fogDay: { toward: '#DDE3EA', amount: 0.40, lightMult: 0.9 },
  fogNight: { toward: '#3A4660', amount: 0.40, lightMult: 0.9 },
  storm: { toward: '#3A3F55', amount: 0.45, lightMult: 0.65 },
};
