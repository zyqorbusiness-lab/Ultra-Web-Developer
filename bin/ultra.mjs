#!/usr/bin/env node
// ultra: the Ultra Web Developer CLI. Zero dependencies; needs Node 22+.
// list, install and doctor the skills from this package inside a target project.
import { readdirSync, readFileSync, existsSync, lstatSync, mkdirSync, cpSync, rmSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SKILLS = join(PKG, 'skills');

const USAGE = `ultra - Ultra Web Developer CLI

  ultra list                     every skill in this package, with its one-line description
  ultra install <name...>        copy skills into <target>/skills/<name>/
  ultra install --all            copy all skills
  ultra doctor                   check installed skills against this package's copies

Options:
  --to <dir>   target project (default: current directory)
  --force      replace the installed copy with this package's, pruning files you added (refuses to prune added files unless --yes)
  --yes        with --force, confirm pruning files that are not in this package
  --version    print the package version
  --help       this text
`;

const fail = (msg) => { console.error(`ultra: ${msg}`); process.exit(1); };
// A symlinked skills root or skill folder would make install --force prune and
// copy through the link, writing outside the target the user named. Refuse it.
const refuseSymlink = (p) => { try { if (lstatSync(p).isSymbolicLink()) fail(`${p} is a symlink; refusing to write through it`); } catch (e) { if (e && e.code !== 'ENOENT') throw e; } };

const skillDirs = () => readdirSync(SKILLS, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(SKILLS, d.name, 'SKILL.md')))
  .map((d) => d.name).sort();

const describe = (s) => {
  const t = readFileSync(join(SKILLS, s, 'SKILL.md'), 'utf8');
  const desc = (t.match(/^description: (.+)$/m) || [])[1] || '';
  return desc.length > 100 ? desc.slice(0, 97) + '...' : desc;
};

const walk = (dir, base = dir) => existsSync(dir)
  ? readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
      const p = join(dir, d.name);
      if (d.isSymbolicLink()) return []; // never list (or later copy) through a link
      return d.isDirectory() ? walk(p, base) : [relative(base, p).split('\\').join('/')];
    }).sort()
  : [];

const hash = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');

const args = process.argv.slice(2);
const takeOpt = (flag) => { const i = args.indexOf(flag); if (i === -1) return null; args.splice(i, 1); return true; };
const takeVal = (flag) => { const i = args.indexOf(flag); if (i === -1) return null; const v = args[i + 1]; if (!v || v.startsWith('--')) fail(`${flag} needs a value`); args.splice(i, 2); return v; };

if (takeOpt('--help') || args[0] === 'help') { process.stdout.write(USAGE); process.exit(0); }
if (takeOpt('--version')) { console.log(JSON.parse(readFileSync(join(PKG, 'package.json'), 'utf8')).version); process.exit(0); }
const to = resolve(takeVal('--to') || '.');
const force = takeOpt('--force');
const yes = takeOpt('--yes');
const cmd = args.shift();

if (cmd === 'list') {
  for (const s of skillDirs()) console.log(`${s}\n    ${describe(s)}`);
} else if (cmd === 'install') {
  let names;
  if (takeOpt('--all')) names = skillDirs();
  else {
    names = args;
    if (names.length === 0) fail('install needs skill names, or --all');
    const known = new Set(skillDirs());
    for (const n of names) if (!known.has(n)) fail(`no skill named "${n}". Run: ultra list`);
  }
  const destRoot = join(to, 'skills');
  refuseSymlink(destRoot);
  let copied = 0;
  for (const n of names) {
    const dest = join(destRoot, n);
    refuseSymlink(dest);
    if (existsSync(dest) && !force) fail(`${dest} already exists (use --force to overwrite)`);
    if (force && existsSync(dest) && !yes) {
      const mine = new Set(walk(join(SKILLS, n)));
      const added = walk(dest).filter((x) => !mine.has(x));
      if (added.length) fail(`--force would prune ${added.length} file(s) not in this package from ${dest}: ${added.slice(0, 10).join(', ')}${added.length > 10 ? ', ...' : ''} (re-run with --yes to confirm)`);
    }
    mkdirSync(destRoot, { recursive: true });
    // --force means the installed copy ends up identical to this package's, which is what doctor checks: a file you added
    // and a file you edited are both mismatches, and cpSync overwrites but never prunes. So the folder is emptied first
    // (C311 - the help text said "overwrite files that already exist", and a reader rightly expected doctor to come back
    // clean afterwards).
    if (force && existsSync(dest)) rmSync(dest, { recursive: true, force: true });
    cpSync(join(SKILLS, n), dest, { recursive: true });
    copied += walk(dest).length;
    console.log(`installed ${n} -> ${dest}`);
    const outsideLinks = [...new Set((readFileSync(join(SKILLS, n, 'SKILL.md'), 'utf8').match(/\.\.\/\.\.\/[A-Za-z0-9_.\/-]+/g) || []).map((x) => x.replace(/[.\/]+$/, '').replace(/^(\.\.\/)+/, '')))];
    if (outsideLinks.length) console.log(`  linked outside the skill (in the repo, not this package): ${outsideLinks.join(', ')}`);
  }
  console.log(`${names.length} skill(s), ${copied} files.`);
} else if (cmd === 'doctor') {
  const destRoot = join(to, 'skills');
  if (!existsSync(destRoot)) fail(`no skills folder at ${destRoot} (run ultra install first, or pass --to)`);
  const installed = readdirSync(destRoot, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(destRoot, d.name, 'SKILL.md'))).map((d) => d.name).sort();
  if (installed.length === 0) fail(`no skills installed at ${destRoot}`);
  const known = new Set(skillDirs());
  let problems = 0;
  for (const n of installed) {
    if (!known.has(n)) { console.log(`${n}: unknown (not in this package)`); problems++; continue; }
    const mine = walk(join(SKILLS, n)), theirs = walk(join(destRoot, n));
    const mineSet = new Set(mine), theirsSet = new Set(theirs);
    const missing = mine.filter((f) => !theirsSet.has(f));
    const extra = theirs.filter((f) => !mineSet.has(f));
    // Size first: a drifted file of a different size needs no hashing of either copy.
    const drifted = mine.filter((f) => theirsSet.has(f) &&
      (statSync(join(SKILLS, n, f)).size !== statSync(join(destRoot, n, f)).size ||
       hash(join(SKILLS, n, f)) !== hash(join(destRoot, n, f))));
    if (missing.length || extra.length || drifted.length) {
      problems++;
      console.log(`${n}: NOT clean` +
        (missing.length ? `\n    missing: ${missing.join(', ')}` : '') +
        (extra.length ? `\n    extra: ${extra.join(', ')}` : '') +
        (drifted.length ? `\n    drifted: ${drifted.join(', ')}` : ''));
    } else console.log(`${n}: clean (${mine.length} files match this package)`);
  }
  if (problems) { console.error(`ultra doctor: ${problems} skill(s) need attention`); process.exit(1); }
} else {
  fail(cmd ? `unknown command "${cmd}" (try --help)` : 'no command given (try --help)');
}
