// The Bent Hook shop: tabs, cards, comparison, rig chips and Ottilie's words.
import { TACKLE, SHOP_TABS, tackleById, tackleOfKind } from '../data/tackle-catalog.js';
import { OTTILIE } from '../data/ui-text.js';
import { icon } from './icon-set.js';
import { speciesById } from '../data/species-roster.js';
import { formatWeight } from '../economy/catch-valuation.js';
import { rigWarnings } from '../economy/tackle-locker.js';

const KIND_ICONS = { rod: 'rod', reel: 'reel', line: 'line', lure: 'lure', float: 'float', pass: 'pass' };

function statLine(item) {
  switch (item.kind) {
    case 'rod': return `Reach ${item.reach} m · lean ×${item.leanPower.toFixed(2)}`;
    case 'reel': return `Speed ${item.speed.toFixed(1)} m/s · drag at ${Math.round(item.dragAt * 100)}%`;
    case 'line': return `${item.strength} lb · stealth ${Math.round(item.stealth * 100)}%`;
    case 'lure': return item.surface ? 'Surface' : item.bottom ? 'On the floor' : `Fishes ${item.defaultDepth.toFixed(1)} m`;
    case 'float': return `Tap ×${item.amplitude.toFixed(1)} · window +${item.windowBonus.toFixed(2)} s`;
    case 'pass': return 'Unlocks the frozen lake';
    default: return '';
  }
}

