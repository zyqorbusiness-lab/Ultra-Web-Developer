#!/usr/bin/env node
// Structural self-check for this repo. Exit 1 on any failure.
// Checks: root docs present (AGENTS.md included: coding agents read it first),
// every skill has SKILL.md, all components have
// index.html + README.md, guidance provenance matches the vendored build,
// every local file reference inside components resolves on disk, and no
// leftover references to the source repo's site/ layout remain.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, dirname, resolve, relative, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { walkFiles, isPathInside } from './cross-platform.mjs';
import { relativeLinks } from './markdown-links.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
let failures = 0;
const fail = (msg) => { failures++; console.error('FAIL ' + msg); };
const ok = (msg) => console.log('ok   ' + msg);

// 1. Root documents
for (const f of ['README.md', 'WORKFLOW.md', 'AGENTS.md', 'LICENSE', 'NOTICE', 'CREDITS.md', 'docs/INTEGRATION.md']) {
  existsSync(join(ROOT, f)) ? ok(f) : fail(`missing root doc ${f}`);
}

// 2. Skills
const skillDirs = readdirSync(join(ROOT, 'skills'), { withFileTypes: true }).filter(d => d.isDirectory());
// R-90 redirect stubs: a merged skill leaves a README-only folder for one release so old links land
// somewhere true. A stub is not a skill: no SKILL.md, not counted, and its README must name the new home.
const isStub = (name) => !existsSync(join(ROOT, 'skills', name, 'SKILL.md')) && existsSync(join(ROOT, 'skills', name, 'README.md')) && /redirect stub/i.test(readFileSync(join(ROOT, 'skills', name, 'README.md'), 'utf8'));
const skills = skillDirs.filter(d => !isStub(d.name));
const stubs = skillDirs.filter(d => isStub(d.name));
let skillOk = 0;
for (const s of skills) {
  if (existsSync(join(ROOT, 'skills', s.name, 'SKILL.md'))) skillOk++;
  else fail(`skills/${s.name} has no SKILL.md`);
}
ok(`${skillOk}/${skills.length} skills have SKILL.md${stubs.length ? ` (${stubs.length} redirect stub(s): ${stubs.map(s => s.name).join(', ')})` : ''}`);

// 3. Components
const comps = readdirSync(join(ROOT, 'components'), { withFileTypes: true }).filter(d => d.isDirectory() && d.name !== '_shared');
if (comps.length < 12) fail(`expected at least 12 components, found ${comps.length}`);
for (const c of comps) {
  for (const f of ['index.html', 'README.md']) {
    if (!existsSync(join(ROOT, 'components', c.name, f))) fail(`components/${c.name}/${f} missing`);
  }
}
ok(`${comps.length} components checked for index.html + README.md`);

// 4. Guidance provenance
const vendored = JSON.parse(readFileSync(join(ROOT, 'guidance', 'VENDORED.json'), 'utf8'));
const build = readFileSync(join(ROOT, 'guidance', 'skills', 'modern-web-guidance', 'skill-version.txt'), 'utf8').trim();
if (!existsSync(join(ROOT, 'guidance', 'LICENSE'))) fail('guidance/LICENSE (Apache-2.0) missing');
if (build !== vendored.skill_content_build) fail(`VENDORED.json build ${vendored.skill_content_build} != vendored ${build}`);
else ok(`guidance v${vendored.npm_version} content ${build} matches VENDORED.json`);
const guidesDir = join(ROOT, 'guidance/skills/modern-web-guidance/guides');
// Native traversal (tools/cross-platform.mjs): no external find (absent on Windows),
// deterministic order, symlinks never followed, hidden files included as find included them.
const guideFiles = walkFiles(guidesDir).filter((p) => p.endsWith('.md'));
const guideCount = guideFiles.length;
const indexedIds = new Set(JSON.parse(readFileSync(join(ROOT, 'guidance', 'skills', 'modern-web-guidance', 'gen', 'guides.json'), 'utf8')).map(g => g.id));
const indexedGuides = indexedIds.size;
// R-08: a guide file the search index cannot return is a silent hole, so the
// mismatch fails here and names the ids. One vendored exception is verified,
// not assumed: prompt-api.md is byte-identical to language-model.md (the
// indexed copy), so indexing it would return the same guide twice. If either
// file changes, the exception stops applying and this fails until the index
// is regenerated upstream.
const fileIds = new Map(guideFiles.map(p => [basename(p).replace(/\.md$/, ''), p]));
const unindexed = [...fileIds.keys()].filter(id => !indexedIds.has(id));
const phantom = [...indexedIds].filter(id => !fileIds.has(id));
const aliasOk = unindexed.length === 1 && unindexed[0] === 'prompt-api' && phantom.length === 0
  && readFileSync(fileIds.get('prompt-api'), 'utf8') === readFileSync(fileIds.get('language-model'), 'utf8');
if (guideCount < 200) fail(`expected 200+ guides, found ${guideCount}`);
else if (unindexed.length || phantom.length) {
  if (aliasOk) ok(`${guideCount} guide files on disk, ${indexedGuides} in the search index (prompt-api.md is a byte-identical alias of indexed language-model.md)`);
  else fail(`guidance index mismatch: unindexed=[${unindexed.join(', ')}] indexed-without-file=[${phantom.join(', ')}]`);
} else ok(`${guideCount} guide files on disk, ${indexedGuides} in the search index`);

