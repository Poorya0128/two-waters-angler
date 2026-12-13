// The two waters: zones, floors, ice holes, climates and special rules.
export const STAGE_W = 960;
export const STAGE_H = 664;
export const WY = 280;

export const WATERS = [
  {
    id: 'willow',
    name: 'Willow Dock',
    type: 'lake',
    playable: true,
    unlockItem: null,
    floatNoise: 1.0,
    runSpeedMult: 1.0,
    floor: [
      [0, 1.0], [200, 1.0], [260, 1.2], [440, 2.4], [520, 3.6],
      [640, 5.4], [720, 8.0], [860, 9.6], [960, 9.2],
    ],
    zones: [
      { id: 'lily', name: 'Lily Shallows', short: 'Lily', x0: 260, x1: 440 },
      { id: 'reeds', name: 'Reed Drop-off', short: 'Reeds', x0: 440, x1: 640 },
      { id: 'hollow', name: 'Sunken Hollow', short: 'Hollow', x0: 640, x1: 940 },
    ],
    holes: [],
    climate: { clear: 35, breezy: 20, drizzle: 20, fog: 15, storm: 10, snow: 0 },
    colors: {
      surface: '#5FA7A0', mid: '#2F6F74', deep: '#133944',
      floorTop: '#4B5E3E', floorBottom: '#23301F', ray: '#FFF3C4',
    },
  },
  {
    id: 'frostlight',
    name: 'Frostlight Shelf',
    type: 'frozen lake',
    playable: true,
    unlockItem: 'frostlight-sled',
    floatNoise: 0,
    runSpeedMult: 0.8,
    floor: [
      [0, 1.8], [260, 2.6], [400, 3.2], [480, 4.4],
      [600, 6.2], [700, 7.4], [800, 10.2], [960, 10.6],
    ],
    zones: [
      { id: 'shelf', name: 'Shallow Shelf', short: 'Shelf', x0: 312, x1: 348 },
      { id: 'ledge', name: 'Weed Ledge', short: 'Ledge', x0: 542, x1: 578 },
      { id: 'deep', name: 'Black Deep', short: 'Deep', x0: 782, x1: 818 },
    ],
    holes: [
      { zoneId: 'shelf', x: 330, distM: 10.5 },
      { zoneId: 'ledge', x: 560, distM: 22 },
      { zoneId: 'deep', x: 800, distM: 34 },
    ],
    climate: { clear: 35, breezy: 0, drizzle: 0, fog: 10, storm: 10, snow: 45 },
    colors: {
      surface: '#3E78A8', mid: '#1D4A7A', deep: '#0A1F3F',
      floorTop: '#3A4A5E', floorBottom: '#1A2333', ray: '#DFF4FF',
    },
  },
];

export function waterById(id) {
  return WATERS.find((w) => w.id === id) || WATERS[0];
}
export function floorDepthAt(water, x) {
  const pts = water.floor;
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, d0] = pts[i];
    const [x1, d1] = pts[i + 1];
    if (x <= x1) return d0 + (d1 - d0) * ((x - x0) / (x1 - x0));
  }
  return pts[pts.length - 1][1];
}
export function zoneAt(water, x) {
  for (const zone of water.zones) {
    if (x >= zone.x0 && x < zone.x1) return zone;
  }
  if (water.holes.length) {
    let best = null;
    let bestDist = Infinity;
    for (const hole of water.holes) {
      const d = Math.abs(x - hole.x);
      if (d < bestDist) { bestDist = d; best = hole; }
    }
    return water.zones.find((z) => z.id === best.zoneId);
  }
  if (x < water.zones[0].x0) return water.zones[0];
  return water.zones[water.zones.length - 1];
}
export function holeAt(water, x) {
  for (const hole of water.holes) {
    if (Math.abs(x - hole.x) <= 30) return hole;
  }
  return null;
}
export function distToX(distM) { return 120 + 20 * distM; }
export function xToDist(x) { return (x - 120) / 20; }
export function depthToY(depthM) { return WY + 34 * depthM; }
