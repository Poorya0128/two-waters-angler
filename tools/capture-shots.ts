// Takes the four entry screenshots (and the judge sheet) with headless Chrome.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { jpegSize, launchChrome, startServer, type CdpSession } from './cdp-client.ts';

const repoDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const argValue = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
};
const port = Number(argValue('--port') || 8137);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function waitPhotoReady(session: CdpSession, query: string): Promise<void> {
  if (!query.includes('photo=')) {
    await sleep(2500);
    return;
  }
  for (let i = 0; i < 100; i++) {
    const ready = await session.evaluate('document.documentElement.dataset.photoReady || ""');
    if (ready === 'yes') { await sleep(300); return; }
    await sleep(200);
  }
  throw new Error(`photo scene never became ready: ${query}`);
}

async function capture(session: CdpSession, query: string): Promise<{ buf: Buffer; quality: number }> {
  await session.navigate(`http://127.0.0.1:${port}/${query}`);
  await waitPhotoReady(session, query);
  let quality = 90;
  for (;;) {
    const res = await session.send('Page.captureScreenshot', {
      format: 'jpeg', quality, captureBeyondViewport: false,
    });
    const buf = Buffer.from(res.data, 'base64');
    const size = jpegSize(buf);
    if (size.width !== 1280 || size.height !== 800) {
      throw new Error(`screenshot ${query} is ${size.width}x${size.height}, not 1280x800`);
    }
    if (buf.length <= 225000 || quality <= 50) {
      if (buf.length > 225000) {
        throw new Error(`screenshot ${query} is ${buf.length} bytes even at quality 50; make the scene calmer`);
      }
      return { buf, quality };
    }
    quality -= 5;
  }
}

async function main(): Promise<void> {
  const server = await startServer(repoDir, port);
  const { session, cleanup } = await launchChrome(9334);
  try {
    const singleUrl = argValue('--url');
    const singleOut = argValue('--out');
    if (singleUrl && singleOut) {
      const { buf, quality } = await capture(session, singleUrl);
      mkdirSync(dirname(singleOut), { recursive: true });
      writeFileSync(singleOut, buf);
      console.log(`${singleOut}  1280x800  ${buf.length} bytes  q${quality}`);
      return;
    }
    const shots = JSON.parse(readFileSync(join(repoDir, 'shots.json'), 'utf8')) as Array<{ name: string; query: string }>;
    mkdirSync(join(repoDir, 'screenshots'), { recursive: true });
    mkdirSync(join(repoDir, 'out'), { recursive: true });
    let total = 0;
    const rows: string[] = [];
    for (const shot of shots) {
      const { buf, quality } = await capture(session, shot.query);
      writeFileSync(join(repoDir, 'screenshots', shot.name), buf);
      total += buf.length;
      rows.push(`${shot.name}  1280x800  ${buf.length} bytes  q${quality}`);
      if (buf.length > 235000) throw new Error(`${shot.name} exceeds 235000 bytes`);
    }
    console.log(rows.join('\n'));
    console.log(`total ${total} bytes`);
    if (total > 900000) throw new Error(`screenshots total ${total} bytes, over 900000`);

    const cells = shots.map((s, i) => {
      const w = i === 0 ? 768 : 256;
      const h = i === 0 ? 480 : 160;
      return `<img src="../screenshots/${s.name}" width="${w}" height="${h}" style="display:block">`;
    });
    const sheet = `<!DOCTYPE html><html><body style="margin:0;background:#fff;width:768px">`
      + cells[0]
      + `<div style="display:flex">${cells.slice(1).join('')}</div></body></html>`;
    writeFileSync(join(repoDir, 'out', 'judge-sheet.html'), sheet);
    await session.send('Emulation.setDeviceMetricsOverride', {
      width: 768, height: 640, deviceScaleFactor: 1, mobile: false,
    });
    await session.navigate(`file://${join(repoDir, 'out', 'judge-sheet.html')}`);
    await sleep(600);
    const res = await session.send('Page.captureScreenshot', {
      format: 'jpeg', quality: 88, captureBeyondViewport: false,
    });
    writeFileSync(join(repoDir, 'out', 'judge-sheet.jpg'), Buffer.from(res.data, 'base64'));
    console.log('out/judge-sheet.jpg written');
  } finally {
    await cleanup();
    server.kill('SIGKILL');
  }
}

main().catch((err) => {
  console.error(String(err && err.message ? err.message : err));
  process.exitCode = 1;
});
