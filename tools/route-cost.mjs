#!/usr/bin/env node
// route-cost.mjs: what each tier's read step costs, measured from the tree (R-10).
// docs/ENFORCEMENT.md used to carry hand-typed figures dated 9 Dec 2026 while the skills kept changing under
// them, so the table measured a tree that no longer existed. This prints the numbers the table must carry, and
// tests/route-cost.test.mjs fails when the table and the tree disagree, so the drift cannot return silently.
// Cost is the mustRead skills' SKILL.md files: lines and characters as printed by read-receipt, tokens estimated
// at 4 characters per token (an estimate, not a tokenizer count).
//   node tools/route-cost.mjs [--json]
// MIT, Zyqor Studio (Sujon Hoque) 2026.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** @param {string} tier @param {string} [root] */
export function routeCost(tier, root = ROOT) {
  const r = spawnSync(process.execPath, [path.join(root, 'skills/premium-website-playbook/scripts/route.mjs'), '--tier', tier, '--json'], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error('route.mjs failed for tier ' + tier + ': ' + (r.stderr || r.stdout).trim().split('\n').pop());
  const skills = JSON.parse(r.stdout).mustRead;
  let lines = 0; let characters = 0;
  for (const s of skills) {
    const text = fs.readFileSync(path.join(root, 'skills', s, 'SKILL.md'), 'utf8');
    lines += text.split('\n').length;
    characters += text.length;
  }
  return { tier, skills, lines, characters, tokens: Math.round(characters / 4) };
}

export function allRouteCosts(root = ROOT) {
  return ['normal', 'advanced', 'premium'].map((t) => routeCost(t, root));
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const costs = allRouteCosts();
  if (process.argv.includes('--json')) console.log(JSON.stringify(costs, null, 1));
  else for (const c of costs) console.log(`${c.tier}: ${c.lines.toLocaleString('en-US')} lines, ${c.characters.toLocaleString('en-US')} characters (about ${c.tokens.toLocaleString('en-US')} tokens; ${c.skills.length} skills: ${c.skills.join(', ')})`);
}
