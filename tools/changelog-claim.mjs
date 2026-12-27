#!/usr/bin/env node
// changelog-claim.mjs: every new CHANGELOG bullet must name the repo paths its change touches, and those paths
// must be in the same change set. The reverse also holds, rule-based: EVERY touched tracked path that no new
// bullet names (full path, parent folder, or bare file name) is a FAIL, except the allow list:
// CHANGELOG.md, the generated llms.txt and llms-full.txt, and package-lock.json when a bullet names
// package.json. A commit never carries work its log entry does not mention.
// A bullet that only records history carries "(record only)" and covers nothing.
// A bullet whose only change is its wording carries "(wording only)": it must reword a bullet that is already in the
// base commit, and the paths it declares must exist at the commit being judged rather than be in the change set. The
// exemption is visible in the artifact, so marking a behaviour change wording-only is a lie a reader can see, and a
// newly added bullet cannot use it - there is nothing to reword.
// A bullet declares its paths before its first colon and explains itself after it. The declared list is what must
// match the change set; a path named in the explanation is prose and is not a claim, so mentioning a file the commit
// did not touch is allowed there. A bullet with no colon is all declaration, which keeps the plain form working.
// Root dotfiles (.gitignore and friends) are claimable by name: they have no extension the pattern above would catch, and a
// commit that edits one is a real change that a bullet has to mention.
// Change set: the staged diff when present (pre-commit), else origin/main..HEAD when it exists (multi-commit push),
// else the merge base with the default branch.
// A declared path is satisfied by the range's net diff OR by being the source side of a rename recorded in the range's
// commits. The net diff alone failed an honest bullet about a move: A840 added tools/types/probe-lib.d.ts and A842
// renamed it to skills/taste-skill/types/, so the old path is in neither the net diff nor a range-level rename record -
// `git diff --name-status -M origin/main..HEAD` shows only the addition of the destination - and the bullet that named
// it was true when it was written (R-27, A844). The rename is recorded per commit, so the commits are read; a path that
// is neither touched nor a rename source still fails, and the reverse guard still reads the net diff, so no touched
// work can go unnamed. Prints "changelog-claim: SKIP <reason>" and exits 0 when no base exists.
// Exit 0 PASS/SKIP, 1 FAIL. MIT, Zyqor Studio (Sujon Hoque) 2026.
import { spawnSync } from 'node:child_process';
const run = (cmd, args) => spawnSync(cmd, args, { encoding: 'utf8' });
const out = (r) => (r.stdout || '');
const skip = (why) => {
  const line = `changelog-claim: SKIP (${why})`;
  if (process.env.CI === 'true') { console.error(line + ' - on CI that means the checkout lacks a base commit; fix fetch-depth'); process.exit(1); }
  console.log(line); process.exit(0);
};
if (run('git', ['rev-parse', '--is-inside-work-tree']).status !== 0) skip('not a git checkout');
const addedBullets = (d) => out(d).split('\n').filter((l) => l.startsWith('+') && !l.startsWith('+++')).map((l) => l.slice(1)).filter((l) => l.startsWith('- '));
let mode, spans;
const staged = run('git', ['diff', '--cached', '--name-only', '--no-renames']);
const hasOrigin = run('git', ['rev-parse', '--verify', '-q', 'origin/main']).status === 0
  && Number(out(run('git', ['rev-list', '--count', 'origin/main..HEAD'])).trim() || '0') > 0;
