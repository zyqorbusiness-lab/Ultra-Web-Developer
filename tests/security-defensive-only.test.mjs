import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// Owner order 9 Dec 2026: before launch the agent runs DEFENSIVE checks only, never offensive or attack-plan tools, not even on his own staging.
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const SECURITY_SKILLS = readdirSync(join(ROOT, 'skills'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => join(ROOT, 'skills', d.name, 'SKILL.md')).filter((f) => { try { return /security|pentest|hack/i.test(readFileSync(f, 'utf8')); } catch { return false; } });
const FILES0 = [...['START-HERE.md', 'AGENTS.md', 'WORKFLOW.md', 'docs/QA_CHECKLIST.md', 'docs/quality-gate.md'].map((f) => join(ROOT, f)), ...['backend-security-gate', 'pre-launch-checks', 'web-security', 'client-site-delivery-workflow'].flatMap((s) => walk(join(ROOT, 'skills', s)).filter((f) => f.endsWith('.md') && !f.endsWith('CREDITS.md')))];
const FILES = [...new Set([...FILES0, ...SECURITY_SKILLS])];
const OFFENSIVE = /\b(sqlmap|nmap|metasploit|nikto|hydra|burp ?suite|owasp zap|nuclei|strix|pentest|penetration test|fuzz(ing|er)?|exploit)\b/i;
// A bare "no" or "not" is not a negation. Only an explicit prohibition or a credit line excuses a mention.
const NEGATED = /\b(never|not allowed|forbidden|banned|refuse[sd]?|must not|do not|does not|is not part|are not|not installed|adapted from|own wording|credit(s|ed)?)\b/i;

test('no security or launch doc tells an agent to run an offensive tool: every mention sits in a line that forbids or credits it', () => {
  const bad = [];
  for (const f of FILES) readFileSync(f, 'utf8').split('\n').forEach((l, i) => { if (OFFENSIVE.test(l) && !NEGATED.test(l)) bad.push(`${f.replace(ROOT + '/', '')}:${i + 1}: ${l.trim().slice(0, 100)}`); });
  assert.deepEqual(bad, []);
});
test('the defensive-only rule is written in START-HERE, pre-launch-checks and backend-security-gate', () => {
  for (const f of ['START-HERE.md', 'skills/pre-launch-checks/SKILL.md', 'skills/backend-security-gate/SKILL.md']) assert.match(readFileSync(join(ROOT, f), 'utf8'), /defensive/i, f);
});
test('the launch gate never lists "attack" as something the agent runs: no line says run/execute/start an attack plan without a negation', () => {
  const bad = [];
  for (const f of FILES) readFileSync(f, 'utf8').split('\n').forEach((l, i) => { if (/\b(run|execute|launch|start)\b[^.\n]{0,40}\battack(s| plan)?\b/i.test(l) && !NEGATED.test(l)) bad.push(`${f.replace(ROOT + '/', '')}:${i + 1}`); });
  assert.deepEqual(bad, []);
});
test('backend-security-gate: no attack-plan file name, README promises no override, and nothing tells the reader to attack', () => {
  const g = join(ROOT, 'skills/backend-security-gate');
  assert.equal(walk(g).some((f) => /attack-plan/i.test(f)), false);
  const readme = readFileSync(join(g, 'README.md'), 'utf8');
  assert.doesNotMatch(readme, /allow-host|attack plan|staging app/i);
  const skill = readFileSync(join(g, 'SKILL.md'), 'utf8') + readFileSync(join(g, 'references/fix-and-retest-loop.md'), 'utf8');
  assert.doesNotMatch(skill, /attack all of|attack still works|reproduce the original attack/i);
});
test('backend-security-gate lanes, checklist and retest files contain no offensive-testing vocabulary outside the scope sentence', () => {
  const g = join(ROOT, 'skills/backend-security-gate/references');
  const BAN = /\b(payloads?|polyglots?|fuzz\w*|exploit\w*|attack\w*|sends?|sent|brute[- ]?force|alg(orithm)? (none|switch\w*)|race conditions? with parallel)\b/i;
  const bad = [];
  for (const f of walk(g).filter((x) => x.endsWith('.md'))) readFileSync(f, 'utf8').split('\n').forEach((l, i) => { if (BAN.test(l) && !/^Scope reminder|^- Anything that would touch|^- Any confirmed finding/.test(l)) bad.push(`${f.replace(ROOT + '/', '')}:${i + 1}: ${l.trim().slice(0, 90)}`); });
  assert.deepEqual(bad, []);
});
test('tests that depend on a browser say so: this repo runs 0 skipped only with Chromium installed', () => {
  const ship = readFileSync(join(ROOT, 'tools/repo-gate.mjs'), 'utf8');
  assert.match(ship, /skipped/);
});
test('security docs frame checks as reviews of the owner\'s own code, never "paths to test/attack"', () => {
  const bad = [];
  const re = /\b(paths?|routes?|vectors?|flows?)\b[^.\n]{0,15}\bto (test|probe|attack|try)\b/i;
  for (const f of FILES) readFileSync(f, 'utf8').split('\n').forEach((l, i) => { if (re.test(l) && !NEGATED.test(l)) bad.push(`${f.replace(ROOT + '/', '')}:${i + 1}: ${l.trim().slice(0, 80)}`); });
  assert.deepEqual(bad, []);
});
