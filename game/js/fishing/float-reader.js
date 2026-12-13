// Reads the float: wave noise, taps, the take, and the trace history.
import { handMotion, tapMotion } from './bite-director.js';
import { WEATHERS } from '../data/weather-kinds.js';
import { tackleById } from '../data/tackle-catalog.js';
function surfaceOffsetAt(x, animTime, weather) {
  const amp = weather === 'storm' ? 3.2 : weather === 'breezy' ? 1.8 : 1.0;
  return Math.sin(x * 0.045 + animTime * 2.1) * amp * 0.55
    + Math.sin(x * 0.013 - animTime * 1.3) * amp * 0.45;
}

export function createFloatReader() {
  const history = [];
  return {
    history,
    reset() { history.length = 0; },
    sample(state, animTime, weather, floatId, water) {
      const floatItem = tackleById(floatId);
      const amp = floatItem ? floatItem.amplitude : 1;
      const waveAmp = floatItem ? floatItem.wave : 1;
      let dy = 0;
      let dx = 0;
      if (water.id === 'willow') {
        dy += surfaceOffsetAt(state.x, animTime, weather) * waveAmp
          * WEATHERS[weather].noiseMult * 0.8;
        dy += Math.sin(animTime * 3.1 + state.x * 0.05) * 1.1 * waveAmp;
      }
      if (state.tapPhase !== null && state.tapPhase !== undefined) {
        const m = tapMotion(state.handId, state.tapPhase);
        dy += m.dy * amp * WEATHERS[weather].tapMult;
        dx += m.dx;
      }
      if (state.takePhase !== null && state.takePhase !== undefined) {
        const m = handMotion(state.handId, state.takePhase);
        dy += m.dy * Math.min(amp, 1.5);
        dx += m.dx;
      }
      const point = { t: animTime, dy, dx, phase: state.phase };
      history.push(point);
      while (history.length && animTime - history[0].t > 6) history.shift();
      return { dy, dx };
    },
  };
}
