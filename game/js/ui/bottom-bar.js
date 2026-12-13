// Bottom bar: control hints, the content strip and the loadout chips.
import { icon } from './icon-set.js';
import { tackleById } from '../data/tackle-catalog.js';
import { currentCounts, contentStripText } from '../data/content-counts.js';

const SLOT_ICONS = { rod: 'rod', reel: 'reel', line: 'line', lure: 'lure', float: 'float' };
const SLOT_LABELS = { rod: 'ROD', reel: 'REEL', line: 'LINE', lure: 'LURE', float: 'FLOAT' };

export function createBottomBar(els, actions) {
  const { hintsEl, chipsEl, stripEl } = els;
  stripEl.textContent = contentStripText(currentCounts());
  return {
    update(game, session, opts = {}) {
      const state = game.state;
      if (state.settings.controlHints) {
        const phase = session ? session.phase : 'ready';
        let hints;
        if (phase === 'fighting') {
          hints = `<span class="keycap">SPACE</span><span class="hint-text">hold to reel, release to ease</span>
            <span class="keycap">A</span><span class="keycap">D</span><span class="hint-text">lean</span>`;
        } else if (phase === 'waiting' || phase === 'interested' || phase === 'take') {
          hints = `<span class="keycap">SPACE</span><span class="hint-text">strike on the take</span>
            <span class="keycap">R</span><span class="hint-text">reel in</span>`;
        } else {
          hints = `<span class="keycap">SPACE</span><span class="hint-text">hold and release to cast</span>
            <span class="keycap">A</span><span class="keycap">D</span><span class="hint-text">aim</span>
            <span class="keycap">W</span><span class="keycap">S</span><span class="hint-text">depth</span>
            <span class="keycap">Q</span><span class="hint-text">lure</span>`;
        }
        if (hintsEl.innerHTML !== hints) hintsEl.innerHTML = hints;
      } else {
        hintsEl.innerHTML = '';
      }
      const chips = ['rod', 'reel', 'line', 'lure', 'float'].map((slot) => {
        const item = tackleById(state.equipped[slot]);
        const extra = slot === 'lure' && session
          ? `<span class="chip-depth">${session.depthM.toFixed(1)} m</span>` : '';
        return `<button type="button" class="loadout-chip" data-slot="${slot}"
          aria-label="${SLOT_LABELS[slot]}: ${item.name}. Open the shop.">
          ${icon(SLOT_ICONS[slot], 17)}
          <span class="chip-text"><span class="chip-slot">${SLOT_LABELS[slot]}</span>
          <span class="chip-value">${item.short}${extra}</span></span></button>`;
      }).join('');
      if (chipsEl.innerHTML !== chips) {
        chipsEl.innerHTML = chips;
        chipsEl.querySelectorAll('.loadout-chip').forEach((chip) => {
          chip.addEventListener('click', () => actions.openShop(chip.dataset.slot));
        });
      }
    },
  };
}
