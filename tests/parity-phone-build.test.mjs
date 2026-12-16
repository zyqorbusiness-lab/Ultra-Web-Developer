import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
const pkg = join(root, 'skills/qa-harness/node_modules/playwright-core/index.mjs');
const chromium = existsSync(pkg) ? (await import(pathToFileURL(pkg))).chromium : null;
const skip = !chromium || !existsSync(chromium.executablePath()) ? 'needs Playwright and Chromium in skills/qa-harness' : false;

test('folder parity tests m.html on phone and catches a phone-only label failure without a redirect', { skip }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'parity-phone-build-'));
  const page = (size) => `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><p style="font-size:${size}px">Harbour information</p>`;
  try {
    writeFileSync(join(dir, 'index.html'), page(16));
    writeFileSync(join(dir, 'm.html'), page(11));
    const r = spawnSync(process.execPath, [join(root, 'tools/parity-site.mjs'), dir], {
      encoding: 'utf8', timeout: 60000, env: { ...process.env, PLAYWRIGHT: pathToFileURL(pkg).href },
    });
    assert.equal(r.status, 1, r.stdout + r.stderr);
    const report = JSON.parse(readFileSync(join(dir, '.build/parity/report.json'), 'utf8'));
    assert.equal(report.length, 10);
    for (const row of report) {
      assert.equal(new URL(row.finalUrl).pathname, row.phone ? '/m.html' : '/', row.size);
      assert.deepEqual(row.fails, row.phone ? ['small-text'] : [], row.size);
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
