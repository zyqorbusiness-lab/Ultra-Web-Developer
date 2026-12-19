// Smoke tests: repo structure, vendored guidance CLI, component integrity.
// Run: npm test   (Node >= 22, no dependencies)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CLI = join(ROOT, 'guidance', 'skills', 'modern-web-guidance', 'modern-web.mjs');
const ENV = { ...process.env, DISABLE_TELEMETRY: '1' };

test('tools/validate.mjs passes', () => {
  execFileSync(process.execPath, [join(ROOT, 'tools', 'validate.mjs')], { stdio: 'pipe' });
});

test('all components have index.html, README.md and parseable JS', () => {
  const comps = readdirSync(join(ROOT, 'components'), { withFileTypes: true })
    .filter(d => d.isDirectory() && d.name !== '_shared').map(d => d.name);
  assert.ok(comps.length >= 12, `components found: ${comps.length}`);
  for (const c of comps) {
    assert.ok(existsSync(join(ROOT, 'components', c, 'index.html')), `${c}/index.html`);
    assert.ok(existsSync(join(ROOT, 'components', c, 'README.md')), `${c}/README.md`);
    for (const f of readdirSync(join(ROOT, 'components', c))) {
      if (f.endsWith('.js')) {
        execFileSync(process.execPath, ['--check', join(ROOT, 'components', c, f)]); // syntax
      }
    }
  }
});

test('guidance search returns relevant results (telemetry opted out)', () => {
  const out = execFileSync(process.execPath, [CLI, 'search', 'modal dialog', '--skill-version', '2026_11_09-5bcc021b'], { encoding: 'utf8', env: ENV });
  const results = JSON.parse(out);
  assert.ok(Array.isArray(results) && results.length > 0, 'search returned results');
  assert.ok(results.some(r => r.id === 'dialog'), 'dialog guide found');
});

test('guidance retrieve returns the dialog guide', () => {
  let out = execFileSync(process.execPath, [CLI, 'retrieve', 'dialog', '--skill-version', '2026_11_09-5bcc021b'], { encoding: 'utf8', env: ENV });
  // large guides are saved to a temp file to prevent stdout truncation; the file is the test's to remove, or a full run
  // leaves one behind per invocation (the gate checks its temp root is empty afterwards, A416)
  const saved = out.match(/saved to (\S+\.md)/);
  if (saved) {
    try { out = readFileSync(saved[1], 'utf8'); } finally { rmSync(saved[1], { force: true }); }
  }
  assert.match(out, /dialog/i);
  assert.ok(out.length > 500, 'guide has substance');
});

test('guidance legacy-scan runs on the component library', () => {
  const out = execFileSync(process.execPath, [CLI, 'legacy-scan', join(ROOT, 'components')], { encoding: 'utf8', env: ENV });
  assert.match(out, /findings from \d+ qualified guides/);
});

test('vendored guidance provenance is intact', () => {
  const v = JSON.parse(readFileSync(join(ROOT, 'guidance', 'VENDORED.json'), 'utf8'));
  assert.equal(v.npm_version, '1.0.4');
  assert.equal(v.licence, 'Apache-2.0');
  assert.ok(existsSync(join(ROOT, 'guidance', 'LICENSE')), 'Apache-2.0 licence file vendored');
  assert.ok(existsSync(join(ROOT, 'guidance', 'THIRD_PARTY_NOTICES')), 'upstream third-party notices vendored');
});

// Regressions for the v2 audit findings we fixed in our derivative copies (upstream repos untouched).
test('quote-carousel keeps inactive slides inert (focus cannot enter aria-hidden slides)', () => {
  const qc = readFileSync(join(ROOT, 'components', 'quote-carousel', 'quote-carousel.js'), 'utf8');
  assert.match(qc, /toggleAttribute\('inert', k !== n\)/, 'inactive slides must get the inert attribute');
  assert.doesNotMatch(qc, /toggleAttribute\('inert', false\)/, 'must not strip inert from every slide');
});

test('marquee destroy() removes every window-level listener it adds', () => {
  const mq = readFileSync(join(ROOT, 'components', 'marquee', 'marquee.js'), 'utf8');
  const destroy = mq.slice(mq.indexOf('destroy()'));
  // A372: every window listener is registered with the AbortController signal
  // and destroy aborts it, which removes them all at once.
  for (const ev of ['pointermove', 'pointerup', 'pointercancel', 'scroll', 'resize']) {
    assert.match(mq, new RegExp(`addEventListener\\('${ev}'[^;]*(sig|signal)`), `window ${ev} listener must carry the abort signal`);
  }
  assert.match(destroy, /ac\.abort\(\)/, 'destroy must abort the controller');
});

