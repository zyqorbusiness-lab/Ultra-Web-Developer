// C312 closed two contrast findings at a time and each fix was verified on its own page. The gap that let them ship was
// that no test ran the whole component corpus, so a page could be clean alone and still fail the set. This runs every
// component page through the contrast check and fails on any finding, naming the page.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { homedir } from 'node:os';

const ROOT = path.resolve(import.meta.dirname, '..');
const TOOL = path.join(ROOT, 'skills', 'accessibility-and-reduced-motion', 'scripts', 'a11y-check.mjs');
const hasChromium = (() => { try { return fs.readdirSync(path.join(homedir(), '.cache', 'ms-playwright')).some((d) => d.startsWith('chromium')); } catch { return false; } })();
const hasHarnessPlaywright = fs.existsSync(path.join(ROOT, 'skills', 'qa-harness', 'node_modules', 'playwright-core'));
const skip = hasChromium && hasHarnessPlaywright ? false : 'needs playwright in skills/qa-harness (npm ci) and chromium (npx playwright install chromium)';

test('every component page passes the contrast check', { skip, timeout: 280000 }, () => {
  const pages = fs.readdirSync(path.join(ROOT, 'components'), { withFileTypes: true })
    .filter((e) => e.isDirectory() && e.name !== '_shared')
    .map((e) => `${e.name}/index.html`)
    .filter((p) => fs.existsSync(path.join(ROOT, 'components', p)));
  assert.ok(pages.length >= 15, `expected the component corpus, found ${pages.length} pages`);
  const r = spawnSync(process.execPath, [TOOL, 'components', '--pages', pages.join(',')], { encoding: 'utf8', timeout: 270000, cwd: ROOT });
  const out = (r.stdout || '') + (r.stderr || '');
  const fails = out.split('\n').filter((l) => l.includes('FAIL contrast'));
  assert.equal(fails.length, 0, `${fails.length} contrast finding(s) across ${pages.length} pages:\n${fails.join('\n')}`);
  assert.match(out, /VERDICT: PASS/, 'the run must reach a PASS verdict: ' + out.slice(-600));
});
