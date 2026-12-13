// The stage camera: eases toward the float or the fight, never shakes in photos.
import { clamp, lerp } from '../core/math-kit.js';

export function createStageCamera() {
  let zoom = 1;
  let cx = 480;
  let cy = 332;
  let shake = 0;
  return {
    update(dt, focus, wantZoom, reduceMotion) {
      const k = 1 - Math.exp(-2.2 * dt);
      zoom = lerp(zoom, wantZoom, k);
      cx = lerp(cx, focus.x, k);
      cy = lerp(cy, focus.y, k);
      shake = Math.max(0, shake - dt * 3);
      this._reduce = reduceMotion;
    },
    addShake(amount) { shake = Math.min(1, shake + amount); },
    apply(ctx, animTime) {
      const z = zoom;
      const halfW = 480 / z;
      const halfH = 332 / z;
      const ccx = clamp(cx, halfW, 960 - halfW);
      const ccy = clamp(cy, halfH, 664 - halfH);
      let sx = 0;
      let sy = 0;
      if (shake > 0 && !this._reduce) {
        sx = Math.sin(animTime * 71) * 4 * shake;
        sy = Math.cos(animTime * 83) * 3 * shake;
      }
      ctx.translate(480 + sx, 332 + sy);
      ctx.scale(z, z);
      ctx.translate(-ccx, -ccy);
    },
    get zoom() { return zoom; },
    reset() { zoom = 1; cx = 480; cy = 332; shake = 0; },
  };
}