// The rename sources recorded by the range's own commits: R100 old new contributes both sides. This is the narrower
// widening a bullet about a move needs - a path some commit touched is NOT enough, because a commit that declares its
// parent's path still has to fail (tests/changelog-claim.test.mjs, "each commit is judged on its own diff"). It is
// deliberately only used to satisfy a declared path, never to decide what still needs naming.
const touchedIn = (range) => {
  const set = new Set();
  for (const line of out(run('git', ['log', '--format=', '--name-status', '-M', ...range])).split('\n')) {
    if (!line.trim()) continue;
    const parts = line.split('\t');
    const st = (parts[0] || '')[0];
    if (st === 'R' || st === 'C') { if (parts[1]) set.add(parts[1]); if (parts[2]) set.add(parts[2]); }
  }
  return [...set];
};
const span = (label, range) => ({ label, range, touched: touchedIn(range), changed: out(run('git', ['diff', '--name-only', '--no-renames', ...range])).trim().split('\n').filter(Boolean), bullets: addedBullets(run('git', ['diff', ...range, '--', 'CHANGELOG.md'])) });
// The unit of judgement is a pushed range, not a commit: one bullet may honestly cover a change split across two
// commits, and CI passes the range it is building (--range before..after). Without --range the tool picks the same
// range a push would: the staged diff, then origin/main..HEAD, then the single-commit fallback HEAD~1..HEAD.
const argRange = (() => { const i = process.argv.indexOf('--range'); return i > 0 ? process.argv[i + 1] : null; })();
if (argRange) {
  const [from, to] = argRange.split('..');
  const zeros = /^0+$/.test(from || '');
  if (!to || zeros || run('git', ['rev-parse', '--verify', '-q', from]).status !== 0) {
    // A force push reports before as all zeros, and a new branch does too. Falling back to HEAD~1..HEAD examined one
    // commit - which is the weakest possible view on the one push that can delete a claim outright (C327, R-57). The
    // merge base with the default branch is the widest base that still excludes history this branch did not write.
    const mb = (() => {
      for (const b of ['origin/main', 'origin/master', 'main', 'master']) {
        const r = run('git', ['merge-base', b, 'HEAD']);
        if (r.status === 0 && out(r).trim()) return { base: b, sha: out(r).trim() };
      }
      return null;
    })();
    if (mb) {
      mode = `${mb.base} merge-base (${mb.sha.slice(0, 7)})..${String(to || 'HEAD').slice(0, 7)} - the pushed range had no usable base`;
      spans = [span(mode, [mb.sha, to || 'HEAD'])];
    } else {
      mode = 'HEAD~1..HEAD (the pushed range had no usable base and no default branch to merge-base against)';
      spans = [span('HEAD~1..HEAD', ['HEAD~1', 'HEAD'])];
    }
  } else {
    mode = `${from.slice(0, 7)}..${to.slice(0, 7)}`; spans = [span(mode, [from, to])];
  }
} else if (staged.status === 0 && out(staged).trim()) {
  mode = 'staged'; spans = [{ label: 'staged', range: ['HEAD', 'HEAD'], touched: out(staged).trim().split('\n'), changed: out(staged).trim().split('\n'), bullets: addedBullets(run('git', ['diff', '--cached', '--', 'CHANGELOG.md'])) }];
} else if (hasOrigin) {
  mode = 'origin/main..HEAD'; spans = [span(mode, ['origin/main', 'HEAD'])];
} else if (run('git', ['rev-parse', '--verify', '-q', 'HEAD~1']).status === 0) {
  mode = 'HEAD~1..HEAD'; spans = [span('HEAD~1..HEAD', ['HEAD~1', 'HEAD'])];
} else {
  skip('no staged changes and no base commit: shallow checkout without origin/main or HEAD~1');
}
const allFails = [];
for (const { label: spanLabel, range: spanRange, changed: spanChanged, touched: spanTouched, bullets: spanBullets } of spans) {
const [spanFrom, spanTo] = spanRange;
const existsAtTo = (p) => run('git', ['cat-file', '-e', `${spanTo}:${p}`]).status === 0;
const bulletKey = (l) => (l.indexOf(':') === -1 ? l : l.slice(0, l.indexOf(':'))).replace(/\(wording only\)/gi, '').replace(/\s+/g, ' ').trim();
// Split on the "- A<number> " boundary rather than on newlines. A bullet that lost its newline is still the bullet it
// is - joining eight of them onto one line is what made this check blind (R-38) - and splitting this way catches a
// joined, a deleted and a duplicated bullet with one comparison instead of three.
// Bullets are parsed by position, not by pattern alone: a heading line is a heading and never a bullet, so
// "## Notes - A902 skills/foo/SKILL.md" cannot be policed as a claim and a deleted heading cannot read as a missing
// bullet. Within a bullet, the "- A<number> " boundary still splits text that lost its newline.
const parseBullets = (text) => {
  const bullets = [];
  let cur = null;
  const flush = () => { if (cur) { bullets.push(cur); cur = null; } };
  for (const line of text.split('\n')) {
    // Conflict markers are merge debris, never bullet text: PR 56 landed ======= and >>>>>>> origin/main between
    // two bullets, and counting them as continuation text made both bullets read as reworded, so removing the
    // markers alone failed this check as if their paths were newly claimed.
    if (/^(<{7}|={7}|>{7})( |$)/.test(line)) continue;
    if (/^#{1,6} /.test(line)) { flush(); continue; }
    if (line.startsWith('- ')) { flush(); cur = line; continue; }
    if (cur && line.trim()) cur += ' ' + line.trim();
  }
  flush();
  return bullets.flatMap((b) => b.split(/(?=- A\d{2,4} )/).filter((x) => x.trim()));
};
const bulletsOfRaw = (rev) => parseBullets((run('git', ['show', `${rev}:CHANGELOG.md`]).stdout || '')).map((l) => l.trim().replace(/\s+/g, ' '));
const bulletsOf = (rev) => parseBullets((run('git', ['show', `${rev}:CHANGELOG.md`]).stdout || '')).map(bulletKey);
// The archive is part of the record: a bullet moved to docs/CHANGELOG-ARCHIVE.md survives, it is not dropped.
// Read at the child rev only, so archiving in this range counts and deleting from both still fails.
const archiveBulletsOf = (rev) => parseBullets((run('git', ['show', `${rev}:docs/CHANGELOG-ARCHIVE.md`]).stdout || '')).map(bulletKey);
const baseBullets = new Set(bulletsOf(spanFrom));
// Every bullet the parent carried must still be in the child. Without this the check was right about what it measured
// and blind to the thing that mattered: a bullet joined onto the end of the previous line reads as one bullet that
// starts with the newest id, so the older one was never looked for and eight of them were missing by A280 (R-38).
const childBullets = new Set([...bulletsOf(spanTo), ...archiveBulletsOf(spanTo)]);
const PATHRE = new RegExp('(?:skills|tools|tests|docs|components|showcase|guidance|vendor|examples|bin)\\/[\\w./-]+|\\.(?:github|githooks)\\/[\\w./-]+|\\b[\\w.-]+\\.(?:md|json|ya?ml|txt)\\b|\\.(?:gitignore|gitattributes|editorconfig|nvmrc|npmrc)\\b|\\b(?:NOTICE|LICENSE)\\b', 'g');
// the reverse guard is rule-based: EVERY touched tracked path must be named (full path, parent folder
// or bare file name) by a new bullet, except the allow list below
const ALLOW = new Set(['llms-full.txt', 'llms.txt', 'CHANGELOG.md']);
const namedIn = (b) => b.includes('(record only)') ? [] : [...b.matchAll(PATHRE)].map((m) => m[0].replace(/[.,;:)`'"\]]+$/, '').replace(/\/$/, ''));
// the declared list is the part before the first colon; the rest is the explanation
const declaredPart = (b) => { const i = b.indexOf(':'); return i === -1 ? b : b.slice(0, i); };
// A bullet whose text is unchanged from the parent is not a new bullet, even when the diff shows it as added: repairing
// a joined line re-adds every bullet on it, and treating those as new makes their paths look falsely claimed. Compared on
// the raw text, not the normalised key, because a reworded "(wording only)" bullet must still count as this change's claim.
const baseRaw = new Set(bulletsOfRaw(spanFrom));
// A bullet renumbered by the allocator is the same bullet, not a drop plus a new claim. NUMBERING.md tells a branch to
// move its number when a parallel branch already owns the block, and doing that used to fail twice: the parent's bullet
// read as deleted, and the renamed one read as a new claim whose paths were not in the pushed range (the
// parity-diagnostic branch renumbered A460 -> A533 after main's accessibility round took A460-A469). The test is the
// bullet's own text with the leading A-number removed, explanation included: a bullet whose words or declared paths
// changed is not a renumber, so a reword still has to pass as a reword and a new claim still has to name its files.
const bodyOf = (s) => s.replace(/^- A\d+ /, '');
const normBullet = (s) => s.trim().replace(/\s+/g, ' ');
const baseRawList = bulletsOfRaw(spanFrom).map(normBullet);
const childRawList = bulletsOfRaw(spanTo).map(normBullet);
const childRawSet = new Set(childRawList);
const childBodySet = new Set(childRawList.map(bodyOf));
const baseBodySet = new Set(baseRawList.map(bodyOf));
const renumbered = (b) => { const n = normBullet(b); return !baseRaw.has(n) && baseBodySet.has(bodyOf(n)); };
const newBullets = spanBullets.filter((b) => !baseRaw.has(b.trim().replace(/\s+/g, ' ')) && !renumbered(b));
const named = [...new Set(newBullets.flatMap(namedIn))];
const covers = (p, f) => p.includes('/') ? (f === p || f.startsWith(p + '/')) : f === p; // a bare name covers only the root file of that name (C251)
const pkgLockOk = named.some((p) => p === 'package.json' || p.endsWith('/package.json'));
const uncovered = spanChanged.filter((f) => !ALLOW.has(f) && !(f === 'package-lock.json' && pkgLockOk)
  && !named.some((p) => covers(p, f)));
const dropped = baseRawList.filter((b) => !childRawSet.has(b) && !childBullets.has(bulletKey(b)) && !childBodySet.has(bodyOf(b)));
const fails = [
  ...uncovered.map((f) => `[${spanLabel}] change touches ${f} but no new bullet names it or its parent folder`),
  ...dropped.map((b) => `[${spanLabel}] a bullet present in the parent is missing from this commit: "${b.slice(0, 120)}${b.length > 120 ? '...' : ''}"`),
];

  const bullets = newBullets, changed = spanChanged;
  if (!bullets.length) {
    if (fails.length) allFails.push(...fails);
    continue;
  }
  for (const b of bullets) {
    if (b.includes('(record only)')) continue;
    // The marker belongs to the declaration, not the explanation: a bullet that merely talks about the marker is not
    // marked, which the A228 bullet itself proved by failing its own check.
    // A reword touches nothing, so the marker is only valid when the change set holds nothing but the record files. A
    // real change beside a marked bullet is exactly the case the marker must not cover: the forward guard skips the
    // marked bullet's paths, and the reverse guard counts that same bullet as naming the touched file (C299).
    if (/\(wording only\)/i.test(b.indexOf(':') === -1 ? b : b.slice(0, b.indexOf(':')))) {
      const outside = spanChanged.filter((f) => !ALLOW.has(f));
      if (outside.length) { fails.push(`[${spanLabel}] a (wording only) bullet is only valid when nothing outside ${[...ALLOW].join(', ')} changed, and this change set also touches ${outside.join(', ')}: it is not a reword`); continue; }
      const decl = (b.indexOf(':') === -1 ? b : b.slice(0, b.indexOf(':'))).replace(/\(wording only\)/gi, '').replace(/\s+/g, ' ').trim();
      if (!baseBullets.has(decl)) fails.push(`[${spanLabel}] a (wording only) bullet must reword a bullet already in ${spanFrom.slice(0, 7)}: ${b.slice(0, 90)}`);
      for (const p of [...decl.matchAll(PATHRE)].map((m) => m[0].replace(/[.,;:)`'"\]]+$/, '').replace(/\/$/, ''))) {
        if (!existsAtTo(p)) fails.push(`[${spanLabel}] (wording only) bullet names ${p}, which does not exist at ${spanTo.slice(0, 7)}`);
      }
      continue;
    }
    const paths = [...declaredPart(b).matchAll(PATHRE)].map((m) => m[0].replace(/[.,;:)`'"\]]+$/, ''));
    if (!paths.length) { fails.push(`[${spanLabel}] bullet names no repo path before its colon (name one, or mark it "(record only)"): ${b.slice(0, 90)}`); continue; }
    for (const p of paths) {
      const base = p.replace(/\/$/, '');
      if (!changed.some((f) => covers(base, f)) && !(spanTouched || []).some((f) => covers(base, f))) fails.push(`[${spanLabel}] bullet names ${p} but neither the change set nor a rename in the range touches it`);
    }
  }
  allFails.push(...fails);
}
if (allFails.length) { console.error('changelog-claim: FAIL\n' + allFails.map((f) => '  - ' + f).join('\n')); process.exit(1); }
console.log(`changelog-claim: PASS (${spans.reduce((n, x) => n + x.bullets.length, 0)} bullet(s), ${mode})`);
process.exit(0);
