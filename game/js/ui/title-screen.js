// The title screen over the living dawn lake (§4.8).
import { icon } from './icon-set.js';
import { TEXT } from '../data/ui-text.js';
import { currentCounts, contentStripText } from '../data/content-counts.js';

export function createTitleScreen(el, actions) {
  let confirmReset = false;

  function waveSvg() {
    return `<svg class="logo-wave" width="540" height="22" viewBox="0 0 540 22" aria-hidden="true">
      <path d="M2 12 Q 68 4 135 12 T 270 12 T 405 12 T 538 12" fill="none" stroke="#FFE7A3" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M12 16 Q 78 9 145 16 T 280 16 T 415 16 T 528 16" fill="none" stroke="#2FB5A8" stroke-width="2" stroke-linecap="round" opacity="0.88"/>
      <line x1="436" y1="3" x2="436" y2="17" stroke="#2B2118" stroke-width="1.8"/>
      <path d="M431 10 A 5 5 0 0 1 441 10 Z" fill="#E0475B"/>
      <path d="M431 10 A 5 5 0 0 0 441 10 Z" fill="#FFFDF6"/>
    </svg>`;
  }

  function render(game) {
    const resumed = actions.hasSave();
    el.innerHTML = `
      <div class="title-shade"></div>
      <div class="title-block">
        <div class="logo-fish">${icon('fish', 44)}</div>
        <div class="logo-word">WRENWATER</div>
        ${waveSvg()}
        <div class="title-subtitle">${TEXT.subtitle}</div>
        <div class="title-tagline">${TEXT.tagline}</div>
      </div>
      <div class="title-menu">
        ${resumed ? `<button type="button" class="btn btn primary large cta" data-act="continue">CONTINUE · DAY ${game.state.day}</button>` : ''}
        <button type="button" class="btn ${resumed ? 'btn ghost-dark' : 'btn primary large cta'}" data-act="new">${resumed ? 'BEGIN A NEW DAY' : 'BEGIN A NEW DAY'}</button>
        <button type="button" class="btn btn secondary" data-act="almanac">THE ALMANAC</button>
        <button type="button" class="btn btn secondary" data-act="howto">HOW TO FISH</button>
        <button type="button" class="btn btn ghost-dark" data-act="demo">WATCH WREN FISH</button>
        <button type="button" class="btn btn ghost-dark" data-act="settings">SETTINGS</button>
        <div class="title-confirm">${confirmReset ? 'This starts a new almanac. Press again to confirm.' : ''}</div>
      </div>
      <div class="title-bottom">${contentStripText(currentCounts())}
        <span class="title-version">v1.0</span></div>`;

    el.querySelectorAll('[data-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.act;
        if (act === 'continue') actions.continueGame();
        else if (act === 'new') {
          if (resumed && !confirmReset) {
            confirmReset = true;
            render(game);
            return;
          }
          confirmReset = false;
          actions.newGame();
        } else if (act === 'almanac') actions.openAlmanac && actions.openAlmanac();
        else if (act === 'howto') actions.openHowTo();
        else if (act === 'demo') actions.startDemo && actions.startDemo();
        else if (act === 'settings') actions.openSettings();
      });
    });

    const first = el.querySelector('.btn.primary');
    if (first) first.focus();
  }

  return {
    show(game) { el.hidden = false; confirmReset = false; render(game); },
    hide() { el.hidden = true; },
  };
}
