#!/usr/bin/env node
// route.mjs: the premium-website-playbook router. Given a brief (tier + features), prints the ordered route through the
// 27 Zyqor skills: which skill to open at each step, the command to run, and the gate that must pass before moving on.
// Works as a CLI (Node 18+, no install) and as an ES module in the browser (examples/index.html imports it).
//   node route.mjs --tier premium --3d --video --configurator --type product
//   node route.mjs --tier normal --type local-business --json
//   node route.mjs --steps --tier premium   just the step ids (see the shape without loading skill details)
//   node route.mjs --step copy --tier premium   only the step you are on: its skills, its gate, what comes next
//   node route.mjs --tier premium --class beast   experience class: production | beast | hybrid (default hybrid)
//   node route.mjs --lint ../../          (repo root: every skill folder exists, has SKILL.md, name matches, playbook links all)
// MIT, Zyqor Studio (Sujon Hoque) 2026.

export const SKILLS = [
  // name, phase, one-line job, the command or file to start with
  ['premium-website-playbook', 'all', 'This file: the order of work and the gates', 'node skills/premium-website-playbook/scripts/route.mjs --tier <t>'],
  ['client-site-delivery-workflow', 'brief', 'Intake, scope, brief, staging, handover', 'node skills/client-site-delivery-workflow/scripts/brief.mjs --new'],
  ['award-winning-reference-research', 'research', 'Collect verified award-winning references (Awwwards first) + Pinterest, dated and honest', 'node skills/award-winning-reference-research/scripts/award-refs.mjs collect --out work/references'],
  ['award-site-teardown-method', 'research', 'Study 3-5 reference sites and extract techniques, not content', 'node skills/award-site-teardown-method/scripts/teardown.mjs <url>'],
  ['unique-idea-and-concept', 'idea', 'The one big idea sentence, metaphor, chapters', 'node skills/unique-idea-and-concept/scripts/storyboard.mjs'],
  ['landing-page-structure', 'structure', 'Section order that builds trust fast (hero, proof, problem, solution, features, FAQ, CTA)', 'skills/landing-page-structure/SKILL.md'],
  ['build-spec-and-storyboard', 'structure', 'The build spec and storyboard before any code; structure-only first pass, tokens after palette/type', 'node skills/build-spec-and-storyboard/scripts/spec-lint.mjs <spec.md>'],
  ['premium-tiers-normal-advanced-premium', 'tier', 'NORMAL $300 / ADVANCED $1k / PREMIUM $10k specs and budgets', 'node skills/premium-tiers-normal-advanced-premium/scripts/tier-check.mjs <site>'],
  ['colour-systems', 'design', '3-colour OKLCH palette, contrast checked', 'node skills/colour-systems/scripts/palette.mjs --check "canvas,ink,accent"'],
  ['typography-premium', 'design', 'Font pair, fluid scale, licences, loading', 'node skills/typography-premium/scripts/type-scale.mjs'],
  ['layout-grid-spacing', 'design', 'Named structure, grid, spacing scale, rhythm', 'skills/layout-grid-spacing/SKILL.md'],
  ['taste-skill', 'content', 'Headlines, body, CTAs, honest proof, no AI wording', 'node skills/taste-skill/scripts/copy-lint.mjs <site>'],
  ['imagery-assets-licensing', 'content', 'Real CC0 / CC BY assets, credit files, nothing fake', 'node tools/credits-check.mjs --allow-flagged'],
  ['motion-and-scroll-storytelling', 'motion', 'Easing tokens, reveals, pinned chapters, Lenis/GSAP', 'skills/motion-and-scroll-storytelling/SKILL.md'],
  ['scroll-video-hero', 'motion', 'Scroll-scrubbed video hero (encode for scrubbing, fallbacks)', 'skills/scroll-video-hero/SKILL.md'],
  ['threejs-3d-premium', '3d', 'Real models, PBR, HDRI, post, desktop max + phone fallback', 'skills/threejs-3d-premium/SKILL.md'],
  ['model-optimisation-phone', '3d', 'One optimised GLB for desktop and phone, proven by renders', 'skills/model-optimisation-phone/SKILL.md'],
  ['micro-interactions-and-cursor', 'interaction', 'Magnetic buttons, hover, cursor, states, opt-in sound', 'skills/micro-interactions-and-cursor/SKILL.md'],
  ['liquid-glass-ui', 'interaction', 'Glass nav, cards, sheet, tab bar with fallbacks', 'skills/liquid-glass-ui/SKILL.md'],
  ['interactive-product-configurator', 'interaction', 'Drag-to-build, live price, phone tap path', 'skills/interactive-product-configurator/SKILL.md'],
  ['responsive-phone-pc-parity', 'parity', 'Recompose for phone, viewport matrix, svh/safe areas', 'node skills/responsive-phone-pc-parity/scripts/parity-check.mjs <site>'],
  ['performance-desktop-max-and-mobile', 'speed', 'Budgets, critical path, Core Web Vitals', 'node skills/performance-desktop-max-and-mobile/scripts/budget-check.mjs <site>'],
  ['accessibility-and-reduced-motion', 'a11y', 'WCAG 2.2 AA, keyboard, reduced motion per scene', 'node skills/accessibility-and-reduced-motion/scripts/a11y-check.mjs <site>'],
  ['seo-and-meta', 'seo', 'Titles, OG, JSON-LD, sitemap, robots, Search Console', 'node skills/seo-and-meta/scripts/seo-check.mjs <site>'],
  ['web-security', 'security', 'Secrets, headers, CSP, forms, dependencies', 'node skills/web-security/check.mjs <site>'],
  ['qa-harness', 'qa', '1440/390/360 + reduced motion, console, overflow, links', 'node skills/qa-harness/qa.mjs <site>'],
].map(([name, phase, job, start]) => ({ name, phase, job, start }));

