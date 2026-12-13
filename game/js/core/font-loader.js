// Waits for the five local font faces before the first frame is drawn.
const FACES = [
  '500 16px "WW Condensed"',
  '600 16px "WW Condensed"',
  '800 16px "WW Condensed"',
  '16px "WW Serif"',
  'italic 16px "WW Serif"',
];

export async function loadFonts() {
  const results = await Promise.race([
    Promise.all(FACES.map(async (face) => {
      try {
        const loaded = await document.fonts.load(face);
        if (!loaded || loaded.length < 1) {
          console.warn(`WRENWATER font face missing: ${face}`);
          return false;
        }
        return true;
      } catch (err) {
        console.warn(`WRENWATER font face failed: ${face}`);
        return false;
      }
    })),
    new Promise((resolve) => setTimeout(() => resolve(FACES.map(() => false)), 4000)),
  ]);
  return results.every(Boolean);
}

export function canvasFont(family, weight, sizePx, italic = false) {
  if (family === 'serif') {
    if (weight !== 400) throw new Error(`WW Serif only has weight 400, got ${weight}`);
    return `${italic ? 'italic ' : ''}400 ${sizePx}px "WW Serif", Georgia, serif`;
  }
  if (family === 'condensed') {
    if (![500, 600, 800].includes(weight)) throw new Error(`WW Condensed has no weight ${weight}`);
    return `${weight} ${sizePx}px "WW Condensed", "Arial Narrow", sans-serif`;
  }
  throw new Error(`unknown font family ${family}`);
}
