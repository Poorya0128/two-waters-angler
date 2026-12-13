// Drives the real game in headless Chrome: boot, cast, strike, fight, screens.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchChrome, startServer, type CdpSession } from './cdp-client.ts';

const repoDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const notesDir = join(repoDir, '..', 'notes', 'playtest');
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function state(session: CdpSession): Promise<any> {
  return session.evaluate('window.wrenwaterDebug ? window.wrenwaterDebug.getState() : null');
}
async function key(session: CdpSession, code: string, keyName: string, down = true): Promise<void> {
  await session.send('Input.dispatchKeyEvent', {
    type: down ? 'keyDown' : 'keyUp', code, key: keyName, windowsVirtualKeyCode: 0,
  });
}
async function tap(session: CdpSession, code: string, keyName: string, holdMs = 90): Promise<void> {
  await key(session, code, keyName, true);
  await sleep(holdMs);
  await key(session, code, keyName, false);
}
async function shot(session: CdpSession, name: string): Promise<void> {
  mkdirSync(notesDir, { recursive: true });
  const res = await session.send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
  writeFileSync(join(notesDir, `${name}.jpg`), Buffer.from(res.data, 'base64'));
}
async function waitPhase(session: CdpSession, phases: string[], timeoutMs: number): Promise<any> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const s = await state(session);
    if (s && phases.includes(s.phase)) return s;
    await sleep(160);
  }
  throw new Error(`phase never became ${phases.join('/')} (now ${JSON.stringify(await state(session))})`);
}

async function main(): Promise<void> {
  const scenario = process.argv[2] || 'boot';
  const server = await startServer(repoDir, 8138);
  const { session, cleanup } = await launchChrome(9335);
  const errors: string[] = [];
  session.on('Runtime.exceptionThrown', (p: any) => {
    errors.push(String(p.exceptionDetails?.exception?.description || 'exception'));
  });
  try {
    await session.navigate('http://127.0.0.1:8138/?fresh=1&seed=4242&debug=1&timescale=6');
    await sleep(1800);
    let s = await state(session);
    if (!s) throw new Error('debug handle missing');
    console.log('boot', JSON.stringify(s));
    await shot(session, `${scenario}-title`);
    if (scenario === 'boot') return;

    // Start fishing: click Start, then Fish here.
    await session.evaluate(`document.querySelector('[data-act="new"], [data-act="continue"]')?.click()`);
    await sleep(600);
    await session.evaluate(`document.querySelector('[data-fish="willow"]')?.click()`);
    await sleep(600);
    s = await state(session);
    console.log('fishing', JSON.stringify(s));
    if (s.screen !== 'fishing') throw new Error(`expected fishing screen, got ${s.screen}`);
    await shot(session, `${scenario}-ready`);
    if (scenario === 'layout') {
      await tap(session, 'KeyJ', 'j');
      await sleep(500);
      await shot(session, 'layout-almanac');
      await tap(session, 'Escape', 'Escape');
      await tap(session, 'KeyM', 'm');
      await sleep(700);
      await shot(session, 'layout-map');
      return;
    }
    if (scenario === 'shop') {
      await session.evaluate(`document.querySelector('.loadout-chip')?.click()`);
      await sleep(700);
      await shot(session, 'shop-open');
      return;
    }
    if (scenario === 'end-day') {
      await tap(session, 'KeyE', 'e');
      await sleep(300);
      await tap(session, 'KeyE', 'e');
      await sleep(700);
      s = await state(session);
      console.log('after end day', JSON.stringify(s));
      await shot(session, 'end-day-ledger');
      if (s.screen !== 'ledger') throw new Error('ledger did not open');
      return;
    }

    // Cast: hold space, release near the mark.
    await key(session, 'Space', ' ', true);
    await sleep(1050);
    await key(session, 'Space', ' ', false);
    s = await waitPhase(session, ['waiting', 'interested', 'take', 'ready'], 8000);
    console.log('after cast', JSON.stringify(s));
    await shot(session, `${scenario}-waiting`);

    if (scenario === 'too-soon') {
      await tap(session, 'Space', ' ');
      await sleep(1200);
      s = await state(session);
      console.log('too soon result', JSON.stringify(s));
      return;
    }

    // Wait for the take and strike.
    s = await waitPhase(session, ['take'], 45000);
    console.log('take!', JSON.stringify(s));
    await shot(session, `${scenario}-take`);
    await tap(session, 'Space', ' ', 60);
    s = await waitPhase(session, ['fighting', 'ready', 'reeling-in'], 4000);
    console.log('hooked', JSON.stringify(s));
    if (s.phase !== 'fighting') throw new Error('strike did not hook the fish');
    await shot(session, `${scenario}-fight`);

    // Fight: reel in pulses.
    const start = Date.now();
    while (Date.now() - start < 70000) {
      s = await state(session);
      if (s.phase === 'card' || s.phase === 'landing') break;
      if (s.phase === 'ready') break;
      await key(session, 'Space', ' ', true);
      await sleep(650);
      await key(session, 'Space', ' ', false);
      await sleep(420);
    }
    s = await waitPhase(session, ['card', 'ready'], 15000);
    console.log('fight end', JSON.stringify(s));
    await shot(session, `${scenario}-card`);
    if (scenario === 'first-fish' && s.catches < 1) {
      throw new Error('no catch recorded');
    }
    if (scenario === 'full-day') {
      await tap(session, 'Space', ' ');
      await sleep(500);
      await tap(session, 'KeyE', 'e');
      await sleep(300);
      await tap(session, 'KeyE', 'e');
      await sleep(800);
      s = await state(session);
      console.log('full day end', JSON.stringify(s));
      await shot(session, 'full-day-ledger');
    }
  } finally {
    const pageErrors = await session.evaluate(
      'window.wrenwaterDebug ? window.wrenwaterDebug.getConsoleErrors() : []',
    ).catch(() => []);
    const all = [...errors, ...(pageErrors || [])];
    if (all.length) {
      console.error('console errors:', all.join('\n'));
      process.exitCode = 1;
    }
    await cleanup();
    server.kill('SIGKILL');
  }
}

main().catch((err) => {
  console.error(String(err && err.message ? err.message : err));
  process.exitCode = 1;
});
