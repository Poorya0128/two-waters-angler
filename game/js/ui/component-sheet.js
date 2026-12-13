// Check page (?photo=components): every component in every state, dark and paper.
import { icon } from './icon-set.js';

export function renderComponentSheet(el) {
  el.hidden = false;
  el.style.cssText = 'position:absolute;inset:0;background:#121A2A;padding:28px 36px;pointer-events:auto;overflow:hidden';
  el.innerHTML = `
    <div style="display:flex;gap:28px">
      <div style="flex:1">
        <div class="t-panel-title" style="color:var(--ink-text)">Buttons on dark</div>
        <div style="display:flex;flex-wrap:wrap;gap:14px;margin:16px 0">
          <button class="btn primary large cta">Begin a new day</button>
          <button class="btn secondary">Continue · Day 3</button>
          <button class="btn coin">${icon('coin')} Buy · 1,450</button>
          <button class="btn danger">Reset progress</button>
          <button class="btn ghost-dark">How to fish</button>
          <button class="btn primary force-hover">Hover</button>
          <button class="btn primary force-pressed">Pressed</button>
          <button class="btn coin" disabled><span class="need-more">Need 230 more</span></button>
          <button class="btn small secondary">Fish here</button>
          <button class="icon-btn" aria-label="Menu">${icon('menu')}</button>
          <button class="icon-btn" aria-label="Almanac">${icon('book')}</button>
        </div>
        <div style="display:flex;gap:10px;align-items:center;margin:18px 0">
          <span class="keycap">SPACE</span><span class="keycap">A</span><span class="keycap">D</span>
          <span class="keycap">${icon('mouse', 14)}</span>
          <span class="t-body" style="color:var(--ink-muted)">hold to cast · aim · strike on the take</span>
        </div>
        <div class="ink-panel" style="padding:18px">
          <div class="t-label" style="color:var(--gold-400)">Ink panel</div>
          <div class="t-body" style="margin-top:6px">The water now: Dusk Bream 63% at dusk in the Reed Drop-off.</div>
          <div style="display:flex;gap:10px;margin-top:12px">
            <span class="toast">${icon('check', 16)} Perfect cast</span>
            <span class="toast warning">Too soon — that was a tap</span>
            <span class="toast bad">Snap! The line broke.</span>
          </div>
        </div>
      </div>
      <div class="paper-panel" style="flex:1;padding:22px">
        <div class="section-title">Components on paper</div>
        <div class="tabs" style="margin:14px 0">
          <button class="tab active">RODS<span class="tab-count">2/5</span></button>
          <button class="tab">REELS<span class="tab-count">2/5</span></button>
          <button class="tab">LINES<span class="tab-count">2/6</span></button>
          <button class="tab">LURES<span class="tab-count">3/10</span></button>
        </div>
        <div style="display:flex;gap:14px">
          <div class="card selected" style="width:236px">
            <span class="selected-ribbon">SELECTED</span>
            <div style="font-family:var(--serif);font-size:19px">Stillwater Baitrunner</div>
            <div class="t-note" style="color:var(--quill-soft)">Longer take window on Lift and Sink</div>
            <div class="stat-row"><span class="stat-label">SPEED</span><span class="stat-bar"><span class="stat-fill" style="display:block;width:72%"></span></span><span class="stat-value">2.4 m/s</span></div>
            <div class="stat-row"><span class="stat-label">DRAG</span><span class="stat-bar"><span class="stat-fill improved" style="display:block;width:92%"></span></span><span class="stat-value">92%</span></div>
            <button class="btn coin small" style="width:100%;margin-top:10px">${icon('coin', 16)} Buy · 2,800</button>
          </div>
          <div class="card" style="width:236px">
            <div style="font-family:var(--serif);font-size:19px">Whiskered Mudcat</div>
            <div style="display:flex;gap:8px;margin:10px 0">
              <span class="size-badge S">S</span><span class="size-badge M">M</span><span class="size-badge L">L</span>
              <span class="size-badge TROPHY">TROPHY</span><span class="size-badge LEGEND">★ LEGEND</span>
            </div>
            <span class="equipped-badge">EQUIPPED ✓</span>
            <span class="owned-text"> OWNED</span>
            <div style="margin-top:14px;display:flex;gap:18px;align-items:center">
              <span class="stamp">NEW</span><span class="stamp clean">CLEAN</span><span class="stamp perfect">PERFECT</span>
            </div>
            <div class="progress-bar" style="margin-top:16px"><div class="progress-fill" style="width:58%"></div></div>
            <div class="progress-bar" style="margin-top:8px"><div class="progress-fill mid" style="width:35%"></div></div>
            <div class="progress-bar" style="margin-top:8px"><div class="progress-fill low" style="width:14%"></div></div>
          </div>
        </div>
        <div style="display:flex;gap:26px;align-items:center;margin-top:20px">
          <label class="t-body">Master</label>
          <div class="slider" role="slider" aria-label="Master volume" aria-valuenow="80" tabindex="0">
            <div class="slider-track"></div><div class="slider-fill" style="width:80%"></div><div class="slider-thumb" style="left:80%"></div>
          </div>
          <label class="t-body">Screen shake</label>
          <button class="toggle" role="switch" aria-checked="true" aria-label="Screen shake"></button>
          <button class="toggle" role="switch" aria-checked="false" aria-label="Reduce motion"></button>
          <button class="btn ghost-paper small">Back [Esc]</button>
        </div>
        <div class="t-note" style="color:var(--quill-soft);margin-top:16px">Longest strings: Aurora Lanternjaw · Stillwater Baitrunner · Frostlight Sled Pass · SOMETHING IS INTERESTED…</div>
      </div>
    </div>`;
}