// Gates: what must be true before leaving each step (from the house rules and the skills' own checklists).
const STEPS = [
  // Canonical order (START-HERE.md): strategy > references > structure > colour > typography > layout/UI > motion > build > quality gate > delivery.
  { id: 'brief', title: 'Intake and brief', skills: ['client-site-delivery-workflow'], gate: 'Brief written: goal, audience, tier, pages, must-haves, assets owned, deadline, 5-line token summary placeholder. Client said yes to scope.' },
  { id: 'idea', title: 'The one idea', skills: ['unique-idea-and-concept'], gate: 'One idea sentence "[product] as [thing/place]" passes storyboard.mjs; 3-7 chapters named; 3 hand-made signature details listed.' },
  { id: 'tier', title: 'Tier and budgets', skills: ['premium-tiers-normal-advanced-premium'], gate: 'Tier written down with its weight budget, frame-rate target and feature list. Nothing outside the tier is promised.' },
  { id: 'copy', title: 'Copy (words are strategy)', skills: ['taste-skill'], gate: 'copy-lint.mjs passes: no filler phrases, no AI wording, no fake proof, one language, specific CTAs. Hero sentence written - it drives the structure next.' },
  { id: 'research', title: 'Reference teardown', skills: ['award-winning-reference-research', 'award-site-teardown-method'], gate: 'References collected from verified award pages/feeds (Awwwards first) with check dates; 3-5 teardown cards saved, each saying what to take (structure, rhythm, choreography) and what never to take (logo, copy, photos).' },
  { id: 'structure', title: 'Structure: section order, spec, wireframe', skills: ['landing-page-structure', 'build-spec-and-storyboard'], gate: 'Section order written; the spec and a structure-only, UNSTYLED wireframe pass spec-lint.mjs. No colour, type or token tables yet - they complete after the palette and typography steps.' },
  { id: 'palette', title: 'Palette', skills: ['colour-systems'], gate: 'palette.mjs --check prints VERDICT PASS; palette sentence in notes; colour tokens now fill the spec.' },
  { id: 'type', title: 'Typography', skills: ['typography-premium'], gate: 'One display + one body (+ optional mono), 2-3 weights, licences read and recorded, fluid scale tokens written into the spec.' },
  { id: 'layout', title: 'Layout and grid', skills: ['layout-grid-spacing'], gate: 'Named structure per section, one spacing scale, one focal point per section, phone recomposition sketched; spec is now fully tokenized.' },
  { id: 'motion', title: 'Motion and scroll story', skills: ['motion-and-scroll-storytelling'], gate: 'Three easing tokens; every animation answers the motion questions (why, what changed, readable without it); key moves prototyped before code.' },
  { id: 'video', title: 'Scroll video hero', skills: ['scroll-video-hero'], when: (b) => b.video, gate: 'Keyframe every 4 frames, poster frame, reduced-motion still, phone clip; scrubs without stutter at 1440.' },
  { id: '3d', title: '3D scene', skills: ['threejs-3d-premium', 'model-optimisation-phone'], when: (b) => b.threeD, gate: 'Real model (credited), HDRI + PBR; one GLB for both builds proven by side-by-side render; poster fallback, never a blank canvas.' },
  { id: 'assets', title: 'Images, video, models (build)', skills: ['imagery-assets-licensing'], gate: 'Every asset has <asset>.credit.json; credits-check passes; CC BY attribution visible on the page.' },
  { id: 'interaction', title: 'Interaction layer (build)', skills: ['micro-interactions-and-cursor'], gate: 'Every state designed (hover, focus, active, loading, empty, error, success, disabled); cursor off on coarse pointers.' },
  { id: 'glass', title: 'Glass UI (build)', skills: ['liquid-glass-ui'], when: (b) => b.glass, gate: 'Text on glass at 4.5:1 over the worst frame behind it; fallback when backdrop-filter is missing.' },
  { id: 'configurator', title: 'Product configurator (build)', skills: ['interactive-product-configurator'], when: (b) => b.configurator, gate: 'Drag and tap paths both complete an order; live price; keyboard path; form labelled as concept if not wired.' },
  { id: 'parity', title: 'Phone = PC (quality gate)', skills: ['responsive-phone-pc-parity'], gate: 'parity-check passes on the matrix incl. 375x667; main CTA above the fold on every size.' },
  { id: 'speed', title: 'Performance (quality gate)', skills: ['performance-desktop-max-and-mobile'], gate: 'budget-check inside the tier budget; LCP <= 2.5 s, CLS <= 0.1, INP <= 200 ms measured; desktop quality untouched.' },
  { id: 'a11y', title: 'Accessibility (quality gate)', skills: ['accessibility-and-reduced-motion'], gate: 'a11y-check exits 0 at 1440 and 390; keyboard walk-through done; reduced-motion pass designed per scene.' },
  { id: 'seo', title: 'SEO and sharing (quality gate)', skills: ['seo-and-meta'], gate: 'seo-check exits 0; sitemap.xml + robots.txt live; OG image 1200x630 previews right; JSON-LD validates.' },
  { id: 'security', title: 'Security (quality gate)', skills: ['web-security'], gate: 'check.mjs passes: no secrets, headers set, forms protected, third-party scripts listed.' },
  { id: 'qa', title: 'Full QA (quality gate)', skills: ['qa-harness'], gate: '0 console errors, 0 failed requests, 0 horizontal overflow at 1440/390/360 + reduced motion; screenshots looked at.' },
  { id: 'deliver', title: 'Deploy and handover', skills: ['client-site-delivery-workflow'], gate: 'Live URL answers 200; Search Console sitemap submitted; handover note + credits + licence sent; evidence attached.' },
];

