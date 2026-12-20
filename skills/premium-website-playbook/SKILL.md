---
name: premium-website-playbook
description: The master skill. How an AI agent goes from a one-line brief to a unique, premium, award-level website, in the START-HERE order - strategy (intake and brief, the one idea, tier, copy), references, structure (landing page section order - nine rows hero to footer with job and formula per section (one public reel names seven; features and footer are split out by us), agency variant, pre-ship check - build spec, unstyled wireframe), palette, type, layout, motion, scroll video, 3D, then build (assets, interaction, glass, configurator), quality gate (phone parity, performance, accessibility, SEO, security, QA) and delivery - naming which of the 25 route skills to open at each step, the command to run, and the gate that must pass before the next step. Includes scripts/route.mjs (prints the route for a tier and feature set, and lints that all 25 skills exist and are linked) and a route planner page.
when_to_use: "build me a premium website", "make a site for this client", any new website from scratch, when you do not know which skill to open next, starting any landing page or home page, a page "looks good but does not convert", reordering sections, before quoting a tier, when an agent is about to start coding without a brief
license: MIT (text and code). Sources credited in CREDITS.md.
version: 1.1.0
---

# Premium website playbook (start here)

This is the map. The 25 skills on this route each teach one craft in depth (the repo holds 39; the rest are support and tool skills); this one says **which craft, in
which order, and what must be true before moving on**. An agent that follows it does not skip the brief, does not
start with a hero animation, and does not ship anything it has not checked.

```
brief -> teardown -> idea -> tier -> palette -> type -> layout -> copy -> assets
      -> motion -> (scroll video) -> (3D) -> interaction -> phone parity
      -> performance -> accessibility -> SEO -> security -> QA -> deploy + handover
```

Quick start (Node 22+, no install, run from the repo root):

```bash
node skills/premium-website-playbook/scripts/route.mjs --tier premium --video --configurator --type product
node skills/premium-website-playbook/scripts/route.mjs --tier normal --type local-business --json > route.json
node skills/premium-website-playbook/scripts/route.mjs --steps --tier premium   # just the step ids, to see the shape
node skills/premium-website-playbook/scripts/route.mjs --step copy --tier premium  # only the step you are on: its 1-2 skills, its gate, what comes next
node skills/premium-website-playbook/scripts/route.mjs --lint .     # all 25 skills present, named, linked; start commands exist
```

**Context discipline.** This repo has 39 skills and 340+ guides (markdown files under `skills/` and `docs/`, counted 19 Dec 2026); no agent should hold them all at once.
Work one step at a time: ask `route.mjs --step <id>` for the step you are on, open only the 1-2 skills
it names, and do not open the next skill until the current gate has passed. Query the guidance CLI one
pattern at a time (`npm run guidance -- search "..."`), never in bulk. If a build loses track of which
step it is on, re-run `--steps` and resume from the first gate that has no fresh evidence.

`examples/index.html` is the same router as a page: pick a tier and features, read the route.

The rule above every other rule: the tools are not what is missing; selection,
execution and checking are. This playbook is mostly about the last two.

---

## 0. Desktop quality bar (read this before anything else)

Desktop is the full version; the phone recomposes it (see responsive-phone-pc-parity):

1. **The desktop build is designed and judged first, at 1440x900 and 1920x1080.** Every step below produces its
   desktop result first. Nothing on desktop is removed, lowered or simplified to make the phone easier.
2. **Speed work never lowers desktop quality.** If a page is slow, fix delivery (compression, lazy loading, code
   splitting, preloading the right thing), not the art. The performance skill gives the budgets that make this possible.
3. **Every heavy feature has a designed fallback, not a missing one**: a poster for the 3D canvas, a still for the scroll
   video, a static layout for reduced motion. A fallback is a design deliverable with its own screenshot.

### Phone parity (after desktop is right)

- The phone gets the **same idea, same palette, same type, same assets, same story**, recomposed for a tall narrow screen
  (see `responsive-phone-pc-parity`). It is not a shrunken desktop and it is not a lesser site.
- Same 3D model file on both (see `model-optimisation-phone`); the phone may lower pixel ratio, never the model.
- Every step's gate is checked at **1440, 390 and 360** wide, plus **375x667** (short phone) for the first screen.

---

## 1. The route at a glance

The phases of [`START-HERE.md`](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/blob/main/START-HERE.md), one step at a time. Strategy > references > structure >
colour > typography > layout/UI > motion > build > quality gate > delivery. Every step has a gate: the step is not
done until the gate passes.

