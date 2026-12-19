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

test('every component is named in START-HERE itself', () => {
  const text = read('START-HERE.md');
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

test('component count and distribution claims agree everywhere', () => {
  const n = comps.length;
  assert.match(read('package.json'), new RegExp(`${n} UI components`));
  assert.match(read('skill.yaml'), new RegExp(`${n} components`));
  assert.match(read('tools/gallery.mjs'), /\$\{names\.length\} components/, 'gallery title must template the count, not hardcode it');
  const pkg = JSON.parse(read('package.json'));
  assert.notEqual(pkg.private, true, 'the owner approved npm publish (9 Dec 2026) and v2.0.1 is live; private must stay off');
  assert.ok(!pkg.description.includes('vendored Modern Web Guidance (Google Chrome'), 'description must not promise guidance the files list does not ship');
  for (const f of ['README.md', 'docs/QUICK-START.md', 'START-HERE.md', 'tools/skills-add.mjs', 'docs/ROADMAP.md']) {
    assert.ok(!/nothing is published|package is private|package stays private/.test(read(f)), `${f} still claims the published package is private`);
  }
});

test('skills/README section counts match the rows under each heading', () => {
  const lines = read('skills/README.md').split('\n');
  let heading = null, claimed = null, rows = 0;
  const check = () => {
    if (heading && claimed !== null) assert.equal(rows, claimed, `${heading}: heading claims ${claimed} skills, table lists ${rows}`);
  };
  for (const line of lines) {
    if (line.startsWith('## ')) {
      check();
      heading = line;
      const m = line.match(/\((\d+) skills|core of this repo, (\d+) skills/);
      claimed = m ? +(m[1] || m[2]) : null;
      rows = 0;
    } else if (heading && /^\| \[`/.test(line)) rows++;
  }
  check();
});

test('docs index links every top-level docs markdown file', () => {
  const index = read('docs/README.md');
  for (const f of readdirSync(join(ROOT, 'docs')).filter((f) => f.endsWith('.md') && f !== 'README.md')) {
    assert.ok(index.includes(`](${f})`), `docs/README.md does not link ${f}`);
  }
});

test('quick-start and playbook counts match the folders', () => {
  const qs = read('docs/QUICK-START.md');
  assert.ok(!/sixteen components|all sixteen/.test(qs), 'QUICK-START still counts sixteen components');
  const readmePack = read('README.md').match(/ships ([\d,]+) files/);
  assert.ok(readmePack, 'README pack file count not found');
  assert.ok(qs.includes(`— ${readmePack[1]} files`), `QUICK-START pack count disagrees with README (${readmePack[1]})`);
  assert.ok(read('skills/premium-website-playbook/SKILL.md').includes(`the repo holds ${skills.length}`),
    'playbook repo skill count is stale');
  assert.ok(!read('skills/premium-website-playbook/README.md').includes('24 skills'),
    'playbook README still counts 24 route skills');
});
