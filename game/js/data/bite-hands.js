// The six bite hands: how each kind of fish moves the float.
export const BITE_HANDS = {
  knock: { id: 'knock', name: 'The Knock', short: 'Knock', article: 'a knocker', baseWindow: 0.50 },
  lift: { id: 'lift', name: 'The Lift', short: 'Lift', article: 'a lifter', baseWindow: 0.90 },
  slide: { id: 'slide', name: 'The Slide', short: 'Slide', article: 'a slider', baseWindow: 0.60 },
  sink: { id: 'sink', name: 'The Sink', short: 'Sink', article: 'a sinker', baseWindow: 1.00 },
  snatch: { id: 'snatch', name: 'The Snatch', short: 'Snatch', article: 'a snatcher', baseWindow: 0.35 },
  rattle: { id: 'rattle', name: 'The Rattle', short: 'Rattle', article: 'a rattler', baseWindow: 0.45 },
};
export const BITE_HAND_IDS = Object.keys(BITE_HANDS);
