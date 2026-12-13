// The fight: moods, tension, drag slip, stamina and the ways a fish escapes.
import { clamp, lerp } from '../core/math-kit.js';
import { tackleById } from '../data/tackle-catalog.js';

export const MOODS = ['run', 'shake', 'roll', 'rest'];

export function createFight({ species, weightLb, distanceM, depthM, tackle, water, rng }) {
  const rod = tackleById(tackle.rod);
  const reel = tackleById(tackle.reel);
  const line = tackleById(tackle.line);
  const load = clamp(weightLb / species.lineClass, 0.35, 2.2);
  const fight = {
    species, weightLb, water,
    distance: distanceM,
    depth: depthM,
    startDistance: distanceM,
    stamina: species.stamina * (0.7 + load * 0.45),
    staminaMax: species.stamina * (0.7 + load * 0.45),
    tension: 0.42,
    mood: 'run',
    moodTime: 0,
    moodLength: 2.2,
    runDir: 1,
    overload: 0,
    slackTime: 0,
    snag: 0,
    time: 0,
    perfectAlive: true,
    lean: 0,
    leanCutPct: 0,
    dragPct: 0,
    reeling: false,
    leanCut: 0,
    bolted: false,
    leaping: 0,
    leapTimer: species.leaps ? rng.range(3.5, 6.5) : Infinity,
    load,
    rod, reel, line,
    rng,
    outcome: null,
    tell: null,
  };
  return fight;
}

function nextMood(fight) {
  const { species, rng } = fight;
  const staminaFrac = fight.stamina / fight.staminaMax;
  const roll = rng.next();
  let mood;
  if (staminaFrac > 0.55) {
    mood = roll < species.runChance + 0.25 ? 'run' : roll < 0.82 ? 'shake' : 'rest';
  } else if (staminaFrac > 0.25) {
    mood = roll < 0.34 ? 'run' : roll < 0.58 ? 'shake' : roll < 0.82 ? 'roll' : 'rest';
  } else {
    mood = roll < 0.16 ? 'run' : roll < 0.34 ? 'shake' : roll < 0.72 ? 'roll' : 'rest';
  }
  fight.mood = mood;
  fight.moodTime = 0;
  fight.moodLength = mood === 'run' ? rng.range(1.8, 3.2)
    : mood === 'shake' ? rng.range(1.2, 2.0)
    : mood === 'roll' ? rng.range(1.6, 2.6)
    : rng.range(1.4, 2.4);
  if (mood === 'run') {
    // Fish run away from the dock, or toward cover when close and strong.
    fight.runDir = fight.distance < 9 && fight.stamina / fight.staminaMax > 0.4 && rng.next() < 0.3 ? -1 : 1;
  }
}

export function fightReadout(fight) {
  const pullLb = fight.tension * fight.line.strength;
  return {
    tension: fight.tension,
    pullLb,
    lineLb: fight.line.strength,
    staminaFrac: clamp(fight.stamina / fight.staminaMax, 0, 1),
    distance: fight.distance,
    mood: fight.mood,
    lean: fight.lean,
    leanCutPct: Math.round(fight.leanCut * 100),
    dragPct: Math.round(clamp((fight.tension - fight.reel.dragAt) / (1 - fight.reel.dragAt), 0, 1) * 100),
    perfectAlive: fight.perfectAlive,
    snag: fight.snag,
    leaping: fight.leaping > 0,
    advice: adviceFor(fight),
  };
}

function adviceFor(fight) {
  if (fight.leaping > 0) return 'BOW TO IT — LEAN FORWARD';
  if (fight.mood === 'run') return fight.runDir > 0 ? 'LEAN ← AGAINST THE RUN' : 'LEAN → AGAINST THE RUN';
  if (fight.mood === 'shake') return 'EASE OFF — HEAD-SHAKES';
  if (fight.mood === 'roll') return "IT'S TIRING — REEL!";
  if (fight.tension < 0.18) return 'KEEP IT TIGHT!';
  return 'STEADY — REEL IN';
}

