// A merge that resolves a conflict by keeping the markers ships debris, and every other check stays green: at 9e52b79
// CHANGELOG.md opened with a "=======" line and a ">>>>>>> origin/main" line, and the suite, the claim check and the
// visual gate all passed. A parser that tolerates marker lines makes markers quieter, not absent, so this looks for them
// directly in every tracked text file.
//
// A bare "=======" is a setext heading underline in ordinary prose, so it only counts in a file that also carries a real
// "<<<<<<< " or ">>>>>>> " line - the two always arrive together in a conflicted file.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const MARKER = /^(<<<<<<< |>>>>>>> )/;
const files = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' }).split('\0').filter(Boolean);

test('no tracked text file carries a merge conflict marker', () => {
  const bad = [];
  for (const file of files) {
    let text;
    try { text = readFileSync(join(ROOT, file), 'utf8'); } catch { continue; } // not in this worktree
    if (text.includes('\0')) continue; // binary
    const lines = text.split('\n');
    const carriesMarker = lines.some((line) => MARKER.test(line));
    for (let i = 0; i < lines.length; i++) {
      if (MARKER.test(lines[i])) bad.push(`${file}:${i + 1}: ${lines[i].slice(0, 48)}`);
      else if (carriesMarker && lines[i] === '=======') bad.push(`${file}:${i + 1}: =======`);
    }
  }
  assert.deepEqual(bad, [], `conflict markers in tracked files:\n  ${bad.join('\n  ')}`);
});
