#!/usr/bin/env node
// skill-hash.mjs: the one definition of what a read receipt covers (R-14).
// A skill's rules live in SKILL.md, but its behaviour lives in scripts/ and its detail in references/, so a receipt
// that hashes SKILL.md alone stays valid when a checker under the skill changes - exactly the change the receipt
// exists to catch. The cover hash is sha256 over SKILL.md plus every file under scripts/ and references/, each
// framed by its repo-relative path so a rename or a move between files changes the hash too. Binary files are
// hashed as bytes. Symlinks are not followed: a link is not content this repo ships.
// MIT, Zyqor Studio (Sujon Hoque) 2026.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** @param {string} dir @param {string} base @param {string[]} out */
function walk(dir, base, out) {
  let entries; try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries.sort((x, y) => x.name.localeCompare(y.name))) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, base, out);
    else if (e.isFile()) out.push(path.relative(base, p).split(path.sep).join('/'));
  }
  return out;
}

/** Repo-relative paths a receipt for this skill covers, sorted. @param {string} skill @param {string} [root] */
export function skillCoverFiles(skill, root = ROOT) {
  const dir = path.join(root, 'skills', skill);
  const files = [];
  if (fs.existsSync(path.join(dir, 'SKILL.md'))) files.push(`skills/${skill}/SKILL.md`);
  for (const sub of ['scripts', 'references']) walk(path.join(dir, sub), root, files);
  return files.sort();
}

/** Cover hash plus the file list it was taken over. @param {string} skill @param {string} [root] */
export function skillCoverHash(skill, root = ROOT) {
  const files = skillCoverFiles(skill, root);
  const h = crypto.createHash('sha256');
  for (const f of files) { h.update(f + '\0'); h.update(fs.readFileSync(path.join(root, f))); h.update('\0'); }
  return { sha256: h.digest('hex'), files };
}
