// Smoke: the taste-skill's two heavy vendored CLIs actually run on this machine.
// consistency.mjs walks a generated minimal page in its own headless Chrome: it must finish and print its
// summary table (exit 0 clean, exit 1 findings; exit 2 means the page could not be checked, which fails here).
// gate.mjs with no armed build must print GATE: OFF and exit 0. Both skip only where no Chromium exists.
// Note: skills/taste-skill/assets/starter.html is a placeholder template and does not finish a consistency
// pass within two minutes under software GL, so the fixture is a generated minimal page instead.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, mkdtempSync, writeFileSync, chmodSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir, homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPTS = join(ROOT, 'skills', 'taste-skill', 'scripts');
const cache = join(homedir(), '.cache', 'ms-playwright');
const chrome = (() => {
  try {
    for (const d of readdirSync(cache)) if (d.startsWith('chromium')) {
      for (const sub of ['chrome-linux64/chrome', 'chrome-linux/chrome']) {
        const p = join(cache, d, sub); if (existsSync(p)) return p;
      }
    }
  } catch {}
  return null;
})();
const skip = !chrome && 'needs Chromium (npx playwright install chromium in skills/qa-harness)';
const MINI = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mini: bolts for labs</title></head><body><h1>Mini bolts</h1><p>Plain readable copy here for the probe.</p></body></html>';

test('consistency.mjs runs end to end on a minimal page: exit 0/1 and a summary line', { skip, timeout: 300000 }, () => {
  const d = mkdtempSync(join(tmpdir(), 'taste-smoke-'));
  writeFileSync(join(d, 'mini.html'), MINI);
  // CI runners restrict unprivileged user namespaces, so Chrome needs --no-sandbox there; the vendored script stays unmodified, so CHROME_PATH points at a wrapper
  const wrap = join(d, 'chrome-wrap.sh'); writeFileSync(wrap, `#!/bin/sh\nexec "${chrome}" --no-sandbox "$@"\n`); chmodSync(wrap, 0o755);
  const r = spawnSync(process.execPath, [join(SCRIPTS, 'consistency.mjs'), join(d, 'mini.html'), '--quick', '--widths', '1440,390', '--profile', join(d, 'prof'), '--page', 'product', '--category', 'bolts', '--primary', 'Order bolts'],
    { encoding: 'utf8', env: { ...process.env, CHROME_PATH: wrap }, timeout: 280000 });
  const out = `exit ${r.status}\nstdout: ${r.stdout.slice(-600)}\nstderr: ${r.stderr.slice(-1200)}`;
  assert.notEqual(r.status, 2, `exit 2 means the page could not be checked\n${out}`);
  assert.notEqual(r.status, null, `timed out\n${out}`);
  assert.match(r.stdout, /total\s+\d+ FAIL\s+\d+ WARN/, out);
  // a run that lost a probe did not measure what it reports, so it is not evidence: the checker says so honestly in a
  // "partly measured" line, and this test refuses to let a gate read that run as a pass. The answer is a quieter machine,
  // not a smaller number.
  const lost = [...String(r.stdout).matchAll(/partly measured: ([^\n]+)/g)].map((m) => m[1]);
  assert.equal(lost.length, 0, `the run lost ${lost.length} probe(s) and cannot be read as evidence: ${lost.join(' | ')}\nre-run when the machine is quieter; a partly measured run is not a pass\n${out}`);
});

test('gate.mjs manual run with no armed build prints GATE: OFF and exits 0', { skip, timeout: 90000 }, () => {
  const d = mkdtempSync(join(tmpdir(), 'taste-gate-'));
  writeFileSync(join(d, 'mini.html'), MINI);
  const r = spawnSync(process.execPath, [join(SCRIPTS, 'gate.mjs'), join(d, 'mini.html'), '--quick', '--profile', join(d, 'prof')],
    { encoding: 'utf8', cwd: d, env: { ...process.env, CHROME_PATH: chrome }, timeout: 80000 });
  assert.equal(r.status, 0, `${r.stdout}${r.stderr}`);
  assert.match(r.stdout, /GATE: OFF \(no build active\)/, r.stdout);
});
