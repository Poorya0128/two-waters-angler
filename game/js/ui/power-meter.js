// The cast power meter with its gold mark.
import { tackleById } from '../data/tackle-catalog.js';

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
      const markWidth = rod ? rod.mark : 0.14;
      el.hidden = false;
      fill.style.width = `${power * 100}%`;
      mark.style.left = `${(1 - markWidth) * 100}%`;
      mark.style.width = `${markWidth * 100}%`;
      mark.classList.toggle('flash', power >= 1 - markWidth);
      dist.textContent = `${aimDist.toFixed(0)} m · ${rod ? rod.short : ''}`;
    },
    hide() { el.hidden = true; },
  };
}
