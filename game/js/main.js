// WRENWATER entry point: wires every system together and runs the loop.
import { fitScreen } from './core/screen-scaler.js';
import { loadFonts } from './core/font-loader.js';
import { createGameLoop } from './core/game-loop.js';
import { createEventBus } from './core/event-bus.js';
import { createInputRouter, emptyFrame } from './core/input-router.js';
import { advanceClock, periodAt, DAY_END } from './core/game-clock.js';
import { clamp } from './core/math-kit.js';
import { waterById, distToX, depthToY, WY } from './data/waters.js';
import { tackleById, tackleOfKind } from './data/tackle-catalog.js';
import { HEADLINES, TOASTS, fillText } from './data/ui-text.js';
import { createGameState } from './state/game-state.js';
import { createFishingSession } from './fishing/fishing-session.js';
import { createFloatReader } from './fishing/float-reader.js';
import { drawLineAndFloat } from './fishing/line-rig.js';
import { createDemoAngler } from './fishing/demo-angler.js';
import { buyItem, equipItem } from './economy/tackle-locker.js';
import { composeScene } from './world/scene-composer.js';
import { paintValleyMap } from './world/valley-map-painter.js';
import { paintShopInterior } from './world/shop-interior-painter.js';
import { createStageCamera } from './world/stage-camera.js';
import { createParticles } from './world/particle-layer.js';
import { drawWren, rodGeometry } from './characters/wren-angler.js';
import { drawBiscuit } from './characters/biscuit-cat.js';
import { drawOttilie } from './characters/ottilie-otter.js';
import { drawFish, fishBounds, fishLengthPx } from './fish/fish-painter.js';
import { SPECIES, speciesById } from './data/species-roster.js';
import { canvasFont } from './core/font-loader.js';
import { createAmbientSchool } from './fish/ambient-school.js';
import { createSoundEngine } from './audio/sound-engine.js';
import { createTopBar } from './ui/hud-topbar.js';
import { createBottomBar } from './ui/bottom-bar.js';
import { createJournal } from './ui/journal-sidebar.js';
import { createHeadline } from './ui/headline-ribbon.js';
import { createPowerMeter } from './ui/power-meter.js';
import { createCatchCard } from './ui/catch-card.js';
import { createToastStack } from './ui/toast-stack.js';
import { createAnnouncer } from './ui/live-announcer.js';
import { createTitleScreen } from './ui/title-screen.js';
import { createValleyMap } from './ui/valley-map.js';
import { createTackleShop } from './ui/tackle-shop.js';
import { createLedgerView } from './ui/day-ledger-view.js';
import { createAlmanac } from './ui/almanac-overlay.js';
import { createPause, createSettings, createHowTo } from './ui/overlays.js';
import {
  buildPostcard, buildLedgerDay, buildShopDay, buildFrostlightDay,
} from './photo/photo-states.js';

const params = new URLSearchParams(location.search);
const photo = params.get('photo');
const fresh = params.has('fresh') || Boolean(photo);
const seed = Number(params.get('seed') || (fresh ? 20261213 : Math.floor(Math.random() * 1e9)));
const timescale = clamp(Number(params.get('timescale') || 1), 1, 60);
const demoMode = params.get('demo') === '1';

const screenEl = document.getElementById('screen');
const worldCanvas = document.getElementById('world-canvas');
const fxCanvas = document.getElementById('fx-canvas');
const $ = (id) => document.getElementById(id);
let pixelScale = 1;
function refit() {
  pixelScale = fitScreen(screenEl, [worldCanvas, fxCanvas]).k;
}
window.addEventListener('resize', refit);
refit();

const bus = createEventBus();
const game = createGameState({
  fresh,
  seed,
  unlockAll: params.get('unlock') === 'all',
  allowSave: !photo,
});
if (params.get('water') && game.state.unlockedWaters.includes(params.get('water'))) {
  game.state.waterId = params.get('water');
}
if (params.get('minute')) game.setClock(Number(params.get('minute')));
if (params.get('weather')) game.setWeather(game.state.waterId, params.get('weather'));

const session = createFishingSession({ bus, rng: game.rng, getState: () => game });
const reader = createFloatReader();
const particles = createParticles();
const camera = createStageCamera();
const sound = createSoundEngine(() => game.state.settings);
let school = createAmbientSchool(game.water, seed);