| # | Step (phase) | Skills to open | Gate before the next step |
|---|---|---|---|
| 1 | Intake and brief (strategy) | [`client-site-delivery-workflow`](../client-site-delivery-workflow/) | Brief written: goal, audience, tier, pages, must-haves, deadline, 5-line token summary placeholder. |
| 2 | The one idea (strategy) | [`unique-idea-and-concept`](../unique-idea-and-concept/) | Idea sentence "[product] as [thing/place]" passes `storyboard.mjs`; 3-7 chapters; 3 signature details. |
| 3 | Tier and budgets (strategy) | [`premium-tiers-normal-advanced-premium`](../premium-tiers-normal-advanced-premium/) | Tier written with weight budget, frame-rate target, feature list. |
| 4 | Copy (strategy) | [`taste-skill`](../taste-skill/) | `copy-lint.mjs` passes; hero sentence written. Words are strategy - they drive the structure next. |
| 5 | Reference teardown (references) | [`reference-research`](../reference-research/), [`award-site-teardown-method`](../award-site-teardown-method/) | References from verified award pages with check dates; 3-5 teardown cards: what to take, what never to take. |
| 6 | Structure (structure) | Step 6 below (landing page section order, merged A592), [`build-spec-and-storyboard`](../build-spec-and-storyboard/) | Section order written; structure-only, UNSTYLED wireframe + spec pass 1. No colour or type tokens yet. |
| 7 | Palette (colour) | [`colour-systems`](../colour-systems/) | `palette.mjs --check` VERDICT PASS; colour tokens now fill the spec. |
| 8 | Typography (typography) | [`typography-premium`](../typography-premium/) | Display + body (+ optional mono) chosen, licences recorded, fluid scale tokens into the spec. |
| 9 | Layout and grid (layout/UI) | [`layout-grid-spacing`](../layout-grid-spacing/) | Named structure per section, one spacing scale, one focal point, phone recomposition sketched; spec fully tokenized. |
| 10 | Motion and scroll story (motion) | [`motion-and-scroll-storytelling`](../motion-and-scroll-storytelling/) | Three easing tokens; every animation answers the motion questions; key moves prototyped. |
| 11 | Scroll video, only if the idea needs it (motion) | [`scroll-video-hero`](../scroll-video-hero/) | Keyframe every 4 frames, poster, reduced-motion still, phone clip; smooth scrub at 1440. |
| 12 | 3D scene (motion / build) | [`threejs-3d-premium`](../threejs-3d-premium/), [`model-optimisation-phone`](../model-optimisation-phone/) | Real credited model, HDRI + PBR, one GLB both builds, poster fallback. |
| 13 | Assets (build) | [`imagery-assets-licensing`](../imagery-assets-licensing/) | Every asset has `<asset>.credit.json`; credits-check passes. |
| 14 | Interaction layer (build) | [`micro-interactions-and-cursor`](../micro-interactions-and-cursor/), [`liquid-glass-ui`](../liquid-glass-ui/), [`interactive-product-configurator`](../interactive-product-configurator/) | Every state designed; glass at 4.5:1; configurator drag + tap + keyboard. |
| 15 | Phone = PC (quality gate) | [`responsive-phone-pc-parity`](../responsive-phone-pc-parity/) | parity-check passes incl. 375x667; main CTA above the fold. |
| 16 | Performance (quality gate) | [`performance-desktop-max-and-mobile`](../performance-desktop-max-and-mobile/) | budget-check inside tier; LCP <= 2.5 s, CLS <= 0.1, INP <= 200 ms measured. |
| 17 | Accessibility (quality gate) | [`accessibility-and-reduced-motion`](../accessibility-and-reduced-motion/) | a11y-check exits 0; keyboard walk-through; reduced-motion pass. |
| 18 | SEO and sharing (quality gate) | [`seo-and-meta`](../seo-and-meta/) | seo-check exits 0; sitemap + robots live; OG 1200x630; JSON-LD validates. |
| 19 | Security (quality gate) | [`web-security`](../web-security/) | check.mjs passes: no secrets, headers, forms protected. |
| 20 | QA (quality gate) | [`qa-harness`](../qa-harness/) | 0 console errors / failed requests / overflow at 1440/390/360 + reduced motion; screenshots looked at. |
| 21 | Deploy and handover (delivery) | [`client-site-delivery-workflow`](../client-site-delivery-workflow/) | Live URL 200; sitemap submitted; handover note + credits + licences sent. |

**Order matters.** Copy sits inside strategy, before structure and motion, because structure and animation are
choreography for words that must already exist (scroll-world times every section's copy to its segment, SW-T15 -
that timing cannot be set for words that are not written yet). Tier comes before palette because the tier decides
the budget for everything after it. Structure is a separate step after references, and its output is a
structure-only, unstyled wireframe: colour and type tokens enter the spec only after the palette and typography
steps, so nobody dresses a layout before the system exists. Accessibility and SEO come after interaction but before
QA because they change markup, and QA must test the final markup. QA and security stay before delivery.

