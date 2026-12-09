import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const skill = readFileSync(join(ROOT, 'skills/kit-packaging-and-handoff/SKILL.md'), 'utf8');
const tpl = readFileSync(join(ROOT, 'skills/kit-packaging-and-handoff/templates/handoff-checklist.md'), 'utf8');

test('the skill keeps exactly the four rules it announces, in order', () => {
  const m = skill.match(/## Four rules\n([\s\S]*?)\n## /);
  assert.ok(m, 'Four rules section');
  assert.deepEqual([...m[1].matchAll(/^(\d+)\. \*\*/gm)].map((x) => x[1]), ['1', '2', '3', '4']);
});

test('the checklist template keeps the six blocks the skill promises (A files, B rules, C credits, D run test, E deploy, F receiver)', () => {
  for (const b of ['## A. Files', '## B. Rules coverage', '## C. Credits', '## D. Run test', '## E. Deploy', '## F. Receiver instructions']) {
    assert.ok(tpl.includes(b), b);
  }
});

test('skill and template agree on the N/A token and the home-path grep command', () => {
  assert.ok(skill.includes('N/A - {reason}'));
  assert.ok(tpl.includes('N/A - {reason}'));
  assert.ok(!tpl.includes('N/A —'), 'no em dash variant');
  for (const f of [skill, tpl]) assert.ok(f.includes("grep -rI '/home/'"));
});

test('the template does not present the home-path grep as a credentials check (they are separate boxes)', () => {
  const privateBox = tpl.split('\n').find((l) => l.includes('No private files'));
  assert.ok(privateBox && !privateBox.includes('grep'), 'private-files box must not lean on the grep');
});