let screen = 'title';
let overlay = null;
let animTime = 0;
let endDayArmed = false;
let lastCatchResult = null;
let idleTime = 0;
let lastPointer = { x: 480, y: 344 };
let demo = demoMode ? createDemoAngler(session, game.rng) : null;
let demoActive = demoMode;
const consoleErrors = [];
window.addEventListener('error', (ev) => consoleErrors.push(String(ev.message)));

const toasts = createToastStack($('toast-stack'));
const headline = createHeadline($('headline-ribbon'));
const powerMeter = createPowerMeter($('power-meter'));
const announcer = createAnnouncer($('live-announcer'));
const journal = createJournal({
  waterNowEl: $('journal-water-now'),
  onLineEl: $('journal-on-the-line'),
  floatHandEl: $('journal-float-hand'),
  creelEl: $('journal-creel'),
});
const catchCard = createCatchCard($('catch-card'), {
  continueCard() {
    if (session.phase === 'card') {
      session.update(0, { ...emptyFrame(), pressed: new Set(['primary']) });
    }
  },
});

function setScreen(next) {
  screen = next;
  game.state.screen = next;
  $('fishing-frame').hidden = next !== 'fishing';
  titleScreen.hide();
  valleyMap.hide();
  tackleShop.hide();
  ledgerView.hide();
  if (next === 'title') titleScreen.show(game);
  if (next === 'map') valleyMap.show(game);
  if (next === 'shop') tackleShop.show(game, shopTab);
  if (next === 'ledger') ledgerView.show(game);
  updateAmbience();
  game.save();
}
let shopTab = null;
function openShop(tab) {
  shopTab = tab || null;
  setScreen('shop');
}
function openOverlay(name) {
  overlay = name;
  almanac.hide(); pause.hide(); settings.hide(); howTo.hide();
  if (name === 'almanac') almanac.show(game);
  if (name === 'pause') pause.show(game);
  if (name === 'settings') settings.show(game);
  if (name === 'howto') howTo.show();
}
function closeOverlay() {
  overlay = null;
  almanac.hide(); pause.hide(); settings.hide(); howTo.hide();
}
function endDay() {
  if (session.phase === 'fighting' || session.phase === 'take') {
    toasts.push(TOASTS.finishFish, 'warning');
    return;
  }
  game.endDay();
  sound.play('page');
  setScreen('ledger');
}
function sleep() {
  game.nextDay();
  session.resetToReady();
  journal.invalidate();
  school = createAmbientSchool(game.water, seed + game.state.day);
  setScreen('map');
  announcer.say(`Day ${game.state.day}. Choose a water.`);
}

const titleScreen = createTitleScreen($('title-screen'), {
  hasSave: () => game.resumed,
  continueGame() { sound.unlock(seed); setScreen('map'); },
  newGame() {
    sound.unlock(seed);
    game.reset();
    session.resetToReady();
    journal.invalidate();
    setScreen('map');
  },
  openHowTo: () => openOverlay('howto'),
  openSettings: () => openOverlay('settings'),
});
const valleyMap = createValleyMap($('valley-map-screen'), {
  fishAt(waterId) {
    game.travelTo(waterId);
    session.resetToReady();
    journal.invalidate();
    school = createAmbientSchool(game.water, seed + game.state.day);
    setScreen('fishing');
  },
  openShop,
  openAlmanac: () => openOverlay('almanac'),
  endDay,
});
const tackleShop = createTackleShop($('tackle-shop-screen'), {
  buy(itemId) {
    const result = buyItem(game.state, itemId);
    if (result.ok) {
      sound.play('buy');
      session.defaultDepthForLure();
      journal.invalidate();
      game.save();
    }
    return result;
  },
  equip(itemId) {
    const result = equipItem(game.state, itemId);
    if (result.ok) {
      sound.play('uiClick');
      session.defaultDepthForLure();
      journal.invalidate();
      game.save();
    }
    return result;
  },
  closeShop() { setScreen('fishing'); },
});
const ledgerView = createLedgerView($('day-ledger-screen'), {
  sleep,
  openShop,
});
const almanac = createAlmanac($('almanac-overlay'), { close: closeOverlay });
const pause = createPause($('pause-overlay'), {
  resume: closeOverlay,
  howto: () => openOverlay('howto'),
  settings: () => openOverlay('settings'),
  map() { closeOverlay(); setScreen('map'); },
  title() { closeOverlay(); game.save(); setScreen('title'); },
});
const settings = createSettings($('settings-overlay'), {
  close: closeOverlay,
  changed() {
    sound.refreshVolumes();
    applySettings();
    game.save();
  },
});
const howTo = createHowTo($('how-to-fish-overlay'), { close: closeOverlay });
const topBar = createTopBar($('top-bar'), {
  openAlmanac: () => openOverlay('almanac'),
  openMap: () => setScreen('map'),
});
const bottomBar = createBottomBar({
  hintsEl: $('control-hints'),
  chipsEl: $('loadout-chips'),
  stripEl: $('content-strip'),
}, { openShop });

