// Paints the stage in one fixed order; game systems plug in through hooks.
import { paletteAt } from './palette-clock.js';
import { paintSky, paintAurora } from './sky-painter.js';
import { paintCelestial, paintReflection } from './celestial-painter.js';
import { paintUnderwaterBody, paintRays, paintFloor } from './underwater-painter.js';
import { paintSurface, paintDepthTicks, paintZoneLabels } from './water-surface.js';
import {
  paintWillowFar, paintWillowBank, paintDock, paintReedsAndPads,
} from './landscape-willow.js';
import { paintFrostFar, paintFrostBank, paintIceSheet } from './landscape-frostlight.js';
import { paintWeather } from './weather-layer.js';
import { paintPostGrade } from './post-grade.js';
import { clamp } from '../core/math-kit.js';

export function composeScene(ctx, view, hooks = {}) {
  const water = view.water;
  const pal = paletteAt(view.minute, water.id, view.weather);
  view.palette = pal;
  const auroraStrength = view.aurora && pal.light < 0.55
    ? clamp((0.55 - pal.light) / 0.25, 0, 1) : 0;

  paintSky(ctx, pal, view);
  if (auroraStrength > 0) paintAurora(ctx, view, auroraStrength);
  const body = paintCelestial(ctx, pal, view);
  if (water.id === 'willow') paintWillowFar(ctx, pal, view);
  else paintFrostFar(ctx, pal, view);

  paintUnderwaterBody(ctx, water, pal);
  paintRays(ctx, water, pal, view);
  if (hooks.ambientFish) hooks.ambientFish(ctx, pal);
  paintFloor(ctx, water, pal, view);
  paintReflection(ctx, pal, view, body);
  if (auroraStrength > 0 && water.id === 'willow') {
    ctx.save();
    ctx.globalAlpha = 0.16 * auroraStrength;
    ctx.translate(0, 560);
    ctx.scale(1, -1);
    paintAurora(ctx, view, auroraStrength);
    ctx.restore();
  }
  paintSurface(ctx, water, pal, view);
  if (water.id === 'frostlight') paintIceSheet(ctx, water, pal, view);
  if (water.id === 'willow') {
    paintWillowBank(ctx, pal, view);
    paintDock(ctx, pal, view);
    paintReedsAndPads(ctx, pal, view);
  } else {
    paintFrostBank(ctx, pal, view);
  }
  if (hooks.actors) hooks.actors(ctx, pal);
  if (hooks.lineAndFloat) hooks.lineAndFloat(ctx, pal);
  if (hooks.fightFish) hooks.fightFish(ctx, pal);
  if (hooks.particles) hooks.particles(ctx, pal);
  paintWeather(ctx, pal, view);
  if (hooks.aim) hooks.aim(ctx, pal);
  paintDepthTicks(ctx, pal);
  paintZoneLabels(ctx, water, pal);
  paintPostGrade(ctx, pal, view);
  return pal;
}
