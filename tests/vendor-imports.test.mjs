// Every relative import inside the vendored three.js addons must resolve to a file that is in the repo.
import test from 'node:test'; import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs'; import { join, dirname, resolve } from 'node:path';
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
test('vendored three addons: every relative import resolves', () => {
  const bad = [];
  for (const f of walk('vendor/three/addons').filter((p) => p.endsWith('.js'))) {
    const src = readFileSync(f, 'utf8');
    for (const m of src.matchAll(/(?:import|export)\s[^;'"]*?from\s*['"](\.{1,2}\/[^'"]+)['"]|import\s*['"](\.{1,2}\/[^'"]+)['"]/g)) {
      const rel = m[1] || m[2];
      if (!existsSync(resolve(dirname(f), rel))) bad.push(`${f} -> ${rel}`);
    }
  }
  assert.deepEqual(bad, []);
});