function applySettings() {
  screenEl.classList.toggle('reduce-motion', game.state.settings.reduceMotion);
}
applySettings();

function updateAmbience() {
  if (!sound.started) return;
  if (screen === 'shop') sound.setScene('shop');
  else if (game.weather === 'storm') sound.setScene('storm');
  else if (game.weather === 'drizzle') sound.setScene('rain');
  else if (game.state.waterId === 'frostlight') sound.setScene('ice');
  else sound.setScene(periodAt(game.state.minute) === 'night' ? 'lake-night' : 'lake-day');
}

// Bus events: sound, toasts, particles, bookkeeping.
bus.on('cast', () => { sound.play('cast'); game.recordCast(); });
bus.on('perfect-cast', () => { toasts.push(TOASTS.perfectCast, 'good'); });
bus.on('cast-landed', () => {
  sound.play('splash');
  particles.splash(session.castX, WY + 64, 1);
  reader.reset();
});
bus.on('interested', () => announcer.say('Something is interested. Watch the float.'));
bus.on('tap', () => sound.play('tap'));
bus.on('take', ({ species }) => {
  sound.play('take');
  announcer.say(`Take! ${species.name} has it. Strike now.`);
});
bus.on('too-soon', () => { toasts.push(TOASTS.tooSoon, 'warning'); sound.play('thrown'); });
bus.on('missed', () => { toasts.push(TOASTS.missed, 'warning'); sound.play('thrown'); });
bus.on('hooked', ({ clean }) => {
  sound.play(clean ? 'cleanHook' : 'hook');
  if (clean) toasts.push(TOASTS.cleanHook, 'good');
  particles.splash(session.castX, WY + 64, 1.3);
});
bus.on('landed', () => {
  sound.play('landed');
  particles.splash(210, WY + 64, 1.6);
  particles.sparkles(210, WY + 30, 18);
  if (!game.state.settings.reduceMotion) camera.addShake(0.35);
});
bus.on('show-card', () => {
  const fight = session.fight;
  lastCatchResult = game.recordLandedCatch({
    speciesId: session.fish.id,
    weightLb: session.weightLb,
    clean: session.cleanHook,
    perfect: fight ? fight.perfectAlive : false,
    zoneId: session.zone.id,
    handId: session.fish.handId,
  });
  catchCard.show(game, session, lastCatchResult);
  journal.invalidate();
  sound.play('stamp');
  if (lastCatchResult.entry.newSpecies) {
    toasts.push(TOASTS.newSpecies, 'good');
    announcer.say(`New species: ${session.fish.name}.`);
  }
  particles.coinFlight(730, 200, 1120, 560, 9);
  window.setTimeout(() => sound.play('coin'), 650);
  game.save();
});
bus.on('card-done', () => { catchCard.hide(); journal.invalidate(); });
for (const kind of ['snapped', 'thrown', 'snagged', 'spooled']) {
  bus.on(kind, () => {
    game.recordEscape(kind);
    sound.play(kind === 'snapped' ? 'snap' : 'thrown');
    toasts.push(TOASTS[kind], 'bad');
    if (!game.state.settings.reduceMotion) camera.addShake(0.5);
    journal.invalidate();
    game.save();
  });
}
bus.on('skitter', () => { sound.play('skitter'); toasts.push(TOASTS.skitter, 'warning'); });
bus.on('bolt', () => announcer.say('It sees the dock and bolts.'));
bus.on('leap', () => { sound.play('leap'); particles.splash(session.castX, WY + 64, 1.2); });
bus.on('quiet', () => toasts.push('Quiet water. Try another depth, zone or bait.', 'info'));