// Companion skills (added 2026-12-05): optional reading per step. They are not part of the 25-skill
// core, so the core count and the lint stay unchanged. Each one is a folder under skills/ with its own SKILL.md.
export const ALSO = {
  brief: ['client-site-delivery-workflow'],
  research: ['award-winning-reference-research'],
  palette: ['colour-systems'],
  type: ['typography-premium'],
  structure: ['landing-page-structure'],
  layout: ['layout-grid-spacing'],
  assets: ['imagery-assets-licensing'],
  motion: ['motion-and-scroll-storytelling'],
  deliver: ['client-site-delivery-workflow'],
};

// Experience classes. The requirement strings are the directive's own bullets, verbatim, from
// docs/liquid-2027/reference/README.md lines 9-11 under "Three Experience Classes" - not a summary, because this text
// is printed as the requirement to whoever follows the route and a paraphrase there would read as the directive's
// words and drift from them (C324). The directive sets Hybrid Flagship as the default and asks for a dedicated route
// for the other two; before this the router only knew NORMAL/ADVANCED/PREMIUM tiers, so a Beast Experience and a
// Production Flagship were routed identically (R-55).
export const EXPERIENCE_CLASSES = {
  production: {
    label: 'Production Flagship',
    threeD: false,
    requirement: 'A premium, trustworthy, conversion-focused real website/app with complete functionality and a distinctive visual identity.'
  },
  beast: {
    label: 'Beast Experience',
    threeD: true,
    requirement: 'A visually ambitious interactive showcase with an iconic playable hero, custom materials, rich motion, and memorable micro-delights.'
  },
  hybrid: {
    label: 'Hybrid Flagship',
    threeD: undefined,
    requirement: 'Production-ready foundations plus a beast-level hero and carefully selected signature experiences.'
  }
};

