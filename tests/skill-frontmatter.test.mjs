import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// Vendored third-party skills keep their upstream frontmatter (their name may differ from the folder).
const VENDORED = new Set(['taste-skill', 'vercel-web-design-guidelines', 'emil-design-engineering']);
const fm = (t) => { const m = t.match(/^---\n([\s\S]*?)\n---/); const o = {}; if (m) for (const l of m[1].split('\n')) { const k = l.match(/^([A-Za-z_-]+):\s*(.*)$/); if (k) o[k[1]] = k[2]; } return o; };
const skills = readdirSync(join(ROOT, 'skills'), { withFileTypes: true }).filter((e) => e.isDirectory() && existsSync(join(ROOT, 'skills', e.name, 'SKILL.md'))).map((e) => e.name);

test('every own skill carries the required frontmatter (name = folder, description, when_to_use, license, version)', () => {
  const bad = [];
  for (const s of skills) {
    if (VENDORED.has(s)) continue;
    const f = fm(readFileSync(join(ROOT, 'skills', s, 'SKILL.md'), 'utf8'));
    if (f.name !== s) bad.push(`${s}: name "${f.name}" != folder`);
    if (!f.description || f.description.length < 60) bad.push(`${s}: description missing or under 60 characters`);
    if (!f.when_to_use) bad.push(`${s}: when_to_use missing`);
    if (!f.license) bad.push(`${s}: license missing`);
    if (!/^\d+\.\d+\.\d+$/.test(f.version || '')) bad.push(`${s}: version missing or not x.y.z`);
  }
  assert.deepEqual(bad, []);
});

test('vendored skills are still exactly the three listed (adding one means adding its reason here)', () => {
  for (const v of VENDORED) assert.ok(skills.includes(v), v + ' is listed as vendored but missing');
});

test('every step of every tier route has a gate, at least one skill, and a start that points at a real file', () => {
  const bad = [];
  for (const tier of ['normal', 'advanced', 'premium']) {
    const r = spawnSync(process.execPath, [join(ROOT, 'skills/premium-website-playbook/scripts/route.mjs'), '--tier', tier, '--3d', '--video', '--configurator', '--json'], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
    assert.equal(r.status, 0, r.stderr);
    for (const st of JSON.parse(r.stdout).steps) {
      if (!st.gate || st.gate.length < 20) bad.push(`${tier}/${st.id}: gate missing or too short`);
      if (!st.skills.length) bad.push(`${tier}/${st.id}: no skill`);
      for (const k of st.skills) {
        const m = k.start.match(/(?:node\s+)?((?:skills|tools)\/[^\s<]+\.(?:mjs|md))/);
        if (!m) bad.push(`${tier}/${st.id}/${k.name}: start names no file`); else if (!existsSync(join(ROOT, m[1]))) bad.push(`${tier}/${st.id}/${k.name}: ${m[1]} missing`);
      }
    }
  }
  assert.deepEqual(bad, []);
});
