// The title screen over the living lake.
import { icon, squiggle } from './icon-set.js';
import { TEXT } from '../data/ui-text.js';
import { currentCounts, contentStripText } from '../data/content-counts.js';

export function createTitleScreen(el, actions) {
  let confirmReset = false;
  function render(game) {
    const resumed = actions.hasSave();
    el.innerHTML = `
      <div class="title-shade"></div>
      <div class="title-block">
        <div class="logo-fish">${icon('fish', 44)}</div>
        <div class="logo-word">WRENWATER</div>
        <div class="logo-wave">${squiggle(430, '#F5C542')}</div>
        <div class="title-subtitle">${TEXT.subtitle}</div>
        <div class="title-tagline">${TEXT.tagline}</div>
      </div>
      <div class="title-menu">
        ${resumed ? `<button type="button" class="btn btn primary large" data-act="continue">Continue — Day ${game.state.day}</button>` : ''}
        <button type="button" class="btn ${resumed ? 'btn secondary' : 'btn primary'} large" data-act="new">${resumed ? 'New almanac' : 'Start fishing'}</button>
        <button type="button" class="btn btn ghost-dark large" data-act="howto">How to fish</button>
        <button type="button" class="btn btn ghost-dark large" data-act="settings">Settings</button>
        <div class="title-confirm">${confirmReset ? 'Start over? Your almanac will be cleared. Press New almanac again.' : ''}</div>
      </div>
      <div class="title-bottom">${contentStripText(currentCounts())}
        <span class="title-version">v1.0</span></div>`;
    el.querySelectorAll('[data-act]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const act = btn.dataset.act;
        if (act === 'continue') actions.continueGame();
        if (act === 'new') {
          if (resumed && !confirmReset) {
            confirmReset = true;
            render(game);
            return;
          }
          confirmReset = false;
          actions.newGame();
        }
        if (act === 'howto') actions.openHowTo();
        if (act === 'settings') actions.openSettings();
      });
    });
    const first = el.querySelector('.btn primary');
    if (first) first.focus();
  }
  return {
    show(game) { el.hidden = false; confirmReset = false; render(game); },
    hide() { el.hidden = true; },
  };
}
