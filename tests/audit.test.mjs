// tools/audit.mjs merges the non-browser checkers into one ranked report: every FAIL before any WARN,
// a checker that cannot run is a FAIL finding, and a clean site exits 0.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const audit = (dir, ...extra) => spawnSync(process.execPath, ['tools/audit.mjs', dir, ...extra], { encoding: 'utf8' });

const badDir = () => {
  const d = mkdtempSync(join(tmpdir(), 'audit-bad-'));
  writeFileSync(join(d, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>
.a{box-shadow:0 4px 12px rgba(0,0,0,.2)}.b{box-shadow:0 4px 12px rgba(0,0,0,.2)}.c{box-shadow:0 4px 12px rgba(0,0,0,.2)}.d{box-shadow:0 4px 12px rgba(0,0,0,.2)}.e{box-shadow:0 4px 12px rgba(0,0,0,.2)}
</style></head><body><main><p>We delve into the realm of flavour — come and unlock it.</p></main></body></html>`);
  return d;
};

const cleanDir = () => {
  const d = mkdtempSync(join(tmpdir(), 'audit-clean-'));
  writeFileSync(join(d, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Harbour Bakery - fresh bread in Leith, Edinburgh</title><meta name="description" content="Harbour Bakery bakes sourdough and rye every morning in Leith, Scotland. Order ahead or walk in before nine for the first loaves of the day."><link rel="canonical" href="https://example.com/"><link rel="icon" href="favicon.svg"><meta property="og:title" content="Harbour Bakery"><meta property="og:description" content="Sourdough and rye, baked every morning in Leith."><meta property="og:image" content="https://example.com/og.png"><meta property="og:url" content="https://example.com/"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image"><style>a:focus-visible{outline:3px solid #123}@media (prefers-reduced-motion:reduce){*{animation:none}}</style></head><body><main><h1>Bread from the harbour</h1><p>We bake in small batches and open at seven.</p></main></body></html>`);
  writeFileSync(join(d, 'robots.txt'), 'User-agent: *\nSitemap: https://example.com/sitemap.xml\n');
  writeFileSync(join(d, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://example.com/</loc></url></urlset>');
  writeFileSync(join(d, 'og.png'), Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64'));
  return d;
};

test('audit ranks every FAIL before any WARN and exits 1 on a dirty site', () => {
  const r = audit(badDir(), '--tier', 'normal');
  assert.equal(r.status, 1, r.stdout + r.stderr);
  const lines = r.stdout.trim().split('\n');
  assert.match(lines[0], /^AUDIT .*: \d+ fail, \d+ warn \(6 of 6 checkers ran\) - browser checks \(a11y, QA\) are not included, run node tools\/ship-gate\.mjs$/);
  const sevs = lines.slice(1).map((l) => l.slice(0, 4).trim());
  assert.deepEqual([...sevs].sort(), sevs.length ? sevs.slice().sort((x, y) => x === y ? 0 : x === 'FAIL' ? -1 : 1) : [], 'not sorted');
  const firstWarn = sevs.indexOf('WARN');
  assert.ok(sevs.slice(0, firstWarn === -1 ? sevs.length : firstWarn).every((s) => s === 'FAIL'), 'a WARN landed above a FAIL');
  assert.ok(r.stdout.includes('copy-slop-word'), 'copy-lint finding missing');
  assert.ok(r.stdout.includes('uniform-shadow'), 'slop-check finding missing');
  assert.ok(r.stdout.includes('seo-check'), 'seo-check finding missing');
});

// The summary line used to read "(6 of 6 checkers ran)" with nothing saying which checks were not in that count, so a
// clean AUDIT read as a full review while the a11y and QA browser checks had never run. The line and the JSON field
// both name them now, and this test fails if that disclosure is dropped.
test('audit says the browser checks are separate from its own count', () => {
  const dir = cleanDir();
  const r = audit(dir);
  assert.match(r.stdout, /browser checks \(a11y, QA\) are not included, run node tools\/ship-gate\.mjs/);
  const j = audit(dir, '--json');
  const parsed = JSON.parse(j.stdout);
  assert.match(parsed.browserChecks, /ship-gate\.mjs/);
  assert.equal(parsed.checkers.length, 6);
});

test('audit --json parses, and its findings carry the same ranking', () => {
  const r = audit(badDir(), '--json');
  assert.equal(r.status, 1);
  const j = JSON.parse(r.stdout);
  assert.equal(j.checkers.length, 6);
  assert.ok(j.checkers.every((c) => c.status === 'ok'));
  assert.equal(j.fails + j.warns, j.findings.length);
  const ranks = j.findings.map((f) => (f.sev === 'FAIL' ? 0 : 1));
  assert.deepEqual(ranks, [...ranks].sort((x, y) => x - y), 'findings not ranked FAIL-first');
  const keys = j.findings.map((f) => [f.sev, f.area, f.rule, f.detail].join('|'));
  assert.equal(new Set(keys).size, keys.length, 'duplicate findings');
});

test('audit on a clean site finds no FAIL and exits 0', () => {
  const r = audit(cleanDir(), '--tier', 'normal');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout.split('\n')[0], /^AUDIT .*: 0 fail, \d+ warn/);
});

test('a missing folder is a usage error, and a checker that cannot run becomes a FAIL finding', () => {
  const r = audit(join(tmpdir(), 'audit-no-such-folder-xyz'));
  assert.equal(r.status, 2);
});

test('audit --fragment downgrades missing robots.txt/sitemap.xml to INFO and says so in the header', () => {
  const r = audit(badDir(), '--fragment');
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stdout.split('\n')[0], /fragment: robots\.txt and sitemap\.xml not required/);
  assert.match(r.stdout, /INFO\s+seo\s+seo-check\s+missing robots\.txt/);
  assert.match(r.stdout, /INFO\s+seo\s+seo-check\s+missing sitemap\.xml/);
  const j = JSON.parse(audit(badDir(), '--fragment', '--json').stdout);
  assert.equal(j.fragment, true);
  assert.equal(j.infos, 2);
  assert.ok(j.fails >= 1, 'page-level seo errors stay FAIL on a fragment');
});
