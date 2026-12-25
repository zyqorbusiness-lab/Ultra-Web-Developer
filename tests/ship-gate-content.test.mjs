// R-25, the split that does not depend on a filter: this test used to share a file with the budget regression test, and
// the two together took 83.5s in one gate step. Splitting them by --test-name-pattern was withdrawn because node reports a
// file-level pass when a pattern matches nothing (`1..0`, then `ok 1 - <file>`), so a broken pattern looked exactly like a
// green step. One test per file needs no filter: each file is browser-heavy, so each gets its own window and its own step.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { randomBytes } from 'node:crypto';
import { GATE, node, budgetSkip, goodSite, readAndAck, read } from './_gate-fixture.mjs';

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

