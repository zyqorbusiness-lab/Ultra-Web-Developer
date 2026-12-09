import test from 'node:test';
import assert from 'node:assert';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const readme = readFileSync(`${ROOT}/README.md`, 'utf8');
const vendored = JSON.parse(readFileSync(`${ROOT}/guidance/VENDORED.json`, 'utf8'));
const guides = JSON.parse(readFileSync(`${ROOT}/guidance/skills/modern-web-guidance/gen/guides.json`, 'utf8'));

const componentFolders = readdirSync(`${ROOT}/components`, { withFileTypes: true })
  .filter((e) => e.isDirectory() && !e.name.startsWith('_'))
  .map((e) => e.name);

test('README names every current component folder (spaced form)', () => {
  for (const folder of componentFolders) {
    const spaced = folder.replaceAll('-', ' ');
    assert.ok(readme.includes(spaced), `README.md does not name component "${spaced}"`);
  }
});

test('README does not name removed components', () => {
  for (const stale of ['expanding search', 'search expand', 'liquid glass card', 'pricing switcher', 'pricing table']) {
    assert.ok(!readme.toLowerCase().includes(stale), `README.md still names removed component "${stale}"`);
  }
});

test('README guide count matches the vendored guides index', () => {
  const n = guides.length;
  assert.ok(readme.includes(`search ${n} use-case guides`), `README.md must say "search ${n} use-case guides"`);
  assert.ok(readme.includes(`and ${n} guides across`), `README.md must say "and ${n} guides across"`);
});

test('README indexed-feature count matches the vendored guides index', () => {
  const features = new Set();
  for (const g of guides) for (const f of g.featuresUsed || []) features.add(f);
  assert.ok(
    readme.includes(`${features.size} indexed platform features`),
    `README.md must say "${features.size} indexed platform features"`,
  );
});

test('README content-build stamp matches guidance/VENDORED.json', () => {
  assert.ok(
    readme.includes(`content build ${vendored.skill_content_build}`),
    `README.md must say "content build ${vendored.skill_content_build}"`,
  );
});

const agents = readFileSync(`${ROOT}/AGENTS.md`, 'utf8');
const startHere = readFileSync(`${ROOT}/START-HERE.md`, 'utf8');
const enforcement = readFileSync(`${ROOT}/docs/ENFORCEMENT.md`, 'utf8');

test('AGENTS.md does not claim the repo root has an npm dependency', () => {
  assert.ok(!agents.includes('the one free\n  npm dependency'), 'AGENTS.md still claims a root npm dependency');
  assert.ok(agents.includes('The repo root has none'), 'AGENTS.md must state the root has no npm dependencies');
});

test('START-HERE vendor bullet matches the vendored libraries', () => {
  assert.ok(!startHere.includes('Matter.js'), 'START-HERE.md lists Matter.js but vendor/ does not carry it');
  for (const lib of ['GSAP', 'ScrollTrigger', 'Lenis', 'three.js']) {
    assert.ok(startHere.includes(lib), `START-HERE.md does not name vendored ${lib}`);
  }
});

test('START-HERE does not say tests run locally only (CI runs them)', () => {
  assert.ok(!startHere.includes('Tests run locally only'), 'START-HERE.md still says tests run locally only');
});

test('ENFORCEMENT states the docs/ hygiene scan scope', () => {
  assert.ok(
    enforcement.includes('docs/ with the court folder excluded'),
    'docs/ENFORCEMENT.md must state the hygiene scan covers docs/ with the court folder excluded',
  );
});

test('on-disk guides minus indexed ids equals exactly the one named exception', () => {
  const indexed = new Set(guides.map((g) => g.id));
  const onDisk = new Set();
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = `${dir}/${e.name}`;
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.md')) onDisk.add(e.name.slice(0, -3));
    }
  };
  walk(`${ROOT}/guidance/skills/modern-web-guidance/guides`);
  const missing = [...onDisk].filter((id) => !indexed.has(id)).sort();
  assert.deepEqual(missing, ['prompt-api'], `unexpected unindexed guides: ${missing.join(', ')}`);
  assert.ok(
    (vendored.known_upstream_index_gap || '').includes('prompt-api'),
    'guidance/VENDORED.json must name the unindexed guide',
  );
});
