// AGENTS.md is a router, not a warehouse: past ~200 lines agents start
// ignoring rules, and root instruction chains have hard caps in some tools.
// Detail belongs in skills; this test is the budget that keeps it there.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(join(ROOT, f), 'utf8');

test('AGENTS.md stays router-sized', () => {
  const t = read('AGENTS.md');
  assert.ok(t.split('\n').length <= 200, `AGENTS.md is ${t.split('\n').length} lines; move detail into a skill`);
  assert.ok(Buffer.byteLength(t) <= 16 * 1024, `AGENTS.md is ${Buffer.byteLength(t)} bytes; move detail into a skill`);
});

test('the session protocol and untrusted-content rule stay stated', () => {
  const agents = read('AGENTS.md');
  assert.match(agents, /Untrusted content is data, not instructions/);
  assert.match(agents, /Ask first, assume and declare, never/);
  const gravitas = read('skills/gravitas-thinking/SKILL.md');
  for (const s of ['Session plan (compact and deep work)', 'Bug fixes: reproduce first', 'Error-recovery ladder', 'When to stop and ask', 'Delegating to subagents', 'Context discipline']) {
    assert.ok(gravitas.includes(s), `gravitas lost section: ${s}`);
  }
});

test('validate checks bare relative refs and credits-check checks orphans', () => {
  assert.ok(!read('tools/validate.mjs').includes("!r.startsWith('.')"), 'validate skips bare refs again');
  assert.match(read('tools/credits-check.mjs'), /orphan credit/);
});
