// The six weathers and how each one changes play.
export const WEATHERS = {
  clear: { id: 'clear', name: 'Clear', icon: 'clear', noiseMult: 1.0, windowDelta: 0, tapMult: 1.0, drift: null, effect: 'calm · no drift' },
  breezy: { id: 'breezy', name: 'Breezy', icon: 'breeze', noiseMult: 1.5, windowDelta: 0, tapMult: 1.0, drift: [0.5, 1.5], effect: 'drift 1 m' },
  drizzle: { id: 'drizzle', name: 'Drizzle', icon: 'drizzle', noiseMult: 1.2, windowDelta: 0, tapMult: 1.0, drift: null, effect: 'soft rain · fish rise' },
  fog: { id: 'fog', name: 'Fog', icon: 'fog', noiseMult: 1.0, windowDelta: 0.10, tapMult: 0.7, drift: null, effect: 'longer takes · soft taps' },
  storm: { id: 'storm', name: 'Storm', icon: 'storm', noiseMult: 2.0, windowDelta: -0.05, tapMult: 1.0, drift: [1, 3], effect: 'wild water · legends stir' },
  snow: { id: 'snow', name: 'Snow', icon: 'snow', noiseMult: 0, windowDelta: 0, tapMult: 1.0, drift: null, effect: 'still holes · slow fish' },
};
export const WEATHER_IDS = Object.keys(WEATHERS);
