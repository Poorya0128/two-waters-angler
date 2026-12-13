// Master painting order of the stage (§3.18) with offscreen layer caching (§6.6).
import { paletteAt } from './palette-clock.js';
import { paintSkyGradient, paintStars, paintClouds, paintAurora, auroraStrengthAt } from './sky-painter.js';
import { paintCelestial, paintReflectionBand, paintGlitterPath } from './celestial-painter.js';
import {
  paintUnderwaterBody, paintRays, paintCaustics, paintFloor,
  paintUnderwaterPlantsAndProps, paintMotes, paintDepthHaze,
} from './underwater-painter.js';
import { paintSurface } from './water-surface.js';
import { paintWillowFar, paintWillowMid, paintWillowNearTrees, paintReedsAndPads, paintDock } from './landscape-willow.js';
import { paintFrostFar, paintFrostMid, paintFrostNear, paintFrostIce, paintFrostForeground } from './landscape-frostlight.js';
import { paintWeather, paintFogBands } from './weather-layer.js';
import { paintPostGrade } from './post-grade.js';
import { createLayerCache } from './layer-cache.js';

const layerCache = createLayerCache();

function drawCached(ctx, key, painter) {
  const canvas = layerCache.get(key, 960, 300, painter);
  ctx.drawImage(canvas, 0, 0);
}

export function composeScene(ctx, view, hooks = {}) {
  const water = view.water;
  const pal = paletteAt(view.minute, water.id, view.weather);
  view.palette = pal;
  const auroraStrength = water.id === 'frostlight' ? auroraStrengthAt(view.minute, view.aurora) : 0;
  const min5 = Math.floor(view.minute / 5) * 5;
  const aKey = auroraStrength.toFixed(1);
  const kKey = (view.pixelScale || 1).toFixed(2);
  const baseKey = `${water.id}|${view.weather}|${min5}|${aKey}|${kKey}`;

  // 1. Sky gradient (cached)
  drawCached(ctx, `sky|${baseKey}`, (c) => paintSkyGradient(c, pal));
  // 2. Stars
  paintStars(ctx, pal, view);
  // 3. Sun or moon
  const body = paintCelestial(ctx, pal, view);
  // 4. Far clouds
  paintClouds(ctx, pal, view, 'far');
  // 5. Far land layer (cached)
  drawCached(ctx, `far|${baseKey}`, (c) => {
    if (water.id === 'willow') paintWillowFar(c, pal, view);
    else paintFrostFar(c, pal, view);
  });
  // 6. Near clouds
  paintClouds(ctx, pal, view, 'near');
  // 7. Aurora (after clouds)
  if (auroraStrength > 0) paintAurora(ctx, view, auroraStrength);
  // 8. Mid land layer (cached)
  drawCached(ctx, `mid|${baseKey}`, (c) => {
    if (water.id === 'willow') paintWillowMid(c, pal, view);
    else paintFrostMid(c, pal, view);
  });
  // 9. Near land above water
  if (water.id === 'willow') paintWillowNearTrees(ctx, pal, view);
  else paintFrostNear(ctx, pal, view);

  // 10-17. Underwater world
  paintUnderwaterBody(ctx, water, pal);
  paintRays(ctx, water, pal, view);
  paintCaustics(ctx, water, pal, view);
  paintFloor(ctx, water, pal, view);
  paintUnderwaterPlantsAndProps(ctx, water, pal, view);
  if (hooks.ambientFish) hooks.ambientFish(ctx, pal);
  paintMotes(ctx, water, view);
  paintDepthHaze(ctx, water, pal);

  // 18-19. Reflection band & glitter path over top of water
  paintReflectionBand(ctx, water, pal);
  paintGlitterPath(ctx, pal, view, body);

  // 20. Active fish (approaching, biting, hooked), lure, underwater line
  if (hooks.underwaterActive) hooks.underwaterActive(ctx, pal);

  // 21-22. Surface wave line, lily pads, above-water reeds, float, aim ring
  paintSurface(ctx, water, pal, view);
  if (water.id === 'willow') paintReedsAndPads(ctx, pal, view);
  if (hooks.surfaceMarks) hooks.surfaceMarks(ctx, pal);

  // 23. Fog bands
  paintFogBands(ctx, pal, view);

  // 24. Ice slab and holes (Frostlight)
  if (water.id === 'frostlight') paintFrostIce(ctx, water, pal, view);

  // 25. Foreground: dock / hut, Biscuit, Wren
  if (water.id === 'willow') paintDock(ctx, pal, view);
  else paintFrostForeground(ctx, pal, view);
  if (hooks.actors) hooks.actors(ctx, pal);

  // 26. Line above water
  if (hooks.aboveLine) hooks.aboveLine(ctx, pal);

  // 27. Leaping / landing / landed fish
  if (hooks.airFish) hooks.airFish(ctx, pal);

  // 28. Weather (rain/snow clipped above water!) & lightning
  paintWeather(ctx, pal, view);

  // 29. Particles & take mark
  if (hooks.particles) hooks.particles(ctx, pal);
  if (hooks.takeMark) hooks.takeMark(ctx, pal);

  // 30. Grade, vignette and grain
  paintPostGrade(ctx, pal, view);
  return pal;
}
