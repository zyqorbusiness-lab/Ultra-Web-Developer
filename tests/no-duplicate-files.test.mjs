import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// Owner rule: no duplicate copies. Any two tracked files of 50 KB or more with identical bytes fail, except the listed groups.
// Allowed: the QA example keeps the buggy and fixed reports side by side; unchanged pages give identical screenshots on purpose.
const ALLOWED = [['skills/qa-harness/example/report-buggy/shots/', 'skills/qa-harness/example/report-fixed/shots/'], ['skills/qa-harness/example/report-fixed/shots/', 'skills/qa-harness/example/report-fixed/shots/']];   // each entry: an array of repo paths that must stay identical on purpose, with the reason in a comment
test('no two tracked files of 50 KB or more are byte-identical', () => {
  const files = execSync('git ls-files -z', { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 }).toString().split('\0').filter(Boolean);
  const seen = new Map(), dup = [];
  for (const f of files) {
    let b; try { b = readFileSync(join(ROOT, f)); } catch { continue; }
    if (b.length < 50 * 1024) continue;
    const h = createHash('sha256').update(b).digest('hex');
    if (seen.has(h)) dup.push(`${seen.get(h)} == ${f}`); else seen.set(h, f);
  }
  const unexpected = dup.filter((d) => !ALLOWED.some((g) => g.every((p) => d.includes(p))));
  assert.deepEqual(unexpected, []);
});
