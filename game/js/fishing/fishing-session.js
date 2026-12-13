// One cast from aim to card: the heart of the game.
import { powerAt, castDistance, castQuality, createCastFlight } from './cast-controller.js';
import { defaultDepth, clampDepth } from './depth-rig.js';
import { spawnOdds, pickFromOdds, rollWeight, nextBiteDelay } from './spawn-odds.js';
import { planBite, takeWindow } from './bite-director.js';
import { judgeStrike } from './strike-judge.js';
import { createFight, updateFight, fightReadout } from './fight-model.js';
import { distToX, xToDist, floorDepthAt, zoneAt, holeAt, WY } from '../data/waters.js';
import { tackleById } from '../data/tackle-catalog.js';
import { clamp } from '../core/math-kit.js';

export function createFishingSession(deps) {
  const { bus, rng, getState } = deps;
  const session = {
    phase: 'ready',
    aimDist: 14,
    depthM: 1.5,
    chargeTime: 0,
    power: 0,
    flight: null,
    castDist: 0,
    castX: 0,
    zone: null,
    floorM: 3,
    odds: null,
    bite: null,
    waitTime: 0,
    tapIndex: 0,
    tapPhase: null,
    takeElapsed: 0,
    window: 0.6,
    fish: null,
    weightLb: 0,
    fight: null,
    cleanHook: false,
    drift: 0,
    sinkT: 0,
    lureDepthNow: 0,
    approach: null,
    lastStrike: null,
    skitterT: 0,
    reelInT: 0,
    landingT: 0,
    outcome: null,
    quietTipShown: false,
  };

  function state() { return getState(); }
  function water() { return state().water; }
  function equipped() { return state().equipped; }

  function refreshOdds() {
    const s = state();
    const x = session.phase === 'ready' || session.phase === 'charging'
      ? distToX(session.aimDist) : session.castX;
    const zone = zoneAt(water(), x);
    const floorM = floorDepthAt(water(), x);
    session.zone = zone;
    session.floorM = floorM;
    session.odds = spawnOdds({
      waterId: water().id, zoneId: zone.id, depthM: session.depthM, floorM,
      minute: s.minute, weather: s.weather, lureId: equipped().lure,
      lineId: equipped().line, aurora: s.aurora, legendBitten: s.legendBitten,
    });
    return session.odds;
  }

  function resetToReady() {
    session.phase = 'ready';
    session.fight = null;
    session.fish = null;
    session.bite = null;
    session.approach = null;
    session.outcome = null;
    session.drift = 0;
    const rod = tackleById(equipped().rod);
    session.aimDist = clamp(session.aimDist, 7, rod.reach);
    refreshOdds();
  }

  function beginCast() {
    const s = state();
    const quality = castQuality(session.power, equipped().rod, session.aimDist);
    const dist = castDistance(
      session.power, equipped().rod, session.aimDist, s.weather, s.windSide, rng,
    );
    session.castDist = dist;
    session.castX = distToX(dist);
    session.quality = quality;
    const from = { x: 252, y: 196 };
    const to = { x: session.castX, y: WY };
    session.flight = createCastFlight(from, to, quality, dist);
    session.phase = 'flight';
    bus.emit('cast', { quality, dist });
    if (quality === 'perfect') bus.emit('perfect-cast', {});
  }

  function landCast() {
    const s = state();
    if (water().id === 'frostlight') {
      const hole = holeAt(water(), session.castX);
      if (!hole) {
        session.phase = 'skitter';
        session.skitterT = 0;
        bus.emit('skitter', {});
        return;
      }
      session.castX = hole.x;
      session.castDist = hole.distM;
    }
    startWaiting();
  }

  function startWaiting() {
    const s = state();
    session.zone = zoneAt(water(), session.castX);
    session.floorM = floorDepthAt(water(), session.castX);
    session.depthM = clampDepth(session.depthM, equipped().lure, session.floorM);
    refreshOdds();
    const delay = nextBiteDelay(session.odds.total, rng);
    const species = delay !== null ? pickFromOdds(session.odds, rng) : null;
    if (species && species.rarity === 'legendary' && typeof s.recordLegendBitten === 'function') {
      s.recordLegendBitten(water().id);
    }
    session.bite = planBite(species, rng, s.weather, session.odds.total);
    session.fish = species;
    session.weightLb = species ? rollWeight(species, rng) : 0;
    session.waitTime = 0;
    session.tapIndex = 0;
    session.tapPhase = null;
    session.phase = 'sinking';
    session.sinkT = 0;
    session.lureDepthNow = 0;
    session.approach = null;
    session.drift = 0;
    bus.emit('cast-landed', { zone: session.zone, dist: session.castDist });
  }

  function strike() {
    if (session.phase === 'waiting' || session.phase === 'interested') {
      session.lastStrike = { result: 'too-soon' };
      bus.emit('too-soon', {});
      session.phase = 'reeling-in';
      session.reelInT = 0;
      return;
    }
    if (session.phase !== 'take') return;
    const judged = judgeStrike({
      phase: 'take', takeElapsed: session.takeElapsed, window: session.window,
    });
    session.lastStrike = judged;
    if (judged.result === 'missed') {
      bus.emit('missed', {});
      session.phase = 'reeling-in';
      session.reelInT = 0;
      return;
    }
    session.cleanHook = judged.result === 'clean';
    const s = state();
    session.fight = createFight({
      species: session.fish, weightLb: session.weightLb,
      distanceM: session.castDist, depthM: session.depthM,
      tackle: equipped(), water: water(), rng, clean: session.cleanHook,
    });
    session.phase = 'fighting';
    bus.emit('hooked', {
      species: session.fish, clean: session.cleanHook,
      frac: judged.frac, window: session.window,
    });
  }

  session.update = function update(dt, input) {
    const s = state();
    switch (session.phase) {
      case 'ready': {
        if (input.pressed.has('aimLeft')) session.aimDist = clamp(session.aimDist - 1, 5, tackleById(equipped().rod).reach);
        if (input.pressed.has('aimRight')) session.aimDist = clamp(session.aimDist + 1, 5, tackleById(equipped().rod).reach);
        if (input.pointer && input.pointer.inStage && input.pointerMoved) {
          session.aimDist = clamp(xToDist(input.pointer.x), 5, tackleById(equipped().rod).reach);
        }
        if (input.wheel) {
          session.depthM = clampDepth(session.depthM + input.wheel * 0.5, equipped().lure, floorDepthAt(water(), distToX(session.aimDist)));
        }
        if (input.pressed.has('depthUp')) session.depthM = clampDepth(session.depthM - 0.5, equipped().lure, floorDepthAt(water(), distToX(session.aimDist)));
        if (input.pressed.has('depthDown')) session.depthM = clampDepth(session.depthM + 0.5, equipped().lure, floorDepthAt(water(), distToX(session.aimDist)));
        refreshOdds();
        if (input.pressed.has('primary')) {
          session.phase = 'charging';
          session.chargeTime = 0;
          session.power = 0;
        }
        break;
      }
      case 'charging': {
        session.chargeTime += dt;
        session.power = powerAt(session.chargeTime, equipped().rod);
        if (input.released.has('primary') || !input.held.has('primary')) {
          if (session.chargeTime > 0.05) beginCast();
          else session.phase = 'ready';
        }
        break;
      }
      case 'flight': {
        session.flight.update(dt);
        if (session.flight.done) landCast();
        break;
      }
      case 'skitter': {
        session.skitterT += dt;
        session.castX += dt * 130;
        if (session.skitterT > 0.9) {
          const hole = holeAt(water(), session.castX);
          if (hole) {
            session.castX = hole.x;
            session.castDist = hole.distM;
            startWaiting();
          } else {
            session.phase = 'reeling-in';
            session.reelInT = 0;
          }
        }
        break;
      }
      case 'sinking': {
        const lure = tackleById(equipped().lure);
        const sinkSpeed = lure ? Math.max(0.35, lure.sink) : 0.6;
        session.lureDepthNow = Math.min(session.depthM, session.lureDepthNow + sinkSpeed * dt * 2.2);
        session.sinkT += dt;
        if (session.lureDepthNow >= session.depthM - 0.01 || session.sinkT > 2.4) {
          session.lureDepthNow = session.depthM;
          session.phase = 'waiting';
          session.waitTime = 0;
        }
        break;
      }
      case 'waiting':
      case 'interested': {
        session.waitTime += dt;
        // Drift.
        const weather = s.weather;
        if (weather === 'breezy' || weather === 'storm') {
          const speed = weather === 'storm' ? 0.55 : 0.28;
          session.drift += speed * s.windSide * dt;
          session.castX += speed * s.windSide * dt * 20;
          session.castDist = xToDist(session.castX);
          const zone = zoneAt(water(), session.castX);
          if (zone.id !== session.zone.id) {
            session.zone = zone;
            refreshOdds();
          }
        }
        if (input.pressed.has('reelIn')) {
          session.phase = 'reeling-in';
          session.reelInT = 0;
          break;
        }
        if (input.pressed.has('primary')) {
          strike();
          break;
        }
        const bite = session.bite;
        if (bite && !bite.quiet) {
          if (session.waitTime >= bite.approachAt && !session.approach) {
            session.approach = { t: 0 };
            session.phase = 'interested';
            bus.emit('interested', { species: session.fish });
          }
          if (session.approach) session.approach.t += dt;
          // Taps.
          session.tapPhase = null;
          for (let i = 0; i < bite.taps.length; i++) {
            const tapAt = bite.taps[i];
            if (session.waitTime >= tapAt && session.waitTime < tapAt + 0.42) {
              session.tapPhase = (session.waitTime - tapAt) / 0.42;
              if (session.tapIndex === i) {
                session.tapIndex++;
                bus.emit('tap', { handId: session.fish.handId });
              }
            }
          }
          if (session.waitTime >= bite.takeAt) {
            session.phase = 'take';
            session.takeElapsed = 0;
            session.window = takeWindow(session.fish, equipped().float, s.weather, equipped().reel);
            bus.emit('take', { species: session.fish, window: session.window });
          }
        } else if (session.waitTime > 14 && !session.quietTipShown) {
          session.quietTipShown = true;
          bus.emit('quiet', {});
        }
        break;
      }
      case 'take': {
        session.takeElapsed += dt;
        if (input.pressed.has('primary')) {
          strike();
          break;
        }
        if (session.takeElapsed > session.window + 0.55) {
          session.lastStrike = { result: 'missed' };
          bus.emit('missed', {});
          session.phase = 'reeling-in';
          session.reelInT = 0;
        }
        break;
      }
      case 'fighting': {
        const lean = (input.held.has('aimLeft') ? -1 : 0) + (input.held.has('aimRight') ? 1 : 0)
          + (input.mouseLean || 0);
        const before = session.fight.eventTell;
        updateFight(session.fight, { reel: input.held.has('primary'), lean }, dt);
        if (session.fight.eventTell && session.fight.eventTell !== before) {
          bus.emit(session.fight.eventTell === 'bolt' ? 'bolt' : 'leap', {});
          session.fight.eventTell = null;
        }
        if (session.fight.outcome === 'landed') {
          session.phase = 'landing';
          session.landingT = 0;
          bus.emit('landed', { species: session.fish, weightLb: session.weightLb });
        } else if (session.fight.outcome) {
          session.outcome = session.fight.outcome;
          bus.emit(session.fight.outcome, { species: session.fish });
          session.phase = 'reeling-in';
          session.reelInT = 0;
        }
        break;
      }
      case 'landing': {
        session.landingT += dt;
        if (session.landingT > 1.15) {
          session.phase = 'card';
          bus.emit('show-card', {});
        }
        break;
      }
      case 'card': {
        if (input.pressed.has('primary') || input.pressed.has('confirm')) {
          bus.emit('card-done', {});
          resetToReady();
        }
        break;
      }
      case 'reeling-in': {
        session.reelInT += dt;
        session.castX = Math.max(150, session.castX - dt * 420);
        if (session.reelInT > 0.85) resetToReady();
        break;
      }
      default:
        break;
    }
  };

  session.resetToReady = resetToReady;
  session.refreshOdds = refreshOdds;
  session.setAim = (dist) => {
    session.aimDist = clamp(dist, 5, tackleById(equipped().rod).reach);
    refreshOdds();
  };
  session.setDepth = (depth) => {
    session.depthM = clampDepth(depth, equipped().lure, floorDepthAt(water(), distToX(session.aimDist)));
    refreshOdds();
  };
  session.defaultDepthForLure = () => {
    session.depthM = defaultDepth(equipped().lure, floorDepthAt(water(), distToX(session.aimDist)));
    refreshOdds();
  };
  session.readout = () => (session.fight ? fightReadout(session.fight) : null);
  // For photo scenes and tests: stage a fight directly.
  session.stageFight = (species, weightLb, distM) => {
    session.fish = species;
    session.weightLb = weightLb;
    session.castDist = distM;
    session.castX = distToX(distM);
    session.zone = zoneAt(water(), session.castX);
    session.fight = createFight({
      species, weightLb, distanceM: distM, depthM: session.depthM,
      tackle: equipped(), water: water(), rng,
    });
    session.phase = 'fighting';
    return session.fight;
  };
  refreshOdds();
  return session;
}
