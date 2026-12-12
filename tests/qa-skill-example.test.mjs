import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
const pkg = join(root, 'skills/qa-harness/node_modules/playwright-core/index.mjs');
const chromium = existsSync(pkg) ? (await import(pathToFileURL(pkg))).chromium : null;
const skip = !chromium || !existsSync(chromium.executablePath()) ? 'needs Playwright and Chromium in skills/qa-harness' : false;

test('QA loads parent CSS and JS from the packed scroll-video skill without scanning other pages', { skip }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'qa-skill-example-'));
  try {
    const source = join(root, 'skills/scroll-video-hero');
    const skill = join(dir, 'scroll-video-hero'), out = join(dir, 'report');
    mkdirSync(skill);
    for (const file of ['SKILL.md', 'example', 'scroll-video.css', 'scroll-video.js']) {
      cpSync(join(source, file), join(skill, file), { recursive: true });
    }
    writeFileSync(join(skill, 'not-an-example.html'), '<script src="missing.js"></script>');
    const { status, stdout, stderr } = spawnSync(process.execPath, [join(root, 'skills/qa-harness/qa.mjs'), join(skill, 'example'),
      '--profiles', 'desktop', '--throttle', 'off', '--wait', '100', '--shots', '0', '--out', out],
    { encoding: 'utf8', cwd: root, timeout: 45000 });
    assert.equal(status, 0, stdout + stderr);
    assert.match(stdout, /VERDICT: PASS/);
    const report = JSON.parse(readFileSync(join(out, 'results.json'), 'utf8'));
    assert.deepEqual(report.pages.map((p) => p.path), ['/']);
    assert.equal(new URL(report.pages[0].runs.desktop.finalUrl).pathname, '/example/');
    assert.deepEqual(report.pages[0].runs.desktop.httpErrors, []);
    assert.deepEqual(report.links.internal.broken, []);
    assert.ok(report.links.internal.checked >= 4, 'stylesheet, script and local poster URLs were checked');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
