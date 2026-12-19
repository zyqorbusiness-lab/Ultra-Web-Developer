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

test('folder parity cannot pass when only a secondary page has small text', { skip }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'parity-secondary-'));
  const page = (size) => `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><p style="font-size:${size}px">Harbour information</p>`;
  try {
    writeFileSync(join(dir, 'index.html'), page(16));
    writeFileSync(join(dir, 'hours.html'), page(11));
    const r = spawnSync(process.execPath, [join(root, 'tools/parity-site.mjs'), dir], {
      encoding: 'utf8', timeout: 90000, env: { ...process.env, PLAYWRIGHT: pathToFileURL(pkg).href },
    });
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stdout, /PARITY FAIL \/hours\.html/);
    const base = join(dir, '.build/parity');
    const index = JSON.parse(readFileSync(join(base, 'pages.json'), 'utf8'));
    assert.deepEqual(index.map(({ page, status }) => [page, status]), [['/', 'PASS'], ['/hours.html', 'FAIL']]);
    for (const { page: name, report: file } of index) {
      const rows = JSON.parse(readFileSync(join(base, file), 'utf8'));
      assert.equal(rows.length, 10);
      for (const row of rows) {
        assert.equal(new URL(row.requestedUrl).pathname, name);
        assert.deepEqual(row.fails, name === '/' ? [] : ['small-text'], row.size);
      }
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('a tablet redirected to the known phone build runs phone checks', { skip }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'parity-tablet-build-'));
  const head = '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,">';
  try {
    writeFileSync(join(dir, 'index.html'), head + '<script>if (innerWidth <= 860) location.replace("m.html?from=tablet")</script><p>Harbour information</p>');
    writeFileSync(join(dir, 'm.html'), head + '<button style="width:80px;height:24px;font-size:16px">Open</button>');
    const r = spawnSync(process.execPath, [join(root, 'tools/parity-site.mjs'), dir], {
      encoding: 'utf8', timeout: 60000, env: { ...process.env, PLAYWRIGHT: pathToFileURL(pkg).href },
    });
    assert.equal(r.status, 1, r.stdout + r.stderr);
    const report = JSON.parse(readFileSync(join(dir, '.build/parity/report.json'), 'utf8'));
    const tablet = report.find(row => row.size === '768x1024');
    // This one has failed intermittently, and a bare mismatch does not say why. The report already carries the answer -
    // resource errors, console errors, the fail list - so every assertion below prints it, which is the difference between
    // capturing the payload and guessing at it (and is why the assertion is not relaxed instead).
    const diag = () => `resourceErrors: ${JSON.stringify(tablet.resourceErrors ?? [])}; errors: ${JSON.stringify(tablet.errors ?? [])}; fails: ${JSON.stringify(tablet.fails ?? [])}`;
    assert.equal(tablet.phone, false, `tablet viewport is not emulated as a phone; ${diag()}`);
    assert.equal(new URL(tablet.requestedUrl).pathname, '/', diag());
    assert.equal(new URL(tablet.finalUrl).pathname, '/m.html', diag());
    assert.equal(tablet.phoneChecks, true, diag());
    assert.deepEqual(tablet.fails, ['small-targets'], diag());
    assert.match(r.stdout, /not verified: server-selected UA variants and undisclosed phone URLs/i);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
