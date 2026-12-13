// Import layers: data and core stay pure, only main wires everything.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...walk(path));
    else if (path.endsWith('.js')) out.push(path);
  }
  return out;
}

const LAYERS: Record<string, number> = {
  core: 0, data: 1, fishing: 2, economy: 2, state: 3,
  fish: 2, characters: 2, world: 3, audio: 2, ui: 4, photo: 4,
};

test('no module imports from a higher layer', () => {
  const root = resolve('game/js');
  for (const file of walk(root)) {
    const rel = relative(root, file);
    const layer = rel.includes('/') ? rel.split('/')[0] : 'main';
    if (layer === 'main') continue;
    const text = readFileSync(file, 'utf8');
    for (const match of text.matchAll(/from\s+'(\.[^']+)'/g)) {
      const target = resolve(dirname(file), match[1]);
      const targetRel = relative(root, target);
      const targetLayer = targetRel.includes('/') ? targetRel.split('/')[0] : 'main';
      assert.ok(
        (LAYERS[targetLayer] ?? 9) <= (LAYERS[layer] ?? 9),
        `${rel} (${layer}) imports ${targetRel} (${targetLayer})`,
      );
      assert.ok(match[1].endsWith('.js'), `${rel} import ${match[1]} must end .js`);
    }
  }
});
