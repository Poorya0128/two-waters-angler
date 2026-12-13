// Offscreen cache for painted layers that change slowly.
export function createLayerCache() {
  const layers = new Map();
  return {
    get(key, w, h, painter) {
      const hit = layers.get(key);
      if (hit && hit.w === w && hit.h === h) return hit.canvas;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      painter(ctx, w, h);
      layers.set(key, { canvas, w, h });
      if (layers.size > 24) {
        const first = layers.keys().next().value;
        layers.delete(first);
      }
      return canvas;
    },
    clear() { layers.clear(); },
  };
}
