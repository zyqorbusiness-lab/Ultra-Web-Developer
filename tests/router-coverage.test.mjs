// R-16: the router named 25 of 45 skill folders and the enforcement page named one of the other 20, so an agent
// following route.mjs never saw the rest and nothing said what they were for. docs/ENFORCEMENT.md now lists every
// unrouted folder with its trigger; this test asserts every skill folder is either named by the router or named
// in that table, so a new skill cannot land invisible. It counts folders, stubs included, because a stub a reader
// can land on is a folder that needs a signpost.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs'; import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('every skill folder is named by the router or by the ENFORCEMENT trigger table', () => {
  const skills = fs.readdirSync(path.join(ROOT, 'skills'), { withFileTypes: true })
    .filter((d) => d.isDirectory()).map((d) => d.name).sort();
  const route = fs.readFileSync(path.join(ROOT, 'skills/premium-website-playbook/scripts/route.mjs'), 'utf8');
  const doc = fs.readFileSync(path.join(ROOT, 'docs/ENFORCEMENT.md'), 'utf8');
  const section = doc.split('## Skills the router does not name')[1]?.split('\n## ')[0] || '';
  assert.ok(section, 'docs/ENFORCEMENT.md lost its "Skills the router does not name" section');
  const invisible = skills.filter((s) => !route.includes(s) && !section.includes('`' + s + '`'));
  assert.deepEqual(invisible, [], 'skill folders named by neither the router nor the trigger table: ' + invisible.join(', '));
  const staleRows = [...section.matchAll(/^\| `([a-z0-9-]+)` \|/gm)].map((m) => m[1])
    .filter((s) => !skills.includes(s) || route.includes(s));
  assert.deepEqual(staleRows, [], 'trigger-table rows for folders that are gone or now routed: ' + staleRows.join(', '));
});
