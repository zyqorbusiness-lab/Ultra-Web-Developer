// Regression tests for the 2026-11-19 fixes: the qa-harness text-collision
// check (overlapProbe) and the playbook router's --steps / --step modes.
// Run: npm test  (router tests are dependency-free; the collision tests need
// the qa-harness browser: `npm install` in skills/qa-harness, then
// `npx playwright install chromium`. Without it they skip with a message; CI runs on every
// push with the browser installed, so they always run there.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir, homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ROUTE = join(ROOT, 'skills', 'premium-website-playbook', 'scripts', 'route.mjs');
const QA = join(ROOT, 'skills', 'qa-harness', 'qa.mjs');

// ---------- router --steps / --step ----------

test('route --steps lists every step of the tier in order', () => {
  const out = execFileSync(process.execPath, [ROUTE, '--steps', '--tier', 'premium'], { encoding: 'utf8' });
  const lines = out.trim().split('\n');
  assert.equal(lines.length, 20, 'premium tier without feature flags routes 20 steps');
  assert.match(lines[0], /^1\. brief /);
  assert.match(lines.at(-1), /^20\. deliver /);
  assert.ok(lines.some(l => l.startsWith('4. copy ')), 'copy step present in the strategy group');
});

test('copy-lint: owner rules fail, a clean page passes', () => {
  const LINT = new URL('../skills/taste-skill/scripts/copy-lint.mjs', import.meta.url).pathname;
  const dir = mkdtempSync(join(tmpdir(), 'cl-'));
  const bad = join(dir, 'bad.txt'); writeFileSync(bad, 'Elevate your digital journey \u2014 seamless AI-powered solutions!\n');
  const r = spawnSync(process.execPath, [LINT, bad, '--json'], { encoding: 'utf8' });
  const ids = JSON.parse(r.stdout).files[0].findings.filter((f) => f.sev === 'FAIL').map((f) => f.id);
  for (const id of ['copy-slop-word', 'copy-ai-mention', 'copy-em-dash']) assert.ok(ids.includes(id), id);
  const ok = join(dir, 'ok.txt'); writeFileSync(ok, 'Bread from the oven at six.\n\nBook a table for Sunday.\n');
  assert.equal(spawnSync(process.execPath, [LINT, ok], { encoding: 'utf8' }).status, 0);
});

test('route --step prints one step with its gate and the next step', () => {
  const out = execFileSync(process.execPath, [ROUTE, '--step', 'copy', '--tier', 'premium'], { encoding: 'utf8' });
  assert.match(out, /Step 4\/20: Copy \(words are strategy\) \(copy\)/);
  assert.match(out, /skill: taste-skill/);
  assert.match(out, /gate:/);
  assert.match(out, /Next when the gate passes: research/);
  assert.ok(!out.includes('Step 5/20'), 'only the requested step is printed');
});

test('route --step accepts a step number', () => {
  const out = execFileSync(process.execPath, [ROUTE, '--step', '1', '--tier', 'normal'], { encoding: 'utf8' });
  assert.match(out, /Step 1\/19: Intake and brief \(brief\)/);
});

test('route --step with an unknown step exits 2 and names the valid steps', () => {
  const r = spawnSync(process.execPath, [ROUTE, '--step', 'bogus'], { encoding: 'utf8' });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /No step "bogus"/);
  assert.match(r.stderr, /brief, idea, tier/);
});

// ---------- canonical route order + skill count (2026-12-06) ----------

test('route follows the START-HERE order: strategy > references > structure > colour > typography > layout > motion > build > quality gate > delivery', async () => {
  const { route } = await import(ROUTE);
  const ids = route({ tier: 'premium', video: true, glass: true, configurator: true }).map((s) => s.id);
  const at = (id) => ids.indexOf(id);
  // strategy group, then references, then structure
  assert.ok(at('brief') < at('idea') && at('idea') < at('tier') && at('tier') < at('copy'), 'strategy: brief, idea, tier, copy');
  assert.ok(at('copy') < at('research'), 'references after strategy');
  assert.ok(at('research') < at('structure'), 'structure after references');
  assert.ok(at('structure') < at('palette') && at('palette') < at('type') && at('type') < at('layout'), 'colour > typography > layout after structure');
  assert.ok(at('layout') < at('motion'), 'motion after layout');
  assert.ok(at('motion') < at('assets'), 'build after motion');
  assert.ok(at('parity') < at('speed') && at('speed') < at('a11y') && at('a11y') < at('seo') && at('seo') < at('security') && at('security') < at('qa'), 'quality gate: parity, speed, a11y, seo, security, qa');
  assert.ok(at('qa') < at('deliver'), 'delivery last, after QA and security');
});

test('the route planner page self-test count matches SKILLS.length', async () => {
  const { SKILLS } = await import(ROUTE);
  const html = readFileSync(join(ROOT, 'skills', 'premium-website-playbook', 'examples', 'index.html'), 'utf8');
  const m = html.match(/SKILLS\.length === (\d+)/);
  assert.ok(m, 'planner page self-test asserts a hardcoded skill count');
  assert.equal(Number(m[1]), SKILLS.length, 'hardcoded count in examples/index.html must match route.mjs SKILLS.length');
});

// ---------- qa-harness overlap probe ----------

function browserReady() {
  if (!existsSync(join(ROOT, 'skills', 'qa-harness', 'node_modules', 'playwright'))) return false;
  const cache = join(homedir(), '.cache', 'ms-playwright');
  try { return readdirSync(cache).some(d => d.startsWith('chromium')); } catch { return false; }
}

function runHarness(site) {
  const out = mkdtempSync(join(tmpdir(), 'qa-overlap-'));
  const r = spawnSync(process.execPath, [QA, site, '--profiles', 'desktop', '--throttle', 'off', '--out', out, '--quiet'], { encoding: 'utf8' });
  const results = JSON.parse(readFileSync(join(out, 'results.json'), 'utf8'));
  const run = results.pages[0].runs.desktop;
  return { code: r.status, run, cleanup: () => rmSync(out, { recursive: true, force: true }) };
}

test('overlap probe flags a known text collision as a warning, not a failure', { skip: !browserReady() && 'qa-harness browser not installed (npm install + npx playwright install chromium in skills/qa-harness)' }, () => {
  const { code, run, cleanup } = runHarness(join(ROOT, 'tests', 'fixtures', 'overlap', 'collision'));
  try {
    assert.equal(code, 0, 'a collision warns; it does not fail the run');
    assert.equal(run.verdict, 'PASS');
    const w = run.warn.find(w => w.includes('collide'));
    assert.ok(w, 'expected a collision warning, got: ' + JSON.stringify(run.warn));
    assert.match(w, /h1 over p/);
  } finally { cleanup(); }
});

test('overlap probe stays silent on a clean layout with a sticky nav (regression: chrome-layer false positives)', { skip: !browserReady() && 'qa-harness browser not installed' }, () => {
  const { code, run, cleanup } = runHarness(join(ROOT, 'tests', 'fixtures', 'overlap', 'clean'));
  try {
    assert.equal(code, 0);
    assert.equal(run.verdict, 'PASS');
    const hits = run.warn.filter(w => w.includes('collide'));
    assert.deepEqual(hits, [], 'no collision warnings expected, got: ' + JSON.stringify(hits));
  } finally { cleanup(); }
});
