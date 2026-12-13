// Counts only what the player can really reach, so the content strip stays true.
import { WATERS } from './waters.js';
import { SPECIES } from './species-roster.js';
import { TACKLE } from './tackle-catalog.js';
import { BITE_HAND_IDS } from './bite-hands.js';

export function playableWaters() {
  return WATERS.filter((w) => w.playable);
}
export function shopItems() {
  const frostPlayable = WATERS.find((w) => w.id === 'frostlight').playable;
  return TACKLE.filter((t) => frostPlayable || t.kind !== 'pass');
}
export function countContent(playableWaterIds, shopItemIds) {
  const waters = WATERS.filter((w) => playableWaterIds.includes(w.id));
  const fish = SPECIES.filter((s) => playableWaterIds.includes(s.waterId));
  const weathers = new Set();
  for (const w of waters) {
    for (const [id, weight] of Object.entries(w.climate)) {
      if (weight > 0) weathers.add(id);
    }
  }
  return {
    waters: waters.length,
    zones: waters.reduce((n, w) => n + w.zones.length, 0),
    hours: 4,
    weathers: weathers.size,
    fish: fish.length,
    hands: BITE_HAND_IDS.length,
    tackle: shopItemIds.length,
    stamps: fish.length * 3,
  };
}
export function contentStripText(counts) {
  const waterWord = counts.waters === 1 ? 'WATER' : 'WATERS';
  return `${counts.waters} ${waterWord} · ${counts.zones} ZONES · ${counts.hours} HOURS · `
    + `${counts.weathers} WEATHERS · ${counts.fish} FISH · ${counts.hands} BITE HANDS · `
    + `${counts.tackle} TACKLE · ${counts.stamps} ALMANAC STAMPS`;
}
export function currentCounts() {
  return countContent(playableWaters().map((w) => w.id), shopItems().map((t) => t.id));
}
