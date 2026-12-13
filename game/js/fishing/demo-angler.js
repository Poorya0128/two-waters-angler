// The attract-mode angler: casts, strikes and fights on its own.
export function createDemoAngler(session, rng) {
  let timer = 0;
  let holding = false;
  return {
    frame(dt) {
      timer -= dt;
      const pressed = new Set();
      const released = new Set();
      const held = new Set();
      const phase = session.phase;
      if (phase === 'ready' && timer <= 0) {
        session.setAim(rng.range(11, 24));
        session.setDepth(rng.range(0.8, 4.5));
        pressed.add('primary');
        holding = true;
        timer = rng.range(0.75, 1.05);
      } else if (phase === 'charging') {
        held.add('primary');
        if (timer <= 0) {
          released.add('primary');
          holding = false;
          timer = 1;
        }
      } else if (phase === 'take') {
        if (session.takeElapsed > session.window * 0.3) pressed.add('primary');
      } else if (phase === 'fighting') {
        const readout = session.readout();
        if (readout.tension < 0.7 && readout.mood !== 'shake') held.add('primary');
        if (readout.mood === 'run') held.add(session.fight.runDir > 0 ? 'aimLeft' : 'aimRight');
      } else if (phase === 'card' && timer <= 0) {
        pressed.add('primary');
        timer = 1.2;
      } else if ((phase === 'waiting' || phase === 'interested') && session.waitTime > 22) {
        pressed.add('reelIn');
      }
      if (holding && phase !== 'charging') held.add('primary');
      return {
        held, pressed, released,
        pointer: { x: 480, y: 344, inStage: true, down: false },
        wheel: 0, shift: false, mouseLean: 0,
      };
    },
  };
}
