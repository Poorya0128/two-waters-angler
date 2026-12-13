// Small maths helpers shared by rules and painters.
export function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
export function lerp(a, b, t) { return a + (b - a) * t; }
export function invLerp(a, b, v) { return b === a ? 0 : clamp((v - a) / (b - a), 0, 1); }
export function smoothstep(t) { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); }
export function easeOutCubic(t) { const x = clamp(t, 0, 1); return 1 - Math.pow(1 - x, 3); }
export function easeOutBack(t) {
  const x = clamp(t, 0, 1);
  const c = 1.70158;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
}
export function quadPoint(a, c, b, t) {
  const u = 1 - t;
  return {
    x: u * u * a.x + 2 * u * t * c.x + t * t * b.x,
    y: u * u * a.y + 2 * u * t * c.y + t * t * b.y,
  };
}
export function catmullRomToBezier(points) {
  const segments = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    segments.push({
      from: p1,
      c1: { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 },
      c2: { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 },
      to: p2,
    });
  }
  return segments;
}
export function twoBoneElbow(shoulder, hand, upper, fore, downSide = 1) {
  const dx = hand.x - shoulder.x;
  const dy = hand.y - shoulder.y;
  const dist = Math.hypot(dx, dy) || 0.0001;
  const d = Math.min(dist, upper + fore - 0.001);
  const a = (upper * upper - fore * fore + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, upper * upper - a * a));
  const ux = dx / dist;
  const uy = dy / dist;
  const midX = shoulder.x + ux * a;
  const midY = shoulder.y + uy * a;
  // Perpendicular candidates; choose the one pointing down (larger y) by default.
  const c1 = { x: midX - uy * h, y: midY + ux * h };
  const c2 = { x: midX + uy * h, y: midY - ux * h };
  if (downSide >= 0) return c1.y >= c2.y ? c1 : c2;
  return c1.y <= c2.y ? c1 : c2;
}
export function dist2d(a, b) { return Math.hypot(b.x - a.x, b.y - a.y); }
