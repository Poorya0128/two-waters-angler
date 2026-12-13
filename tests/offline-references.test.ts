// The game must run offline: no network references, no eval, no tiny text.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...walk(path));
    else out.push(path);
  }
  return out;
}

const files = walk('game').filter((f) => /\.(js|css|html)$/.test(f));

test('no network references under game/', () => {
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    assert.ok(!/https?:\/\//.test(text), `${file} has a network reference`);
    assert.ok(!text.includes('fonts.g'), `${file} references a font CDN`);
    assert.ok(!text.includes('@import'), `${file} uses @import`);
  }
});

test('no eval, cookies or dialogs', () => {
  for (const file of files.filter((f) => f.endsWith('.js'))) {
    const text = readFileSync(file, 'utf8');
    assert.ok(!/\beval\s*\(/.test(text), file);
    assert.ok(!text.includes('new Function'), file);
    assert.ok(!text.includes('document.cookie'), file);
    assert.ok(!/\b(alert|confirm|prompt)\s*\(/.test(text), file);
  }
});

test('no font weight 700 and no text under 13px', () => {
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    assert.ok(!/font-weight:\s*(700|bold|bolder)/.test(text), file);
    for (const match of text.matchAll(/font-size:\s*(\d+(?:\.\d+)?)px/g)) {
      assert.ok(Number(match[1]) >= 13, `${file} has ${match[1]}px text`);
    }
  }
});

test('timers and randomness stay in their lanes', () => {
  for (const file of files.filter((f) => f.endsWith('.js'))) {
    const text = readFileSync(file, 'utf8');
    if (!file.includes('/ui/') && !file.includes('font-loader') && !file.includes('audio') && !file.endsWith('main.js')) {
      assert.ok(!text.includes('setTimeout'), `${file} uses setTimeout`);
      assert.ok(!text.includes('setInterval'), `${file} uses setInterval`);
    }
    if (!file.endsWith('main.js') && !file.includes('particle') && !file.includes('audio')) {
      assert.ok(!text.includes('Math.random'), `${file} uses Math.random`);
    }
    assert.ok(!text.includes('Date.now'), `${file} uses Date.now`);
  }
});
