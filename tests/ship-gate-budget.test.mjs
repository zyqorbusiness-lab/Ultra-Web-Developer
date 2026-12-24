// The browser-heavy ship-gate tests: each runs a whole gate against a served page, and with the rest of
// tests/ship-gate.test.mjs they outgrew the shard window (A738). This file gets a window of its own.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';
import { GATE, node, budgetSkip, goodSite, readAndAck, read } from './_gate-fixture.mjs';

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

