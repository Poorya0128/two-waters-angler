// The fight model: exact §2.11 moods, tells, drag slip, stamina, snags, leaps, ice fights & bolt.
import { clamp, lerp } from '../core/math-kit.js';
import { tackleById } from '../data/tackle-catalog.js';
import { medianWeight } from '../data/species-roster.js';

export const MOODS = ['run', 'shake', 'roll', 'rest'];

export function createFight({ species, weightLb, distanceM, depthM, tackle, water, rng, clean = false }) {
  const rod = tackleById(tackle.rod);
  const reel = tackleById(tackle.reel);
  const line = tackleById(tackle.line);
  const isIce = water && water.id === 'frostlight';
  const startDistance = isIce ? Math.max(4, depthM + 6) : Math.max(5, distanceM);
  const median = medianWeight(species);
  const load = 0.7 * Math.pow(Math.max(0.1, weightLb / median), 0.8) * (species.lineClass / Math.max(1, line.strength));
  const staminaScale = clean ? 0.9 : 1.0;

  return {
    species,
    weightLb,
    water,
    isIce,
    distance: startDistance,
    depth: depthM,
    startDistance,
    lateral: 0,
    staminaFrac: staminaScale,
    get stamina() { return this.staminaFrac * this.staminaMax; },
    set stamina(v) { this.staminaFrac = clamp(v / Math.max(0.1, this.staminaMax), 0, 1); },
    staminaMax: species.stamina,
    tension: 0.45,
    mood: 'run',
    moodTime: 0,
    moodLength: rng.range(1.0, 1.6),
    runDir: 1,
    queuedMood: null,
    queuedDir: 1,
    tell: null,
    tellTimer: 0,
    overload: 0,
    worstOverload: 0,
    slackTime: 0,
    worstSlack: 0,
    snag: 0,
    grace: 0.5,
    time: 0,
    perfectAlive: true,
    lean: 0,
    leanCutPct: 0,
    leanCut: 0,
    leanGood: false,
    reeling: false,
    bolted: false,
    leaping: 0,
    leapDid: false,
    load,
    rod,
    reel,
    line,
    rng,
    outcome: null,
    eventTell: null,
  };
}

function pickNextMood(fight) {
  const { species, rng } = fight;
  const s = fight.staminaFrac;
  const base = s > 0.6
    ? { run: 45, shake: 30, roll: 0, rest: 25 }
    : s > 0.3
      ? { run: 30, shake: 30, roll: 20, rest: 20 }
      : { run: 10, shake: 15, roll: 75, rest: 0 };
  base.run *= (species.runChance / 0.35);
  const entries = Object.entries(base);
  const sum = entries.reduce((n, [, w]) => n + w, 0);
  let r = rng.next() * sum;
  for (const [m, w] of entries) {
    r -= w;
    if (r <= 0) return m;
  }
  return entries[0][0];
}

function enterMood(fight, mood, dir = 1) {
  const { species, rng, isIce, water } = fight;
  fight.mood = mood;
  fight.moodTime = 0;
  fight.queuedMood = null;
  fight.tell = null;
  fight.tellTimer = 0;
  fight.leapDid = false;
  if (mood === 'run') {
    fight.runDir = dir;
    fight.moodLength = rng.range(1.2, 2.4);
    if (species.leaps && (!water || water.id === 'willow') && !isIce && rng.next() < 0.25) {
      fight.leaping = 0.8;
      fight.leapDid = true;
      fight.eventTell = 'leap';
    }
  } else if (mood === 'shake') {
    fight.moodLength = rng.range(0.8, 1.6);
  } else if (mood === 'roll') {
    fight.moodLength = rng.range(1.5, 3.0);
  } else {
    fight.moodLength = rng.range(0.8, 1.5);
  }
}

export function fightReadout(fight) {
  const pullLb = fight.tension * fight.line.strength;
  return {
    tension: fight.tension,
    pullLb,
    lineLb: fight.line.strength,
    staminaFrac: clamp(fight.staminaFrac, 0, 1),
    distance: fight.distance,
    lateral: fight.lateral,
    mood: fight.mood,
    runDir: fight.runDir,
    tell: fight.tell,
    lean: fight.lean,
    leanCutPct: fight.leanCutPct,
    leanGood: fight.leanGood,
    dragPct: Math.round(fight.reel.dragAt * 100),
    dragActive: fight.tension >= fight.reel.dragAt,
    worstOverload: fight.worstOverload,
    worstSlack: fight.worstSlack,
    perfectAlive: fight.perfectAlive,
    snag: fight.snag,
    overload: fight.overload,
    slackTime: fight.slackTime,
    leaping: fight.leaping > 0,
    advice: adviceFor(fight),
  };
}

