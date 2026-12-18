#!/usr/bin/env node
// Copy skills from this repo into another project's skills folder. Repo-internal alternative to the published package CLI (bin/ultra.mjs), with dry-run and outside-link warnings.
// Usage: node tools/skills-add.mjs <target-dir> [skill-name ...] [--list] [--dry-run] [--force]
// With no skill names, every skill is copied. Existing folders are never overwritten unless --force. The whole skill folder is copied (SKILL.md, CREDITS.md, LICENSE, scripts, examples). Some SKILL.md files link to repo files outside their folder ("../../"); those links break in the target project, so each copied skill prints "linked outside the skill: <list>" and you decide whether to copy those files too.
import { readdirSync, existsSync, cpSync, mkdirSync, readFileSync } from 'node:fs';
import { join, dirname, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SK = join(ROOT, 'skills');
const all = readdirSync(SK, { withFileTypes: true }).filter((e) => e.isDirectory() && existsSync(join(SK, e.name, 'SKILL.md'))).map((e) => e.name).sort();
const args = process.argv.slice(2), flag = (f) => args.includes(f), pos = args.filter((a) => !a.startsWith('--'));
if (flag('--list')) { console.log(all.join('\n')); process.exit(0); }
const [target, ...names] = pos;
if (!target) { console.error('usage: node tools/skills-add.mjs <target-dir> [skill ...] [--list] [--dry-run] [--force]'); process.exit(2); }
export const outside = (n) => [...new Set((readFileSync(join(SK, n, 'SKILL.md'), 'utf8').match(/\.\.\/\.\.\/[A-Za-z0-9_.\/-]+/g) || []).map((x) => x.replace(/[.\/]+$/, '').replace(/^(\.\.\/)+/, '')))];
const want = names.length ? names : all;
const unknown = want.filter((n) => !all.includes(n));
if (unknown.length) { console.error('unknown skill: ' + unknown.join(', ')); process.exit(2); }
const out = resolve(target);
const relToSkills = relative(SK, out);
if (relToSkills === '' || (!relToSkills.startsWith('..' + sep) && relToSkills !== '..')) { console.error('target must be outside this repo skills folder'); process.exit(2); }
let copied = 0, skipped = 0;
for (const n of want) {
  const dest = join(out, n);
  if (existsSync(dest) && !flag('--force')) { console.log(`skip ${n} (exists; use --force)`); skipped++; continue; }
  console.log(`${flag('--dry-run') ? 'would copy' : 'copy'} ${n} -> ${dest}`);
  const ext = outside(n); if (ext.length) console.log(`  linked outside the skill: ${ext.join(', ')}`);
  if (!flag('--dry-run')) { mkdirSync(out, { recursive: true }); cpSync(join(SK, n), dest, { recursive: true, force: true }); }
  copied++;
}
console.log(`${copied} ${flag('--dry-run') ? 'to copy' : 'copied'}, ${skipped} skipped`);
