import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const agents = readFileSync(join(ROOT, 'AGENTS.md'), 'utf8');
const gravitas = readFileSync(join(ROOT, 'skills/gravitas-thinking/SKILL.md'), 'utf8');

test('gravitas-thinking does not claim its six agreements live at the top of AGENTS.md', () => {
  const claim = 'at the top of [AGENTS.md]';
  if (gravitas.includes(claim)) {
    const top = agents.split('\n').slice(0, 40).join('\n');
    assert.ok(top.includes('six agreements'), 'SKILL.md claims the six agreements are at the top of AGENTS.md, but they are not there');
  }
});

test('AGENTS.md points agents at gravitas-thinking', () => {
  assert.ok(agents.includes('skills/gravitas-thinking/SKILL.md'), 'AGENTS.md lost its link to gravitas-thinking');
});
