# Skills: free, downloadable, tested

Each folder here is one self-contained skill you can download and use on your own projects: a written method (`SKILL.md`, readable by people and by AI coding agents), a working example, starter code, a QA checklist and an MIT licence. Every example was checked at 1440x900, 390x844 and 360x740 with 0 console errors before it shipped.

## Website-design skills (the core of this repo, 19 skills; the 6 tool skills are under Tools and techniques below)

Sujon, 30 Oct 2026: teach an AI agent, through many detailed skills, exactly how to design and build unique, premium, advanced websites. Desktop is the top bar ("PC me no compromise"); the phone matches it. Open [`premium-website-playbook`](premium-website-playbook/) first: it says which skill to use at each step. Each skill below folds in the points from his design Drive and from scroll-world (map: [`docs/beast/SKILLS_SOURCE_MAP.md`](../docs/beast/SKILLS_SOURCE_MAP.md)).

| Skill | What it teaches |
|---|---|
| [`premium-website-playbook`](premium-website-playbook/) | **Start here.** The master route from brief to award-level site in 20 steps: which skill to open at each step, the command, and the gate that must pass. `route.mjs` prints the route for a tier and lints the library. |
| [`unique-idea-and-concept`](unique-idea-and-concept/) | Find the one big idea ("[product] as [thing or place]"), metaphor, story arc, chapters, camera grammar, brief. `storyboard.mjs` checks the idea sentence. |
| [`colour-systems`](colour-systems/) | Premium 3-colour palettes with OKLCH maths and WCAG checks; no black, no purple, no neon, no decorative gradients. `palette.mjs` generates and checks. |
| [`typography-premium`](typography-premium/) | Font pairing, fluid clamp() scale, tracking/leading by size, craft details, loading without shift, OFL vs Fontshare vs paid licences. `type-scale.mjs`. |
| [`layout-grid-spacing`](layout-grid-spacing/) | 14 named page structures, spatial tokens, 8-point scale, 12-column grid, ledgers, sticky narratives, horizontal tracks, phone re-composition. `layout-audit.js`. |
| [`copywriting-for-premium-sites`](copywriting-for-premium-sites/) | Specific, short, true copy: facts-sheet interview, voice brief, eyebrow/title/body/proof/CTA numbers, honest proof, microcopy for every state, banned list. `copy-lint.mjs`. |
| [`premium-tiers-normal-advanced-premium`](premium-tiers-normal-advanced-premium/) | What separates $300 / $1k / $10k sites: features, budgets, fps, red flags and the 8-dimension scorecard. `tier-check.mjs`. |
| [`motion-and-scroll-storytelling`](motion-and-scroll-storytelling/) | Motion tokens, three named curves, reveal timings, GSAP ScrollTrigger + Lenis pins/scrubs/horizontal tracks, CSS scroll-driven animations, scroll-scrubbed video with every scroll-world engine rule, page transitions, reduced motion. |
| [`threejs-3d-premium`](threejs-3d-premium/) | Real models (sourcing, licences, gltf-transform), ACES renderer defaults, HDRI + key/rim lighting, PBR materials, contact shadows, bounding-sphere framing for portrait, scroll camera beats, finish studio, render on demand, no-WebGL poster. |
| [`micro-interactions-and-cursor`](micro-interactions-and-cursor/) | State matrix for every control, magnetic button, labelled lerp cursor, border light + tilt, press feedback, squish toggle, odometer (real numbers), accordion physics, real-action toasts, opt-in sound, a touch version of every pointer effect. |
| [`responsive-phone-pc-parity`](responsive-phone-pc-parity/) | Desktop-first composition, recomposed (not shrunk) for phones: viewport matrix, content breakpoints, svh and the iOS URL bar, safe areas, art direction, video/3D per aspect. `parity-check.mjs` checks 10 sizes. |
| [`performance-desktop-max-and-mobile`](performance-desktop-max-and-mobile/) | Speed without lowering quality: tier weight budgets, Core Web Vitals, critical path, image/video/3D recipes, 60-120 fps rules, long tasks, caching. `budget-check.mjs` measures any URL against the tier. |
| [`accessibility-and-reduced-motion`](accessibility-and-reduced-motion/) | WCAG 2.2 AA as numbers, keyboard paths for menus/dialogs/carousels/configurators, accessible 3D and canvas, forms, reduced motion designed per scene, forced colours. `a11y-check.mjs` at 1440 and 390. |
| [`seo-and-meta`](seo-and-meta/) | Titles, descriptions, one H1, canonicals (incl. desktop + m.html), Open Graph / X cards, JSON-LD without fake reviews, sitemap.xml, robots.txt and Google Search Console step by step. `seo-check.mjs`, `sitemap.mjs`. |
| [`imagery-assets-licensing`](imagery-assets-licensing/) | Free sources and each licence's limits, "unclear means skip", credit files that pass the gate, photo direction, grading into the palette, portrait crops, knockouts, own renders instead of AI images. `credit.mjs`, `knockout.py`. |
| [`interactive-product-configurator`](interactive-product-configurator/) | Drag-to-build configurators (pizza builder from the @online.by.annie reel): real photo layers, drag with snap ring, tap-to-add on phone, layer order, live ticket, bake transition, a11y. Lead example: concept P041. |
| [`award-winning-reference-research`](award-winning-reference-research/) | Collect and verify award-winning references - Awwwards first (Sujon's #1), then FWA, CSSDA, Webby Awards, curated galleries labelled curated, plus Pinterest with honest review status. Award claims only from the gallery's own page/feed, dated; unreachable sources recorded, never fabricated. `award-refs.mjs`, `pin-log.mjs`. |
| [`award-site-teardown-method`](award-site-teardown-method/) | How to study Awwwards / FWA / CSSDA sites and extract techniques, not content: the teardown card, DevTools recipes (performance, network, layers), motion timing by frame, what to take and never take. `teardown.mjs` reads a live page's stack. |
| [`client-site-delivery-workflow`](client-site-delivery-workflow/) | Brief → build → QA → deploy (Vercel / sites.tab.bot) → handover, for client and concept sites: intake questions, scope, staging, evidence, Search Console, credits, handover pack. `brief.mjs`, `handover.mjs`. |
| [`designer-rules-ayzz-mahsa`](designer-rules-ayzz-mahsa/) | Hub: 12 rules from two working designers (@ayzz.thedesigner, @uidesignmahsa), each with its source reel, plus measured notes on their agency sites and an honest list of what could not be read. |
| [`landing-page-structure`](landing-page-structure/) | The 9-block page order (hero, proof, problem, solution, features, how it works, FAQ, final CTA, footer) with the job and formula for each. |
| [`style-and-light-recipes`](style-and-light-recipes/) | One picture in five styles (bold, minimal, brutalist, cinematic, editorial) and gradients that imitate a real light source. |
| [`figma-prototype-animation`](figma-prototype-animation/) | Prototype a product-swap hero in Figma frame by frame, then hand the state table to code. |
| [`ai-assisted-asset-pipeline`](ai-assisted-asset-pipeline/) | Where AI helps (drafts, assets) and where it must not (layout, copy, review); prompt rules; parallax and scroll-video recipes; free vs paid tool status. |
| [`designer-business-rules`](designer-business-rules/) | Beginner vs pro pricing rules, discount-by-scope, agency-start lessons, scarcity signals that must be true. |


## Video, motion graphics and sound (8 skills, added 3 Nov 2026; v4 the same day)

Sujon, 3 Nov 2026: the HTML/CSS "3D" promos looked cheap next to his reference reels (real 3D + After Effects). These skills replace it with real 3D from Blender, compositing in EffectCraft (the free After Effects alternative from ArtCraft he picked), Pinterest references measured into numbers, and scripted sound design. Order: research → plan → Blender → EffectCraft → sound → QA.

| Skill | What it teaches |
|---|---|
| [`reference-to-video`](reference-to-video/) | **v4 — any reference or topic → video.** Sujon's 6 reference reels broken down shot by shot ([`docs/motion-references/`](../docs/motion-references/)), a recipe per reference with every step marked Blender / code / EffectCraft, the "which tool for which job" table, `analyze_ref.py` + `make_video.py`, the full kit code, an edit-your-raw-footage workflow and ready prompts for any AI agent. |
| [`video-editing-reels`](video-editing-reels/) | **Start here for video.** Reference-first workflow, beat plans for the 3 formats he studies (3D SaaS promo, soft-3D explainer, framed talking head), pacing, transitions, captions, honesty, and the side-by-side-with-the-reference QA. |
| [`pinterest-reference-research`](pinterest-reference-research/) | Collect the top video pins for a topic and measure them (cuts, zoom %, roll °, blur frames, colours, LUFS, hits/s) into STYLE.md + a combined **PINTEREST_STYLE_BIBLE.md** (6 topics × 16 pins, included). |
| [`motion-graphics-blender`](motion-graphics-blender/) | Real 3D from Python, headless on a CPU: glossy extruded 3D type, a tilted device with a screen recording and a camera that zooms to every click, a soft-3D floating world, and a full 16 s SaaS promo example. Render settings measured (Cycles ~4 s/frame at 75 %). |
| [`effectcraft-compositing`](effectcraft-compositing/) | After-Effects-style comps from JSX scripts with `effectcraft-cli`: gradient world, glow, light sweep, zoom-through, whip, RGB split, flash, light leak, shake, captions — plus the ffmpeg fallback for each. |
| [`sound-design`](sound-design/) | Which sound on which visual event, lead times, levels, 2.4–2.9 hits/s for promos, music drop sync, ducking, −14 LUFS / −1 dBTP; `sfx_mix.py`, `master_mix.sh`, `clean_voice.sh`. |
| [`artcraft-tools`](artcraft-tools/) | The 15 free ArtCraft apps (PhotoCraft … Craft Anything): what each does, which Adobe/Office app it replaces, maturity as of Nov 2026, and where it fits. |
| [`reference-frame-breakdown`](reference-frame-breakdown/) | Break a reference video into 60 frames per second and write down, for every second: effect, animation + easing, text, font, colour, glow, background, subject, b-roll, transition, camera and sfx - before editing anything. |

## Process and delivery (5 skills, 4 added 30 Oct 2026, gravitas-thinking 19 Nov 2026)

Sujon, 30 Oct 2026: before any website, a full spec and storyboard first; real assets only; a clean handover. These three run around the design skills above: one before the build, one during it, one at the client end.

| Skill | What it teaches | Lines |
|---|---|---|
| [`build-spec-and-storyboard`](build-spec-and-storyboard/) | **Before any code.** The 10-section build spec (story beats, stack, token tables, assets with licences, section layouts with layering, the 3D/hero part by part, scroll timeline, QA), 4-8 storyboard stills from real assets, and the owner/client review gate. Full worked example (a fictional desk lamp) and `spec-lint.mjs`, which refuses a spec with gaps. | 400 |
| [`asset-sources-and-licence-check`](asset-sources-and-licence-check/) | Where to get real CC0 / CC BY photos, textures, HDRIs and 3D models (Commons, Poly Haven, ambientCG, Smithsonian, Sketchfab filters, Openverse, Unsplash/Pexels notes), how to verify a licence on the asset's own page, the credit file the gate reads, visible CC BY credits. `licence-probe.mjs` reads the licence from the source's API and drafts the credit file. No AI images. | 322 |
| [`client-delivery-kit`](client-delivery-kit/) | What we send a client: brief form, price tiers (from $300, up to $10k; tier contents marked for owner confirmation), stage timeline, revision policy, quote/launch message templates and the handover checklist (domain, hosting, credentials, credits, analytics, Search Console). | 376 |
| [`kit-packaging-and-handoff`](kit-packaging-and-handoff/) | Package a kit / zip / PDF for a person who will hand it to an AI agent: nothing the user ever said may go missing, every script runs from a clean unzip, and claims about what was viewed or checked are exact. Includes a fill-in handoff checklist template. | 193 |
| [`gravitas-thinking`](gravitas-thinking/) | A model-neutral working discipline for coding agents, adapted from Gravitas (MIT): six working agreements (ground before mutating, declared scope, fresh executed evidence, no blind retries, contract first, honest limits), a one-page checklist, worked examples, and paste-ready adapters for Gemini, Claude, ChatGPT, AGENTS.md agents and any chat model. | 199 |

Also: the one-page ship checklist [`docs/QA_CHECKLIST.md`](../docs/QA_CHECKLIST.md) and case studies in [`docs/case-studies/`](../docs/case-studies/) (first: [P041 Hotcoal Kitchen, the pizza built three times](../docs/case-studies/P041-hotcoal-kitchen.md)).

## Taste, product heroes and review (8 skills, added 2026-12-04/05)

Sujon, 4–5 Dec 2026: the owner's taste made explicit (his two reference designers, @ayzz.thedesigner for websites and @uidesignmahsa for app redesigns), plus review tooling so an agent can check its own output against that taste before shipping.

| Skill | What it teaches |
|---|---|
| [`product-hero-system`](product-hero-system/) | Build a product hero the ayzz way: one saturated colour per screen set by the product, giant condensed type behind the object, pill buttons, product travels while layout rearranges. The eleven patterns A–K as a build procedure with colour/type/motion rules and a checklist. |
| [`app-redesign-system`](app-redesign-system/) | Redesign a mobile app screen hierarchy-first: audit a screenshot, map what matters in order, rebuild with one primary action and card discipline, cover every state. 18 buildable screen patterns. |
| [`taste-skill`](taste-skill/) | tasteskill 2.5.1, the anti-slop frontend skill: plain copy in its own voice, one system, one section per screen, equal edges, real photos/product UI, a hero entrance and one or two dealt moments per page, with a checker and finish gate. |
| [`anti-ui-slop-uizze`](anti-ui-slop-uizze/) | The Beast anti-slop rule set: 20 countable tells (decorative gradients, glass everywhere, template heroes, filler copy, happy-path-only states) each with a count method and target, grep/palette checks, and before/after fixes wired to Beast components. |
| [`thinkui-references`](thinkui-references/) | Real reference research without paying: find, extract, log and use free/public references (award galleries, curated galleries, shipped-app screen libraries, Pinterest, app stores) and feed every find into the 552 breakdowns and taste profile. ThinkUI covered honestly as an optional paid shortcut. |
| [`emil-design-engineering`](emil-design-engineering/) | Emil Kowalski's design-engineering pack (vendored, MIT): 21 sub-skills on UI polish, animation decisions, layout-shift fixes, gestures, prototyping and taste. |
| [`figma-to-code-workflow`](figma-to-code-workflow/) | Zyqor Studio's Figma → code → motion-fix loop: export tokens and states, build guidance-checked, compare the running page against design + video reference frame by frame, fix motion deltas, pass the WORKFLOW gates. |
| [`vercel-web-design-guidelines`](vercel-web-design-guidelines/) | Review UI code against Vercel's Web Interface Guidelines: inlined top-20 checklist (keyboard/focus, forms, motion, content, state) plus the full bundled rules as authority. |

## Tools and techniques

| Skill | What it gives you |
|---|---|
| [`qa-harness`](qa-harness/) | One command that checks every page of a site at desktop and two phone sizes plus reduced motion: console errors, failed requests, horizontal overflow (and which element causes it), WebGL, broken links, screenshots, and a pass/fail report that ends in a verdict. |
| [`liquid-glass-ui`](liquid-glass-ui/) | A drop-in liquid-glass UI kit (nav pill, cards, buttons, segmented control, switch, slider, sheet, phone tab bar) with edge refraction, specular rim, hairline and fallbacks. Plain CSS + one small JS file. |
| [`unique-concepts`](unique-concepts/) | A method for concept ideas that do not look like templates: an idea matrix, constraint cards, category inversion, a filter, a brief to fill before code, a palette checker, and the seven mistakes Tab made building this library with the check that prevents each (`tools/preflight.mjs`). |
| [`web-security`](web-security/) | Build security into a site from the first file (secrets, headers, a CSP that works with three.js, forms and spam, third-party scripts, backends) plus `check.mjs`, a scanner for a folder or a live URL that exits 1 on anything HIGH. |
| [`backend-security-gate`](backend-security-gate/) | For apps with logins and an API: server-side authorisation checklist, audit phases, a scoped attack plan against your own local or staging app (account takeover, privilege escalation, object and function access), a verifier pass, a fix-and-retest loop, and `authz-matrix.mjs`, a free access-control matrix runner. Ideas from three open-source security tools, read but not run. |
| [`scroll-video-hero`](scroll-video-hero/) | The scroll-scrubbed video hero from the top of the Zyqor portfolio (idea from scroll-world by cyw, MIT): get a clip without AI renders, encode it for smooth scrubbing, desktop and phone cuts, a 4 KB engine, fallbacks, QA, and a working example. |
| [`model-optimisation-phone`](model-optimisation-phone/) | Turn one glTF/GLB into one optimised file that desktop and phone both load and that looks identical, then prove it with side-by-side renders. |

## Coming next
Deeper versions of the existing skills (more worked examples per tier), `scroll-world-real` (the full multi-scene flight without AI renders), `shader-starters`, `physics-interactions`, `motion-design-system`.

## How to get one
- Download the whole repo as a ZIP (green "Code" button, then "Download ZIP") and copy the skill folder you want, or
- `npx degit zyqorbusiness-lab/best-website-designer/skills/qa-harness my-qa` (any skill name works).
- Large example files are stored as numbered parts because of an upload limit. After downloading, run `node tools/join-parts.mjs` from the repo root once and they are rebuilt (checksums verified).

To use a skill with an AI coding agent, copy its folder into your agent's skills directory; `SKILL.md` has the name, description and when-to-use at the top.

Code in these folders is MIT (see each `LICENSE`). Third-party models, HDRIs, photos and fonts in the examples keep their own licences, listed in each skill's README.


## Nov 3 2026 — Motion Kit v5 (video skills)
reference-to-video 5.0.0 (EffectCraft text+effects pipeline `kit/ec_reel.py`, `zq_lib.jsx`, `zq_config.json` gradient presets, `qc_v5.py` gate, recipe 07 = ref 8 creator caption edit), video-editing-reels, effectcraft-compositing, motion-graphics-blender (3D objects only), sound-design (premium sfx), pinterest-reference-research (Pinterest first for everything). Hard rules: Pinterest first · no Blender text/effects · glow off · gradient keyword captions · no purple/blue AI look · premium backgrounds · licensed premium sfx.

## Nov 4 2026 — Motion Kit v5.3 (video skills)
reference-to-video 5.3.0 (restored the 27 prompts, recipes, ref notes, tick checklist, honesty rule; 10 filled 60 fps breakdowns in `kit/breakdowns/`; 168 music/b-roll/subject/sfx pin links in `kit/pins/` + every older pin reviewed; portability fixes tested from a clean unzip; `kit/RULES_COVERAGE.md` 49 rules), reference-frame-breakdown 1.1.0 (how much was actually viewed), pinterest-reference-research 3.1.0 (what "reviewed" means), and the new [`kit-packaging-and-handoff`](kit-packaging-and-handoff/) (never slim the rules, clean-unzip test, exact claims). No third-party media in the repo - lists are links.

## Designer-rules companions (added 2026-12-05)

| Skill | What it is |
|---|---|
| [client-design-process](client-design-process/) | Agency workflow, what to send the client at each stage, platform choice |
| [ui-polish-eight-mistakes](ui-polish-eight-mistakes/) | Eight design fixes, 60-30-10 versions, sizing numbers, pre-ship audit |
| [inspiration-and-practice-method](inspiration-and-practice-method/) | Where to find references and how to practise |
| [ai-design-first-build](ai-design-first-build/) | Design and motion in Figma first, then an AI assistant builds it |
| [figma-scroll-motion-recipes](figma-scroll-motion-recipes/) | Loader, footer wordmark and mask reveal prototypes in Figma |
| [site-audit-rate-and-redesign](site-audit-rate-and-redesign/) | Audit flags, rebuild order, case-study questions |
