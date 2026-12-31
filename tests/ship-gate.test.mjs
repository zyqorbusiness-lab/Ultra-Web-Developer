import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { ROOT, GATE, RECEIPT, node, budgetSkip, goodSite, readAndAck, read, status } from './_gate-fixture.mjs';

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
  assert.equal(status(rep, 'spacing-check'), 'NOTRUN', r.stdout); // no declared scale: not judged, never PASS (A771, A889)
  assert.equal(r.status, 3, r.stdout); assert.match(r.stdout, /GATE: INCOMPLETE 5/); // 4 browser/static steps plus spacing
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
