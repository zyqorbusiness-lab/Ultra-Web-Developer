#!/usr/bin/env node
// credits-check.mjs — dependency-free credit gate for the Zyqor repo (the studio's credit rule).
// Walks skills/, components/, showcase/ and the repo root files, lists every asset file by extension, and FAILs any asset without a valid credit file:
//   <asset>.credit.json next to it (a split file x.glb.part1 uses x.glb.credit.json), or one credit.json in the asset's own
//   folder (a folder holding one asset, e.g. a frame sequence). Valid = all keys present and non-empty, licence on the allow-list.
// The house rule that CC BY work shows its author name and licence on the page that uses it is prose-level here:
// the old automated check only ever ran for the source repo's site/ tree, which this repo does not have.
// Usage: node tools/credits-check.mjs [--root DIR] [--json out.json] [--allow-flagged] [--quiet]
//   --allow-flagged  treat licences marked "review" (ITF FFL, Mixkit, CC BY-SA, CC BY 3.0 US, own work) as PASS (default: FAIL)
import fs from 'node:fs'; import path from 'node:path';
import { fileURLToPath } from 'node:url';
const args = process.argv.slice(2); const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? (args[i + 1] ?? true) : null; };
// opt() returns the flag's value, true for a bare flag, or null: only a string is a path here, and a bare --root means
// the default rather than the string "true" (the type check found this, R-17).
const rootArg = opt('--root');
const ROOT = path.resolve(typeof rootArg === 'string' ? rootArg : path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const ALLOW_FLAGGED = args.includes('--allow-flagged'); const QUIET = args.includes('--quiet');
const KEYS = ['title', 'author', 'author_url', 'source_url', 'licence', 'licence_url', 'attribution', 'changes', 'downloaded'];
const EXT = new Set(['.glb', '.gltf', '.bin', '.hdr', '.exr', '.jpg', '.jpeg', '.png', '.webp', '.avif', '.ktx2', '.woff2', '.woff', '.ttf', '.otf', '.mp4', '.webm', '.mov', '.mp3', '.ogg', '.wav', '.m4a', '.svg', '.gif']);
const SKIP_DIRS = new Set(['node_modules', '.git', 'vendor', '_template', '_test']);
// Allow-list (house rule). Unsplash/Pexels pass only with "verified": true.
// Public domain (USDA) and (author release) added Oct 30 2026: Commons files marked PD-USGov-USDA-ARS or PD-self.
// CC BY 2.0 added Oct 30 2026: same terms as 3.0/4.0, credit with title, author, licence and link.
const ALLOW = [/^CC0 1\.0$/, /^CC BY 4\.0$/, /^CC BY 3\.0$/, /^CC BY 2\.0$/, /^SIL OFL 1\.1$/, /^MIT$/, /^Apache 2\.0$/, /^Public domain \((NASA|Smithsonian|USDA|USFWS|NPS|author release)\)$/];
const VERIFY_ONLY = [/^Unsplash License$/, /^Pexels License$/];
const REVIEW = [/^ITF Free Font License/, /^Mixkit /, /^CC BY-SA /, /^CC BY 3\.0 US$/, /^All rights reserved \(own work\)$/];
const OWN = /^(Zyqor Studio|Sujon Hoque)/;
const assetKey = (f) => f.replace(/\.part\d+$/i, '');
const isAsset = (f) => EXT.has(path.extname(assetKey(f)).toLowerCase()) && !f.endsWith('.credit.json');
function walk(d, out = []) {
  if (!fs.existsSync(d)) return out;
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name.startsWith('.') || SKIP_DIRS.has(e.name) || e.isSymbolicLink()) continue; // hidden skipped by design here; symlinks never followed
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out); else if (isAsset(e.name)) out.push(p);
  }
  return out;
}
const read = (p) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return undefined; } };
function creditFor(f) {
  const side = assetKey(f) + '.credit.json'; if (fs.existsSync(side)) return side;
  const folder = path.join(path.dirname(f), 'credit.json'); if (fs.existsSync(folder)) {
    const c = read(folder); if (c && Array.isArray(c.files) && !c.files.includes(path.basename(assetKey(f)))) return null; return folder; }
  // gltf companions: x.bin / textures referenced by x.gltf are covered by x.gltf.credit.json
  for (const g of fs.readdirSync(path.dirname(f)).filter((n) => n.endsWith('.gltf'))) {
    const gp = path.join(path.dirname(f), g); if (gp === f) continue;
    try { if (fs.readFileSync(gp, 'utf8').includes(path.basename(f)) && fs.existsSync(gp + '.credit.json')) return gp + '.credit.json'; } catch {}
  }
  return null;
}
function licStatus(c) {
  const l = String(c.licence || '').trim();
  if (ALLOW.some((r) => r.test(l))) return 'ok';
  if (VERIFY_ONLY.some((r) => r.test(l))) return c.verified === true ? 'ok' : 'unverified';
  if (REVIEW.some((r) => r.test(l))) { if (/^All rights reserved/.test(l) && !OWN.test(c.author || '')) return 'bad'; return 'review'; }
  return 'bad';
}
const files = [...walk(path.join(ROOT, 'skills')), ...walk(path.join(ROOT, 'components')), ...walk(path.join(ROOT, 'showcase')), ...fs.readdirSync(ROOT, { withFileTypes: true }).filter((e) => e.isFile() && isAsset(e.name)).map((e) => path.join(ROOT, e.name))].sort();
const rows = []; let fail = 0, review = 0, ok = 0;
for (const f of files) {
  const rel = path.relative(ROOT, f); const cp = creditFor(f); const row = { file: rel, credit: cp && path.relative(ROOT, cp), problems: [] };
  if (!cp) row.problems.push('no credit file');
  else { const c = read(cp); if (!c) row.problems.push('credit file is not valid JSON'); else {
    const miss = KEYS.filter((k) => typeof c[k] !== 'string' || !c[k].trim()); if (miss.length) row.problems.push('missing keys: ' + miss.join(', '));
    if (c.downloaded && !/^\d{4}-\d{2}-\d{2}$/.test(c.downloaded)) row.problems.push('downloaded is not YYYY-MM-DD');
    const st = licStatus(c); row.licence = c.licence;
    if (st === 'bad') row.problems.push('licence not on the allow-list: ' + c.licence);
    if (st === 'unverified') row.problems.push(c.licence + ' not verified (author/page not read)');
    if (st === 'review') { row.review = c.licence_flag || ('licence needs review: ' + c.licence); if (!ALLOW_FLAGGED) row.problems.push('licence under review: ' + c.licence); }
    } }
  if (row.problems.length) fail++; else ok++; if (row.review) review++; rows.push(row);
}
const byLic = {}; for (const r of rows) byLic[r.licence || '(none)'] = (byLic[r.licence || '(none)'] || 0) + 1;
// Reverse check: a credit sidecar whose asset is gone is an orphan - it
// claims a licence for a file that does not ship, and it hid four missing
// preview images behind a green gate (A361). Folder credit.json files are
// checked against their files list when they carry one.
function walkCredits(d, out = []) {
  if (!fs.existsSync(d)) return out;
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name.startsWith('.') || SKIP_DIRS.has(e.name) || e.isSymbolicLink()) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walkCredits(p, out);
    else if (e.name.endsWith('.credit.json') || e.name === 'credit.json') out.push(p);
  }
  return out;
}
// One documented exception class: provenance records for runtime-resolved
// system fonts. No font binaries ship (skills/motion-graphics-blender/
// scripts/fonts/README.md says so and names these records); the credit
// becomes the gate-valid record if the TTF is ever copied in. Anything not
// on this exact list is an orphan and fails.
const ORPHAN_ALLOW = new Set([
  'skills/motion-graphics-blender/scripts/fonts/LiberationSans-Bold.ttf.credit.json',
  'skills/motion-graphics-blender/scripts/fonts/NotoSans-Bold.ttf.credit.json',
  'skills/motion-graphics-blender/scripts/fonts/NotoSansDisplay-Black.ttf.credit.json',
  'skills/motion-graphics-blender/scripts/fonts/NotoSansDisplay-Bold.ttf.credit.json',
  'skills/motion-graphics-blender/scripts/fonts/NotoSerifDisplay-Italic.ttf.credit.json',
]);
const orphans = [];
for (const cp of [...walkCredits(path.join(ROOT, 'skills')), ...walkCredits(path.join(ROOT, 'components')), ...walkCredits(path.join(ROOT, 'showcase'))]) {
  if (cp.endsWith('.credit.json')) {
    const asset = cp.slice(0, -'.credit.json'.length);
    const split = fs.existsSync(asset + '.part1');
    if (!fs.existsSync(asset) && !split && !ORPHAN_ALLOW.has(path.relative(ROOT, cp).split(path.sep).join('/'))) orphans.push(path.relative(ROOT, cp));
  } else {
    const rec = read(cp);
    if (rec && Array.isArray(rec.files)) for (const name of rec.files) {
      if (!fs.existsSync(path.join(path.dirname(cp), name))) orphans.push(path.relative(ROOT, cp) + ' lists missing ' + name);
    }
  }
}
for (const o of orphans) { console.log('FAIL orphan credit ' + o + ' - the asset it credits does not exist'); fail++; }
const summary = { root: ROOT, assets: rows.length, pass: ok, fail, orphan_credits: orphans.length, review_flagged: review, allow_flagged: ALLOW_FLAGGED, by_licence: byLic };
if (!QUIET) for (const r of rows.filter((r) => r.problems.length)) console.log('FAIL ' + r.file + ' — ' + r.problems.join('; '));
const groups = {}; for (const r of rows.filter((r) => r.problems.length)) { const k = r.problems[0].replace(/:.*/, ''); groups[k] = (groups[k] || 0) + 1; }
console.log(JSON.stringify({ ...summary, fail_reasons: groups }, null, 1));
const jo = opt('--json'); if (typeof jo === 'string') fs.writeFileSync(jo, JSON.stringify({ summary, rows }, null, 1));
process.exit(fail ? 1 : 0);
