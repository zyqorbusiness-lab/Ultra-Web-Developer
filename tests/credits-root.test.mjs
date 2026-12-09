import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

test('credits-check reads repo-root assets (favicon.svg and its credit record)', () => {
  const out = join(mkdtempSync(join(tmpdir(), 'cc-')), 'o.json');
  execFileSync(process.execPath, [join(ROOT, 'tools', 'credits-check.mjs'), '--allow-flagged', '--quiet', '--json', out], { cwd: ROOT, stdio: 'pipe' });
  const row = JSON.parse(readFileSync(out, 'utf8')).rows.find((r) => r.file === 'favicon.svg');
  assert.ok(row, 'root favicon.svg not scanned');
  assert.equal(row.credit, 'favicon.svg.credit.json');
});
