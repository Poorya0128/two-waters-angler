// Bottom bar (§4.5): state control hints, 6 interactive loadout chips, and full content strip.
import { icon } from './icon-set.js';
import { tackleById } from '../data/tackle-catalog.js';
import { currentCounts, contentStripText } from '../data/content-counts.js';

export function createBottomBar(els, actions) {
  const { hintsEl, chipsEl, stripEl } = els;
  stripEl.textContent = contentStripText(currentCounts());

  return {
    update(game, session) {
      const state = game.state;
      const phase = session ? session.phase : 'ready';
      const canAdjust = phase === 'ready' || phase === 'waiting';

      if (state.settings.controlHints) {
        let hints;
        if (phase === 'fighting') {
          hints = `<span class="keycap">SPACE</span><span class="hint-text"><b>REEL</b> · ease on runs</span>
            <span class="keycap">A</span><span class="keycap">D</span><span class="hint-text"><b>LEAN</b> · keep needle green</span>`;
        } else if (phase === 'waiting' || phase === 'interested' || phase === 'take') {
          hints = `<span class="keycap">SPACE</span><span class="hint-text"><b>STRIKE</b> on the take</span>
            <span class="keycap">R</span><span class="hint-text"><b>REEL IN</b></span>`;
        } else if (phase === 'card') {
          hints = `<span class="keycap">ANY KEY</span><span class="hint-text"><b>CONTINUE</b></span>
            <span class="keycap">J</span><span class="hint-text">ALMANAC</span>
            <span class="keycap">M</span><span class="hint-text">TRAVEL</span>
            <span class="keycap">E</span><span class="hint-text">END DAY</span>`;
        } else {
          hints = `<span class="keycap">SPACE</span><span class="hint-text"><b>HOLD TO CAST</b></span>
            <span class="keycap">A</span><span class="keycap">D</span><span class="hint-text">AIM</span>
            <span class="keycap">T</span><span class="hint-text">HOUR</span>
            <span class="keycap">J</span><span class="hint-text">ALMANAC</span>
            <span class="keycap">E</span><span class="hint-text">END DAY</span>`;
        }
        if (hintsEl.innerHTML !== hints) hintsEl.innerHTML = hints;
      } else {
        hintsEl.innerHTML = '';
      }

      const rod = tackleById(state.equipped.rod);
      const reel = tackleById(state.equipped.reel);
      const line = tackleById(state.equipped.line);
      const lure = tackleById(state.equipped.lure);
      const fl = tackleById(state.equipped.float);
      const depthStr = session ? session.depthM.toFixed(1) : '1.5';
      const tipDisabled = canAdjust ? '' : ' title="Adjust when ready or waiting"';

      const chipsHtml = `
        <div class="loadout-chip">
          ${icon('rod', 15)}<span class="chip-slot">ROD</span>
          <span class="chip-value">${rod.short.toUpperCase()} · ${rod.reach} m</span>
        </div>
        <div class="loadout-chip">
          ${icon('reel', 15)}<span class="chip-slot">REEL</span>
          <span class="chip-value">${reel.short.toUpperCase()} · ${Math.round(reel.dragAt * 100)}%</span>
        </div>
        <div class="loadout-chip">
          ${icon('line', 15)}<span class="chip-slot">LINE</span>
          <span class="chip-value">${line.short.toUpperCase()} · ${line.strength} lb</span>
        </div>
        <div class="loadout-chip interactive" data-chip="lure"${tipDisabled}>
          <button type="button" data-act="lure-prev" aria-label="Previous lure" ${canAdjust ? '' : 'disabled'}>◀</button>
          <span class="chip-value">${lure.short.toUpperCase()}</span>
          <button type="button" data-act="lure-next" aria-label="Next lure" ${canAdjust ? '' : 'disabled'}>▶</button>
          <span class="chip-slot">[Q]</span>
        </div>
        <div class="loadout-chip interactive" data-chip="depth"${tipDisabled}>
          <span class="chip-slot">DEPTH</span>
          <span class="chip-value">${depthStr} m</span>
          <button type="button" data-act="depth-up" aria-label="Shallower depth" ${canAdjust ? '' : 'disabled'}>▲</button>
          <button type="button" data-act="depth-down" aria-label="Deeper depth" ${canAdjust ? '' : 'disabled'}>▼</button>
        </div>
        <div class="loadout-chip">
          ${icon('float', 15)}<span class="chip-slot">FLOAT</span>
          <span class="chip-value">${fl.short.toUpperCase()}</span>
        </div>`;

      if (chipsEl.innerHTML !== chipsHtml) {
        chipsEl.innerHTML = chipsHtml;
        const bind = (act, fn) => {
          const btn = chipsEl.querySelector(`[data-act="${act}"]`);
          if (btn) btn.addEventListener('click', (e) => { e.stopPropagation(); fn(); });
        };
        bind('lure-prev', () => actions.cycleLure && actions.cycleLure(-1));
        bind('lure-next', () => actions.cycleLure && actions.cycleLure(1));
        bind('depth-up', () => actions.stepDepth && actions.stepDepth(-0.5));
        bind('depth-down', () => actions.stepDepth && actions.stepDepth(0.5));
      }
    },
  };
}
