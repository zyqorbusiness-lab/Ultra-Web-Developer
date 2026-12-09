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
