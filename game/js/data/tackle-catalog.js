// The 31 pieces of tackle Ottilie sells at The Bent Hook.
export const TACKLE = [
  // Rods: reach, aim mark width, lean power.
  { id: 'willow-switch', kind: 'rod', name: 'Willow Switch', short: 'Willow', price: 0, reach: 22, mark: 0.14, leanPower: 1.00, blank: '#B98B5A', wraps: '#6B4426', effect: 'Casts 22 m — the Lily Shallows and reeds' },
  { id: 'reedcane', kind: 'rod', name: 'Reedcane Rod', short: 'Reedcane', price: 300, reach: 26, mark: 0.16, leanPower: 1.05, blank: '#C9B26B', wraps: '#7A5A2E', effect: 'Casts 26 m — reaches the Sunken Hollow edge' },
  { id: 'ashwood', kind: 'rod', name: 'Ashwood Caster', short: 'Ashwood', price: 700, reach: 30, mark: 0.18, leanPower: 1.10, blank: '#D8B07A', wraps: '#3B2A1E', effect: 'Casts 30 m — deep into the Hollow' },
  { id: 'heron-carbon', kind: 'rod', name: 'Heron Carbon', short: 'Heron', price: 1450, reach: 35, mark: 0.22, leanPower: 1.25, blank: '#2E3440', wraps: '#1FA6A6', effect: 'Casts 35 m — reaches the Sunken Hollow' },
  { id: 'starlit-spey', kind: 'rod', name: 'Starlit Spey', short: 'Spey', price: 3600, reach: 41, mark: 0.26, leanPower: 1.40, blank: '#3B3F7A', wraps: '#C9D3E6', effect: 'Casts 41 m — a slower, surer power meter', slowMeter: true },
  // Reels: speed, smoothness, drag point, slip factor.
  { id: 'tin-clicker', kind: 'reel', name: 'Tin Clicker', short: 'Clicker', price: 0, speed: 1.6, smooth: 1.00, dragAt: 0.99, slip: 0.75, color: '#9AA3AE', effect: 'Loud clicks; the drag slips late' },
  { id: 'brass-purr', kind: 'reel', name: 'Brass Purr', short: 'Purr', price: 400, speed: 2.0, smooth: 0.92, dragAt: 0.97, slip: 0.50, color: '#C9A04A', effect: 'Purrs when the drag slips' },
  { id: 'cedar-centrepin', kind: 'reel', name: 'Cedar Centrepin', short: 'Cedar', price: 850, speed: 1.8, smooth: 0.80, dragAt: 0.95, slip: 0.40, color: '#8A5A3C', effect: 'Gentle on the line in a run' },
  { id: 'silver-hush', kind: 'reel', name: 'Silver Hush', short: 'Hush', price: 1600, speed: 2.6, smooth: 0.85, dragAt: 0.94, slip: 0.35, color: '#D8DEE8', effect: 'Fast and quiet; drag slips early' },
  { id: 'stillwater', kind: 'reel', name: 'Stillwater Baitrunner', short: 'Stillwater', price: 2800, speed: 2.4, smooth: 0.78, dragAt: 0.92, slip: 0.30, color: '#2FB5A8', effect: '+0.20 s take window on Lift and Sink', windowBonusHands: ['lift', 'sink'] },
  // Lines: breaking strength and stealth.
  { id: 'cotton', kind: 'line', name: 'Cotton Thread', short: 'Cotton', price: 0, strength: 6, stealth: 0.80, color: '#F3EBDD', effect: '6 lb — perch and sunfish only' },
  { id: 'clear-mono', kind: 'line', name: 'Clearwater Mono', short: 'Mono', price: 250, strength: 10, stealth: 0.95, color: '#CFE8FF', effect: '10 lb — holds a carp run' },
  { id: 'fluoro-ghost', kind: 'line', name: 'Fluoro Ghost', short: 'Ghost', price: 600, strength: 12, stealth: 1.00, color: '#E6F7FF', effect: '12 lb and nearly invisible' },
  { id: 'greenbraid', kind: 'line', name: 'Greenbraid', short: 'Braid', price: 900, strength: 20, stealth: 0.85, color: '#6FAF6A', effect: '20 lb — for pike and legends' },
  { id: 'iron-braid', kind: 'line', name: 'Iron Braid', short: 'Iron', price: 1500, strength: 30, stealth: 0.85, color: '#F28C5B', effect: '30 lb — muskie country' },
  { id: 'moonsilk', kind: 'line', name: 'Moonsilk', short: 'Moonsilk', price: 3000, strength: 40, stealth: 1.00, color: '#BFF6FF', effect: '40 lb, invisible, glows at night' },
  // Lures and baits.
  { id: 'worm', kind: 'lure', name: 'Garden Worm', short: 'Worm', price: 0, defaultDepth: 1.5, minDepth: 0.5, sink: 0.6, also: ['perch', 'disc', 'minnow', 'carp', 'catfish', 'eel', 'sculpin', 'salmonid'], effect: 'Everything takes a worm, eventually' },
  { id: 'grub', kind: 'lure', name: 'Red Grub', short: 'Grub', price: 60, defaultDepth: 1.0, minDepth: 0.5, sink: 0.5, also: ['perch', 'disc', 'grayling', 'sculpin', 'salmonid', 'minnow'], effect: 'Ice fish and perch love a grub' },
  { id: 'corn', kind: 'lure', name: 'Sweetcorn Dough', short: 'Corn', price: 90, defaultDepth: 3.0, minDepth: 0.5, sink: 0.4, also: ['carp', 'minnow'], effect: 'Bream and carp supper at dusk' },
  { id: 'bread', kind: 'lure', name: 'Bread Flake', short: 'Bread', price: 40, defaultDepth: 0.6, minDepth: 0.3, sink: 0.2, also: ['minnow', 'carp'], effect: 'Slow-sinking, for shy surface fish' },
  { id: 'cricket', kind: 'lure', name: 'Cricket Fly', short: 'Cricket', price: 120, defaultDepth: 0.2, minDepth: 0.2, sink: 0, surface: true, also: ['minnow', 'disc', 'percoid'], effect: 'Floats on the surface; bass explode on it' },
  { id: 'spoon', kind: 'lure', name: 'Silver Spoon', short: 'Spoon', price: 220, defaultDepth: 3.0, minDepth: 1.0, sink: 1.2, also: ['pike', 'salmonid', 'percoid'], effect: 'Flashes as it sinks; pike chase it' },
  { id: 'plug', kind: 'lure', name: 'Minnow Plug', short: 'Plug', price: 320, defaultDepth: 2.0, minDepth: 0.5, sink: 0.8, also: ['pike', 'percoid', 'salmonid'], effect: 'A little wooden fish for big mouths' },
  { id: 'shrimp', kind: 'lure', name: 'Shrimp Jig', short: 'Shrimp', price: 260, defaultDepth: 0, minDepth: 0, sink: 1.0, bottom: true, also: ['sculpin', 'percoid', 'eel', 'catfish'], effect: 'Lies on the floor for bottom fish' },
  { id: 'glow', kind: 'lure', name: 'Glow Jig', short: 'Glow Jig', price: 540, defaultDepth: 7.0, minDepth: 1.0, sink: 1.4, also: ['salmonid', 'eel', 'angler', 'minnow', 'grayling'], effect: 'Glows in dark water; best at night' },
  { id: 'gold', kind: 'lure', name: 'Golden Corn', short: 'Gold', price: 1200, defaultDepth: 6.0, minDepth: 1.0, sink: 0.5, also: ['carp'], effect: "Old Gilt-Jaw's favourite, they say" },
  // Floats.
  { id: 'cork', kind: 'float', name: 'Cork Classic', short: 'Cork', price: 0, amplitude: 1.0, windowBonus: 0, wave: 1.0, effect: 'Honest cork; reads as it is' },
  { id: 'feather', kind: 'float', name: 'Feather Float', short: 'Feather', price: 200, amplitude: 1.8, windowBonus: 0.08, wave: 1.2, effect: 'Every tap shows clearly' },
  { id: 'slider', kind: 'float', name: 'Slider Float', short: 'Slider', price: 450, amplitude: 1.2, windowBonus: 0.05, wave: 0.4, effect: 'Steady in waves and weather' },
  { id: 'lantern', kind: 'float', name: 'Lantern Float', short: 'Lantern', price: 800, amplitude: 1.4, windowBonus: 0.12, wave: 1.0, effect: 'Glows at night; flashes on the take' },
  // The pass.
  { id: 'frostlight-sled', kind: 'pass', name: 'Frostlight Sled Pass', short: 'Sled Pass', price: 1200, effect: 'Unlocks Frostlight Shelf, the frozen lake' },
];

export const STARTER_TACKLE = ['willow-switch', 'tin-clicker', 'cotton', 'worm', 'cork'];
export const SHOP_TABS = [
  { id: 'rod', label: 'RODS' },
  { id: 'reel', label: 'REELS' },
  { id: 'line', label: 'LINES' },
  { id: 'lure', label: 'LURES' },
  { id: 'float', label: 'FLOATS' },
  { id: 'pass', label: 'PASS' },
];

export function tackleById(id) {
  return TACKLE.find((t) => t.id === id);
}
export function tackleOfKind(kind) {
  return TACKLE.filter((t) => t.kind === kind);
}
