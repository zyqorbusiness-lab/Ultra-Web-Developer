// Printing a route used to cost a site its acknowledgements: read-receipt.mjs recorded a receipt with acked false for
// every skill it printed, so the next gate run failed with "no ACK code given back" on receipts that had been acked
// minutes earlier. Two pushes went red that way. A route read now keeps the ack when the skill text is unchanged, and
// clears it only when the text changed. Both directions are proved here, and neither one edits a real skill.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');
const TOOL = path.join(ROOT, 'tools', 'read-receipt.mjs');
const SKILL = 'web-security';
const read = (site, ...args) => spawnSync(process.execPath, [TOOL, site, ...args], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
const receipts = (site) => JSON.parse(fs.readFileSync(path.join(site, '.build', 'receipts.json'), 'utf8'));

test('a route read keeps an existing ack, and a changed text clears it', () => {
  const site = fs.mkdtempSync(path.join(os.tmpdir(), 'rr-site-'));
  const first = read(site, SKILL);
  assert.equal(first.status, 0, first.stderr);
  assert.equal(receipts(site)[SKILL].acked, false, 'a first read records an unacked receipt');
  const code = (first.stdout.match(/ACK web-security: (\w{8})/) || [])[1];
  assert.ok(code, 'the read prints the ACK code');
  assert.equal(read(site, '--ack', `${SKILL}:${code}`).status, 0, 'the code is accepted');
  assert.equal(receipts(site)[SKILL].acked, true, 'the ack is recorded');

  const again = read(site, SKILL);
  assert.equal(again.status, 0, again.stderr);
  assert.equal(receipts(site)[SKILL].acked, true, 'reading the route again must not clear the ack (C285)');

  // a receipt recorded against different text is stale, and reading it again clears the ack
  const rec = receipts(site);
  rec[SKILL] = { ...rec[SKILL], sha256: crypto.createHash('sha256').update('older text').digest('hex'), acked: true };
  fs.writeFileSync(path.join(site, '.build', 'receipts.json'), JSON.stringify(rec, null, 1));
  assert.equal(read(site, SKILL).status, 0);
  assert.equal(receipts(site)[SKILL].acked, false, 'a changed text clears the ack');
});

// A refusal that exits 0 is indistinguishable from success to whoever pipes it. The ack tool exits 1 on a bad code;
// this pins that, and pins the refusal to name the form, since a colon-versus-equals cost a red CI run at a82a749.
test('an ack refusal exits non-zero and names the expected form', async () => {
  const { spawnSync } = await import('node:child_process');
  const repo = path.resolve(import.meta.dirname, '..');
  const r = spawnSync(process.execPath, ['tools/read-receipt.mjs', 'showcase/humdinger', '--ack', 'no-such-skill=deadbeef'], { cwd: repo, encoding: 'utf8' });
  assert.notEqual(r.status, 0, 'a refused ack must not exit 0');
  assert.match(r.stderr, /--ack <skill>:<code>/, 'the refusal must name the form, colon included');
});
