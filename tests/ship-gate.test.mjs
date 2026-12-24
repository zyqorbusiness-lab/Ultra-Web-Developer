import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const GATE = join(ROOT, 'tools', 'ship-gate.mjs'), RECEIPT = join(ROOT, 'tools', 'read-receipt.mjs');
const node = (args) => spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 120000, maxBuffer: 64 * 1024 * 1024 });
// budget-check needs a real browser: it measures a served page. Same guard the budget-check test uses.
const pwPkg = join(ROOT, 'skills', 'qa-harness', 'node_modules', 'playwright-core', 'index.mjs');
const budgetSkip = existsSync(pwPkg) ? false : 'needs Playwright in skills/qa-harness';

function crc32(buf) { let c, crc = ~0; for (const b of buf) { c = (crc ^ b) & 0xff; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crc = (crc >>> 8) ^ c; } return ~crc >>> 0; }
function png(w, h) {
  const chunk = (t, d) => { const len = Buffer.alloc(4); len.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  const row = Buffer.concat([Buffer.from([0]), Buffer.alloc(w * 3, 60)]);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(Buffer.concat(Array(h).fill(row)))), chunk('IEND', Buffer.alloc(0))]);
}
// a small site that passes the four static checkers at the NORMAL tier
function goodSite() {
  const d = mkdtempSync(join(tmpdir(), 'gate-'));
  writeFileSync(join(d, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Harbour Bakery - fresh bread in Leith, Edinburgh</title><meta name="description" content="Harbour Bakery bakes sourdough and rye every morning in Leith. Order ahead or walk in before nine for the first loaves."><link rel="canonical" href="https://example.com/"><link rel="icon" href="favicon.svg"><meta property="og:title" content="Harbour Bakery"><meta property="og:description" content="Sourdough and rye, baked every morning in Leith."><meta property="og:image" content="https://example.com/og.png"><meta property="og:url" content="https://example.com/"><meta name="twitter:card" content="summary_large_image"><style>body{overflow-wrap:anywhere}a:focus-visible{outline:3px solid #123}@media (prefers-reduced-motion:reduce){*{animation:none}}</style></head><body><main><h1>Bread from the harbour</h1><p>We bake in small batches and open at seven.</p></main></body></html>`);
  writeFileSync(join(d, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: https://example.com/sitemap.xml\n');
  writeFileSync(join(d, 'sitemap.xml'), '<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://example.com/</loc></url></urlset>\n');
  writeFileSync(join(d, 'og.png'), png(1200, 630));
  return d;
}
// read the route, then say back every ACK code printed at the end of each skill
function readAndAck(d, tier = 'normal') {
  const rc = node([RECEIPT, d, '--route', '--tier', tier]); assert.equal(rc.status, 0, rc.stderr);
  const toks = [...rc.stdout.matchAll(/^ACK ([\w-]+): ([0-9a-f]{8})/gm)].map((m) => m[1] + ':' + m[2]);
  const ak = node([RECEIPT, d, '--ack', ...toks]); assert.equal(ak.status, 0, ak.stderr);
  return rc;
}
const read = (d) => JSON.parse(readFileSync(join(d, '.build', 'gate-report.json'), 'utf8'));
const status = (rep, name) => rep.results.find((r) => r.name === name).status;

test('no read receipts: the gate fails and names the skills not read', () => {
  const d = goodSite(); const r = node([GATE, d, '--tier', 'normal', '--static-only']);
  assert.equal(r.status, 1, r.stdout);
  const rep = read(d); assert.equal(status(rep, 'read-receipts'), 'FAIL');
  assert.match(rep.results[0].detail, /not read/);
});

test('with receipts and a clean site, static-only can never PASS: it is INCOMPLETE (exit 3)', () => {
  const d = goodSite();
  const rc = readAndAck(d);
  assert.match(rc.stdout, /skills\/taste-skill\/SKILL\.md/, 'the receipt tool prints the whole skill');
  const r = node([GATE, d, '--tier', 'normal', '--static-only']);
  const rep = read(d);
  for (const n of ['read-receipts', 'seo-check', 'copy-lint', 'tier-check', 'web-security']) assert.equal(status(rep, n), 'PASS', n + '\n' + r.stdout);
  assert.equal(status(rep, 'a11y-check'), 'NOTRUN'); assert.equal(status(rep, 'qa-harness'), 'NOTRUN');
  assert.equal(status(rep, 'parity-check'), 'NOTRUN');
  // R-13: the hardening check runs for every mode and is a gate step now.
  assert.equal(status(rep, 'harden-check'), 'PASS', r.stdout);
  assert.equal(r.status, 3, r.stdout); assert.match(r.stdout, /GATE: INCOMPLETE 4/);
});

// R-13: the pre-launch skill says a harden-check FAIL blocks a launch, and the gate never ran it - so a site with no
// long-text protection at all could be called done. It is a gate step now, and a FAIL there is a FAIL here.
test('a site with no long-text protection fails the gate at harden-check', () => {
  const d = goodSite();
  const page = join(d, 'index.html');
  writeFileSync(page, readFileSync(page, 'utf8').replace('body{overflow-wrap:anywhere}', ''));
  readAndAck(d);
  const r = node([GATE, d, '--tier', 'normal', '--static-only']);
  const rep = read(d);
  assert.equal(status(rep, 'harden-check'), 'FAIL', r.stdout);
  assert.match(rep.results.find((x) => x.name === 'harden-check').detail, /long-text/);
  assert.equal(r.status, 1, r.stdout);
});

test('R-13: with --static-only the gate says budget-check was not measured and names the command that would run it', () => {
  const d = goodSite(); readAndAck(d);
  const r = node([GATE, d, '--tier', 'normal', '--static-only']);
  assert.equal(r.status, 3, r.stdout);
  const rep = read(d), row = rep.results.find((x) => x.name === 'budget-check');
  assert.equal(row.status, 'NOTRUN', 'an unmeasured budget must never read as pass');
  assert.match(row.detail, /node tools\/ship-gate\.mjs .*--tier normal/, 'the NOTRUN line names the exact command');
  assert.match(row.detail, /budget-check\.mjs/, 'and the standalone command that measures the page');
});

test('R-13: a page that regresses past its tier budget fails the gate at budget-check', { skip: budgetSkip }, async () => {
  const d = goodSite(); readAndAck(d);
  // 200 KB of script against a NORMAL javascript budget of 80 KB: a real regression, measured on a served page.
  // Incompressible on purpose: budget-check counts text at its gzip size, so repeated lines would measure small.
  const { randomBytes } = await import('node:crypto');
  writeFileSync(join(d, 'heavy.js'), `window.__pad="${randomBytes(150000).toString('base64')}";`);
  writeFileSync(join(d, 'index.html'), readFileSync(join(d, 'index.html'), 'utf8').replace('</body>', '<script src="heavy.js"></script></body>'));
  const r = node([GATE, d, '--tier', 'normal']);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  const rep = read(d), row = rep.results.find((x) => x.name === 'budget-check');
  assert.equal(row.status, 'FAIL', r.stdout);
  assert.match(row.detail, /OVER javascript|over the normal budget/, row.detail);
});

test('R-13: a 2D page whose content never appears fails the gate on content ms, not on another row', { skip: budgetSkip }, () => {
  const d = goodSite(); readAndAck(d);
  // No script, no canvas, no WebGL: nothing here can be excused as GPU-bound. A permanent full-viewport cover sits over
  // the h1, so the only row that can fail is content ms.
  writeFileSync(join(d, 'index.html'), readFileSync(join(d, 'index.html'), 'utf8')
    .replace('</head>', '<style>#cover{position:fixed;inset:0;z-index:99;background:#123}</style></head>')
    .replace('</main>', '</main><div id="cover"></div>'));
  const r = node([GATE, d, '--tier', 'normal']);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  const row = read(d).results.find((x) => x.name === 'budget-check');
  assert.equal(row.status, 'FAIL', r.stdout);
  assert.match(row.detail, /content ms/, row.detail);
  assert.match(row.detail, /not reached|2500/, row.detail);
});

test('R-12: --deep records the rendered-eye sweep in the report and changes no verdict', () => {
  const d = goodSite(); readAndAck(d);
  const plain = node([GATE, d, '--tier', 'normal', '--static-only']);
  assert.equal(plain.status, 3, plain.stdout);
  const plainRep = read(d);
  assert.equal(plainRep.deep.status, 'NOTRUN', 'without --deep the report says it was not asked for');
  assert.match(plainRep.deep.reason, /not asked for/);
  const deep = node([GATE, d, '--tier', 'normal', '--static-only', '--deep']);
  assert.equal(deep.status, 3, 'the sweep never changes the verdict, in either direction');
  const rep = read(d);
  assert.equal(rep.verdict, plainRep.verdict, 'same verdict with and without --deep');
  assert.equal(rep.deep.status, 'NOTRUN');
  assert.match(rep.deep.reason, /needs a browser/);
  assert.match(rep.deep.command, /consistency\.mjs/);
});

test('a receipt whose skill changed since it was read is rejected', () => {
  const d = goodSite(); readAndAck(d);
  const f = join(d, '.build', 'receipts.json'); const rec = JSON.parse(readFileSync(f, 'utf8'));
  rec['taste-skill'].sha256 = '0'.repeat(64); writeFileSync(f, JSON.stringify(rec));
  const r = node([GATE, d, '--tier', 'normal', '--static-only']); assert.equal(r.status, 1);
  assert.match(read(d).results[0].detail, /taste-skill \(changed since read\)/);
});

test('a failing checker fails the gate even when everything else passes (broken SEO)', () => {
  const d = goodSite(); readAndAck(d);
  writeFileSync(join(d, 'robots.txt'), ''); // seo-check wants a Sitemap line
  const r = node([GATE, d, '--tier', 'normal', '--static-only']); assert.equal(r.status, 1, r.stdout);
  assert.equal(status(read(d), 'seo-check'), 'FAIL');
});

test('gate refuses a missing folder and a missing tier (exit 2)', () => {
  assert.equal(node([GATE, join(tmpdir(), 'no-such-site-xyz'), '--tier', 'normal']).status, 2);
  assert.equal(node([GATE, goodSite()]).status, 2);
  assert.ok(existsSync(GATE));
});

test('second factor: skills read but never acknowledged (no ACK code given back) fail the gate; a wrong code is refused', () => {
  const d = goodSite(); node([RECEIPT, d, '--route', '--tier', 'normal']);
  const r = node([GATE, d, '--tier', 'normal', '--static-only']); assert.equal(r.status, 1);
  assert.match(read(d).results[0].detail, /no ACK code given back/);
  assert.equal(node([RECEIPT, d, '--ack', 'taste-skill:deadbeef']).status, 1);
});

test('a failing checker shows up to two red-flag lines in the gate detail, not just the last line', () => {
  const d = goodSite(); readAndAck(d); writeFileSync(join(d, 'robots.txt'), '');
  node([GATE, d, '--tier', 'normal', '--static-only']);
  const det = read(d).results.find((x) => x.name === 'seo-check').detail;
  assert.ok(det.length > 10 && det.split(' | ').length <= 2, det);
});

test('the gate writes into .build, and git ignores that folder so a run leaves the tree clean', () => {
  const ig = readFileSync(join(ROOT, '.gitignore'), 'utf8').split('\n').map((l) => l.trim());
  assert.ok(ig.includes('**/.build/*'), '.build/ contents are missing from .gitignore, so running the gate would leave a site folder dirty');
  assert.ok(ig.includes('!**/.build/receipts.json'), 'the receipts must be tracked again, or the gate can never pass in CI');
  const gate = readFileSync(join(ROOT, 'tools', 'ship-gate.mjs'), 'utf8');
  assert.match(gate, /\.build\/gate-report\.json/, 'the gate header should say where its report goes');
});

// R-02 in docs/ISSUE-REGISTER.md: slop-check was the one checker the README sold that the ship gate never ran. These two
// tests are the pair that proves it is in the gate and that it is reading the page rather than a list: the same site,
// once with a video that autoplays and a control that transitions everything, once with the video muted and a real
// easing curve. The first must fail the gate, the second must leave the slop-check line PASS.
const withMedia = (d, media, transition) => {
  const p = join(d, 'index.html');
  const html = readFileSync(p, 'utf8').replace('</main>', `</main>${media}<button class="cta">Order</button><style>.cta{transition:${transition}}</style>`);
  writeFileSync(p, html);
  return d;
};

test('R-02: a page with <video autoplay> and transition: all fails the ship gate, on the slop rule and not on a receipt', () => {
  const d = withMedia(goodSite(), '<video autoplay src="loaf.mp4"></video>', 'all .3s ease');
  readAndAck(d);
  const r = node([GATE, d, '--tier', 'normal', '--static-only']);
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stdout, /GATE: FAIL/);
  const rep = read(d);
  assert.equal(status(rep, 'read-receipts'), 'PASS', 'the failure has to be the page, not a stale receipt');
  assert.equal(status(rep, 'slop-check'), 'FAIL', r.stdout);
  assert.match(rep.results.find((x) => x.name === 'slop-check').detail, /autoplay-media/);
});

test('R-02: the same page with the video muted and controls and a real easing curve keeps slop-check PASS', () => {
  const d = withMedia(goodSite(), '<video muted controls src="loaf.mp4"></video>', 'background-color .3s cubic-bezier(.22,1,.36,1)');
  readAndAck(d);
  const r = node([GATE, d, '--tier', 'normal', '--static-only']);
  const rep = read(d);
  assert.equal(status(rep, 'slop-check'), 'PASS', r.stdout);
  // static-only can never PASS as a whole (the three browser checks do not run); the point is that slop-check is not
  // what is holding it back, and that the verdict is INCOMPLETE rather than FAIL.
  assert.equal(r.status, 3, r.stdout);
  assert.match(r.stdout, /GATE: INCOMPLETE/);
});