export function resolveClass(raw) {
  if (raw === undefined || raw === null || String(raw).trim() === '') return 'hybrid';
  const key = String(raw).trim().toLowerCase().replace(/[\s_]+/g, '-').replace(/-?(experience|flagship)$/, '');
  if (!Object.prototype.hasOwnProperty.call(EXPERIENCE_CLASSES, key)) {
    throw new Error(`unknown experience class ${JSON.stringify(raw)}: expected production, beast or hybrid (also accepts "Production Flagship", "Beast Experience", "Hybrid Flagship")`);
  }
  return key;
}

// House rule: a simple (NORMAL) site takes the fast route. Only the skills whose checker the ship gate runs must be
// read in full; every other skill on the route is "consult when needed". ADVANCED and PREMIUM read the whole route.
export const NORMAL_MUST_READ = ['taste-skill', 'premium-tiers-normal-advanced-premium', 'seo-and-meta', 'web-security', 'accessibility-and-reduced-motion', 'qa-harness'];
export function mustRead(tier, steps) {
  const all = [...new Set(steps.flatMap((s) => s.skills.map((k) => k.name)))];
  return tier === 'normal' ? all.filter((n) => NORMAL_MUST_READ.includes(n)) : all;
}

export function route(brief = {}) {
  const experienceClass = resolveClass(brief.experienceClass);
  const b = { tier: 'advanced', threeD: false, video: false, glass: false, configurator: false, ...brief, experienceClass };
  if (b.tier === 'premium') { b.threeD = brief.threeD ?? true; }
  if (b.tier === 'normal') { b.threeD = false; b.video = false; }
  // The class decides what the route carries when the brief is silent: a Beast Experience routes the 3D hero
  // unless --no-3d says otherwise, a Production Flagship never gains one implicitly, and Hybrid leaves it to the brief.
  // Precedence: an explicit --3d/--no-3d, then the class, then the tier's own default. NORMAL is the exception and
  // stays a hard cap, because its budget is what cannot carry a 3D hero - the printed route says so when it bites.
  const classThreeD = EXPERIENCE_CLASSES[experienceClass].threeD;
  const classCappedByTier = b.tier === 'normal' && classThreeD === true;
  if (b.tier !== 'normal' && brief.threeD === undefined && classThreeD !== undefined) b.threeD = classThreeD;
  return STEPS.filter((s) => !s.when || s.when(b)).map((s, i) => ({
    n: i + 1, id: s.id, title: s.title, gate: s.gate, also: ALSO[s.id] || [],
    skills: s.skills.map((n) => { const k = SKILLS.find((x) => x.name === n); if (!k) throw new Error('unknown skill ' + n); return k; }),
  }));
}

export function lint(files) {
  // files: { [skillName]: { exists, frontmatterName, playbookLinks:boolean } }
  const problems = [];
  for (const s of SKILLS) {
    const f = files[s.name];
    if (!f || !f.exists) problems.push(`${s.name}: folder or SKILL.md missing`);
    else if (f.frontmatterName !== s.name && s.name !== 'taste-skill' /* vendored: its frontmatter name is design-taste-frontend */) problems.push(`${s.name}: frontmatter name is "${f.frontmatterName}"`);
    else if (!f.linked) problems.push(`${s.name}: not linked from premium-website-playbook/SKILL.md`);
  }
  return problems;
}

