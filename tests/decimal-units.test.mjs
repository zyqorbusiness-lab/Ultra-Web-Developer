import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// House convention: 1 KB = 1000 bytes (performance-desktop-max-and-mobile section 1).
// A script that converts bytes with 1024 (or prints KiB) must say KiB on that line;
// everything else uses decimal. (C241)
const ROOTS = ['skills', 'tools', 'components', 'showcase'];
const SKIP = new Set(['node_modules', '.git', 'vendor']);
const walk = (d, o = []) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = join(d, e.name);
    if (e.isDirectory()) walk(p, o);
    else if (/\.(mjs|js|cjs)$/.test(e.name)) o.push(p);
  }
  return o;
};
// division or multiplication by a binary unit: /1024, * 1024, 1048576, 1073741824, /102.4.
// "/1024/" (a viewport list such as 768/1024/1440) is not a conversion and is excluded.
const BINARY = [/\/\s*1024(?![\d/])/, /\*\s*1024\b/, /\b1024\s*\*/, /\/\s*102\.4(?![\d/])/, /\b10(48576|73741824)\b/];

test('no unlabelled binary byte conversion in repo scripts (house convention is decimal)', () => {
  const bad = [];
  for (const root of ROOTS) {
    let files = [];
    try { files = walk(root); } catch { continue; }
    for (const f of files) {
      const lines = readFileSync(f, 'utf8').split('\n');
      lines.forEach((line, i) => {
        if (!BINARY.some((re) => re.test(line))) return;
        if (/KiB|MiB|GiB/.test(line)) return;
        bad.push(`${f}:${i + 1}: ${line.trim().slice(0, 100)}`);
      });
    }
  }
  assert.deepEqual(bad, [], 'binary byte conversions without a KiB/MiB/GiB label:\n' + bad.join('\n'));
});
