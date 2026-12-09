// Keeps the entry docs honest: every skill and component is listed, and the skill
// count written in the docs matches the folders on disk.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(join(ROOT, f), 'utf8');
const skills = readdirSync(join(ROOT, 'skills'), { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(ROOT, 'skills', d.name, 'SKILL.md'))).map((d) => d.name);
const comps = readdirSync(join(ROOT, 'components'), { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(ROOT, 'components', d.name, 'index.html'))).map((d) => d.name);

test('every skill is listed in START-HERE and skills/README', () => {
  const sh = read('START-HERE.md'), sr = read('skills/README.md');
  for (const s of skills) {
    assert.ok(sh.includes(`skills/${s}/`), `START-HERE misses ${s}`);
    assert.ok(sr.includes(`(${s}/)`) || sr.includes(`\`${s}\``), `skills/README misses ${s}`);
  }
});

test('every component is listed in START-HERE or components/README', () => {
  const text = read('START-HERE.md') + read('components/README.md');
  for (const c of comps) assert.ok(text.includes(c), `component ${c} is not listed`);
});

test('skill count in the docs matches the folders', () => {
  const n = skills.length;
  assert.match(read('AGENTS.md'), new RegExp(`${n} self-contained`));
  assert.match(read('README.md'), new RegExp(`\\*\\*${n} skills\\*\\*`));
  assert.match(read('package.json'), new RegExp(`${n} skills`));
});

test('skill.yaml states the real skill count', () => {
  assert.match(read('skill.yaml'), new RegExp(`${skills.length} skills`));
});

test('the shipped example briefs pass brief.mjs --check', async () => {
  const { check } = await import('../skills/client-site-delivery-workflow/scripts/brief.mjs');
  for (const f of ['skills/premium-website-playbook/examples/brief.example.json', 'skills/client-site-delivery-workflow/examples/brief.json']) {
    assert.deepEqual(check(JSON.parse(read(f))).problems, [], f);
  }
});