// Browser-safe main-module check: argv[1] is absolute, import.meta.url is percent-encoded
// and carries a leading slash before a Windows drive letter, so decode and normalise both.
const isCli = typeof process !== 'undefined' && !!process.argv?.[1] && (() => { try { const self = decodeURIComponent(new URL(import.meta.url).pathname).replace(/^\/([A-Za-z]:\/)/, '$1'); const invoked = process.argv[1].replace(/\\/g, '/'); return /^[A-Za-z]:/.test(self) ? self.toLowerCase() === invoked.toLowerCase() : self === invoked; } catch { return false; } })();
if (isCli) {
  const a = process.argv.slice(2); const has = (k) => a.includes(k); const val = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
  if (has('--lint')) {
    const fs = await import('node:fs'); const path = await import('node:path');
    const root = path.resolve(val('--lint', '.'));
    const pb = fs.readFileSync(path.join(root, 'skills/premium-website-playbook/SKILL.md'), 'utf8');
    const files = {};
    for (const s of SKILLS) {
      const p = path.join(root, 'skills', s.name, 'SKILL.md');
      if (!fs.existsSync(p)) { files[s.name] = { exists: false }; continue; }
      const m = fs.readFileSync(p, 'utf8').match(/^---[\s\S]*?\nname:\s*([^\n]+)/);
      files[s.name] = { exists: true, frontmatterName: m ? m[1].trim() : null, linked: s.name === 'premium-website-playbook' || pb.includes(`../${s.name}/`) };
    }
    const probs = lint(files);
    for (const s of SKILLS) { const m = s.start.match(/^node (\S+)/); if (m && !fs.existsSync(path.join(root, m[1]))) probs.push(`${s.name}: start command file missing: ${m[1]}`); }
    console.log(probs.length ? probs.join('\n') + `\nLINT FAIL (${probs.length})` : `LINT PASS: ${SKILLS.length} skills present, named and linked`);
    process.exit(probs.length ? 1 : 0);
  }
  let experienceClass;
  try { experienceClass = resolveClass(val('--class', undefined)); } catch (e) { console.error(e.message); process.exit(2); }
  const brief = { tier: val('--tier', 'advanced'), threeD: has('--3d') ? true : (has('--no-3d') ? false : undefined), video: has('--video'), glass: has('--glass'), configurator: has('--configurator'), type: val('--type', 'site'), experienceClass };
  if (brief.threeD === undefined) delete brief.threeD;
  const r = route(brief);
  const cls = EXPERIENCE_CLASSES[brief.experienceClass];
  const classCappedByTier = brief.tier === 'normal' && cls.threeD === true && brief.threeD === undefined;
  // Context discipline: print only the step you are on, so an agent following the route
  // loads 1-2 skills at a time instead of all 43 skills (plus 214 guides) at once.
  if (has('--steps')) {
    for (const s of r) console.log(`${s.n}. ${s.id} - ${s.title} [${s.skills.map(k => k.name).join(', ')}]`);
    process.exit(0);
  }
  const stepId = val('--step', null);
  if (stepId) {
    const s = r.find(x => x.id === stepId || String(x.n) === String(stepId));
    if (!s) { console.error(`No step "${stepId}" in this route. Steps: ${r.map(x => x.id).join(', ')}`); process.exit(2); }
    const next = r[s.n] || null; // r is 0-indexed, s.n is 1-based: r[s.n] is the step after
    console.log(`Step ${s.n}/${r.length}: ${s.title} (${s.id}) - ${cls.label}`);
    for (const k of s.skills) console.log(`  skill: ${k.name}  ->  ${k.start}`);
    if (s.also.length) console.log(`  also read (optional companions): ${s.also.join(', ')}`);
    console.log(`  gate:  ${s.gate}`);
    console.log(next ? `Next when the gate passes: ${next.id} (${next.title}). Open its skill(s) only then.` : 'Last step. Ship it.');
    process.exit(0);
  }
  if (has('--json')) { console.log(JSON.stringify({ brief, experienceClass: { id: brief.experienceClass, label: cls.label, requirement: cls.requirement }, mustRead: mustRead(brief.tier, r), steps: r }, null, 1)); process.exit(0); }
  console.log(`Route for a ${brief.tier.toUpperCase()} ${brief.type} (${r.length} steps)`);
  console.log(`Experience class: ${cls.label} (${brief.experienceClass})${brief.experienceClass === 'hybrid' && !has('--class') ? ' - the default' : ''}${classCappedByTier ? ' - the NORMAL tier caps 3D and video whatever the class asks for' : ''}`);
  console.log(`  ${cls.requirement}`);
  const mr = mustRead(brief.tier, r); console.log(`Read in full (ship gate checks receipts): ${mr.join(', ')}${brief.tier === 'normal' ? '. Every other skill on this route: consult when needed.' : ''}\n`);
  for (const s of r) {
    console.log(`${String(s.n).padStart(2)}. ${s.title}`);
    for (const k of s.skills) console.log(`    skill: ${k.name}  ->  ${k.start}`);
    if (s.also.length) console.log(`    also:  ${s.also.join(', ')}`);
    console.log(`    gate:  ${s.gate}\n`);
  }
}
