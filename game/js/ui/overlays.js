// Pause, settings and how-to-fish overlays.
import { drawFish } from '../fish/fish-painter.js';
import { speciesById } from '../data/species-roster.js';
import { handMotion } from '../fishing/bite-director.js';
import { icon } from './icon-set.js';

export function createPause(el, actions) {
  return {
    show(game) {
      el.hidden = false;
      el.innerHTML = `
        <div class="pause-panel paper-panel">
          <div class="pause-title">Paused</div>
          <button type="button" class="btn btn primary large" data-act="resume">Back to the water</button>
          <button type="button" class="btn btn secondary" data-act="howto">How to fish</button>
          <button type="button" class="btn btn secondary" data-act="settings">Settings</button>
          <button type="button" class="btn btn secondary" data-act="map">Valley map</button>
          <button type="button" class="btn btn ghost-paper" data-act="title">Save and title</button>
        </div>`;
      el.querySelectorAll('[data-act]').forEach((btn) => {
        btn.addEventListener('click', () => actions[btn.dataset.act]());
      });
      el.querySelector('[data-act="resume"]').focus();
    },
    hide() { el.hidden = true; },
  };
}

export function createSettings(el, actions) {
  function render(game) {
    const s = game.state.settings;
    const slider = (key, label) => `
      <div class="setting-row">
        <span class="setting-label">${label}</span>
        <input type="range" min="0" max="100" value="${s[key]}" data-setting="${key}"
          aria-label="${label}">
        <span class="setting-value">${s[key]}</span>
      </div>`;
    const toggle = (key, label) => `
      <div class="setting-row">
        <span class="setting-label">${label}</span>
        <button type="button" class="toggle" role="switch" aria-checked="${s[key]}"
          data-toggle="${key}" aria-label="${label}"><span class="toggle-knob"></span></button>
        <span class="setting-value">${s[key] ? 'On' : 'Off'}</span>
      </div>`;
    el.innerHTML = `
      <div class="settings-panel paper-panel">
        <div class="settings-title">Settings</div>
        ${slider('master', 'Master volume')}
        ${slider('music', 'Music')}
        ${slider('effects', 'Effects')}
        ${slider('ambience', 'Ambience')}
        <div class="setting-row">
          <span class="setting-label">Learner marks</span>
          <span class="segmented">
            ${['auto', 'on', 'off'].map((v) =>
              `<button type="button" class="${s.learnerMarks === v ? 'active' : ''}" data-marks="${v}">${v.toUpperCase()}</button>`).join('')}
          </span>
        </div>
        ${toggle('mouseLean', 'Mouse lean')}
        ${toggle('screenShake', 'Screen shake')}
        ${toggle('reduceMotion', 'Reduce motion')}
        ${toggle('controlHints', 'Control hints')}
        <div class="setting-row" style="justify-content:flex-end">
          <button type="button" class="btn btn primary" data-act="close">Done</button>
        </div>
      </div>`;
    el.querySelectorAll('[data-setting]').forEach((input) => {
      input.addEventListener('input', () => {
        game.state.settings[input.dataset.setting] = Number(input.value);
        input.nextElementSibling.textContent = input.value;
        actions.changed();
      });
    });
    el.querySelectorAll('[data-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.toggle;
        game.state.settings[key] = !game.state.settings[key];
        actions.changed();
        render(game);
      });
    });
    el.querySelectorAll('[data-marks]').forEach((btn) => {
      btn.addEventListener('click', () => {
        game.state.settings.learnerMarks = btn.dataset.marks;
        actions.changed();
        render(game);
      });
    });
    el.querySelector('[data-act="close"]').addEventListener('click', () => actions.close());
  }
  return {
    show(game) { el.hidden = false; render(game); },
    hide() { el.hidden = true; },
  };
}

export function createHowTo(el, actions) {
  const cards = [
    {
      title: '1 · Cast',
      text: 'Aim with A and D or the mouse. Set depth with W and S. Hold Space, let go on the gold mark for a perfect cast. Q changes lure.',
      species: 'silver-rudd', hand: null,
    },
    {
      title: '2 · Read the float',
      text: 'Every fish bites in its own hand: knock, lift, slide, sink, snatch or rattle. Small taps are interest. Strike only on the take.',
      species: 'dusk-bream', hand: 'lift',
    },
    {
      title: '3 · Fight',
      text: 'Hold to reel, release to ease. Keep the needle in the green. Lean against runs with A and D. Ease off on head-shakes.',
      species: 'reedline-pike', hand: 'slide',
    },
    {
      title: '4 · Fill the almanac',
      text: 'Sell the creel each night, fill Ottilie\'s orders, buy better tackle, and earn FIRST, CLEAN and PERFECT stamps for all 24 fish.',
      species: 'aurora-lanternjaw', hand: 'sink',
    },
  ];
  return {
    show() {
      el.hidden = false;
      el.innerHTML = `
        <div class="howto-panel paper-panel">
          <div class="howto-title">How to fish</div>
          <div class="howto-cards">
            ${cards.map((card, i) => `
              <div class="howto-card card">
                <canvas data-card="${i}"></canvas>
                <div class="howto-card-title">${card.title}</div>
                <div class="howto-card-text">${card.text}</div>
              </div>`).join('')}
          </div>
          <div class="howto-footer">Every fish bites in its own hand.</div>
          <div style="text-align:center;margin-top:12px">
            <button type="button" class="btn btn primary" data-act="close">Back</button>
          </div>
        </div>`;
      el.querySelectorAll('canvas[data-card]').forEach((canvas) => {
        const card = cards[Number(canvas.dataset.card)];
        canvas.width = 412;
        canvas.height = 240;
        const ctx = canvas.getContext('2d');
        ctx.scale(2, 2);
        const grad = ctx.createLinearGradient(0, 0, 0, 120);
        grad.addColorStop(0, '#7A4B8C');
        grad.addColorStop(0.45, '#F08A6A');
        grad.addColorStop(0.5, '#2F6F74');
        grad.addColorStop(1, '#133944');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 206, 120);
        ctx.strokeStyle = 'rgba(255,250,238,0.7)';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(0, 60); ctx.lineTo(206, 60); ctx.stroke();
        if (card.hand) {
          const m = handMotion(card.hand, 0.7);
          ctx.fillStyle = '#E8D9B8';
          ctx.beginPath(); ctx.ellipse(150 + m.dx * 0.5, 60 + m.dy, 6, 8, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#C8452C';
          ctx.beginPath(); ctx.ellipse(150 + m.dx * 0.5, 54 + m.dy, 4.4, 4.4, 0, 0, Math.PI * 2); ctx.fill();
        }
        drawFish(ctx, speciesById(card.species), {
          x: 96, y: 92, lengthPx: 118, bend: 1.1, light: 1.05,
        });
      });
      el.querySelector('[data-act="close"]').addEventListener('click', () => actions.close());
      el.querySelector('[data-act="close"]').focus();
    },
    hide() { el.hidden = true; },
  };
}
