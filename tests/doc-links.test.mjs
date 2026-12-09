// Relative markdown links in the top-level docs, docs/, .github/, skill entry files
// and component READMEs must point at files that exist.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const walk = (d) => readdirSync(d).flatMap((n) => {
  const p = join(d, n);
  return statSync(p).isDirectory() ? walk(p) : p.endsWith('.md') ? [p] : [];
});
const files = [
  ...readdirSync(ROOT).filter((n) => n.endsWith('.md')).map((n) => join(ROOT, n)),
  ...walk(join(ROOT, 'docs')), ...walk(join(ROOT, '.github')),
  ...readdirSync(join(ROOT, 'skills')).map((n) => join(ROOT, 'skills', n, 'SKILL.md')).filter(existsSync),
  ...readdirSync(join(ROOT, 'components')).map((n) => join(ROOT, 'components', n, 'README.md')).filter(existsSync),
];

test('relative markdown links resolve', () => {
  assert.ok(files.length > 100);
  const bad = [];
  for (const f of files) {
    const s = readFileSync(f, 'utf8').replace(/```[\s\S]*?```/g, '');
    for (const m of s.matchAll(/\]\(([^)\s]+)\)/g)) {
      const t = m[1];
      if (/^(https?:|mailto:|#)/.test(t)) continue;
      const p = t.split('#')[0].split('?')[0];
      if (p && !existsSync(resolve(dirname(f), p))) bad.push(`${f.replace(ROOT + '/', '')} -> ${t}`);
    }
  }
  assert.deepEqual(bad, []);
});