## 2. The 25 skills, grouped by job

Grouped by the canonical phases of [START-HERE.md](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/blob/main/START-HERE.md).

| Job | Skill | One line |
|---|---|---|
| Strategy | [`premium-website-playbook`](../premium-website-playbook/) | this file: order of work, gates, routing |
| Strategy | [`client-site-delivery-workflow`](../client-site-delivery-workflow/) | intake, brief, scope, staging, deploy, handover |
| Strategy | [`unique-idea-and-concept`](../unique-idea-and-concept/) | the one big idea, metaphor, chapters, camera grammar |
| Strategy | [`premium-tiers-normal-advanced-premium`](../premium-tiers-normal-advanced-premium/) | what separates NORMAL / ADVANCED / PREMIUM work |
| Strategy | [`taste-skill`](../taste-skill/) | headlines, body, CTAs, honest proof - words are strategy |
| References | [`reference-research`](../reference-research/) | verified award winners, collected with check dates |
| References | [`award-site-teardown-method`](../award-site-teardown-method/) | study award sites, extract techniques not content |
| Structure | [`build-spec-and-storyboard`](../build-spec-and-storyboard/) | the spec and storyboard before code; structure-only first pass |
| Colour | [`colour-systems`](../colour-systems/) | 3-colour OKLCH palettes with contrast checks |
| Typography | [`typography-premium`](../typography-premium/) | pairing, fluid scale, licences, loading |
| Layout/UI | [`layout-grid-spacing`](../layout-grid-spacing/) | 14 named structures, grid, spacing, rhythm |
| Motion | [`motion-and-scroll-storytelling`](../motion-and-scroll-storytelling/) | easing, reveals, pinned chapters, smooth scroll |
| Motion | [`scroll-video-hero`](../scroll-video-hero/) | scroll-scrubbed video hero |
| Motion | [`threejs-3d-premium`](../threejs-3d-premium/) | models, PBR, HDRI, post-processing |
| Motion | [`model-optimisation-phone`](../model-optimisation-phone/) | one GLB for desktop and phone, proven |
| Build | [`imagery-assets-licensing`](../imagery-assets-licensing/) | real assets, licences, credit files |
| Build | [`micro-interactions-and-cursor`](../micro-interactions-and-cursor/) | hover, magnetic, cursor, states, sound |
| Build | [`liquid-glass-ui`](../liquid-glass-ui/) | glass nav, cards, sheets with fallbacks |
| Build | [`interactive-product-configurator`](../interactive-product-configurator/) | drag-to-build with live price |
| Quality gate | [`responsive-phone-pc-parity`](../responsive-phone-pc-parity/) | phone recomposition with desktop quality |
| Quality gate | [`performance-desktop-max-and-mobile`](../performance-desktop-max-and-mobile/) | budgets, critical path, vitals |
| Quality gate | [`accessibility-and-reduced-motion`](../accessibility-and-reduced-motion/) | WCAG 2.2 AA, keyboard, reduced motion |
| Quality gate | [`seo-and-meta`](../seo-and-meta/) | meta, OG, JSON-LD, sitemap, Search Console |
| Quality gate | [`web-security`](../web-security/) | secrets, headers, CSP, forms |
| Quality gate | [`qa-harness`](../qa-harness/) | the one-command test at three sizes |

---

## 3. Step by step

### Step 1. Intake and brief  ->  `client-site-delivery-workflow`