function adviceFor(fight) {
  if (fight.leaping > 0) return 'BOW TO IT — LEAN FORWARD';
  if (fight.tell === 'run') return fight.queuedDir > 0 ? 'RUN COMING — LEAN ←' : 'RUN COMING — LEAN →';
  if (fight.mood === 'run') {
    const dir = fight.runDir > 0 ? 'LEAN ← AGAINST THE RUN' : 'LEAN → AGAINST THE RUN';
    return fight.reeling && fight.tension > 0.72 ? `${dir} · STOP REELING` : dir;
  }
  if (fight.mood === 'shake') return 'EASE OFF — HEAD-SHAKES';
  if (fight.mood === 'roll') return "IT'S TIRING — REEL!";
  if (fight.tension < 0.18) return 'KEEP IT TIGHT!';
  return 'STEADY — REEL IN';
}

export function stepFight(fight, input, dt) {
  if (fight.outcome) return fight;
  const { species, rng, rod, reel, water } = fight;
  const waterRunMult = water && typeof water.runSpeedMult === 'number' ? water.runSpeedMult : 1.0;

  fight.time += dt;
  fight.moodTime += dt;
  fight.grace = Math.max(0, fight.grace - dt);

  if (fight.leaping > 0) {
    fight.leaping = Math.max(0, fight.leaping - dt);
  }

  // Telegraph 0.45 s before a run starts.
  const remain = fight.moodLength - fight.moodTime;
  if (!fight.queuedMood && remain <= 0.45) {
    const next = pickNextMood(fight);
    fight.queuedMood = next;
    if (next === 'run') {
      fight.queuedDir = rng.next() < 0.70 ? 1 : -1;
      fight.tell = 'run';
      fight.tellTimer = Math.max(0, remain);
    }
  }
  if (fight.moodTime >= fight.moodLength) {
    const next = fight.queuedMood || pickNextMood(fight);
    const dir = next === 'run' ? (fight.tell === 'run' ? fight.queuedDir : (rng.next() < 0.70 ? 1 : -1)) : 1;
    enterMood(fight, next, dir);
  }

  // Lean input: +1 forward, -1 back, 0 none.
  const wantLean = clamp(input.lean || 0, -1, 1);
  fight.lean = wantLean;
  const runOrTell = fight.mood === 'run' || fight.tell === 'run';
  const expectRunDir = fight.mood === 'run' ? fight.runDir : fight.queuedDir;
  const againstRun = runOrTell && wantLean !== 0 && Math.sign(wantLean) === -Math.sign(expectRunDir);
  fight.leanGood = againstRun;
  fight.leanCut = againstRun ? 0.30 * rod.leanPower : 0;
  fight.leanCutPct = Math.round(fight.leanCut * 100);

  // Mood pull factor m (§2.11).
  let m = 0.50;
  if (fight.mood === 'run') m = 1.0;
  else if (fight.mood === 'shake') m = 0.85 + 0.30 * Math.sin(2 * Math.PI * 6 * fight.time);
  else if (fight.mood === 'roll') m = 0.35;

  let base = fight.load * m;
  if (fight.mood === 'run') {
    if (Math.sign(wantLean) === -Math.sign(fight.runDir) && wantLean !== 0) {
      base *= Math.max(0.2, 1 - 0.30 * rod.leanPower);
    } else if (Math.sign(wantLean) === Math.sign(fight.runDir) && wantLean !== 0) {
      base *= 1.15;
    }
    if (fight.runDir === -1 && Math.sign(wantLean) !== 1) {
      base += 0.20;
    }
  }

  // Snag meter only on snag runs (-1) without leaning forward (+1).
  if (fight.mood === 'run' && fight.runDir === -1 && wantLean <= 0.2) {
    fight.snag += dt;
    if (fight.snag >= 1.5) {
      fight.outcome = 'snagged';
      return fight;
    }
  } else {
    fight.snag = Math.max(0, fight.snag - 2 * dt);
  }

  fight.reeling = Boolean(input.reeling ?? input.reel);
  const reelTerm = fight.reeling ? (0.22 + 0.30 * fight.load) * reel.smooth : 0;
  let target = fight.leaping > 0 ? (0.12 + 0.5 * reelTerm) : (base + reelTerm);

  // Drag slips on target > dragAt BEFORE overload checks (§2.11 / §9.2 Tin Clicker test).
  if (target > reel.dragAt) {
    fight.distance += (target - reel.dragAt) * 6 * dt;
    target = reel.dragAt + (target - reel.dragAt) * reel.slip;
  }

  fight.tension += (target - fight.tension) * Math.min(1, 6 * dt);

  // Overload & slack checks (after 0.5 s grace).
  if (fight.grace <= 0) {
    if (fight.leaping > 0) {
      // Overload cannot grow during a leap; slack grows at 2x unless bowing (+1).
      const bowing = wantLean > 0.25;
      if (bowing) {
        fight.staminaFrac = clamp(fight.staminaFrac - 0.05 * (dt / 0.8), 0, 1);
        fight.slackTime = Math.max(0, fight.slackTime - dt);
      } else if (fight.tension < 0.10) {
        fight.slackTime += 2 * dt;
      }
    } else {
      if (fight.tension > 1.0) {
        fight.overload += dt;
      } else {
        fight.overload = Math.max(0, fight.overload - 0.5 * dt);
      }
      if (fight.tension < 0.10) {
        fight.slackTime += dt;
      } else {
        fight.slackTime = Math.max(0, fight.slackTime - dt);
      }
    }
    fight.worstOverload = Math.max(fight.worstOverload, fight.overload);
    fight.worstSlack = Math.max(fight.worstSlack, fight.slackTime);
    fight.perfectAlive = fight.worstOverload <= 0.2 && fight.worstSlack <= 0.8;

    if (fight.overload >= 0.6) {
      fight.outcome = 'snapped';
      return fight;
    }
    if (fight.slackTime >= 1.6) {
      fight.outcome = 'thrown';
      return fight;
    }
  }

  // Stamina drain / recovery (§2.11).
  if (fight.tension >= 0.30 && fight.tension <= 0.95) {
    const drain = (dt / Math.max(1, species.stamina))
      * (fight.reeling ? 1.1 : 0.7)
      * (fight.mood === 'roll' ? 1.6 : 1.0)
      * (fight.mood === 'run' && againstRun ? 1.8 : 1.0);
    fight.staminaFrac = clamp(fight.staminaFrac - drain, 0, 1);
  } else if (fight.tension < 0.20) {
    fight.staminaFrac = clamp(fight.staminaFrac + (dt / Math.max(1, species.stamina)) * 0.3, 0, 1);
  }

  // Distance updates (§2.11).
  const effRunSpeed = species.runSpeed * waterRunMult;
  if (fight.mood === 'run') {
    if (fight.runDir === 1) {
      fight.distance += effRunSpeed
        * (againstRun ? 0.5 : 1.0)
        * (fight.reeling ? 0.7 : 1.0)
        * dt;
    }
    if (fight.isIce) {
      fight.lateral = clamp(fight.lateral + fight.runDir * effRunSpeed * 0.5 * dt, -6, 6);
    }
  } else {
    if (fight.reeling) {
      fight.distance -= reel.speed
        * (1 - 0.5 * Math.min(fight.load, 1))
        * (fight.mood === 'roll' ? 1.3 : 1.0)
        * dt;
    } else {
      fight.distance += 0.2 * fight.load * dt;
    }
    if (fight.isIce) {
      const sign = Math.sign(fight.lateral);
      fight.lateral = Math.abs(fight.lateral) <= 0.5 * dt ? 0 : fight.lateral - sign * 0.5 * dt;
    }
  }

  fight.distance = Math.max(0.5, fight.distance);

  const spoolLimit = reel.dragAt <= 0.94 ? 90 : 70;
  if (fight.distance >= spoolLimit) {
    fight.outcome = 'spooled';
    return fight;
  }

  // Dock/hole bolt vs Landing (§2.11).
  if (fight.distance <= 1.5 && fight.staminaFrac > 0.35) {
    fight.bolted = true;
    fight.mood = 'run';
    fight.runDir = 1;
    fight.moodTime = 0;
    fight.moodLength = 1.5;
    fight.queuedMood = null;
    fight.tell = null;
    fight.eventTell = 'bolt';
    fight.distance = 2.0;
    return fight;
  }
  if (fight.distance <= 1.5 && fight.staminaFrac <= 0.35) {
    fight.outcome = 'landed';
  }
  return fight;
}

export function updateFight(fight, input, dt) {
  return stepFight(fight, input, dt);
}
