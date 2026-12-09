import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, dirname, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

test('every relative markdown link inside a packed skill resolves inside the packed tree (C254)', () => {
  const pack = spawnSync('npm', ['pack', '--dry-run', '--json'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  assert.equal(pack.status, 0, pack.stderr);
  const files = new Set(JSON.parse(pack.stdout)[0].files.map((f) => f.path));
  const broken = [];
  for (const f of files) {
    if (!f.startsWith('skills/') || !f.endsWith('.md')) continue;
    const text = readFileSync(join(ROOT, f), 'utf8');
    for (const m of text.matchAll(/\]\(([^)\s#]+)(#[^)]*)?\)/g)) {
      const url = m[1];
      if (url.includes('://') || url.startsWith('mailto:')) continue;
      const rp = posix.normalize(posix.join(posix.dirname(f), url)).replace(/\/+$/, '');
      if (!files.has(rp) && ![...files].some((x) => x.startsWith(rp + '/'))) broken.push(`${f} -> ${url}`);
    }
  }
  assert.deepEqual(broken, [], `links that escape the packed tree:\n${broken.join('\n')}`);
});