// 5. Component local references resolve
const refRe = [
  /(?:src|href)="([^"#]+)"/g,
  /url\(["']?([^)'"]+)["']?\)/g,
  /from\s+["']([^"']+)["']/g,
  /import\s*\(\s*["']([^"']+)["']/g,
];
// One traversal for every check below: sorted, symlink-free, hidden files included,
// .git and node_modules skipped by name. A symlinked file is not repo content and a
// symlinked folder is never descended into, so nothing outside ROOT is read here.
const walk = (dir) => walkFiles(dir, { skipDirs: ['.git', 'node_modules'] });
let checked = 0;
for (const p of walk(join(ROOT, 'components'))) {
  if (!/\.(html|css|js)$/.test(p)) continue;
  if (p.split(/[\\/]/).join('/').includes('_shared/vendor')) continue; // third-party, importmap-resolved
  // The gallery quotes each component's source as text inside <pre>, so its import lines read as references to a regex.
  // Its real references - the iframes and the favicon - are checked by tests/gallery.test.mjs, where they can be told
  // apart from the quoted source.
  if (p.endsWith(join('components', 'gallery.html'))) continue;
  const t = readFileSync(p, 'utf8');
  const refs = new Set();
  for (const re of refRe) for (const m of t.matchAll(re)) refs.add(m[1]);
  for (const m of t.matchAll(/data-assets='([^']+)'/g)) {
    try { for (const a of JSON.parse(m[1])) refs.add(a); } catch {}
  }
  for (let r of refs) {
    if (!r || r.includes('${')) continue;
    if (/^(https?:|mailto:|tel:|data:|#|\/\/)/.test(r)) continue;
    r = decodeURIComponent(r.split('#')[0].split('?')[0]);
    // Bare relative refs (bento-feature-grid/preview.webp) resolve against the
    // file's folder exactly like ./ ones; skipping them let four missing
    // preview images ship green (A361). Absolute paths are server-rooted and
    // cannot be resolved on disk here, so they stay out of scope.
    if (!r || r.startsWith('/')) continue;
    checked++;
    const target = resolve(dirname(p), r);
    if (!isPathInside(resolve(ROOT, 'components'), target)) fail(`${relative(ROOT, p)}: escapes components/ -> ${r}`);
    else if (!existsSync(target)) fail(`${relative(ROOT, p)}: missing -> ${r}`);
  }
}
ok(`${checked} component local refs resolve`);

// 6. No stale source-repo layout references
for (const p of [...walk(join(ROOT, 'components')), ...walk(join(ROOT, 'skills'))]) {
  if (!/\.(html|css|js|md)$/.test(p) || p.split(/[\\/]/).join('/').includes('_shared/vendor')) continue;
  const t = readFileSync(p, 'utf8');
  for (const bad of ['../../site/', 'tree/main/site/components', 'blob/main/site/']) {
    if (t.includes(bad)) fail(`${relative(ROOT, p)}: stale reference ${bad}`);
  }
}
ok('no stale site/ layout references');

// 7. Markdown links resolve on disk
// Every relative link target in every .md file must exist. Exceptions:
// - skills/reference-to-video/kit/examples/ref8_breakdown/breakdown.md links to
//   contact sheets that are intentionally not shipped (130 MB); SKILL.md
//   documents regenerating them with ref_breakdown.py.
let mdChecked = 0;
const MD_ALLOW = [/ref8_breakdown\/breakdown\.md:.*sheets\/sec_\d+\.jpg$/];
for (const p of walk(ROOT)) {
  if (!p.endsWith('.md')) continue;
  const t = readFileSync(p, 'utf8');
  // A link shown as syntax is not a link: tools/markdown-links.mjs drops fenced blocks and inline code spans before
  // the scan, so a document that demonstrates `[text](path)` is no longer reported as broken (A631). Every real link
  // outside a fence is still checked, which is what this step is for.
  for (const target of relativeLinks(t)) {
    let r = target;
    if (/^(https?:|mailto:|tel:|#)/.test(r)) continue;
    r = decodeURIComponent(r.split('#')[0]);
    if (!r) continue;
    const rel = `${relative(ROOT, p)}:${r}`;
    if (MD_ALLOW.some((a) => a.test(rel))) continue;
    mdChecked++;
    if (!existsSync(resolve(dirname(p), r))) fail(`${relative(ROOT, p)}: broken markdown link -> ${r}`);
  }
}
ok(`${mdChecked} relative inline markdown links resolve (](...) syntax only, code excluded; external URLs, reference-style and raw-HTML links not covered)`);

// 8. Playbook route lint: all routed skills present, named, linked, start commands exist
try {
  execFileSync(process.execPath, [join(ROOT, 'skills', 'premium-website-playbook', 'scripts', 'route.mjs'), '--lint', '.'], { cwd: ROOT, stdio: 'pipe' });
  ok('playbook route lint');
} catch (e) {
  fail(`playbook route lint: ${String(e.stdout || e.message).trim().split('\n').pop()}`);
}

// 9. Credit gate: every asset in site/, skills/ and components/ has a valid credit file
// (the documented undecided groups are allowed, same as the original workflow)
try {
  execFileSync(process.execPath, [join(ROOT, 'tools', 'credits-check.mjs'), '--allow-flagged'], { cwd: ROOT, stdio: 'pipe' });
  ok('credit gate');
} catch (e) {
  fail(`credit gate: ${String(e.stdout || e.message).trim().split('\n').pop()}`);
}

console.log(failures ? `\n${failures} FAILURES` : '\nvalidate: PASS');
process.exit(failures ? 1 : 0);