Ask the subject openly, then only what cannot be defaulted (scroll-world's interview rule, SW-T22): *"What is the
site for?"* first; then the 6 questions that change the build: audience, the one action a visitor should take, tier
(budget), pages, assets the client owns (logo, photos, footage), deadline. Everything else gets a stated default.

Write the brief **before any code**. Minimum fields: goal, audience, primary action, tier, pages, sections
per page, owned assets, missing assets and where they will come from, deadline, languages, domain, and a placeholder
for the 5-line token summary (section 5). `scripts/brief.mjs --new` in the delivery skill writes the template.

Gate: the client (or the studio lead, for concept work) said yes to the scope in writing.

### Step 2. The one idea  ->  `unique-idea-and-concept`

One sentence: **"[product] as [thing or place]"** ("a bakery as a sunrise over a wheat field", "a barber as a
tailor's ledger"). Then 3-7 chapters, a camera or reading direction, and **three hand-made signature details** that a template would never have. Run `storyboard.mjs`. Generate 10 ideas, keep 1 (the filter in
`unique-idea-and-concept` section 7).

Gate: idea sentence passes; signature details listed; no chapter exists only to show an effect.

### Step 3. Tier and budgets  ->  `premium-tiers-normal-advanced-premium`

| | NORMAL | ADVANCED | PREMIUM |
|---|---|---|---|
| Promise | simple but premium | scroll-based story + 3D or video | everything: content, top quality, fast delivery |
| Own-file weight, desktop first load | <= 1.5 MB | <= 3 MB | <= 8 MB |
| Motion | CSS reveals, hover states | pinned chapters, smooth scroll, one scroll video or one 3D scene | multiple scenes, custom shaders or a configurator, sound (opt-in) |
| Assets | client photos + CC0 | + one real model or one clip | + commissioned or own-shot footage / models |

(Prices are the studio's house tiers, see `premium-tiers-normal-advanced-premium`; budgets from `performance-desktop-max-and-mobile` §1.) Write the tier down;
it decides the budget of every step after it.

### Step 4. Copy  ->  `taste-skill`

Write every word before motion is designed. Specific nouns and numbers, no filler ("unlock", "seamless", "elevate"),
no AI wording, no fake testimonials or logos, one language per site, calm and specific CTAs
(H12). `copy-lint.mjs` passes.

### Step 5. Reference teardown  ->  `reference-research`, `award-site-teardown-method`

Collect the pool first with `reference-research` section 7 (award-winning references): Awwwards first, then FWA, CSSDA and
the Webby Awards, plus Pinterest for visual ideas. Every award claim verified on the gallery's own page or feed
with the check date (`award-refs.mjs collect`, then `verify` per shortlisted site); curated galleries are labelled
curated, never "award-winning"; a gallery that is down is recorded as down, never substituted. Then pick 3-5 references: at least two outside the client's industry (that is where the unexpected idea comes from), at
least one current Awwwards Site of the Day or Site of the Year, confirmed with `award-refs.mjs verify <url>`. Tear each down with the card in that skill: idea,
structure, palette (approximate hex), type, motion (labelled *inference* when seen only in a still),
technique stack, what to take (structure, rhythm, hierarchy, choreography) and what never to take (logo, brand,
illustrations, copy, photos, models).

Gate: cards saved in the project notes. No reference's content appears anywhere in the build.

### Step 6. Structure: section order, build spec, unstyled wireframe  ->  this step (landing page structure), `build-spec-and-storyboard`

Fix the section order first (hero, proof, problem, solution, features, how it works, FAQ, CTA, footer - the order that builds trust; the subsection below owns it and its one exception),
then write the build spec and start the storyboard before any code. **This pass is structure only**: section
order, DOM order, what is fixed or pinned, layering, and an unstyled wireframe or grey mockup. Do not write
colour, type or spacing token tables yet - they complete after palette (step 7), typography (step 8) and layout
(step 9), and the styled storyboard stills come once the tokens exist. Gate: section order agreed and the
structure-only wireframe approved; the spec-lint.mjs pass happens on the full tokenized spec after step 9, before
any build code.

#### Landing page structure (merged from landing-page-structure, A592)

The claim in one public reel (see CREDITS.md): sites lose people in the first five seconds, usually not
because the design is bad but because the order of sections does not build trust fast enough. The order says
what you think matters most. Leading with features before the visitor believes you understand their problem
loses them.

## The order and the job of each section

| # | Section | Job | Formula (as taught) |
|---|---|---|---|
| 1 | Hero | Say what they get | The end result they want plus the thing they fear removed ("X, without Y"). Benefit headline, one CTA. |
| 2 | Social proof + visuals | Tell them they are on the right page | Logos or numbers plus a visual that supports the claim. Then results other people got from the same thing. Once they are anchored here, they stay. |
| 3 | Problem | Show you understand | Describe exactly what they deal with and make the real cost of it felt. |
| 4 | Solution / value | Offer the better way | Introduce the product or service as the better way. |
| 5 | Features | Prove it works | 5 to 8 as taught (a starting range, no data behind it), depending on the business. Each is feature + benefit + a visual. |
| 6 | How it works | Remove fear of commitment | 3 to 4 steps at most, as taught. Shows how easy it is. |
| 7 | FAQ | Answer what stops the decision | Real questions, short answers. |
| 8 | Final CTA | Catch people on the fence | Benefit-driven headline plus the CTA button. |
| 9 | Footer | Navigation and trust | All the links. |

The reel calls the first seven "hero, social proof, problem statement, solution or value, how it works,
FAQs, CTA" and treats the features block as part of the solution step. Our table keeps features separate so each gets its own check.

## What two live sites do (read 8 Dec 2026)

- two26.studio (design studio, agency variant): hero line, a short "about us", selected works, services, testimonials, contact. Proof comes late and through client quotes, and the page works because the work itself is the hero.
- linear.app (product): one-line product promise, a statement of who it is for, four feature groups, a changelog as live proof, closing CTA. No problem section, because the product is already known. The order above is for visitors who do not know you yet.
- Both put the proof of work on the page, not a claim about it.
- Honesty rule: a slots-left pill or a "trusted by N" count must be true today. Update it or remove it.

## Agency or portfolio variant

Keep the same logic, swap the content: hero (result for the client), proof (logos, count of clients), services as the
features block (each with what is included), process in 3 steps, case studies in place of features visuals, FAQ on
pricing and timeline, final CTA with a booking link. This variant is our own reading, not something the reel said.

## Section copy checks

- Hero: does it name a result and a removed fear? Could a stranger repeat it in one breath?
- Proof: is it specific (a number, a name) and real? Never invent logos or counts.
- Problem: does it say what the problem costs (time, money, risk)?
- Features: does each one have a benefit sentence and a visual, not just a label?
- Steps: 4 or fewer.
- FAQ: written from real objections.
- Final CTA: not a repeat of the hero text; a new reason to act now.

## Pre-ship check

- [ ] Order matches the table, or the changes are written down with a reason.
- [ ] First screen has the result, one CTA and a proof signal.
- [ ] Nothing about features appears before the problem is stated (exception: a product the visitor already knows, written down as the reason, as in the Linear example).
- [ ] Every claim and number is true and sourced.
- [ ] Mobile keeps the same order (re-compose, do not hide proof).
- [ ] The close is designed: the final CTA and footer get a deliberate treatment (a theme flip or a
      bold brand sign-off), not a shrunken repeat of the nav (two26.studio and floema.com both turn the footer into a brand moment; see `docs/featured-site-coverage/`).

## Variants

- **Real-estate developer:** hero (homes, city, why you, one primary and one secondary CTA), proof as numbers, 5 to 6 featured projects (location, unit type, status, visual), process in 3 to 4 steps, about paragraph, testimonials (name, photo, project, quote), FAQ, final CTA, footer.
- **Headline test:** a visitor knows what you sell, who it is for and why it matters within 3 seconds.
- **Hero checklist:** clear headline, a CTA that looks different from everything else, an action phrase on the CTA, visuals worth staying for. Replace "explore 150 recipes" style banners with a curated grid.
- Section count is 4 to 12 depending on the product; the order of trust (result, proof, problem, solution) does not change.

See also [anti-ui-slop](../anti-ui-slop/) for the consistency checks.

### Step 7. Palette  ->  `colour-systems`

Three colours: canvas, ink, accent, from one seed hue, in OKLCH. No purple, no neon, no decorative
gradients (house rule). A deep tint is the default canvas; pure or near black only where photo or video carries the colour (`colour-systems` R4). Body text 4.5:1 minimum, 7:1 goal. `palette.mjs --check` must print VERDICT PASS.

### Step 8. Typography  ->  `typography-premium`

One display face + one body face (+ an optional mono for numbers and labels), 2-3 weights total. Fluid
scale with `clamp()`; display tracking negative (-0.035em at 56-80px, -0.04em at 80px and up), body line-height 1.5-1.7,
measure 45-75 characters. Read the licence of every font; OFL is safe to self-host; Fontshare (ITF FFL) files are not
committed to a public repo.

### Step 9. Layout  ->  `layout-grid-spacing`

Pick a **named structure** for each section (never the generic hero + 3 cards + footer wireframe). One
spacing scale (8-point), one focal point per section, negative space chosen by brand type. Sketch the
phone recomposition now, not later.

### Step 10. Motion  ->  `motion-and-scroll-storytelling`

Three easing tokens (settle `cubic-bezier(.16,1,.3,1)`, wipe `cubic-bezier(.76,0,.24,1)`, a tiny-overshoot spring for
toggles only), content reveals of 16-24px rise over 400-520 ms, UI feedback at 180 ms, no bounce on content, no blur-in,
no endless loops by default (house rule). Motion follows the chapters from step 2 (the idea).
Run the motion review questions and delete anything that fails them.

### Step 11. Scroll video (only if the idea needs it)  ->  `scroll-video-hero`

Use it when the idea is a journey or a turn (a camera flight, a product rotating). Encode with a keyframe every 4 frames
for scrubbing, ship a poster frame, a phone clip in the phone's aspect, and a still for reduced motion.

### Step 12. 3D (PREMIUM by default, ADVANCED when the idea needs it)  ->  `threejs-3d-premium`, `model-optimisation-phone`

Real models from credited sources, HDRI lighting, PBR materials, post-processing on desktop. One optimised GLB for both
builds, proven with a side-by-side render. Never a blank canvas: a poster image until the model is ready and when WebGL
is missing.

### Step 13. Assets  ->  `imagery-assets-licensing`

Real photos, real footage, real models; nothing that looks generated. Every file gets `<asset>.credit.json` and CC BY
work gets visible attribution on the page that uses it (house credit rule). `node tools/credits-check.mjs`
must pass.

### Step 14. Interaction  ->  `micro-interactions-and-cursor`, `liquid-glass-ui`, `interactive-product-configurator`

Design every state: hover, focus, active, loading, empty, error, success, disabled. Magnetic buttons and
custom cursors only on fine pointers. Glass only where something moves behind it. A configurator when the product is
assembled from parts (see `interactive-product-configurator`).

### Step 15. Phone = PC  ->  `responsive-phone-pc-parity`

Test the viewport matrix (1920, 1440, 1280, 1024, 768, 430, 390, 375x667, 360, plus 844x390 landscape - the same 10 sizes parity-check runs by default). The primary action is visible on the
first screen of every size. `svh` for full-height sections, safe areas for fixed bars.

### Step 16. Performance  ->  `performance-desktop-max-and-mobile`

Inside the tier budget. LCP <= 2.5 s, CLS <= 0.1, INP <= 200 ms (Google's "good" thresholds), measured on a throttled
phone profile and on desktop. The hero image or poster is preloaded with `fetchpriority="high"`; everything below the
fold is lazy.

### Step 17. Accessibility  ->  `accessibility-and-reduced-motion`

WCAG 2.2 AA: contrast, focus visible, keyboard paths for every pointer action, targets at least 24x24 CSS px (44 on
touch by the house rule), alt text, reduced motion designed per scene (not just switched off).

### Step 18. SEO and sharing  ->  `seo-and-meta`

Unique title (30-60 characters) and meta description (120-160), one H1, canonical, Open Graph + Twitter tags with a
1200x630 image, JSON-LD for the business or person, `sitemap.xml`, `robots.txt`, then Search Console after deploy.

### Step 19. Security  ->  `web-security`

No secrets in the repo, security headers, a CSP that allows only what the page loads, forms with a honeypot and
server-side validation (or labelled "Concept: not sent" when there is no backend). Sites with logins, an API or user data also pass `backend-security-gate`.

### Step 20. QA  ->  `qa-harness`

One run at 1440x900, 390x844, 360x740 and a reduced-motion pass: 0 console errors, 0 failed requests, 0 horizontal
overflow. **Look at every screenshot.** A passing run with a broken-looking page is a FAIL.

### Step 21. Deploy and handover  ->  `client-site-delivery-workflow`

Deploy (Vercel from Git, or a static host), check the live URL at 1440 and 390, submit the sitemap in Search Console,
send the handover note with credits, licences and the evidence (screenshots, scores).

---

## 4. Decision rules: which optional skills to add

| If the brief says / the idea is... | Add | Do not add |
|---|---|---|
| a physical product people turn in their hands | `threejs-3d-premium` + `model-optimisation-phone` | a 3D scene with a code-made placeholder model |
| a journey, a place, a process with a direction | `scroll-video-hero` or pinned chapters in `motion-and-scroll-storytelling` | a scroll video that is only decoration |
| a product assembled from parts (food, furniture, bikes, jewellery) | `interactive-product-configurator` | a configurator for a product with one variant |
| a lot of UI floating over moving imagery | `liquid-glass-ui` | glass over a flat colour (it shows nothing) |
| a local business on the NORMAL tier | NORMAL tier: CSS motion, real photos, strong type | WebGL, video, custom cursor |
| a portfolio or studio site | one signature interaction + case pages | ten effects competing |

When two optional skills fight for the same moment (a 3D model and a scroll video in one hero), pick the one that
carries the idea sentence and drop the other. One hero, one centrepiece (the 3-second test).

---

## 5. The 5-line token summary (write it before the first CSS file)

House rule: output a 5-line design token summary first. Fill it in after steps 5-7:

```
1. Style + idea:   [named style] / "[product] as [thing or place]"
2. Colour:         canvas #...  ink #...  accent #...   (palette.mjs PASS, body contrast x.x:1)
3. Type:           [display] + [body] (+ [mono]); weights 400/500/700; scale clamp(...) to clamp(...)
4. Space + grid:   8-pt scale 4/8/12/16/24/32/48/64/96/128; 12-col desktop, 4-col phone; max width 1440
5. Motion:         settle cubic-bezier(.16,1,.3,1) 520ms reveals / wipe cubic-bezier(.76,0,.24,1) 650ms / UI 180ms; leave 320ms
```

These five lines become the `:root` tokens. Anything not derivable from them is a smell.

---

## 6. The working loop inside every step

House rule: **PLAN -> BUILD -> PREVIEW -> INSPECT -> IDENTIFY WEAK MOMENTS -> IMPROVE ->
PREVIEW AGAIN -> FINAL POLISH.** Fix the weakest moment first. *"Judge harshly, like a motion director, not a proud
author."*

In practice for an agent:

1. Build **one section at a time**. Never generate a whole site in one pass.
2. Render it at 1440 and 390 and **look at the screenshots** before writing the next section.
3. Name the single weakest thing on screen in one sentence. Fix that. Render again.
4. Stop polishing a section when the weakest thing on it is smaller than the weakest thing on the next section.
5. Never exact-retry a failure: change one thing, then retry.
6. Restyles never remove working features.

---

## 7. Evidence, not intent

Every gate ends with a line the next agent (or the studio lead) can check:

```
VERDICT: PASS  palette.mjs --check "#F3EDE1,#17423C,#8C611C"  body 11.2:1, accent 4.6:1
VERDICT: FAIL  parity-check 375x667: primary button 41px below the fold
```

Report what happened, not what was intended. Say what could not be verified (a real iPhone, a real slow network).
Completion needs evidence observed **after the last change**.

---

## 8. Tier table for the whole route

| Step | NORMAL | ADVANCED | PREMIUM |
|---|---|---|---|
| Teardown | 2 references | 3-4 references | 5 references + one shot-by-shot study |
| Idea | idea sentence + 3 sections | idea + 4-6 chapters | idea + 5-7 chapters + camera grammar |
| Palette / type | 3 colours, system or 1 OFL family | 3 colours, OFL pair | 3 colours, P3 accent, OFL or licensed pair |
| Layout | 2 named structures | 3-4 named structures | a structure per chapter + one custom layout |
| Copy | written from client notes | written + one rewrite pass | written, rewritten, read aloud, client-approved |
| Assets | client photos + CC0 | + 1 real model or clip | own-shot / commissioned + real models |
| Motion | CSS reveals + hover | pinned chapters, smooth scroll | choreographed chapters, scroll video or 3D, sound opt-in |
| 3D | none | optional, one scene | yes, desktop max quality, side-by-side proof |
| Interaction | states + focus | + magnetic, cursor on desktop | + configurator / custom signature interaction |
| QA | 3 sizes + reduced | + 375x667 + 1920 | full matrix + real phone + slow network |
| Budget (own files) | <= 1.5 MB | <= 3 MB | <= 8 MB |

---

## 9. Common failures (and the step that catches each)

| What goes wrong | Caught by |
|---|---|
| An accent colour measures 4.49:1 on the canvas, just under AA | step 7, `palette.mjs` |
| At 375x667 (iPhone SE) the main button sits below the first screen while 1440/390/360 all pass | step 15, `parity-check.mjs` |
| Licensed font files (for example a Fontshare ITF FFL font) committed to a public repo | step 8, licence notes |
| Stock video frame sequences committed without the licence being on the allow-list | step 13, credits gate |
| Code-made placeholder models shipped instead of real ones | step 12 ("real model, credited") |
| A fixed 3D stage draws over the footer and credits on phone and desktop | step 20, looking at the screenshots |
| The credit rule ignored, so every asset needs a backfill | step 13 gate before any push |
| Too many concepts, too few skills: scope drifts | step 1, scope agreed in writing |

---

## 10. Do and don't

Do:
- Write the brief and the 5-line token summary before the first line of code (the rest of the route depends on them).
- Pick the idea before the effects; effects that do not serve the idea get cut.
- Run each gate's command and paste the VERDICT line into the notes.
- Build and judge one section at a time, at 1440 first, then 390.
- Keep a fallback for every heavy feature and screenshot it.
- Credit every asset the moment it enters the project.

Don't:
- Start with the hero animation (it is step 10-12, after the words and assets exist).
- Promise features from a higher tier to win the job.
- Ship a scorecard claim ("award-level", "Awwwards-worthy") as a fact; nobody can promise an award.
- Let a passing script stand in for looking at the screenshots.
- Copy any reference's logo, copy, photos, illustrations or models.
- Lower desktop quality to make phone numbers look better.

---

## 11. Ship checklist (the whole route)

- [ ] Brief agreed in writing; tier and budget recorded.
- [ ] Idea sentence + 3 signature details; `storyboard.mjs` passes.
- [ ] `copy-lint.mjs` passes; no AI wording; no fake proof.
- [ ] 3-5 teardown cards; nothing copied.
- [ ] Section order agreed; structure-only unstyled wireframe approved; spec-lint.mjs passes on the full spec after tokens.
- [ ] `palette.mjs --check` PASS; licences of every font recorded.
- [ ] Named structure for every section; one focal point each; 5-line token summary matches `:root`.
- [ ] `credits-check.mjs` passes; CC BY attribution visible.
- [ ] Motion review questions answered; reduced-motion version designed.
- [ ] 3D / video: fallback poster or still screenshotted.
- [ ] `parity-check.mjs` passes on the matrix incl. 375x667.
- [ ] `budget-check.mjs` inside the tier; vitals measured.
- [ ] `a11y-check.mjs` exit 0 at 1440 and 390; keyboard walk done.
- [ ] `seo-check.mjs` exit 0; sitemap + robots + OG image live.
- [ ] `check.mjs` (web-security) passes.
- [ ] If the site has logins, an API or user data: [`backend-security-gate`](../backend-security-gate/) done (matrix green, no open confirmed finding).
- [ ] `qa-harness` 0 errors at 1440/390/360 + reduced motion; every screenshot looked at.
- [ ] Live URL checked; Search Console sitemap submitted; handover sent.
- [ ] `route.mjs --lint .` passes (repo-level: all skills present).

---

## 12. Files

| File | What |
|---|---|
| `scripts/route.mjs` | the router: route for a tier + features (text or `--json`), `--steps` / `--step <id>` for one step at a time (context discipline), and `--lint` for the repo (25 skills present, frontmatter names match, all linked from this file, every `node ...` start command exists). Importable as an ES module. |
| `examples/index.html` | route planner page using the same module, with self-tests (`window.__skillTest`). |
| `examples/brief.example.json` | a filled brief for a PREMIUM product site, the shape step 1 produces. |
| `CREDITS.md` | sources |

## 13. Experience classes and the no-quality-compromise contract (tactile-liquid-2027 kit)

The kit in `docs/liquid-2027/reference/` names three classes of build. Say
which one you are making before the brief, because it changes how much of the route below applies:

- **Production Flagship:** a real business or product site where conversion, trust, search, content, forms and
  maintenance matter. Still premium and distinctive, never a safe template. Two to four memorable interactions
  with a strong hero.
- **Beast Experience:** a portfolio centrepiece, launch spectacle or creative experiment. Signature playable
  hero, custom material where it is justified, cinematic scroll, direct manipulation. Robust, responsive,
  accessible and fast in real use.
- **Hybrid Flagship (default):** production foundations plus a beast-level hero and selected signature moments.

All three share one quality floor: functionality, accessibility, responsiveness, honest content and measured
performance. The contract that goes with it:

- Performance work never pays for itself with a cheaper design. Optimize delivery, scheduling, reuse, caching
  and rendering architecture first, and keep perceived fidelity when a device cannot run the same path.
- An art-directed alternative that keeps the composition and the material character is not a downgrade. A crude
  placeholder is.
- Measure before optimizing, and never state a frame rate, a load time or a score that was not measured on a
  named device.
- Visual craft, performance, accessibility, responsiveness and function are all quality. None covers for
  another.

Reference: `docs/liquid-2027/reference/README.md` and
`docs/liquid-2027/reference/01-master-prompts/01-full-freedom-website-master-prompt.md`.


## Sources

- Zyqor Studio house tiers and rules (studio-defined), see premium-tiers-normal-advanced-premium.
- scroll-world by cyw (MIT), https://github.com/oso95/scroll-world: interview rule (SW-T22), previz-then-final (SW-T20), re-roll only the failure (SW-T21), automated seam QA (SW-T19).
- Google, Core Web Vitals thresholds (LCP 2.5 s, INP 200 ms, CLS 0.1), https://web.dev/articles/vitals.
- W3C WCAG 2.2, https://www.w3.org/TR/WCAG22/ (target size 2.5.8: 24x24 CSS px minimum).


## Companion skills (designer rules, added 2026-12-05)

Optional reading. They sit beside the 25 route skills and are not counted in them. `route.mjs --step <id>` prints them as "also read".

| Step | Companion skills |
|---|---|
| brief | [client-site-delivery-workflow](../client-site-delivery-workflow/) |
| research | [reference-research](../reference-research/) |
| palette | [colour-systems](../colour-systems/) |
| type | [typography-premium](../typography-premium/) |
| layout | [layout-grid-spacing](../layout-grid-spacing/) |
| assets | [imagery-assets-licensing](../imagery-assets-licensing/) |
| motion | [motion-and-scroll-storytelling](../motion-and-scroll-storytelling/) |
| deliver | [client-site-delivery-workflow](../client-site-delivery-workflow/) |