export function createTackleShop(el, actions) {
  let tab = 'rod';
  let selectedId = null;
  let speech = '';

  function render(game) {
    const state = game.state;
    const items = tackleOfKind(tab);
    if (!selectedId || !items.some((i) => i.id === selectedId)) {
      selectedId = items.find((i) => !state.owned.includes(i.id))?.id || items[0].id;
    }
    const selected = tackleById(selectedId);
    const owned = state.owned.includes(selectedId);
    const equippedId = selected.kind === 'pass' ? null : state.equipped[selected.kind];
    const equippedItem = equippedId ? tackleById(equippedId) : null;
    const hour = state.minute;
    const greeting = hour < 720 ? OTTILIE.greetings.morning
      : hour < 1020 ? OTTILIE.greetings.afternoon
      : hour < 1200 ? OTTILIE.greetings.evening : OTTILIE.greetings.night;
    const tabs = SHOP_TABS.map((t) => {
      const count = tackleOfKind(t.id).filter((i) => state.owned.includes(i.id)).length;
      const total = tackleOfKind(t.id).length;
      return `<button type="button" class="tab ${tab === t.id ? 'active' : ''}" data-tab="${t.id}">
        ${icon(KIND_ICONS[t.id], 15)} ${t.label} <span class="tab-count">${count}/${total}</span></button>`;
    }).join('');
    const cards = items.map((item) => {
      const isOwned = state.owned.includes(item.id);
      const isEquipped = equippedId === item.id;
      const afford = state.purse >= item.price;
      return `<button type="button" class="shop-card card ${selectedId === item.id ? 'selected' : ''}" data-item="${item.id}">
        ${isEquipped ? '<span class="equipped-badge">EQUIPPED</span>' : ''}
        <span class="shop-item-art">${icon(KIND_ICONS[item.kind], 34)}</span>
        <span class="shop-item-name">${item.name}</span>
        <span class="shop-item-effect">${item.effect}</span>
        <span class="shop-item-foot">
          ${isOwned ? '<span class="owned-text">Owned</span>'
            : `<span class="price ${afford ? '' : 'cannot'}">${icon('coin', 15)} ${item.price.toLocaleString('en-GB')}</span>`}
          <span class="shop-item-stat">${statLine(item)}</span>
        </span>
      </button>`;
    }).join('');
    const orders = state.orders.map((o) => {
      const s = speciesById(o.speciesId);
      return `<div class="notice-order"><span class="order-name">${s.name} ≥ ${formatWeight(o.targetLb)}</span>
        <div class="order-reward">${o.filled ? 'Filled — thank you!' : `bonus +${o.bonus} coins`}</div></div>`;
    }).join('');
    const warnings = rigWarnings(state);
    const rigChips = ['rod', 'reel', 'line', 'lure', 'float'].map((slot) => {
      const item = tackleById(state.equipped[slot]);
      return `<button type="button" class="rig-chip ${tab === slot ? 'active' : ''}" data-rig="${slot}">
        <span class="rig-chip-slot">${slot.toUpperCase()}</span>
        <span class="rig-chip-value">${item.short}</span></button>`;
    }).join('');
    let compare = '';
    if (selected.kind !== 'pass' && equippedItem && equippedItem.id !== selected.id) {
      compare = `<div class="compare-header"><span class="compare-title">${selected.name} vs ${equippedItem.name}</span></div>
        <div class="compare-deltas">${statLine(selected)} · now: ${statLine(equippedItem)}</div>
        <div class="compare-sentence">${OTTILIE.items[selected.id] || ''}</div>`;
    } else {
      compare = `<div class="compare-header"><span class="compare-title">${selected.name}</span></div>
        <div class="compare-deltas">${statLine(selected)}</div>
        <div class="compare-sentence">${OTTILIE.items[selected.id] || ''}</div>`;
    }
    const canBuy = !owned && state.purse >= selected.price;
    el.innerHTML = `
      <div class="shop-speech paper-panel">${speech || greeting}</div>
      <div class="counter-notice" style="left:22px;top:594px;width:222px">
        <span class="pin" style="background:#C8452C"></span>
        <div class="notice-title">OTTILIE'S ORDERS · DAY ${state.day}</div>
        ${orders}
        <div class="notice-footer">Bring them to the ledger tonight.</div>
      </div>
      <div class="shop-panel paper-panel">
        <div class="shop-header">
          <div>
            <div class="shop-title">The Bent Hook</div>
            <div class="shop-subtitle">TACKLE · BAIT · ORDERS · DAY ${state.day}</div>
          </div>
          <div class="shop-purse">
            <div class="shop-purse-amount">${icon('coin', 22)} ${state.purse.toLocaleString('en-GB')}</div>
            <div class="shop-owned-tally">${state.owned.length}/31 owned</div>
          </div>
        </div>
        <div class="shop-tabs tabs">${tabs}</div>
        <div class="shop-grid">${cards}
          <div class="rig-check">
            <div class="rig-check-title">RIG CHECK</div>
            ${warnings.length ? warnings.map((w) => `<div class="rig-row warn"><span class="rig-text">${w}</span></div>`).join('')
              : '<div class="rig-row good"><span class="rig-text">Your rig can reach and hold what lives here.</span></div>'}
          </div>
        </div>
        <div class="shop-compare">${compare}</div>
        <div class="shop-bottom">
          <div class="rig-chips">${rigChips}</div>
          <div class="shop-actions">
            ${owned
              ? (selected.kind === 'pass'
                ? '<button type="button" class="btn btn secondary" disabled>Pass owned</button>'
                : `<button type="button" class="btn btn primary" data-act="equip" ${equippedId === selected.id ? 'disabled' : ''}>${equippedId === selected.id ? 'Equipped' : 'Equip'}</button>`)
              : `<button type="button" class="btn btn coin" data-act="buy" ${canBuy ? '' : 'disabled'}>
                  Buy ${icon('coin', 16)} ${selected.price.toLocaleString('en-GB')}
                  ${canBuy ? '' : `<span class="need-more">need ${(selected.price - state.purse).toLocaleString('en-GB')} more</span>`}
                </button>`}
            <button type="button" class="btn btn ghost-paper" data-act="back">Back to the water</button>
          </div>
        </div>
      </div>`;
    el.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        tab = btn.dataset.tab;
        selectedId = null;
        speech = OTTILIE.tabs[tab];
        render(game);
      });
    });
    el.querySelectorAll('[data-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedId = btn.dataset.item;
        speech = OTTILIE.items[selectedId] || '';
        render(game);
      });
    });
    el.querySelectorAll('[data-rig]').forEach((btn) => {
      btn.addEventListener('click', () => {
        tab = btn.dataset.rig;
        selectedId = state.equipped[tab];
        render(game);
      });
    });
    const buy = el.querySelector('[data-act="buy"]');
    if (buy) buy.addEventListener('click', () => {
      const result = actions.buy(selectedId);
      speech = result.ok ? OTTILIE.purchase : OTTILIE.cannotAfford;
      render(game);
    });
    const equip = el.querySelector('[data-act="equip"]');
    if (equip) equip.addEventListener('click', () => {
      actions.equip(selectedId);
      render(game);
    });
    el.querySelector('[data-act="back"]').addEventListener('click', () => actions.closeShop());
  }
  return {
    show(game, openTab) {
      el.hidden = false;
      if (openTab && SHOP_TABS.some((t) => t.id === openTab)) tab = openTab;
      selectedId = null;
      speech = '';
      render(game);
    },
    hide() { el.hidden = true; },
    refresh(game) { if (!el.hidden) render(game); },
    setTab(next) { tab = next; selectedId = null; },
  };
}
