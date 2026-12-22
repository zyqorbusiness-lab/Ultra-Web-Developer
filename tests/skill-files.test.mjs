import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKILLS = readdirSync(join(ROOT, 'skills'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);

// Skills with no third-party sources of their own; a skill leaves this set only by adding a real CREDITS.md.
// Empty since A375: qa-harness, reference-frame-breakdown and web-security gained real CREDITS.md files, so every skill now carries one.
const NO_CREDITS = new Set([]);

test('every skill has a non-empty LICENSE', () => {
  for (const s of SKILLS) {
    const p = join(ROOT, 'skills', s, 'LICENSE');
    assert.ok(existsSync(p), `${s}: missing LICENSE`);
    assert.ok(readFileSync(p, 'utf8').trim().length > 0, `${s}: empty LICENSE`);
  }
});

test('LICENSE files are the repo MIT text, or the vercel upstream-licence record (stub folder, kept until stub removal)', () => {
  for (const s of SKILLS) {
    const t = readFileSync(join(ROOT, 'skills', s, 'LICENSE'), 'utf8');
    if (s === 'vercel-web-design-guidelines') assert.ok(t.startsWith('Upstream licence record'), 'vercel LICENSE lost its no-invented-text note');
    else assert.ok(t.startsWith('MIT License'), `${s}: LICENSE is not the repo MIT text`);
  }
});

test('every skill has CREDITS.md unless it is in the no-third-party-sources set', () => {
  for (const s of SKILLS) {
    const p = join(ROOT, 'skills', s, 'CREDITS.md');
    if (NO_CREDITS.has(s)) assert.ok(!existsSync(p), `${s}: in NO_CREDITS but has a CREDITS.md`);
    else assert.ok(existsSync(p), `${s}: missing CREDITS.md (or add it to NO_CREDITS with a reason)`);
  }
});
