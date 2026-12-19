// A420-A423: morning-news patterns adapted into existing skills (19 Dec 2026).
// Each pattern must stay stated once, in the skill that owns the topic, with
// its source credited and the no-import boundary kept.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(join(ROOT, f), 'utf8');
const count = (t, s) => t.split(s).length - 1;

test('code-directed film direction lives in video-editing-reels, credited, nothing imported', () => {
  const skill = read('skills/video-editing-reels/SKILL.md');
  for (const s of ['First two seconds tell a miniature story', 'Hand off one shared element across every cut',
    'Rehearse the words at planned pace', 'Choose effects by job, not by name',
    'Judge the decoded export, not the preview', 'render manifest']) {
    assert.equal(count(skill, s), 1, `video-editing-reels should state once: ${s}`);
  }
  assert.match(skill, /pipeline, scripts, sound catalog and assets are not imported/);
  assert.match(read('skills/video-editing-reels/CREDITS.md'), /Cinetic v3 by Leonxlnx, MIT/);
});

test('tool and MCP approval is per call in gravitas-thinking, credited, no SDK vendored', () => {
  const skill = read('skills/gravitas-thinking/SKILL.md');
  for (const s of ['approval is per call, not per session', 'Project configuration is code',
    'Approval binds to the call', 'Credentials never ride along', 'Least privilege, then sandbox']) {
    assert.equal(count(skill, s), 1, `gravitas-thinking should state once: ${s}`);
  }
  const credits = read('skills/gravitas-thinking/CREDITS.md');
  assert.match(credits, /OpenAI Agents Python SDK v0\.28\.0/);
  assert.match(credits, /no\s+SDK code or dependency is vendored/);
});

test('the CVE loop closes only on a rescanned release, defensive only', () => {
  const skill = read('skills/web-security/SKILL.md');
  for (const s of ['CVE remediation loop', 'real, reachable in the shipped artifact',
    'Review independently', 'rescan the artifact that actually']) {
    assert.equal(count(skill, s), 1, `web-security should state once: ${s}`);
  }
  assert.match(skill, /never runs exploits/);
  assert.match(read('skills/web-security/CREDITS.md'), /Factory's CVE Remediation Workstream/);
});
