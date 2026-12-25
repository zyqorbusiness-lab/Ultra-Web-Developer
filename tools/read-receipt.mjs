#!/usr/bin/env node
// read-receipt.mjs: print a skill's SKILL.md in full to the terminal and record a receipt for it.
//   node tools/read-receipt.mjs <site-folder> <skill> [<skill> ...]
//   node tools/read-receipt.mjs <site-folder> --route --tier normal|advanced|premium [--type local-business] [--3d --video --configurator]
// The receipt (<site>/.build/receipts.json) holds the cover hash of the skill as it is now: SKILL.md plus every file
// under scripts/ and references/ (tools/skill-hash.mjs, R-14). tools/ship-gate.mjs refuses to pass a site unless
// every skill on its route has a receipt with the current cover hash, so a skill whose text or checker changed after
// it was read must be read again. The receipt names the files it covers. Limit, stated plainly: a receipt proves the file was printed to the agent, not that it was understood.
// Second factor: each skill ends with an ACK code; --ack <skill>:<code> records it. A speed bump, not proof of understanding.
// MIT, Zyqor Studio (Sujon Hoque) 2026.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { skillCoverHash } from './skill-hash.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const a = process.argv.slice(2);
const site = a[0]; if (!site || site.startsWith('--')) { console.error('usage: read-receipt.mjs <site-folder> <skill...> | --route --tier <t>'); process.exit(2); }
const ackAt = a.indexOf('--ack');
const code = (h) => crypto.createHash('sha256').update(h + ':ack').digest('hex').slice(0, 8);
let skills = a.slice(1).filter((x) => !x.startsWith('--'));
if (a.includes('--route') && ackAt < 0) skills = routeSkills(a.slice(1));
export function routeSkills(args) {
  const r = spawnSync(process.execPath, [path.join(ROOT, 'skills/premium-website-playbook/scripts/route.mjs'), ...args.filter((x) => x !== '--route'), '--json'], { encoding: 'utf8' });
  if (r.status !== 0) { console.error('route.mjs failed: ' + (r.stderr || r.stdout).trim().split('\n').pop()); process.exit(2); }
  return JSON.parse(r.stdout).mustRead;
}
const file0 = path.join(path.resolve(site), '.build', 'receipts.json');
if (ackAt >= 0) {
  // second factor: after reading, say back each skill's ACK code (printed on its last line) to record the acknowledgement
  let rec = {}; try { rec = JSON.parse(fs.readFileSync(file0, 'utf8')); } catch {}
  let bad = 0;
  for (const t of a.slice(ackAt + 1).filter((x) => !x.startsWith('--'))) {
    const [n, c] = t.split(':'); if (rec[n] && c === code(rec[n].sha256)) { rec[n].acked = true; console.log('acked ' + n); } else { bad++; console.error('wrong or missing receipt for ' + t + ' - the form is --ack <skill>:<code>, with a colon, and the code is the one printed on the skill\'s ACK line'); }
  }
  fs.writeFileSync(file0, JSON.stringify(rec, null, 1)); process.exit(bad ? 1 : 0);
}
if (!skills.length) { console.error('no skills named'); process.exit(2); }
const file = path.join(path.resolve(site), '.build', 'receipts.json');
fs.mkdirSync(path.dirname(file), { recursive: true });
let rec = {}; try { rec = JSON.parse(fs.readFileSync(file, 'utf8')); } catch {}
for (const s of skills) {
  const p = path.join(ROOT, 'skills', s, 'SKILL.md');
  if (!fs.existsSync(p)) { console.error('no such skill: ' + s); process.exit(2); }
  const text = fs.readFileSync(p, 'utf8');
  console.log(`\n===== skills/${s}/SKILL.md (${text.split('\n').length} lines) =====\n`); console.log(text); const cover = skillCoverHash(s);
  console.log(`\nACK ${s}: ${code(cover.sha256)}   (covers ${cover.files.length} files: SKILL.md, scripts/, references/; then run: node tools/read-receipt.mjs ${site} --ack ${s}:<code>)`);
  // Reading a route must not cost a site its acknowledgements: the receipt keeps acked (and its original timestamp)
  // when the skill text is unchanged, and only a changed text resets it. Printing a route used to clear every ack it
  // touched, which is how two pushes went red (C285).
  const sha = cover.sha256;
  const prev = rec[s];
  const same = prev && prev.sha256 === sha;
  rec[s] = { sha256: sha, files: cover.files, bytes: Buffer.byteLength(text), at: same && prev.at ? prev.at : new Date().toISOString(), acked: same ? !!prev.acked : false };
}
fs.writeFileSync(file, JSON.stringify(rec, null, 1));
console.error(`\nreceipts written for ${skills.length} skill(s): ${path.relative(process.cwd(), file) || file}`);
