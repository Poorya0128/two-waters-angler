// Small hand-drawn SVG icons as markup strings; every icon names a real game thing.
const PATHS = {
  coin: '<circle cx="12" cy="12" r="9" fill="#F5C542" stroke="#9C6B12" stroke-width="2"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#FFE7A3" stroke-width="2"/>',
  book: '<path d="M12 5 C9 3 5 3 3 4 L3 19 C5 18 9 18 12 20 C15 18 19 18 21 19 L21 4 C19 3 15 3 12 5 Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 5 L12 20" stroke="currentColor" stroke-width="2"/>',
  compass: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 8.5 L13 13 L8.5 15.5 L11 11 Z" fill="currentColor"/>',
  menu: '<path d="M4 7 H20 M4 12 H20 M4 17 H20" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  fish: '<path d="M3 12 C7 6 13 4 18 7 L21 4 L20 12 L21 20 L18 17 C13 20 7 18 3 12 Z" fill="currentColor"/><circle cx="8" cy="11" r="1.4" fill="#121A2A"/>',
  hook: '<path d="M14 3 L14 13 C14 17 11 20 8 20 C5 20 3.5 18 3.5 15.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M14 3 L11 6 M14 3 L17 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  sun: '<circle cx="12" cy="12" r="5" fill="#F5C542"/><path d="M12 2 V5 M12 19 V22 M2 12 H5 M19 12 H22 M4.5 4.5 L6.5 6.5 M17.5 17.5 L19.5 19.5 M19.5 4.5 L17.5 6.5 M6.5 17.5 L4.5 19.5" stroke="#F5C542" stroke-width="2" stroke-linecap="round"/>',
  breeze: '<path d="M3 8 H14 C17 8 17 4.5 14.5 4.5 M3 13 H18 C21 13 21 17 18 17 M3 18 H11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  drizzle: '<path d="M7 15 C4 15 3 12 4.5 10 C5 7 8 5.5 10.5 6.5 C13 5 17 6.5 17.5 9.5 C19.5 10.5 19 15 16.5 15 Z" fill="currentColor" opacity="0.85"/><path d="M8 18 L7 21 M13 18 L12 21 M18 18 L17 21" stroke="#7EC8F2" stroke-width="2" stroke-linecap="round"/>',
  fog: '<path d="M4 8 H20 M6 12 H22 M3 16 H18 M7 20 H21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>',
  storm: '<path d="M7 13 C4 13 3 10 4.5 8 C5 5 8 3.5 10.5 4.5 C13 3 17 4.5 17.5 7.5 C19.5 8.5 19 13 16.5 13 Z" fill="currentColor" opacity="0.9"/><path d="M12.5 13 L9.5 19 H12 L10.5 23 L16 16.5 H13.2 L15 13 Z" fill="#F5C542"/>',
  snow: '<path d="M12 3 V21 M4.2 7.5 L19.8 16.5 M19.8 7.5 L4.2 16.5 M12 3 L9.5 5.5 M12 3 L14.5 5.5 M12 21 L9.5 18.5 M12 21 L14.5 18.5" stroke="#BFE6F7" stroke-width="2" stroke-linecap="round"/>',
  clear: '<circle cx="12" cy="12" r="5" fill="#F5C542"/><path d="M12 2 V5 M12 19 V22 M2 12 H5 M19 12 H22 M4.5 4.5 L6.5 6.5 M17.5 17.5 L19.5 19.5 M19.5 4.5 L17.5 6.5 M6.5 17.5 L4.5 19.5" stroke="#F5C542" stroke-width="2" stroke-linecap="round"/>',
  lock: '<rect x="5" y="10" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10 V7 C8 4.5 10 3 12 3 C14 3 16 4.5 16 7 V10" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="15" r="2" fill="#121A2A"/>',
  check: '<path d="M4 12.5 L9.5 18 L20 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
  star: '<path d="M12 3 L14.7 9.2 L21.5 9.8 L16.3 14.2 L17.9 20.8 L12 17.2 L6.1 20.8 L7.7 14.2 L2.5 9.8 L9.3 9.2 Z" fill="currentColor"/>',
  mouse: '<rect x="3" y="2" width="12" height="20" rx="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 2 L9 10 L3 10 C3 5.5 5.5 2 9 2 Z" fill="currentColor"/>',
  rod: '<path d="M4 20 C9 12 15 6 21 3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M21 3 L21 13" stroke="currentColor" stroke-width="1.6"/><circle cx="21" cy="15" r="2" fill="#E8443A"/>',
  reel: '<circle cx="11" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="11" cy="12" r="2.4" fill="currentColor"/><path d="M16 17 L20 21" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="20.5" cy="21.5" r="1.8" fill="currentColor"/>',
  line: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M5 9 C9 12 15 12 19 9 M5 15 C9 12 15 12 19 15" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  lure: '<path d="M6 5 C11 4 16 8 17 13 C13 17 8 17 5 14 C3.5 11 4 7 6 5 Z" fill="currentColor"/><path d="M14 15 C14 18 12 20 10 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  float: '<path d="M12 3 L12 9" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M7 13 C7 9.5 17 9.5 17 13 L17 14 L7 14 Z" fill="#E8443A"/><path d="M7 14 L17 14 C17 18 7 18 7 14 Z" fill="#F4F1EA"/>',
  pass: '<rect x="3" y="7" width="18" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M3 12 H21" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3 3"/>',
  heart: '<path d="M12 20 C6 16 3.5 12.5 3.5 9 C3.5 6 5.8 4 8.5 4 C10 4 11.3 4.8 12 6 C12.7 4.8 14 4 15.5 4 C18.2 4 20.5 6 20.5 9 C20.5 12.5 18 16 12 20 Z" fill="currentColor"/>',
  back: '<path d="M15 4 L7 12 L15 20" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>',
  close: '<path d="M5 5 L19 19 M19 5 L5 19" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>',
  pause: '<path d="M8 5 V19 M16 5 V19" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>',
  play: '<path d="M7 4 L20 12 L7 20 Z" fill="currentColor"/>',
  aurora: '<path d="M3 18 C7 8 10 14 13 6 C15 12 18 8 21 5" fill="none" stroke="#5CFFB0" stroke-width="2.6" stroke-linecap="round"/><path d="M3 21 C8 13 12 18 16 11" fill="none" stroke="#3FD6E0" stroke-width="2.2" stroke-linecap="round"/>',
};

export function icon(name, size = 20) {
  const body = PATHS[name] || PATHS.fish;
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
}

export function squiggle(width = 72, color = '#E0A030') {
  return `<svg class="squiggle" width="${width}" height="6" viewBox="0 0 ${width} 6" aria-hidden="true"><path d="M1 3 Q ${width * 0.25} 0 ${width * 0.5} 3 T ${width - 1} 3" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round"/></svg>`;
}
