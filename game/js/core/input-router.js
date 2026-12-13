// Turns keyboard and pointer events into one InputFrame per update step.
import { pointerToLogical } from './screen-scaler.js';

const KEY_ACTIONS = {
  Space: 'primary',
  KeyA: 'aimLeft', ArrowLeft: 'aimLeft',
  KeyD: 'aimRight', ArrowRight: 'aimRight',
  KeyW: 'depthUp', ArrowUp: 'depthUp',
  KeyS: 'depthDown', ArrowDown: 'depthDown',
  KeyQ: 'lureNext',
  KeyR: 'reelIn',
  KeyT: 'nextHour',
  KeyM: 'travel',
  KeyJ: 'almanac',
  Escape: 'pause',
  KeyE: 'endDay',
  Enter: 'confirm',
  Digit1: 'tab1', Digit2: 'tab2', Digit3: 'tab3',
  Digit4: 'tab4', Digit5: 'tab5', Digit6: 'tab6',
};

export function createInputRouter({ screenEl, canvas, isFishingActive, onAnyInput }) {
  const held = new Set();
  const pressedQueue = new Set();
  const releasedQueue = new Set();
  const pointer = { x: 480, y: 344, inStage: true, down: false };
  let wheelSteps = 0;
  let shiftDown = false;
  let aimRepeatTimer = 0;

  function press(action) {
    if (!held.has(action)) pressedQueue.add(action);
    held.add(action);
  }
  function release(action) {
    if (held.delete(action)) releasedQueue.add(action);
  }
  function releaseAll() {
    for (const action of [...held]) release(action);
    pointer.down = false;
  }

  window.addEventListener('keydown', (ev) => {
    if (onAnyInput) onAnyInput(ev);
    shiftDown = ev.shiftKey;
    let action = KEY_ACTIONS[ev.code];
    if (ev.code === 'KeyQ' && ev.shiftKey) action = 'lurePrev';
    if (ev.code === 'Escape') pressedQueue.add('back');
    if (!action) {
      pressedQueue.add('anyKey');
      return;
    }
    if (isFishingActive() && (ev.code === 'Space' || ev.code.startsWith('Arrow'))) {
      ev.preventDefault();
    }
    if (ev.repeat) return;
    pressedQueue.add('anyKey');
    press(action);
  });
  window.addEventListener('keyup', (ev) => {
    shiftDown = ev.shiftKey;
    let action = KEY_ACTIONS[ev.code];
    if (ev.code === 'KeyQ') {
      release('lureNext');
      release('lurePrev');
      return;
    }
    if (action) release(action);
  });
  window.addEventListener('blur', releaseAll);

  function updatePointer(ev) {
    const p = pointerToLogical(screenEl, ev.clientX, ev.clientY);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.inStage = p.x >= 0 && p.x < 960 && p.y >= 64 && p.y < 728;
  }
  canvas.addEventListener('pointerdown', (ev) => {
    if (onAnyInput) onAnyInput(ev);
    updatePointer(ev);
    if (ev.button !== 0) return;
    try { canvas.setPointerCapture(ev.pointerId); } catch { /* not fatal */ }
    pointer.down = true;
    pressedQueue.add('anyKey');
    press('primary');
  });
  canvas.addEventListener('pointermove', updatePointer);
  canvas.addEventListener('pointerup', (ev) => {
    updatePointer(ev);
    if (ev.button !== 0) return;
    pointer.down = false;
    release('primary');
  });
  canvas.addEventListener('pointercancel', releaseAll);
  canvas.addEventListener('lostpointercapture', () => {
    if (pointer.down) {
      pointer.down = false;
      release('primary');
    }
  });
  canvas.addEventListener('wheel', (ev) => {
    ev.preventDefault();
    wheelSteps += ev.deltaY < 0 ? 1 : -1;
  }, { passive: false });
  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

  return {
    frame(dt) {
      // Aim keys repeat 10 times a second while held.
      aimRepeatTimer -= dt;
      if (aimRepeatTimer <= 0) {
        if (held.has('aimLeft')) pressedQueue.add('aimLeft');
        if (held.has('aimRight')) pressedQueue.add('aimRight');
        aimRepeatTimer = 0.1;
      }
      const frame = {
        held: new Set(held),
        pressed: new Set(pressedQueue),
        released: new Set(releasedQueue),
        pointer: { x: pointer.x, y: pointer.y, inStage: pointer.inStage, down: pointer.down },
        wheel: Math.max(-1, Math.min(1, wheelSteps)),
        shift: shiftDown,
      };
      pressedQueue.clear();
      releasedQueue.clear();
      wheelSteps = 0;
      return frame;
    },
    releaseAll,
    get pointer() { return pointer; },
  };
}

export function emptyFrame() {
  return {
    held: new Set(), pressed: new Set(), released: new Set(),
    pointer: { x: 480, y: 344, inStage: true, down: false },
    wheel: 0, shift: false,
  };
}
