// A read receipt binds a skill's cover hash (SKILL.md, scripts/, references/) to a site, so editing a skill that a showcase's route includes makes
// that receipt stale and the ship gate fails its first check - four minutes into CI, on a step that also runs four
// browser profiles. A142 and A143 both went red that way. This walks each showcase's recorded receipts, rehashes the
// skill text and fails in seconds with the same one-line fix the gate prints. No browser, no network: sha256 only.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { skillCoverHash } from '../tools/skill-hash.mjs';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const CI = path.join(ROOT, '.github', 'workflows', 'ci.yml');

// the tier each showcase is gated at comes from the workflow, so this test cannot disagree with CI about it
const tiers = (() => {
  const out = {};
  for (const m of fs.readFileSync(CI, 'utf8').matchAll(/ship-gate\.mjs\s+showcase\/([\w-]+)\s+--tier\s+(\w+)/g)) out[m[1]] = m[2];
  return out;
})();

const sites = fs.readdirSync(path.join(ROOT, 'showcase'), { withFileTypes: true })
  .filter((e) => e.isDirectory() && fs.existsSync(path.join(ROOT, 'showcase', e.name, '.build', 'receipts.json')))
  .map((e) => e.name);

// The route comes from the routing script's mustRead list, which is exactly what tools/read-receipt.mjs returns and what
// the gate checks; the step-by-step skills are not part of it. It does not call the receipt tool itself, because reading
// a route through that tool records receipts as a side effect, and a test that rewrites the file it checks is not a test.
const routeOf = (site) => {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'skills', 'premium-website-playbook', 'scripts', 'route.mjs'), `showcase/${site}`, '--tier', tiers[site] || 'normal', '--json'], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
  const out = new Set();
  try {
    const j = JSON.parse(r.stdout || '{}');
    for (const n of j.mustRead || []) out.add(n);
  } catch { /* an unparseable route leaves the set empty, and the test then checks every recorded receipt */ }
  return out;
};

test('every recorded read receipt still matches the skill text it was recorded against', () => {
  assert.ok(sites.length, 'no showcase carries receipts.json');
  const stale = [];
  for (const site of sites) {
    const rec = JSON.parse(fs.readFileSync(path.join(ROOT, 'showcase', site, '.build', 'receipts.json'), 'utf8'));
    const route = routeOf(site);
    for (const [skill, entry] of Object.entries(rec)) {
      if (route.size && !route.has(skill)) continue; // recorded once, not on this site's route any more: the gate does not check it either
      const file = path.join(ROOT, 'skills', skill, 'SKILL.md');
      if (!fs.existsSync(file)) { stale.push({ site, skill, why: 'skill no longer exists' }); continue; }
      const sha = skillCoverHash(skill).sha256; // R-14: SKILL.md plus scripts/ and references/
      if (sha !== entry.sha256) stale.push({ site, skill, why: 'changed since read' });
    }
  }
  const hint = stale.map((s) => `  showcase/${s.site}: ${s.skill} (${s.why})\n`
    + `    node tools/read-receipt.mjs showcase/${s.site} --route --tier ${tiers[s.site] || 'normal'}   # then --ack ${s.skill}:<code>`).join('\n');
  assert.deepEqual(stale, [], `stale read receipts, re-read the text and re-ack:\n${hint}`);
});

// The stored receipt has two halves: the sha256 the test above recomputes, and the acked flag the ship gate fails on.
// A145's rule was not to duplicate the gate's rule, which holds for recomputing codes; the flag is the same stored
// field the gate reads, and leaving it out is why a82a749 looked green locally and failed four minutes into CI with
// "no ACK code given back". This is not a second rule, it is the half of the receipt the local check was not reading.
test('every recorded receipt is acked, not just hashed', () => {
  const problems = [];
  for (const name of sites) {
    const rec = JSON.parse(fs.readFileSync(path.join(ROOT, 'showcase', name, '.build', 'receipts.json'), 'utf8'));
    for (const [skill, r] of Object.entries(rec)) {
      if (r && r.sha256 && r.acked !== true) problems.push(`${name}: ${skill}`);
    }
  }
  assert.deepEqual(problems, [], 'unacked receipt(s): ' + problems.join(', ') +
    ' - read the skill and record its ACK code: node tools/read-receipt.mjs showcase/<site> --route --tier <tier> --ack <skill>:<code>');
});