const input = createInputRouter({
  screenEl,
  canvas: worldCanvas,
  isFishingActive: () => screen === 'fishing' && !overlay,
  onAnyInput() {
    idleTime = 0;
    if (demoActive && !demoMode) {
      demoActive = false;
      demo = null;
    }
    sound.unlock(seed);
  },
});

function handleKeys(frame) {
  const pressed = frame.pressed;
  if (overlay) {
    if (pressed.has('back') || pressed.has('pause')) closeOverlay();
    return;
  }
  if (screen === 'fishing') {
    if (pressed.has('pause')) openOverlay('pause');
    else if (pressed.has('travel')) setScreen('map');
    else if (pressed.has('almanac')) openOverlay('almanac');
    else if (pressed.has('nextHour')) {
      const next = [480, 1020, 1200, DAY_END].find((m) => game.state.minute < m);
      if (next) {
        game.setClock(next);
        journal.invalidate();
        toasts.push(`Time passes — ${periodAt(game.state.minute)}.`, 'info');
      }
    } else if (pressed.has('endDay')) {
      if (endDayArmed) { endDayArmed = false; endDay(); }
      else {
        endDayArmed = true;
        toasts.push(TOASTS.endDayConfirm, 'warning');
        window.setTimeout(() => { endDayArmed = false; }, 3000);
      }
    } else if (pressed.has('lureNext') || pressed.has('lurePrev')) {
      cycleLure(pressed.has('lureNext') ? 1 : -1);
    }
  } else if (screen === 'ledger') {
    if (pressed.has('confirm')) sleep();
  } else if (screen === 'shop') {
    if (pressed.has('back')) setScreen('fishing');
    for (let i = 1; i <= 6; i++) {
      if (pressed.has(`tab${i}`)) {
        const tabs = ['rod', 'reel', 'line', 'lure', 'float', 'pass'];
        tackleShop.setTab(tabs[i - 1]);
        tackleShop.refresh(game);
      }
    }
  } else if (screen === 'map') {
    if (pressed.has('almanac')) openOverlay('almanac');
  }
}

function cycleLure(dir) {
  const lures = tackleOfKind('lure').filter((l) => game.state.owned.includes(l.id));
  const index = lures.findIndex((l) => l.id === game.state.equipped.lure);
  const next = lures[(index + dir + lures.length) % lures.length];
  equipItem(game.state, next.id);
  session.defaultDepthForLure();
  journal.invalidate();
  toasts.push(`Lure: ${next.name}`, 'info');
  sound.play('uiClick');
}

function headlineFor() {
  const phase = session.phase;
  const day1 = game.state.day === 1 && !game.state.firstCastDone;
  if (phase === 'ready') {
    return day1 ? HEADLINES.day1Ready
      : ['READY WHEN YOU ARE', `${session.zone.name} · ${session.aimDist.toFixed(0)} m · ${session.depthM.toFixed(1)} m deep`];
  }
  if (phase === 'charging') {
    const rod = tackleById(game.state.equipped.rod);
    return [HEADLINES.charging[0], fillText(HEADLINES.charging[1], { rod: rod.name, reach: rod.reach })];
  }
  if (phase === 'waiting') return day1 ? HEADLINES.day1Waiting : HEADLINES.waiting;
  if (phase === 'interested') return HEADLINES.interested;
  if (phase === 'take') return ['STRIKE!', session.fish ? `That is the take — ${session.fish.name}` : 'That is the take'];
  if (phase === 'fighting') {
    const readout = session.readout();
    if (readout.leaping) return HEADLINES.leap;
    if (readout.mood === 'shake') return HEADLINES.shake;
    if (readout.mood === 'roll') return HEADLINES.roll;
    if (readout.tension < 0.14) return HEADLINES.slack;
    if (day1) return HEADLINES.day1Fighting;
    return [session.fish.name.toUpperCase(), readout.advice];
  }
  if (phase === 'landing') return ['IN THE NET!', session.fish.name];
  if (phase === 'card') return ['', ''];
  return ['', ''];
}