export function updateFight(fight, input, dt) {
  if (fight.outcome) return fight;
  const { species, rng } = fight;
  fight.time += dt;
  fight.moodTime += dt;
  if (fight.moodTime >= fight.moodLength) nextMood(fight);

  // Leaps.
  fight.leapTimer -= dt;
  if (fight.leaping > 0) {
    fight.leaping -= dt;
  } else if (fight.leapTimer <= 0 && fight.distance < 20 && fight.stamina > 0) {
    fight.leaping = 0.85;
    fight.leapTimer = rng.range(4.5, 8);
    fight.tell = 'leap';
  }

  // Lean: holding aim keys (or mouse side) leans Wren.
  const wantLean = input.lean || 0;
  fight.lean = lerp(fight.lean, clamp(wantLean, -1, 1), 1 - Math.exp(-6 * dt));
  const leanAgainst = fight.mood === 'run'
    ? clamp(-fight.lean * fight.runDir, 0, 1) * fight.rod.leanPower
    : 0;
  fight.leanCut = clamp(leanAgainst * 0.32, 0, 0.42);

  // Fish pull by mood.
  let pull = 0;
  const staminaFrac = fight.stamina / fight.staminaMax;
  if (fight.mood === 'run') {
    pull = (0.62 + fight.load * 0.34) * (0.55 + staminaFrac * 0.6);
    pull *= 1 - fight.leanCut;
  } else if (fight.mood === 'shake') {
    pull = 0.34 + Math.abs(Math.sin(fight.time * 9)) * 0.4 * fight.load;
  } else if (fight.mood === 'roll') {
    pull = 0.16 + fight.load * 0.08;
  } else {
    pull = 0.2 + fight.load * 0.1;
  }
  if (fight.leaping > 0) {
    // Bowing (leaning toward the fish) keeps the hook in during a leap.
    const bowed = fight.lean * Math.sign(fight.distance) > 0.25;
    pull *= bowed ? 0.45 : 1.5;
  }

  // Player reel input raises tension; releasing eases it.
  fight.reeling = Boolean(input.reel);
  const reelPull = fight.reeling ? 0.34 * fight.reel.smooth + 0.1 : 0;
  const target = clamp(pull + reelPull - (fight.reeling ? 0 : 0.16), 0.02, 1.3);
  const rate = fight.reeling ? 2.6 : 1.9;
  fight.tension = lerp(fight.tension, target, 1 - Math.exp(-rate * dt));

  // Drag slip caps tension and gives line.
  let slipped = 0;
  if (fight.tension > fight.reel.dragAt) {
    slipped = (fight.tension - fight.reel.dragAt) * fight.reel.slip * 14 * dt;
    fight.distance += slipped;
    fight.tension = lerp(fight.tension, fight.reel.dragAt, 1 - Math.exp(-7 * dt));
  }

  // Distance changes.
  if (fight.mood === 'run') {
    const speed = species.runSpeed * fight.water.runSpeedMult
      * (0.5 + staminaFrac * 0.7) * (1 - fight.leanCut * 0.8);
    fight.distance += fight.runDir * speed * dt;
  }
  if (fight.reeling && fight.tension < 0.92) {
    const gain = fight.reel.speed * (fight.mood === 'roll' || fight.mood === 'rest' ? 1.25 : 0.8)
      * clamp(1.15 - fight.load * 0.32, 0.35, 1.1);
    fight.distance -= gain * dt;
  }
  fight.distance = clamp(fight.distance, 0, 60);

  // Stamina drains with honest pressure in the sweet band.
  const inSweet = fight.tension >= 0.35 && fight.tension <= 0.85;
  if (inSweet) {
    fight.stamina -= dt * (0.85 + fight.tension * 0.9);
  } else if (fight.tension > 0.85) {
    fight.stamina -= dt * 0.55;
  }
  if (fight.mood === 'rest') fight.stamina += dt * 0.22;
  fight.stamina = clamp(fight.stamina, 0, fight.staminaMax);

  // Perfect pace dies on overload, slack or a wild leap.
  if (fight.tension > 0.97 || fight.tension < 0.1) fight.perfectAlive = false;

  // Overload snaps the line.
  if (fight.tension > 1.0) {
    fight.overload += dt * (fight.tension - 1) * 4;
    if (fight.overload > 0.34) {
      fight.outcome = 'snapped';
      return fight;
    }
  } else {
    fight.overload = Math.max(0, fight.overload - dt * 0.7);
  }
  // Slack throws the hook.
  if (fight.tension < 0.1 && fight.mood !== 'rest') {
    fight.slackTime += dt;
    if (fight.slackTime > 1.5) {
      fight.outcome = 'thrown';
      return fight;
    }
  } else {
    fight.slackTime = Math.max(0, fight.slackTime - dt * 2);
  }
  // Snag near the floor in cover zones.
  const nearFloor = fight.depth > 0 && fight.mood === 'run' && fight.runDir > 0;
  if (nearFloor && fight.tension > 0.8) {
    fight.snag = clamp(fight.snag + dt * 0.24, 0, 1);
    if (fight.snag >= 1) {
      fight.outcome = 'snagged';
      return fight;
    }
  } else {
    fight.snag = Math.max(0, fight.snag - dt * 0.3);
  }
  // Spooled.
  if (fight.distance >= 44) {
    fight.outcome = 'spooled';
    return fight;
  }
  // Bolt at the dock or hole while still strong.
  if (fight.distance <= 3.2 && staminaFrac > 0.32 && !fight.bolted) {
    fight.bolted = true;
    fight.mood = 'run';
    fight.runDir = 1;
    fight.moodTime = 0;
    fight.moodLength = 2.4;
    fight.tell = 'bolt';
    fight.distance = 3.4;
  }
  // Landed.
  if (fight.distance <= 2.6 && (staminaFrac <= 0.32 || fight.bolted)) {
    fight.outcome = 'landed';
  }
  return fight;
}
