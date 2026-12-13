// Fits the fixed 1280x800 screen to the window and converts pointer coordinates.
export const SCREEN_W = 1280;
export const SCREEN_H = 800;

export function fitScreen(screenEl, canvases) {
  const scale = Math.min(window.innerWidth / SCREEN_W, window.innerHeight / SCREEN_H);
  screenEl.style.transform = `translate(-50%, -50%) scale(${scale})`;
  const k = Math.min(2.5, scale * (window.devicePixelRatio || 1));
  for (const canvas of canvases) {
    const w = Math.round(SCREEN_W * k);
    const h = Math.round(SCREEN_H * k);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }
  return { scale, k };
}

export function pointerToLogical(screenEl, clientX, clientY) {
  const rect = screenEl.getBoundingClientRect();
  return {
    x: (clientX - rect.left) * SCREEN_W / rect.width,
    y: (clientY - rect.top) * SCREEN_H / rect.height,
  };
}