function update(dt) {
  animTime += dt;
  idleTime += dt;
  if (!demoActive && idleTime > 40 && screen === 'title' && !photo) {
    demoActive = true;
    demo = createDemoAngler(session, game.rng);
    setScreen('fishing');
  }
  const frame = demoActive && demo ? demo.frame(dt) : input.frame(dt);
  if (!demoActive) handleKeys(frame);
  if (!overlay && (screen === 'fishing' || screen === 'map' || screen === 'shop') && !photo) {
    const before = game.state.minute;
    game.state.minute = advanceClock(game.state.minute, dt, timescale);
    if (before < DAY_END && game.state.minute >= DAY_END && screen === 'fishing') {
      toasts.push(TOASTS.yawning, 'warning');
      endDay();
    }
  }
  if (screen === 'fishing' && !overlay) {
    frame.mouseLean = game.state.settings.mouseLean && frame.pointer.inStage
      ? clamp((frame.pointer.x - 480) / 420, -1, 1) * 0.7 : 0;
    frame.pointerMoved = Math.abs(frame.pointer.x - lastPointer.x) > 2
      || Math.abs(frame.pointer.y - lastPointer.y) > 2;
    lastPointer = { x: frame.pointer.x, y: frame.pointer.y };
    session.update(dt, frame);
    // Float reader sampling for the trace.
    const takePhase = session.phase === 'take'
      ? clamp(session.takeElapsed / Math.max(0.01, session.window), 0, 1) : null;
    reader.sample({
      x: session.castX, tapPhase: session.tapPhase, takePhase,
      handId: session.fish ? session.fish.handId : 'knock', phase: session.phase,
    }, animTime, game.weather, game.state.equipped.float, game.water);
    if (session.phase === 'charging') {
      powerMeter.show(session.power, game.state.equipped.rod, session.aimDist);
    } else {
      powerMeter.hide();
    }
    const [main, hint] = headlineFor();
    if (main) headline.show(main, hint);
    else headline.hide();
    topBar.update(game, session);
    bottomBar.update(game, session);
    journal.update(game, session, reader, animTime);
  }
  school.update(dt, animTime);
  particles.update(dt);
  const focus = session.phase === 'fighting'
    ? { x: clamp(session.castX, 300, 760), y: 360 }
    : { x: 480, y: 332 };
  camera.update(dt, focus, session.phase === 'fighting' ? 1.12 : 1,
    game.state.settings.reduceMotion || Boolean(photo));
  updateAmbience();
}

function rodPose() {
  const phase = session.phase;
  const winter = game.state.waterId === 'frostlight';
  const base = winter ? { x: 296, y: 268 } : { x: 150, y: 268 };
  let angle = -0.55;
  let bend = 0.06;
  let lean = 0;
  let mood = 'calm';
  if (phase === 'charging') {
    angle = -0.55 - session.power * 0.85;
    bend = session.power * 0.5;
  } else if (phase === 'flight') {
    angle = 0.25;
    bend = 0.2;
  } else if (phase === 'waiting' || phase === 'interested' || phase === 'sinking') {
    angle = -0.32 + Math.sin(animTime * 1.4) * 0.02;
  } else if (phase === 'take') {
    angle = -0.75;
    bend = 0.35;
    mood = 'excited';
  } else if (phase === 'fighting') {
    const readout = session.readout();
    angle = -0.35 - readout.tension * 0.55;
    bend = readout.tension * 0.95;
    lean = readout.lean;
    mood = readout.tension > 0.85 ? 'strained' : 'excited';
  } else if (phase === 'landing' || phase === 'card') {
    angle = -0.9;
    mood = 'excited';
  }
  return { base, angle, bend, lean, mood, winter };
}

