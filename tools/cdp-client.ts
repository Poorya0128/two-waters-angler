// A tiny Chrome DevTools Protocol client shared by the capture and playtest tools.
import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export interface CdpSession {
  send(method: string, params?: Record<string, unknown>): Promise<any>;
  on(method: string, fn: (params: any) => void): void;
  evaluate<T = any>(expression: string): Promise<T>;
  navigate(url: string): Promise<void>;
  close(): Promise<void>;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function startServer(repoDir: string, port: number): Promise<ChildProcess> {
  const child = spawn(process.execPath, ['serve.ts', '--port', String(port)], {
    cwd: repoDir,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let out = '';
  const ready = new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`serve.ts did not start on ${port}: ${out}`)), 10000);
    child.stdout?.on('data', (d) => {
      out += d.toString();
      if (out.includes(`is on http://localhost:${port}`)) {
        clearTimeout(timer);
        resolve();
      }
    });
    child.stderr?.on('data', (d) => { out += d.toString(); });
    child.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`serve.ts exited ${code}: ${out}`));
    });
  });
  await ready;
  return child;
}

async function tryLaunch(debugPort: number, chromePath: string): Promise<{ chrome: ChildProcess; profile: string; version: any } | null> {
  const profile = mkdtempSync(join(tmpdir(), 'wrenwater-chrome-'));
  const chrome = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${profile}`,
    '--window-size=1280,800',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--mute-audio',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-timer-throttling',
    '--disable-dev-shm-usage',
    '--no-sandbox',
    'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });

  let version: any = null;
  for (let i = 0; i < 40; i++) {
    if (chrome.exitCode !== null) break;
    try {
      const res = await fetch(`http://127.0.0.1:${debugPort}/json/version`);
      if (res.ok) { version = await res.json(); break; }
    } catch { /* not up yet */ }
    await sleep(200);
  }
  if (!version) {
    chrome.kill('SIGKILL');
    try { rmSync(profile, { recursive: true, force: true }); } catch { /* ignore */ }
    return null;
  }
  return { chrome, profile, version };
}

export async function launchChrome(debugPort: number): Promise<{ session: CdpSession; cleanup: () => Promise<void> }> {
  const home = process.env.HOME || '';
  const candidates = [
    process.env.CHROME_PATH,
    '/opt/meta-chromium/chrome',
    `${home}/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`,
    `${home}/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell`,
  ].filter((p): p is string => Boolean(p) && existsSync(p as string));
  if (!candidates.length) throw new Error('no Chrome found; set CHROME_PATH');
  let launched: { chrome: ChildProcess; profile: string; version: any } | null = null;
  for (const candidate of candidates) {
    launched = await tryLaunch(debugPort, candidate);
    if (launched) {
      if (candidate !== candidates[0]) console.log(`note: using Chrome at ${candidate}`);
      break;
    }
  }
  if (!launched) throw new Error('Chrome DevTools endpoint did not answer for any candidate');
  const { chrome, profile } = launched;

  const listRes = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
  const targets = await listRes.json();
  const page = targets.find((t: any) => t.type === 'page');
  if (!page) throw new Error('no page target in Chrome');

  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise<void>((resolve, reject) => {
    ws.addEventListener('open', () => resolve(), { once: true });
    ws.addEventListener('error', () => reject(new Error('WebSocket to Chrome failed')), { once: true });
  });

  let nextId = 1;
  const pending = new Map<number, { resolve: (v: any) => void; reject: (e: Error) => void }>();
  const listeners = new Map<string, Array<(params: any) => void>>();
  ws.addEventListener('message', (ev: MessageEvent) => {
    const msg = JSON.parse(String(ev.data));
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id)!;
      pending.delete(msg.id);
      if (msg.error) p.reject(new Error(`${msg.error.message || 'CDP error'}`));
      else p.resolve(msg.result);
    } else if (msg.method) {
      for (const fn of listeners.get(msg.method) || []) fn(msg.params);
    }
  });

  const session: CdpSession = {
    send(method, params = {}) {
      const id = nextId++;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });
    },
    on(method, fn) {
      if (!listeners.has(method)) listeners.set(method, []);
      listeners.get(method)!.push(fn);
    },
    async evaluate(expression: string) {
      const res = await session.send('Runtime.evaluate', {
        expression,
        returnByValue: true,
        awaitPromise: true,
      });
      if (res.exceptionDetails) {
        const text = res.exceptionDetails.exception?.description || res.exceptionDetails.text || 'evaluate failed';
        throw new Error(text);
      }
      return res.result?.value;
    },
    async navigate(url: string) {
      const loaded = new Promise<void>((resolve) => {
        const timer = setTimeout(resolve, 15000);
        session.on('Page.loadEventFired', () => { clearTimeout(timer); resolve(); });
      });
      await session.send('Page.navigate', { url });
      await loaded;
    },
    async close() {
      try { await session.send('Browser.close'); } catch { /* already gone */ }
      try { ws.close(); } catch { /* ignore */ }
    },
  };

  await session.send('Page.enable');
  await session.send('Runtime.enable');
  await session.send('Emulation.setDeviceMetricsOverride', {
    width: 1280, height: 800, deviceScaleFactor: 1, mobile: false,
  });

  return {
    session,
    async cleanup() {
      await session.close();
      await sleep(300);
      if (!chrome.killed) chrome.kill('SIGKILL');
      try { rmSync(profile, { recursive: true, force: true }); } catch { /* ignore */ }
    },
  };
}

export function jpegSize(buf: Buffer): { width: number; height: number } {
  let i = 2;
  while (i < buf.length - 9) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    const len = buf.readUInt16BE(i + 2);
    i += 2 + len;
  }
  throw new Error('no JPEG start-of-frame marker found');
}
