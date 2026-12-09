import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = 'skills/motion-and-scroll-storytelling';
const skill = readFileSync(join(ROOT, SKILL, 'SKILL.md'), 'utf8');

test('no pointer to the deleted featured-site-coverage LESSONS.md', () => {
  assert.ok(!skill.includes('featured-site-coverage/LESSONS.md'), 'stale LESSONS.md pointer (deleted in court batch-81)');
});

test('every file the section 14 table claims exists on disk', () => {
  const section = skill.slice(skill.indexOf('## 14. Files'));
  const paths = [...section.matchAll(/`((?:examples|components)\/[^`]+?)`/g)].map((m) => m[1]);
  assert.ok(paths.length >= 2, 'Files table paths not found');
  for (const p of paths) {
    assert.ok(existsSync(join(ROOT, SKILL, p)) || existsSync(join(ROOT, p)), `missing: ${p}`);
  }
  assert.ok(!section.includes('GSAP 3.15.1, ScrollTrigger'), 'Files table still claims GSAP inside examples/vendor (it loads from repo-root vendor/)');
});

test('vendor README claims match the files actually in examples/vendor/', () => {
  const readme = readFileSync(join(ROOT, SKILL, 'examples/vendor/README.md'), 'utf8');
  assert.ok(readme.includes('ScrollTrigger 3.15.1'), 'README lost the ScrollTrigger pin');
  assert.ok(!/Unmodified copies: GSAP/.test(readme), 'README still claims a GSAP copy in examples/vendor/');
});

test('Humdinger phone pins are 0.70-0.71 of desktop per chapter (skill section 0)', () => {
  const read = (f) => readFileSync(join(ROOT, 'showcase/humdinger', f), 'utf8');
  const pins = (html) => Object.fromEntries([...html.matchAll(/id="([a-z]+)"[^>]*--pin:(\d+)/g)].map((m) => [m[1], Number(m[2])]));
  const d = pins(read('index.html')), m = pins(read('m.html'));
  const chapters = Object.keys(d).filter((k) => d[k] > 0);
  assert.ok(chapters.length >= 5, 'humdinger chapter pins not found');
  for (const c of chapters) {
    const r = m[c] / d[c];
    assert.ok(r >= 0.69 && r <= 0.72, `${c}: phone/desktop pin ratio ${r.toFixed(3)} outside 0.70-0.71`);
  }
  assert.equal(d.anywhere, 300, 'skill quotes anywhere --pin:300 on desktop');
  assert.equal(m.anywhere, 210, 'skill quotes anywhere --pin:210 on phone');
});

test('pinned vendor versions in the skill text match the vendored files', () => {
  const head = (p) => readFileSync(join(ROOT, p), 'utf8').slice(0, 4096);
  assert.ok(head('vendor/gsap.min.js').includes('3.15.1'), 'vendor/gsap.min.js is not 3.15.1');
  assert.ok(head('vendor/ScrollTrigger.min.js').includes('3.15.1'), 'vendor/ScrollTrigger.min.js is not 3.15.1');
  assert.ok(head(join(SKILL, 'examples/vendor/lenis.min.js')).includes('1.3.30'), 'examples lenis is not 1.3.30');
  assert.ok(skill.includes('GSAP 3.15.1'), 'skill lost the GSAP 3.15.1 pin');
  assert.ok(skill.includes('Lenis 1.3.30'), 'skill lost the Lenis 1.3.30 pin');
});

test('motion tokens in the example match the SKILL.md token block', () => {
  const example = readFileSync(join(ROOT, SKILL, 'examples/index.html'), 'utf8').replace(/:\s+/g, ':');
  const tokens = {
    '--dur-instant': '90ms', '--dur-fast': '180ms', '--dur-base': '320ms', '--dur-reveal': '520ms', '--dur-moment': '1200ms',
    '--ease-out-expo': 'cubic-bezier(0.16,1,0.3,1)', '--ease-in-out-quart': 'cubic-bezier(0.76,0,0.24,1)',
    '--ease-spring-snappy': 'cubic-bezier(0.34,1.56,0.64,1)', '--rise': '24px', '--stagger': '70ms',
  };
  const flat = skill.replace(/:\s+/g, ':').replace(/\s+/g, '');
  const exFlat = example.replace(/\s+/g, '');
  for (const [k, v] of Object.entries(tokens)) {
    const decl = `${k}:${v}`.replace(/\s+/g, '');
    assert.ok(flat.includes(decl), `SKILL.md lost token ${k}:${v}`);
    assert.ok(exFlat.includes(decl.replace(/0\./g, '.')), `example lost token ${k}:${v}`);
  }
});

test('linger remap (section 6) holds its pinned properties', () => {
  const linger = (x, L = 0.35) => (1 - L) * x + L * (4 * (x - 0.5) ** 3 + 0.5);
  for (const L of [0, 0.35, 1]) {
    assert.ok(Math.abs(linger(0, L)) < 1e-12, `f(0) != 0 for L=${L}`);
    assert.ok(Math.abs(linger(1, L) - 1) < 1e-12, `f(1) != 1 for L=${L}`);
    let prev = -1;
    for (let i = 0; i <= 1000; i++) {
      const y = linger(i / 1000, L);
      assert.ok(y >= prev - 1e-12, `linger not monotone at x=${i / 1000}, L=${L}`);
      prev = y;
    }
  }
  assert.ok(skill.includes('L = 0.35 is the default'), 'skill lost the L = 0.35 default note');
});

test('MO-R13 coverage-note pointer resolves', () => {
  assert.ok(skill.includes('docs/featured-site-coverage/'), 'MO-R13 lost its coverage pointer');
  assert.ok(existsSync(join(ROOT, 'docs/featured-site-coverage/INDEX.md')), 'docs/featured-site-coverage/INDEX.md missing');
});
