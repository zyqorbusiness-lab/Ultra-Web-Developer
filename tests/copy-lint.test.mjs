import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LINT = join(ROOT, 'skills/taste-skill/scripts/copy-lint.mjs');
const run = (body) => { const d = mkdtempSync(join(tmpdir(), 'copy-')); writeFileSync(join(d, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>t</title></head><body>${body}</body></html>`); return spawnSync(process.execPath, [LINT, d], { encoding: 'utf8' }); };
const steps = (n) => Array.from({ length: n }, (_, i) => `<p>0${i + 1}</p>`).join('');

test('copy-numbered: a numeral inside a list row is list numbering, not a numbered step', () => {
  const inRows = run('<ul>' + [1, 2, 3, 4, 5, 6].map((n) => `<li><span>0${n}</span> Project row</li>`).join('') + '</ul>');
  assert.doesNotMatch(inRows.stdout, /copy-numbered/, inRows.stdout);
  // the rule still fires on real numbered steps, which are not list rows
  const standalone = run(steps(6));
  assert.match(standalone.stdout, /copy-numbered/, standalone.stdout);
  // and on a run of five rows plus a real step, the step alone is under the threshold of six
  assert.doesNotMatch(run('<ul>' + [1, 2, 3, 4, 5].map((n) => `<li>0${n} row</li>`).join('') + '</ul>' + steps(1)).stdout, /copy-numbered/);
});
