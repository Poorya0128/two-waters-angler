// Buying and equipping tackle.
import { tackleById } from '../data/tackle-catalog.js';

export function buyItem(state, itemId) {
  const item = tackleById(itemId);
  if (!item) return { ok: false, reason: 'unknown' };
  if (state.owned.includes(itemId)) return { ok: false, reason: 'owned' };
  if (state.purse < item.price) return { ok: false, reason: 'purse' };
  state.purse -= item.price;
  state.owned.push(itemId);
  if (item.kind === 'pass') {
    if (!state.unlockedWaters.includes('frostlight')) state.unlockedWaters.push('frostlight');
  } else {
    state.equipped[item.kind] = itemId;
  }
  return { ok: true, item };
}

export function equipItem(state, itemId) {
  const item = tackleById(itemId);
  if (!item || item.kind === 'pass') return { ok: false, reason: 'unknown' };
  if (!state.owned.includes(itemId)) return { ok: false, reason: 'not-owned' };
  state.equipped[item.kind] = itemId;
  return { ok: true, item };
}

export function rigWarnings(state) {
  const warnings = [];
  const line = tackleById(state.equipped.line);
  const rod = tackleById(state.equipped.rod);
  if (line && line.strength <= 6) {
    warnings.push('Cotton thread will snap on carp, pike and legends.');
  }
  if (rod && rod.reach < 26) {
    warnings.push('The Sunken Hollow needs a longer cast than this rod gives.');
  }
  if (!state.unlockedWaters.includes('frostlight')) {
    warnings.push('Frostlight Shelf is locked until the Sled Pass is bought.');
  }
  return warnings;
}
