// The cast power meter with its gold mark centred on pNeed = dAim / reach (§2.7, §4.3).
import { tackleById } from '../data/tackle-catalog.js';
import { clamp } from '../core/math-kit.js';

export function createPowerMeter(el) {
  el.innerHTML = `
    <div class="power-labels"><span>POWER</span><span data-role="dist"></span></div>
    <div class="power-capsule">
      <div class="power-fill" data-role="fill"></div>
      <div class="power-mark" data-role="mark"></div>
    </div>`;
  const fill = el.querySelector('[data-role="fill"]');
  const mark = el.querySelector('[data-role="mark"]');
  const dist = el.querySelector('[data-role="dist"]');
  return {
    show(power, rodId, aimDist) {
      const rod = tackleById(rodId);
      const reach = rod ? rod.reach : 22;
      const markWidth = rod ? rod.mark : 0.14;
      const pNeed = clamp(aimDist / reach, 0, 1);
      const leftFrac = clamp(pNeed - markWidth / 2, 0, 1 - markWidth);
      const onMark = Math.abs(power - pNeed) <= markWidth / 2;
      el.hidden = false;
      fill.style.width = `${power * 100}%`;
      mark.style.left = `${leftFrac * 100}%`;
      mark.style.width = `${markWidth * 100}%`;
      mark.classList.toggle('flash', onMark);
      dist.textContent = `${aimDist.toFixed(0)} m · ${rod ? rod.short : ''}`;
    },
    hide() { el.hidden = true; },
  };
}
