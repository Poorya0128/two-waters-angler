// Exact colours, proportions, patterns and species extras for all 24 fish (§3.16).
export const FISH_LOOKS = {
  'pebble-perch': {
    back: '#5E6B2E', side: '#C9B24A', belly: '#F2E6C2', fin: '#E2763A', iris: '#E8B54A',
    pattern: { type: 'bars', count: 6, color: '#3B3F1E', alpha: 0.55 },
    dorsalEdge: '#3B3F1E', lowerFinColor: '#D94B38',
  },
  'lilypad-sunfish': {
    back: '#3F7A6E', side: '#7CC0A8', belly: '#F2A24A', fin: '#5E9A8A', iris: '#C9483A',
    pattern: { type: 'spots', count: 18, rMin: 1.4, rMax: 2.8, color: '#E8D06A', region: 'upper' },
    earFlap: { fill: '#1E2A2A', rim: '#D9544D' },
    cheekLines: '#9FF0E0',
  },
  'silver-rudd': {
    back: '#4F6B5A', side: '#D8DCD2', belly: '#F4F1EA', fin: '#D9443A', iris: '#E0A030',
    pattern: { type: 'sheen', from: '#FFFDF6', to: '#E8D27A', alpha: 0.28 },
  },
  'dusk-bream': {
    px: 84, aspect: 0.45, noBarbels: true,
    back: '#5A4F3A', side: '#C9B07A', belly: '#EFE3C8', fin: '#6A5A44', iris: '#D8C27A',
    pattern: { type: 'scales', rows: 6, cols: 12, color: '#8A7650', alpha: 0.35 },
  },
  'moss-tench': {
    px: 90, aspect: 0.34, roundedAll: true, noBarbels: true,
    back: '#2F4A26', side: '#6E8F3A', belly: '#C9C27A', fin: '#2F4A26', iris: '#E5533D',
    pattern: { type: 'scales', rows: 8, cols: 16, color: '#1F341A', alpha: 0.20 },
    extraSheen: { from: '#C9E07A', to: '#6E8F3A', alpha: 0.14 },
  },
  'reedline-pike': {
    back: '#3F5A2E', side: '#7E9A4A', belly: '#F0EBD2', fin: '#B8943A', iris: '#E8C04A',
    pattern: { type: 'spots', count: 28, rMin: 2.0, rMax: 3.6, color: '#E8E2B0', alpha: 0.70, bean: true, region: 'all' },
    finBlotches: '#2E4020',
  },
  'marsh-bass': {
    back: '#3E5A2A', side: '#9CB06A', belly: '#F2EFD8', fin: '#6E7F3A', iris: '#C9483A',
    pattern: { type: 'dark-band', color: '#2A3A1E', alpha: 0.70 },
  },
  'copper-carp': {
    back: '#6A4A22', side: '#C98A3A', belly: '#F2D9A0', fin: '#A0602A', iris: '#F2C14E',
    pattern: { type: 'scales', rows: 6, cols: 12, color: '#7A4E1E', highlight: '#F6C77A', alpha: 0.45 },
    extraSheen: { from: '#FFD08A', to: '#C98A3A', alpha: 0.16 },
  },
  'whiskered-mudcat': {
    back: '#3A3F44', side: '#6E747A', belly: '#D8D4C8', fin: '#4A4F54', iris: '#C9B07A',
    pattern: { type: 'mottled', count: 14, color: '#2A2E33', alpha: 0.42 },
    darkBarbels: true,
  },
  'willow-eel': {
    back: '#3A4A2A', side: '#7A8A4A', belly: '#D8D0A0', fin: '#4A5A34', iris: '#E0C04A',
    pattern: { type: 'sheen', from: '#D8E2A8', to: '#7A8A4A', alpha: 0.14 },
  },
  'ghost-koi': {
    px: 100, longPec: true, dawnGlow: true,
    back: '#F4F1EA', side: '#F4F1EA', belly: '#F8F6F0', fin: '#F4ECE0', finAlpha: 0.70, iris: '#2B2B35',
    pattern: { type: 'patches', color: '#F2732E', count: 5, darkColor: '#2B2B35', darkCount: 2 },
  },
  'old-gilt-jaw': {
    px: 200, aspect: 0.38, frayedFins: true, scar: true, goldGlow: true, longBarbels: true,
    back: '#7A5A1E', side: '#E0A030', belly: '#FFE7A3', fin: '#C98A2A', iris: '#FFF1D0',
    pattern: { type: 'scales', rows: 7, cols: 15, color: '#9C6B12', highlight: '#FFE7A3', alpha: 0.50 },
    mossBlobs: { count: 4, color: '#5E7F45' },
  },
  'ice-smelt': {
    px: 34, bodyAlpha: 0.85,
    back: '#5A7A8A', side: '#D8E8F0', belly: '#F4F8FA', fin: '#C8D8E0', finAlpha: 0.50, iris: '#2B2B35',
    pattern: { type: 'stripe', yFrac: 0.0, thick: 0.16, color: '#9FE8FF', alpha: 0.80 },
    glowDots: { count: 6, color: '#9FFFFF', line: true },
  },
  'frost-perch': {
    px: 52,
    back: '#3E5A4A', side: '#C9C27A', belly: '#F2EEDA', fin: '#E2763A', iris: '#E8C04A',
    pattern: { type: 'bars', count: 6, color: '#2A3A2E', alpha: 0.58 },
    extraSheen: { from: '#E8F8FF', to: '#C9C27A', alpha: 0.14 },
  },
  'glass-cisco': {
    px: 60,
    back: '#3A5A7A', side: '#D8E2EC', belly: '#F4F6F8', fin: '#B8C8D8', finAlpha: 0.55, iris: '#C9D3E6',
    pattern: { type: 'sheen', from: '#E8F0FF', to: '#B8D4E8', alpha: 0.25 },
  },
  'frost-char': {
    px: 84, whiteLeadingEdge: true,
    back: '#2F3F4A', side: '#7A8A8A', belly: '#F2763A', fin: '#E5533D', iris: '#E8C04A',
    pattern: { type: 'spots', count: 18, rMin: 1.5, rMax: 3.0, color: '#F4D8C8', region: 'all', alpha: 0.80 },
  },
  'deepwater-sculpin': {
    px: 38,
    back: '#6A6A7A', side: '#A8A8B8', belly: '#E8E8F0', fin: '#8A8A9A', iris: '#C9D3E6',
    pattern: { type: 'mottled', count: 10, color: '#4A4A5A', alpha: 0.50 },
  },
  'ice-pike': {
    px: 120,
    back: '#4A6A6A', side: '#9AB8B0', belly: '#F0F4F2', fin: '#A8B898', iris: '#E8C04A',
    pattern: { type: 'spots', count: 28, rMin: 2.0, rMax: 3.5, color: '#E8F4EC', alpha: 0.72, bean: true, region: 'all' },
    extraSheen: { from: '#E8F8FF', to: '#9AB8B0', alpha: 0.14 },
  },
  'aurora-whitefish': {
    px: 74, smallMouth: true,
    back: '#4A6A7A', side: '#D8E4EC', belly: '#F4F8FA', fin: '#A8C0CC', iris: '#C9D3E6',
    pattern: { type: 'sheen', from: '#7FFFD0', to: '#9FA8FF', alpha: 0.26, shifting: true },
  },
  'ribbon-burbot': {
    px: 110, chinBarbel: true,
    back: '#4A422E', side: '#8A8A5A', belly: '#D8D4B8', fin: '#5A5A3A', iris: '#C9B07A',
    pattern: { type: 'mottled', count: 16, color: '#2E2E1E', alpha: 0.55 },
  },
  'glacier-laker': {
    px: 120, deeplyForked: true, whiteLeadingEdge: true,
    back: '#3A4A44', side: '#8A9A90', belly: '#E8ECE8', fin: '#C9783A', iris: '#E8C04A',
    pattern: { type: 'spots', count: 50, rMin: 1.3, rMax: 2.6, color: '#E8F0E8', region: 'all', headSpots: true, alpha: 0.80 },
  },
  'starlit-grayling': {
    px: 76, nightGlow: true, sailDots: 10,
    back: '#2A3A5A', side: '#8A9AC8', belly: '#E8ECF8', fin: '#9A7BFF', iris: '#C9D3E6',
    pattern: { type: 'sheen', from: '#9A7BFF', to: '#D4DCFF', alpha: 0.18 },
  },
  'midnight-muskie': {
    px: 170,
    back: '#2F3F3A', side: '#7A8A6A', belly: '#E8E8D8', fin: '#8A6A3A', iris: '#E8C04A',
    pattern: { type: 'bars', count: 12, color: '#1E2A24', alpha: 0.62 },
  },
  'aurora-lanternjaw': {
    auroraCycle: true,
    back: '#1A2440', side: '#2A3A64', belly: '#3A4A7A', fin: '#24345F', iris: '#7FFFD0',
    pattern: { type: 'glowdots', count: 14, color: '#7FFFD0' },
  },
};
