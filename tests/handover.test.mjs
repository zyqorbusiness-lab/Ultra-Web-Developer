import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const SCRIPT = resolve('skills/client-site-delivery-workflow/scripts/handover.mjs');

test('handover.mjs writes ./HANDOVER.md in the cwd, never the parent, and refuses to overwrite without --force', () => {
  const root = mkdtempSync(join(tmpdir(), 'ho-'));
  const cwd = join(root, 'work'), site = join(root, 'work', 'site');
  mkdirSync(site, { recursive: true });
  writeFileSync(join(site, 'index.html'), '<!doctype html><title>x</title>');
  const run = (...extra) => spawnSync('node', [SCRIPT, site, '--name', 'T', ...extra], { cwd, encoding: 'utf8' });
  const r1 = run();
  assert.equal(r1.status, 0, r1.stderr);
  assert.ok(existsSync(join(cwd, 'HANDOVER.md')), 'written in cwd');
  assert.ok(!existsSync(join(root, 'HANDOVER.md')), 'not in the parent folder');
  writeFileSync(join(cwd, 'HANDOVER.md'), 'keep me');
  const r2 = run();
  assert.equal(r2.status, 1);
  assert.match(r2.stderr, /refusing to overwrite/);
  assert.equal(readFileSync(join(cwd, 'HANDOVER.md'), 'utf8'), 'keep me');
  assert.equal(run('--force').status, 0);
  assert.notEqual(readFileSync(join(cwd, 'HANDOVER.md'), 'utf8'), 'keep me');
});
