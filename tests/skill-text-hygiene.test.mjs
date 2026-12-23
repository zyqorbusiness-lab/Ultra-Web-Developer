// Public-repo hygiene: no private-chat markers in any text file under skills/.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..', 'skills');
const PRIVATE = [/the owner calls/i, /owner[^\n]{0,40}\bin chat\b/i, /\bin chat\b[^\n]{0,40}\bowner/i, /Owner rules and checklists/i, /private notes/i, /WhatsApp[^\n]{0,60}\b\d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/i, /Owner messages/i, /DESIGN-LIBRARY-INDEX|BACKLOG\.md/, /\bSujon(?! Hoque\))[^\n]{0,40}\b(Oct|Nov|Dec) \d|\bSujon,/, /\bBunty\b/, new RegExp('\\bBolo' + 'Flow\\b'), /PC me no compromise/];
const SKILL_ONLY = [/\bowner'?s? (rule|rules|brief|message)\b/i, /\bhis (rule|rules|own|list|brief)\b/i, /\bowner rules? \(/i];
const OWNER_ATTR = [/\b[Oo]wner('s)? (order|decision|decided|picked|instruction)\b/i, /\bthe owner (asked|picked|decided|ordered|chose|said)\b/i, /\(\s*owner\s*:|\(\s*owner\s+(rule|decision|order)\b/i, /\bowner'?s? latest levels\b/i, /\brules? from the owner\b/i, /\(\s*the owner,/i];
const HINGLISH = /(?<!["`.\w-])mat(?!["`:\w-])|\b(nahi|karo|hai|bhai|kaisa|kaisi|banao|kya|hoga|yaar|kaam|samjhana|chahiye|mujhe|bahut|accha|achha|wala|wali)\b/;
// Sample scripts and breakdowns of real Hindi reels keep their on-screen text; each carries a note at the top saying so.
const HINDI_SAMPLES = new Set(['reference-to-video/recipes/08_face_lock_real_photos_chat_ui.md', 'reference-to-video/kit/examples/ref8_breakdown/breakdown.md']);
// Skills still waiting for their court verdict. Remove a name the moment it is cleaned; the second test fails if a listed skill is already clean.
const PENDING = new Set([]);
function walk(d, out = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (!['vendor', 'node_modules', '.git'].includes(e.name)) walk(p, out); }
    else if (/\.(md|html|css|js|mjs|py|json|txt|yaml|yml|sh)$/.test(e.name)) out.push(p);
  }
  return out;
}
function scan() {
  const hits = {};
  for (const f of walk(root)) {
    const rel = path.relative(root, f).split(path.sep).join('/'); const skill = rel.split('/')[0];
    const t = fs.readFileSync(f, 'utf8');
    const bad = [...PRIVATE, ...SKILL_ONLY, ...OWNER_ATTR].filter((re) => re.test(t)).map(String);
    if (/\.md$/.test(f) && !HINDI_SAMPLES.has(rel) && HINGLISH.test(t)) bad.push(String(HINGLISH));
    if (bad.length) (hits[skill] ||= []).push(`${rel}: ${bad.join(' ')}`);
  }
  return hits;
}
test('judged skills carry no private-chat or Hinglish markers', () => {
  assert.deepEqual(Object.entries(scan()).filter(([n]) => !PENDING.has(n)), []);
});
test('PENDING list only names skills that still have hits', () => {
  const hits = scan();
  assert.deepEqual([...PENDING].filter((n) => !hits[n]), []);
});
test('sample Hindi scripts carry their note', () => {
  for (const rel of HINDI_SAMPLES) assert.match(fs.readFileSync(path.join(root, rel), 'utf8').slice(0, 1200), /[Ss]ample/);
});

test('no letter-suffixed section headings in any skills markdown (## 7b style edits break numbering)', () => {
  const hits = [];
  for (const f of walk(root).filter((n) => n.endsWith('.md'))) {
    const m = fs.readFileSync(f, 'utf8').match(/^#{2,4} \d+[a-z]\./m);
    if (m) hits.push(`${path.relative(root, f)}: ${m[0]}`);
  }
  assert.deepEqual(hits, []);
});

const repo = path.resolve(import.meta.dirname, '..');
test('root markdown files carry no private-chat or Hinglish markers', () => {
  const hits = [];
  for (const f of fs.readdirSync(repo).filter((n) => /\.md$/.test(n))) {
    const t = fs.readFileSync(path.join(repo, f), 'utf8');
    const res = f === 'CHANGELOG.md' ? [...PRIVATE, HINGLISH] : [...PRIVATE, ...OWNER_ATTR, HINGLISH]; // CHANGELOG is the dated work record; owner attributions stay there
    for (const re of res) if (re.test(t)) hits.push(`${f}: ${re}`);
  }
  assert.deepEqual(hits, []);
});
// Lines allowed to trip a marker (each entry must match at least one line, so stale allowances fail).
const DOCS_ALLOWED = [
  ['docs/featured-site-coverage/awwwards-sotd/oryzo-ai/COVERAGE.md', 'cutting mat'], // English "cutting mat", not Hindi
];
test('docs/ (excluding docs/court, which quotes banned phrases as evidence) carries no private-chat or Hinglish markers', () => {
  const hits = [], usedAllowed = new Set();
  const walkDocs = (d, out = []) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== 'court') walkDocs(p, out); }
      else if (/\.md$/.test(e.name)) out.push(p);
    }
    return out;
  };
  for (const f of walkDocs(path.join(repo, 'docs'))) {
    const rel = path.relative(repo, f).split(path.sep).join('/');
    fs.readFileSync(f, 'utf8').split('\n').forEach((line, n) => {
      // The changelog archive is the dated work record, like CHANGELOG.md at the root: owner attributions stay there.
      const res = rel === 'docs/CHANGELOG-ARCHIVE.md' ? [...PRIVATE, HINGLISH] : [...PRIVATE, ...SKILL_ONLY, ...OWNER_ATTR, HINGLISH];
      for (const re of res) {
        if (!re.test(line)) continue;
        const allowed = DOCS_ALLOWED.find(([af, sub]) => af === rel && line.includes(sub));
        if (allowed) { usedAllowed.add(allowed.join('|')); continue; }
        hits.push(`${rel}:${n + 1}: ${re}`);
      }
    });
  }
  assert.deepEqual(hits, []);
  assert.deepEqual(DOCS_ALLOWED.map((a) => a.join('|')).filter((k) => !usedAllowed.has(k)), [], 'stale allowed lines');
});
test('START-HERE showcase count matches the showcase folder', () => {
  const dirs = fs.readdirSync(path.join(repo, 'showcase'), { withFileTypes: true }).filter((e) => e.isDirectory() && fs.existsSync(path.join(repo, 'showcase', e.name, 'index.html'))).length;
  const m = fs.readFileSync(path.join(repo, 'START-HERE.md'), 'utf8').match(/showcase\/\]\([^)]*\): (\d+) full example builds?/);
  assert.ok(m, 'START-HERE showcase line not found');
  assert.equal(Number(m[1]), dirs);
});

test('reference-to-video states the Pinterest media limit and composite.py needs --plate', () => {
  const s = fs.readFileSync(path.join(root, 'reference-to-video', 'SKILL.md'), 'utf8');
  const st = fs.readFileSync(path.join(root, 'reference-to-video', 'kit', 'START.md'), 'utf8');
  assert.match(s, /NOT for client or published deliverables unless the licence is cleared per asset/);
  assert.match(st, /nothing from Pinterest goes into a client or published deliverable/);
  const c = fs.readFileSync(path.join(root, 'reference-to-video', 'kit', 'word_behind_head', 'composite.py'), 'utf8');
  assert.match(c, /--plate FILE is required/); assert.doesNotMatch(c, /\d{15,}\.mp4/);
});

import { spawnSync } from 'node:child_process';
test('seo-and-meta example passes its own seo-check', () => {
  const r = spawnSync('node', [path.join(root, 'seo-and-meta', 'scripts', 'seo-check.mjs'), path.join(root, 'seo-and-meta', 'examples')], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout);
  assert.match(r.stdout, /VERDICT: PASS/);
});

test('typography-premium section 2.3 lists exactly the woff2 files shipped in the repo', () => {
  const found = new Set();
  const walkAll = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (['node_modules', '.git'].includes(e.name)) continue; const p = path.join(d, e.name); if (e.isDirectory()) walkAll(p); else if (e.name.endsWith('.woff2')) found.add(e.name); } };
  walkAll(repo);
  const t = fs.readFileSync(path.join(root, 'typography-premium', 'SKILL.md'), 'utf8');
  const sec = t.slice(t.indexOf('### 2.3'), t.indexOf('Not used here'));
  const listed = new Set([...sec.matchAll(/`([\w-]+\.woff2)`/g)].map((m) => m[1]));
  assert.deepEqual([...listed].sort(), [...found].sort());
  assert.doesNotMatch(sec, /Cabinet|Satoshi/);
});

test('seo-and-meta does not recommend FAQ rich results and typography has no leftover Fontshare row', () => {
  const s = fs.readFileSync(path.join(root, 'seo-and-meta', 'SKILL.md'), 'utf8');
  assert.doesNotMatch(s, /Event \/ FAQ/);
  const ty = fs.readFileSync(path.join(root, 'typography-premium', 'SKILL.md'), 'utf8');
  assert.doesNotMatch(ty, /The portfolio uses it/); assert.doesNotMatch(ty, /free for commercial use and web embedding/);
});

// The studio owner's first name appears only in author, copyright and licence lines ("Sujon Hoque"),
// never possessive or in prose. Scans skills, tools, components, showcase, docs (not docs/court or owner-rules.md) and root files.
function walkAll(d, out = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (['node_modules', '.git', 'vendor', 'court'].includes(e.name)) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walkAll(p, out);
    else if (/\.(md|html|css|js|mjs|py|json|txt|yaml|yml|sh|csv|jsx)$/.test(e.name)) out.push(p);
  }
  return out;
}
test('the name Sujon appears only inside "Sujon Hoque"', () => {
  const hits = [];
  for (const dir of ['skills', 'tools', 'components', 'showcase', 'docs', 'examples', 'tests']) {
    const base = path.join(repo, dir); if (!fs.existsSync(base)) continue;
    for (const f of walkAll(base)) {
      const rel = path.relative(repo, f).split(path.sep).join('/');
      if (rel === 'docs/owner-rules.md' || rel === 'tests/skill-text-hygiene.test.mjs') continue;
      if (/\bSujon\b/.test(fs.readFileSync(f, 'utf8').replace(/Sujon Hoque/g, ''))) hits.push(rel);
    }
  }
  for (const f of fs.readdirSync(repo).filter((n) => /\.(md|json|yaml|yml)$/.test(n))) {
    if (/\bSujon\b/.test(fs.readFileSync(path.join(repo, f), 'utf8').replace(/Sujon Hoque/g, ''))) hits.push(f);
  }
  assert.deepEqual(hits, []);
});
test('no "owner rule" attribution or old slogan in scripts and skills', () => {
  const hits = [];
  for (const dir of ['skills', 'tools']) for (const f of walkAll(path.join(repo, dir))) {
    const t = fs.readFileSync(f, 'utf8'); const rel = path.relative(repo, f).split(path.sep).join('/');
    if (/\bowner'?s? rules?\b/i.test(t) && /\.(mjs|py|sh|js)$/.test(f)) hits.push(rel + ': owner rule in a script');
    if (/desktop[- ]first(?! (load|screen))/i.test(t)) hits.push(rel + ': "desktop first" slogan');
  }
  assert.deepEqual(hits, []);
});
test('no skill text cites the deleted portfolio as a source, and no orphan table rows follow a blank line', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  for (const s of readdirSync('skills', { withFileTypes: true }).filter((d) => d.isDirectory())) {
    let t; try { t = readFileSync(`skills/${s.name}/SKILL.md`, 'utf8'); } catch { continue; }
    assert.doesNotMatch(t, /the portfolio'?s? (accent|Studio)|Zyqor portfolio|Real finding from this repo/i, s.name);
    assert.doesNotMatch(t, /\n\n-{3}(\|-{3})+\|?\n/, `${s.name}: orphan table separator`);
  }
});
test('skills state the same Node version as package.json and have no doubled dividers', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const eng = JSON.parse(readFileSync('package.json', 'utf8')).engines.node; assert.match(eng, /22/);
  for (const s of readdirSync('skills', { withFileTypes: true }).filter((d) => d.isDirectory())) {
    let t; try { t = readFileSync(`skills/${s.name}/SKILL.md`, 'utf8'); } catch { continue; }
    assert.doesNotMatch(t, /Node 18\+/, s.name);
    assert.doesNotMatch(t, /\n---\n\s*\n---\n/, `${s.name}: doubled divider`);
  }
});
test('skills do not refer to private notes as "his checklist/avoid list/rules"', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  for (const s of readdirSync('skills', { withFileTypes: true }).filter((d) => d.isDirectory())) {
    let t; try { t = readFileSync(`skills/${s.name}/SKILL.md`, 'utf8'); } catch { continue; }
    assert.doesNotMatch(t, /\b[Hh]is (checklist|avoid list|credit rule|rules?|note|list)\b/, s.name);
  }
});
test('skills do not cite the private Website-Building Guide or quote Hinglish chat lines', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  for (const s of readdirSync('skills', { withFileTypes: true }).filter((d) => d.isDirectory())) {
    let t; try { t = readFileSync(`skills/${s.name}/SKILL.md`, 'utf8'); } catch { continue; }
    assert.doesNotMatch(t, /Website-Building Guide|aksar happy path|bhaag jaate|portfolio v3|v3 press/i, s.name);
  }
});
test('scroll-scrub GOP guidance is -g 4 everywhere (no -g 8 desktop split)', async () => {
  const { readFileSync } = await import('node:fs');
  for (const n of ['motion-and-scroll-storytelling', 'performance-desktop-max-and-mobile', 'scroll-video-hero']) {
    const t = readFileSync(`skills/${n}/SKILL.md`, 'utf8');
    assert.doesNotMatch(t, /-g 8\b/, n);
    assert.doesNotMatch(t, /scrub[^\n]{0,80}-g 12|-g 12[^\n]{0,80}scrub(bing)? (smooth|is smooth)/i, n);
  }
});
test('skill bodies carry no private chat dates ("28 Oct 2026") except on lines with a URL', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const bad = [];
  for (const s of readdirSync('skills', { withFileTypes: true }).filter((d) => d.isDirectory())) {
    let t; try { t = readFileSync(`skills/${s.name}/SKILL.md`, 'utf8'); } catch { continue; }
    t.split('\n').forEach((l, i) => { if ((/\b\d{1,2} (Oct|Nov) 2026\b/.test(l) || /\b(Oct|Nov) \d{1,2},? 2026\b/.test(l)) && !/https?:\/\//.test(l)) bad.push(`${s.name}:${i + 1}`); });
  }
  assert.deepEqual(bad, []);
});
test('colour-systems: the stated number of measured sites equals the table rows', async () => {
  const { readFileSync } = await import('node:fs');
  const t = readFileSync('skills/colour-systems/SKILL.md', 'utf8');
  const sec = t.split('### Measured, first viewport only')[1].split('\n---')[0];
  const rows = sec.split('\n').filter((l) => /^\| [a-z0-9.\- ]+\.[a-z]+/i.test(l) && !l.startsWith('| Site')).length;
  const words = { seven: 7, eight: 8, six: 6, nine: 9, ten: 10 };
  const m = sec.match(/what (\w+) 2026 Awwwards/);
  assert.equal(words[m[1]], rows);
  assert.match(sec, new RegExp(`All ${m[1]} sites hold`));
});
test('vendored upstream skills name the upstream commit in CREDITS', async () => {
  const { readFileSync } = await import('node:fs');
  assert.match(readFileSync('skills/emil-design-engineering/CREDITS.md', 'utf8'), /f2a50de/);
  assert.doesNotMatch(readFileSync('skills/gravitas-thinking/SKILL.md', 'utf8'), /\bstars\b|\bforks\b/i);
});
test('premium-tiers: JS-size prose matches the gzip table it quotes', async () => {
  const { readFileSync } = await import('node:fs');
  const t = readFileSync('skills/premium-tiers-normal-advanced-premium/SKILL.md', 'utf8');
  const g = (re) => Number(t.match(re)[1]);
  const three = g(/three\.module\.min\.js[^\n]*\| \d+ KB \| (\d+) KB/), gl = g(/\| GLTFLoader \| \d+ KB \| (\d+) KB/), mo = g(/\| meshopt decoder \| \d+ KB \| (\d+) KB/);
  const gs = g(/\| GSAP core[^\n]*\| \d+ KB \| (\d+) KB/), st = g(/\| ScrollTrigger[^\n]*\| \d+ KB \| (\d+) KB/), le = g(/\| Lenis[^\n]*\| \d+ KB \| (\d+) KB/);
  assert.ok(t.includes(`three.js alone is ${three} KB`));
  assert.ok(t.includes(`Lenis (${gs + st + le} KB) fit`));
  assert.ok(t.includes(`= ${three + gl + mo + gs + st + le} KB with the full modules`));
  assert.ok(three + gl + mo + gs + st + le > 250);
  assert.ok(t.includes(`${three + gl + mo + gs + st + le - 250} KB over the budget`));
  assert.match(t, /House rule: the budget stays at 250 KB and only a tree-shaken bundle may ship/);
  assert.match(t, /over the ADVANCED budget; only a tree-shaken or split bundle is allowed/);
});
test('playbook SEO ranges and scroll-video keyframe rule match the owning skills', async () => {
  const { readFileSync } = await import('node:fs');
  const pb = readFileSync('skills/premium-website-playbook/SKILL.md', 'utf8');
  const seo = readFileSync('skills/seo-and-meta/SKILL.md', 'utf8');
  assert.match(seo, /30-60 characters/); assert.match(seo, /120-160 characters/);
  assert.match(pb, /title \(30-60 characters\) and meta description \(120-160\)/);
  assert.doesNotMatch(pb, /every frame a keyframe/);
  assert.match(pb, /backend-security-gate[^\n]*\n?[^\n]*/);
});
test('playbook route count is 25 everywhere (no stale 26 or 27)', async () => {
  const { readFileSync } = await import('node:fs');
  const t = readFileSync('skills/premium-website-playbook/SKILL.md', 'utf8');
  assert.doesNotMatch(t, /\b2[67] (core|Zyqor)? ?skills/);
  assert.equal((t.match(/\b2[0-9] (route |core )?skills\b/g) || []).filter((x) => !x.startsWith('25')).length, 0);
});
test('skill bodies point at docs/owner-rules.md or say "house rule", never "the owner\'s checklist/avoid list/credit rule/NN Mon choice" or "after the owner"', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const bad = [];
  for (const s of readdirSync('skills', { withFileTypes: true }).filter((d) => d.isDirectory())) {
    let t; try { t = readFileSync(`skills/${s.name}/SKILL.md`, 'utf8'); } catch { continue; }
    t.split('\n').forEach((l, i) => { if (/the owner's (checklist|avoid list|credit rule|\d+ \w+ choice)|after the owner|studio build cut/i.test(l)) bad.push(`${s.name}:${i + 1}`); });
  }
  assert.deepEqual(bad, []);
});
test('every ffmpeg code block that mentions scroll or scrub uses -g 4 only', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const bad = [];
  for (const s of readdirSync('skills', { withFileTypes: true }).filter((d) => d.isDirectory())) {
    let t; try { t = readFileSync(`skills/${s.name}/SKILL.md`, 'utf8'); } catch { continue; }
    const blocks = t.split('```');
    for (let i = 1; i < blocks.length; i += 2) {
      const b = blocks[i];
      if (/ffmpeg/.test(b) && /scroll|scrub/i.test(b)) for (const m of b.matchAll(/-g (\d+)/g)) if (m[1] !== '4') bad.push(`${s.name} block ${(i + 1) / 2}: -g ${m[1]}`);
    }
  }
  assert.deepEqual(bad, []);
});
test('glass wording is the house rule: chrome and controls only, no "every screen" line', async () => {
  const { readFileSync } = await import('node:fs');
  const t = readFileSync('skills/premium-tiers-normal-advanced-premium/SKILL.md', 'utf8');
  assert.match(t, /glass on chrome and controls only, never on reading text/);
  assert.doesNotMatch(t, /glass on every screen/);
  assert.doesNotMatch(t, /OWNER TO CONFIRM[^\n]*glass/i);
});
test('premium-tiers: the measured tree-shaken build and Draco figures are stated with their unit', async () => {
  const { readFileSync } = await import('node:fs');
  const t = readFileSync('skills/premium-tiers-normal-advanced-premium/SKILL.md', 'utf8');
  assert.match(t, /156,761 B gzip-6 \(156\.8 KB\), within 250 KB/);
  assert.match(t, /\| Draco decoder[^\n]*\| 120 KB \|/);
  assert.doesNotMatch(t, /213 KB/);
});
test('the tree-shaken bundle number can be reproduced: tool exists and the tier text names its command', async () => {
  const { readFileSync, existsSync } = await import('node:fs');
  assert.ok(existsSync('tools/measure-bundle.mjs'));
  assert.match(readFileSync('tools/measure-bundle.mjs', 'utf8'), /three@0\.187\.0/);
  assert.match(readFileSync('skills/premium-tiers-normal-advanced-premium/SKILL.md', 'utf8'), /node tools\/measure-bundle\.mjs/);
});
test('phone pin-length rule agrees between motion and responsive skills (same chapters and scenes, shorter pins)', async () => {
  const { readFileSync } = await import('node:fs');
  const m = readFileSync('skills/motion-and-scroll-storytelling/SKILL.md', 'utf8');
  const r = readFileSync('skills/responsive-phone-pc-parity/SKILL.md', 'utf8');
  assert.match(m, /same easing and durations\.\*\* Only the pinned scroll length may shrink to about 60-70%/);
  assert.match(r, /pins shortened to ~60-70% of the length/);
  assert.doesNotMatch(m, /same timings\./);
});
test('measure-bundle pins the same three.js version as vendor/README and the tier text', async () => {
  const { readFileSync } = await import('node:fs');
  const tool = readFileSync('tools/measure-bundle.mjs', 'utf8');
  const v = tool.match(/three@(\d+)\.(\d+)\.(\d+)/);
  const rev = readFileSync('vendor/README.md', 'utf8').match(/\| `three\/`[^\n]*\| r(\d+) \|/);
  assert.equal(v[2], rev[1], 'minor version of three@0.X.0 must equal vendor revision rN');
  const tier = readFileSync('skills/premium-tiers-normal-advanced-premium/SKILL.md', 'utf8');
  assert.ok(tier.includes(`npm i --no-save esbuild three@${v[1]}.${v[2]}.${v[3]}`));
  assert.match(tier, /pinned to 0\.187\.0, matches vendor\/three r187/);
});
test('pin-length rule carries its measured basis (Humdinger --pin values)', async () => {
  const { readFileSync } = await import('node:fs');
  const m = readFileSync('skills/motion-and-scroll-storytelling/SKILL.md', 'utf8');
  const r = readFileSync('skills/responsive-phone-pc-parity/SKILL.md', 'utf8');
  for (const f of [m, r]) {
    assert.ok(f.includes('--pin:300') && f.includes('--pin:210') && f.includes('m.html'), 'Humdinger measured pin values named with files');
  }
  assert.doesNotMatch(r, /sw-copy|zk-tier/);
});
test('no skill text (frontmatter included) says the owner actually chose / owner chose', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  for (const d of readdirSync('skills')) {
    let s; try { s = readFileSync(`skills/${d}/SKILL.md`, 'utf8'); } catch { continue; }
    assert.doesNotMatch(s, /the owner actually chose|owner chose/i, `skills/${d}/SKILL.md`);
  }
});
test('taste-skill manual checks include 360x740 (the repo weak width)', async () => {
  const { readFileSync } = await import('node:fs');
  const s = readFileSync('skills/taste-skill/SKILL.md', 'utf8');
  assert.ok(s.includes('390,360'), 'width list includes 360');
  assert.ok(s.includes('360x740'), 'sizes include 360x740');
  assert.ok(s.includes('the repo rule adds 360x740'), 'gate note names the repo rule');
});
test('no skill has a "results:" lead-in directly followed by a heading (leftover of a deleted table)', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  for (const d of readdirSync('skills')) {
    let s; try { s = readFileSync(`skills/${d}/SKILL.md`, 'utf8'); } catch { continue; }
    assert.doesNotMatch(s, /(results|output):\s*\n\s*\n#+/i, `skills/${d}/SKILL.md`);
  }
});
test('threejs AI-model table uses the verified Hyper3D domain (hyper3d.ai, not hyper3d.site)', async () => {
  const { readFileSync } = await import('node:fs');
  const s = readFileSync('skills/threejs-3d-premium/SKILL.md', 'utf8');
  assert.ok(s.includes('https://hyper3d.ai'));
  assert.ok(!s.includes('hyper3d.site'));
});
test('threejs has one draw-call budget (under 30 per scene, sections 3 and 11 agree)', async () => {
  const { readFileSync } = await import('node:fs');
  const s = readFileSync('skills/threejs-3d-premium/SKILL.md', 'utf8');
  assert.doesNotMatch(s, /draw calls < 50-100/);
  assert.ok(s.includes('under 30 draw calls per scene'));
});
test('typography rules carry house-rule phrasing (no "for Zyqor sites")', async () => {
  const { readFileSync } = await import('node:fs');
  const s = readFileSync('skills/typography-premium/SKILL.md', 'utf8');
  assert.doesNotMatch(s, /for Zyqor sites/);
});
test('WhatsApp size rule agrees between video-editing-reels and the kit START (16 MB cap, 15 MB target)', async () => {
  const { readFileSync } = await import('node:fs');
  for (const f of ['skills/video-editing-reels/SKILL.md', 'skills/reference-to-video/kit/START.md']) {
    const s = readFileSync(f, 'utf8');
    assert.ok(s.includes('16 MB'), f + ' names the cap');
    assert.ok(s.includes('15 MB'), f + ' names the target');
  }
});

// An insert that lands above the section it was meant to follow leaves a "## " heading with nothing under it, and nothing
// in the suite looked for that: v6 of the R-90 merge passed every check while carrying an orphan "## Reels routing" heading
// with the real routing section repeated further down. Four lines of shape check, no content knowledge needed.
test('no SKILL.md carries an empty section heading', () => {
  const bad = [];
  for (const dir of fs.readdirSync(root, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    const p = path.join(root, dir.name, 'SKILL.md');
    if (!fs.existsSync(p)) continue;
    const lines = fs.readFileSync(p, 'utf8').split('\n');
    for (let i = 0; i < lines.length; i++) {
      if (!/^## /.test(lines[i])) continue;
      let j = i + 1;
      while (j < lines.length && lines[j].trim() === '') j++;
      if (j >= lines.length) bad.push(`${dir.name}: "${lines[i].trim()}" is the last thing in the file`);
      else if (/^## /.test(lines[j])) bad.push(`${dir.name}: "${lines[i].trim()}" is followed by "${lines[j].trim()}" with nothing between`);
    }
  }
  assert.deepEqual(bad, []);
});