function renderParade(ctx) {
  ctx.fillStyle = '#182C3D';
  ctx.fillRect(0, 0, 1280, 800);
  // Top row: Wren (standing, bucket+winter, sitting, cheer), Biscuit (sit, sleep, basket), Ottilie (large bust).
  drawWren(ctx, { x: 88, y: 268 }, { rodAngle: -0.907, bendPx: 4, animTime: 12, light: 1 });
  drawWren(ctx, { x: 244, y: 268 }, { rodAngle: -1.15, bendPx: 32, winter: true, bucket: true, lean: -0.9, animTime: 12, light: 1, rodColor: '#2E3440', rodWrapColor: '#1FA6A6' });
  drawWren(ctx, { x: 388, y: 248 }, { rodAngle: -0.25, bendPx: 0, seated: true, rodLength: 105, animTime: 12, light: 1 });
  drawWren(ctx, { x: 525, y: 268 }, { mood: 'cheer', showRod: false, animTime: 12, light: 1 });
  drawBiscuit(ctx, 610, 268, { animTime: 12, mood: 'sit', light: 1 });
  drawBiscuit(ctx, 680, 268, { animTime: 12, mood: 'sleep', light: 1 });
  drawBiscuit(ctx, 755, 268, { animTime: 12, mood: 'take', winter: true, basket: true, light: 1 });
  // Counter strip under Ottilie bust
  ctx.fillStyle = '#7B4F33';
  ctx.fillRect(880, 264, 340, 22);
  ctx.fillStyle = '#A9744C';
  ctx.fillRect(880, 260, 340, 8);
  drawOttilie(ctx, 1050, 262, { animTime: 12, scale: 0.92, light: 1 });
  // All 24 fish fitted cleanly into 6 columns x 4 rows.
  for (let i = 0; i < SPECIES.length; i++) {
    const sp = SPECIES[i];
    const col = i % 6;
    const row = Math.floor(i / 6);
    const cellW = 196;
    const cellH = 112;
    const cx = 42 + col * 204;
    const cy = 310 + row * 120;
    const refL = 100;
    const b = fishBounds(sp, refL);
    const scale = Math.min((cellW * 0.84) / b.width, (cellH * 0.72) / b.height);
    const len = refL * scale;
    const sb = fishBounds(sp, len);
    const fx = cx + cellW / 2 - (sb.minX + sb.maxX) / 2;
    const fy = cy + cellH * 0.44 - (sb.minY + sb.maxY) / 2;
    drawFish(ctx, sp, { x: fx, y: fy, lengthPx: len, bend: 0.25, bendAmp: 0.03, light: 1, rim: '#FFE8B8', auroraOn: true });
    ctx.fillStyle = '#F4E9D2';
    ctx.font = canvasFont('condensed', 600, 13);
    ctx.textAlign = 'center';
    ctx.fillText(sp.name, cx + cellW / 2, cy + cellH - 8);
  }
}

function render() {
  const ctx = worldCanvas.getContext('2d');
  ctx.setTransform(pixelScale, 0, 0, pixelScale, 0, 0);
  if (photo === 'parade') {
    renderParade(ctx);
    return;
  }
  ctx.fillStyle = '#0B0F1A';
  ctx.fillRect(0, 0, 1280, 800);
  const minute = screen === 'title' ? 1120 : game.state.minute;
  if (screen === 'map') {
    paintValleyMap(ctx, minute, animTime);
    return;
  }
  if (screen === 'shop') {
    paintShopInterior(ctx, game.state.minute, animTime, game.weather);
    return;
  }
  // Stage scenes: title, fishing, ledger backdrop.
  const stageMinute = screen === 'title' ? 1120 : game.state.minute;
  const stageWeather = screen === 'title' ? 'breezy' : game.weather;
  ctx.save();
  if (screen === 'fishing') ctx.translate(0, 64);
  else { ctx.translate(0, -40); ctx.scale(1280 / 960, 1280 / 960); }
  ctx.beginPath();
  ctx.rect(0, 0, 960, 664);
  ctx.clip();
  if (screen === 'fishing') camera.apply(ctx, animTime);
  const pose = rodPose();
  const geo = rodGeometry(
    { x: pose.base.x, y: pose.base.y - (pose.winter ? 18 : 0) },
    pose.angle, 165,
  );
  const floatOffset = reader.history.length
    ? reader.history[reader.history.length - 1] : { dy: 0, dx: 0 };
  const showTackle = screen === 'fishing'
    && ['flight', 'sinking', 'waiting', 'interested', 'take', 'fighting', 'landing', 'skitter', 'reeling-in'].includes(session.phase);
  composeScene(ctx, {
    water: game.water,
    minute: stageMinute,
    weather: stageWeather,
    aurora: game.state.aurora,
    animTime: photo ? 12 : animTime,
    photo: Boolean(photo),
    reduceMotion: game.state.settings.reduceMotion,
  }, {
    ambientFish(c, pal) {
      school.draw(c, pal, photo ? 12 : animTime);
    },
    actors(c, pal) {
      const light = 0.55 + pal.light * 0.55;
      const rod = tackleById(game.state.equipped.rod);
      const reel = tackleById(game.state.equipped.reel);
      drawWren(c, pose.base, {
        rodAngle: pose.angle, bend: pose.bend, winter: pose.winter,
        seated: pose.winter, animTime: photo ? 12 : animTime,
        mood: pose.mood, light, lean: pose.lean,
        rodColor: rod.blank, reelColor: reel.color, rodLength: 165,
      });
      const catMood = session.phase === 'fighting' || session.phase === 'landing'
        ? 'excited' : periodAt(stageMinute) === 'night' ? 'sleep' : 'sit';
      if (pose.winter) drawBiscuit(c, 262, 272, { animTime: photo ? 12 : animTime, mood: catMood, light });
      else drawBiscuit(c, 96, 264, { animTime: photo ? 12 : animTime, mood: catMood, light });
      // Approaching fish under the float.
      if (session.approach && session.fish && screen === 'fishing') {
        const t = clamp(session.approach.t / 2.2, 0, 1);
        const fx = session.castX + (1 - t) * 130;
        const fy = depthToY(session.depthM) + Math.sin(animTime * 2.2) * 5;
        drawFish(c, session.fish, {
          x: fx, y: fy, lengthPx: fishLengthPx(session.weightLb, session.fish),
          facing: -1, bend: animTime * 4.4, light: 0.6 + pal.light * 0.45,
          alpha: 0.92, rim: pal.rim,
          mood: session.phase === 'take' ? 'take' : 'swim',
        });
      }
    },
    lineAndFloat(c, pal) {
      if (!showTackle) return;
      const floatPos = session.phase === 'flight'
        ? session.flight.pos
        : {
          x: session.castX + floatOffset.dx,
          y: WY + floatOffset.dy,
        };
      const lurePos = session.phase === 'flight' ? null : {
        x: session.castX + floatOffset.dx * 0.6,
        y: depthToY(session.lureDepthNow || session.depthM),
      };
      drawLineAndFloat(c, {
        rodTip: geo.tip, floatPos, lurePos,
        lineId: game.state.equipped.line,
        floatId: game.state.equipped.float,
        lureId: game.state.equipped.lure,
        phase: session.phase,
        floatTilt: session.phase === 'take' && session.fish && session.fish.handId === 'lift'
          ? clamp(session.takeElapsed / session.window, 0, 1) * 1.35 : 0,
        takeFlash: session.phase === 'take',
      }, pal, photo ? 12 : animTime);
      // Aim ring.
      if (session.phase === 'ready' || session.phase === 'charging') {
        const ax = distToX(session.aimDist);
        c.strokeStyle = 'rgba(255,231,163,0.9)';
        c.lineWidth = 2.2;
        c.beginPath();
        c.ellipse(ax, WY + 2, 26 + Math.sin(animTime * 3) * 3, 7, 0, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = 'rgba(255,231,163,0.95)';
        c.font = canvasFont('condensed', 800, 14);
        c.textAlign = 'center';
        c.fillText(`${session.aimDist.toFixed(0)} m`, ax, WY - 16);
      }
      if (session.phase === 'take') {
        c.fillStyle = '#E0475B';
        c.font = canvasFont('condensed', 800, 34);
        c.textAlign = 'center';
        c.fillText('!', floatPos.x, floatPos.y - 34 - Math.sin(animTime * 10) * 3);
      }
    },
    fightFish(c, pal) {
      if (screen !== 'fishing' || !session.fight || !session.fish) return;
      const fight = session.fight;
      const readout = session.readout();
      const fx = distToX(clamp(fight.distance, 2.4, 42));
      let fy = depthToY(clamp(session.depthM, 0.6, 9));
      let angle = 0;
      if (readout.mood === 'roll') fy = WY + 26;
      if (readout.leaping) {
        const k = 1 - fight.leaping / 0.85;
        fy = WY - Math.sin(k * Math.PI) * 92;
        angle = (k - 0.5) * 1.5 * fight.runDir;
        if (Math.random() < 0.4) particles.splash(fx, WY + 64, 0.5);
      }
      drawFish(c, session.fish, {
        x: fx, y: fy, lengthPx: fishLengthPx(session.weightLb, session.fish),
        facing: fight.mood === 'run' ? fight.runDir : -1,
        bend: animTime * (readout.mood === 'shake' ? 11 : 6),
        light: 0.65 + pal.light * 0.45, rim: pal.rim, angle,
        mood: readout.mood === 'shake' ? 'shake' : 'swim',
      });
      if (readout.mood === 'shake' && Math.random() < 0.3) {
        particles.bubbles(fx + 30, fy, 2);
      }
    },
    particles(c) {
      // Particles live in screen space; shift them into stage space.
      c.save();
      c.translate(0, -64);
      particles.draw(c);
      c.restore();
    },
  });
  ctx.restore();
  if (screen === 'ledger') {
    ctx.fillStyle = 'rgba(8,10,20,0.55)';
    ctx.fillRect(0, 0, 1280, 800);
  }
}

const loop = createGameLoop({ update, render, manual: params.get('step') === '1' });

// Photo scenes.
function setupPhoto() {
  animTime = 12;
  screenEl.classList.add('reduce-motion');
  if (photo === 'cover') {
    buildPostcard(game);
    game.setClock(1120);
    game.setWeather('willow', 'breezy');
    game.state.windSide = 1;
    setScreen('fishing');
    session.setAim(23.5);
    session.setDepth(3.5);
    const fight = session.stageFight(speciesById('copper-carp'), 6.2, 23.5);
    fight.tension = 0.74;
    fight.stamina = fight.staminaMax * 0.58;
    fight.mood = 'run';
    fight.runDir = 1;
    fight.lean = -1;
    fight.leanCut = 0.32;
    fight.perfectAlive = true;
    session.cleanHook = true;
    session.lastStrike = { result: 'clean', frac: 0.27 };
    reader.reset();
    for (let i = 0; i < 90; i++) {
      reader.sample({
        x: session.castX, tapPhase: i > 60 ? (i - 60) / 30 : null,
        takePhase: i > 74 ? (i - 74) / 16 : null, handId: 'lift', phase: 'take',
      }, 6 + i / 15, 'breezy', 'feather', game.water);
    }
    headline.show('THE CARP BOLTS FOR THE HOLLOW', 'lean against the run · keep the needle green');
    topBar.update(game, session);
    bottomBar.update(game, session);
    journal.update(game, session, reader, 12);
  } else if (photo === 'ledger') {
    buildLedgerDay(game);
    game.endDay();
    setScreen('ledger');
  } else if (photo === 'shop') {
    buildShopDay(game);
    setScreen('shop');
    tackleShop.setTab('rod');
    tackleShop.refresh(game);
  } else if (photo === 'frostlight') {
    buildFrostlightDay(game);
    setScreen('fishing');
    session.setAim(34);
    session.depthM = 8.5;
    session.castX = distToX(34);
    session.castDist = 34;
    session.phase = 'card';
    session.fish = speciesById('aurora-lanternjaw');
    session.weightLb = 14.2;
    session.cleanHook = true;
    session.refreshOdds();
    const entry = game.state.ledger.catches[game.state.ledger.catches.length - 1];
    lastCatchResult = {
      entry, value: entry.value, bonus: entry.bonus,
      newStamps: entry.newStamps, prevBest: 0,
    };
    catchCard.show(game, session, lastCatchResult);
    headline.show('THE LANTERNJAW RISES', 'a legend from the Black Deep');
    reader.reset();
    for (let i = 0; i < 90; i++) {
      reader.sample({
        x: session.castX, tapPhase: null,
        takePhase: i > 70 ? (i - 70) / 20 : null, handId: 'sink', phase: 'take',
      }, 6 + i / 15, 'snow', 'lantern', game.water);
    }
    topBar.update(game, session);
    bottomBar.update(game, session);
    journal.update(game, session, reader, 12);
  } else if (photo === 'components' || photo === 'parade') {
    if (photo === 'components') setScreen('fishing');
  }
  render();
  document.documentElement.dataset.photoReady = 'yes';
  document.body.dataset.photoReady = 'yes';
}

if (params.get('debug') === '1' || params.get('step') === '1') {
  window.wrenwaterDebug = {
    getState: () => ({
      screen,
      phase: session.phase,
      minute: game.state.minute,
      day: game.state.day,
      purse: game.state.purse,
      waterId: game.state.waterId,
      catches: game.state.ledger.catches.length,
      aimDist: session.aimDist,
      depthM: session.depthM,
      fish: session.fish ? session.fish.id : null,
    }),
    advance: (n) => loop.advance(n),
    getFrameStats: () => loop.frameStats(),
    getConsoleErrors: () => consoleErrors,
    session,
    game,
  };
}

loadFonts().then(() => {
  if (photo) {
    setupPhoto();
    return;
  }
  if (demoMode) setScreen('fishing');
  else setScreen(game.resumed ? 'title' : 'title');
  loop.start();
});
