# Ultra Web Developer (Beast quality toolkit)

MIT licensed. Free. Static files plus Node scripts, no paid services. Built by [Zyqor Studio](https://github.com/zyqorbusiness-lab). The "Beast" in the name is the quality rule the whole repo is built around: structure, colour theory, UI/UX and animation come first, and a site is not done until it passes the quality gate ([docs/quality-gate.md](docs/quality-gate.md)). Sister repos: [beast-website-builder](https://github.com/zyqorbusiness-lab/beast-website-builder) and [beast-reverse-video-editor](https://github.com/zyqorbusiness-lab/beast-reverse-video-editor).

**AI agent? Start at [START-HERE.md](START-HERE.md).**

![Humdinger H-1 pocket groovebox, a showcase build made with this toolkit](showcase/humdinger/og.jpg)

*Built with this toolkit: [Humdinger](showcase/humdinger/index.html) (three.js pocket groovebox), [Neel](showcase/neel/index.html) (ink house, SVG bottle, scrolling chapters) and [Tidepool](showcase/tidepool/index.html) (tide clock, one accent). Open any `index.html`, or serve the folder.*

*Also known as:* Ultra Web Developer, Ultra-Web-Developer, an AI web design skill pack, agent skills for Claude Code, Codex and Cursor, a free website builder toolkit, premium and award-level (Awwwards-style) web design, anti-AI-slop design rules, Framer Motion and GSAP animation, UI component library, website QA and security checklist.

One free toolkit for designing and building premium websites with an AI coding
agent: **39 skills** that teach the craft (design, build and tool skills), **20 production UI
components** you can drop in, **214 modern-web guides with a search
CLI** that keep the code current, and a **workflow** that ties them together
with an evidence gate before anything ships.

It combines two repos that were never competitors:

| Layer | From | What it gives you |
|---|---|---|
| Design brain | [best-website-designer](https://github.com/zyqorbusiness-lab/best-website-designer) (Zyqor Studio, MIT) | How to make a site look and feel hand-made and premium: idea, colour, type, layout, motion, 3D, phone parity, copy, QA. |
| Technical guardrail | [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) (Google Chrome + Edge + Firefox + MDN stewards, Apache-2.0) | What the platform can do today: search 214 use-case guides (280 indexed platform features) and scan code for legacy patterns before you write UI. |
| Build loop | this repo (+ [Gravitas](https://github.com/udaysharmadev/Gravitas) invariants, adapted in [skills/gravitas-thinking](skills/gravitas-thinking/)) | How to run the two together: brief → design → guidance-checked build → measured QA → evidence-based ship. See [WORKFLOW.md](WORKFLOW.md). |

No paid dependencies. Static files, Node >= 22 scripts, self-hosted assets.

## CLI

The repo doubles as an npm package (`ultra-web-developer`), and the two are not the same artifact. The distribution contract, verified against the live registry on 19 December 2026:

| Surface | What you get | What you do not get |
|---|---|---|
| This GitHub repo (clone) | Everything: the 39 skills, the 20 components, the vendored `guidance/`, `docs/`, `tools/`, `tests/` and `showcase/` | Nothing is held back; this is the source of truth |
| npm `ultra-web-developer@2.0.1` (what `npx` installs today) | The 43 skills as they stood at that release (published 10 December 2026, still carrying `reference-frame-breakdown` as a skill, without `app-redesign-system` and `client-delivery-kit`) plus the `ultra` CLI | The components, the vendored guidance, the docs and the current tree's skills; its registry description still says "43 skills + 16 reusable components + vendored Modern Web Guidance", and the components and guidance were never in the tarball |
| A pack of this tree (`package.json` says 2.1.0, unpublished) | The 39 current skills plus the `ultra` CLI | The same repo-only layers as above; 2.1.0 is release preparation in the tree, not a published version, and publishing it needs a separate maintainer go-ahead |

Vendoring a skill means copying its folder into your project (`ultra install`, or `tools/skills-add.mjs` from a clone) and letting `ultra doctor` report drift against the package copy; the vendored Modern Web Guidance in `guidance/` is repo-only and is never installed by the CLI. The package carries a small zero-dependency CLI (Node 22+) that puts the skills into any project:

```bash
npx ultra-web-developer list                                # every skill, with its one-line description
npx ultra-web-developer install threejs-3d-premium --to .   # copy one skill into ./skills/
npx ultra-web-developer install --all --to .                # copy all skills
npx ultra-web-developer doctor --to .                       # flag drifted, missing, extra or unknown files
```

`install` refuses to overwrite without `--force`. `doctor` compares every installed skill against the package's own copy (missing, extra and changed files) and exits non-zero on any mismatch. A pack of this tree ships 1,137 files as a 13.2 MB tarball (the skills carry tested example assets; tests/pack-readme.test.mjs recomputes these two numbers from `npm pack --dry-run --json`, and tests/pack-integrity.test.mjs pins what may and may not be inside). That count describes this tree's pack, not the published 2.0.1 tarball, which the registry records at 1,124 files. The root favicon and the Blender podium test render are the studio's own brand assets, all rights reserved, and stay in the GitHub repo only; so do the `reference-frame-breakdown`, `kit-packaging-and-handoff`, `landing-page-structure` `asset-sources-and-licence-check` `award-winning-reference-research` and `vercel-web-design-guidelines` redirect stubs, so the skill folders in the pack are exactly the 39 skills, with no stub counted or shipped.

## Quickstart

```bash
git clone https://github.com/zyqorbusiness-lab/Ultra-Web-Developer.git
cd Ultra-Web-Developer

# 1. The design route for the site you are about to build
node skills/premium-website-playbook/scripts/route.mjs --tier premium

# 2. Before writing any UI code, check the modern pattern for it
npm run guidance -- search "modal dialog"
npm run guidance -- retrieve "dialog"

# 3. After building, scan for legacy patterns
npm run guidance -- legacy-scan path/to/your/site

# 4. Repo self-check + smoke tests
npm run validate
npm test
```

Telemetry note: the upstream guidance CLI collects anonymous usage data unless
opted out. `npm run guidance` sets `DISABLE_TELEMETRY=1` for you; running the
CLI directly does not. Details in [guidance/VENDORED.json](guidance/VENDORED.json).
Third-party Google guidance, vendored unmodified, pattern-scanned for house-rule conflicts, not read in full; see the overrides in [docs/INTEGRATION.md](docs/INTEGRATION.md).

## Tech stack

- **Language and runtime:** plain HTML, CSS and JavaScript for components and builds; Node.js 22 or newer (ES modules) for every script. No framework and no build step for the static components.
- **Animation and 3D (vendored locally in `vendor/`):** GSAP with ScrollTrigger, Lenis smooth scroll, three.js.
- **React:** one starter, [examples/react-framer-motion/](examples/react-framer-motion/README.md), uses framer-motion, installed by that example's own `npm install`. The repo root has no runtime dependencies; static builds stay dependency-free. Its only devDependencies are TypeScript and @types/node, for the dev-only type check over `tools/` and `bin/` (`npm run typecheck`, R-17 in [docs/ISSUE-REGISTER.md](docs/ISSUE-REGISTER.md)), and the package's files list does not carry them.
- **Checks:** `tools/validate.mjs`, `node:test` tests (`npm test`), and the QA harness in [skills/qa-harness/](skills/qa-harness/SKILL.md), which drives a browser through Playwright.
- **Guidance:** Google's Modern Web Guidance, vendored in `guidance/` (Apache-2.0).

## Demo and screenshots

There is no hosted demo. Run the component demos locally: `npx serve components`, then open a component folder. The repo's own screenshots live in [docs/](docs/README.md); the award-site screenshots under `docs/featured-site-coverage/` are credited third-party studies, not this toolkit's output.

## What's inside

- **[skills/](skills/README.md)** - 39 self-contained skills. Each skill is a folder
  an agent (or a person) can read: `SKILL.md` with rules, numbers and reasons,
  runnable scripts, a working example and a pre-ship checklist. Start with
  [premium-website-playbook](skills/premium-website-playbook/) - it names the
  skill and the gate for every step from brief to deploy. New here as a coding
  agent? [AGENTS.md](AGENTS.md) is your entry point, and
  [gravitas-thinking](skills/gravitas-thinking/) carries the working
  discipline: six agreements, planning depth, the verification order.
- **[components/](components/README.md)** - 20 reusable UI components
  (magnetic button, colourway morph, cursor follower, exploded callouts,
  footer wordmark, giant type hero, image trail, marquee, mega menu,
  orbit fan, page transition, preloader, quote carousel, split text,
  sticky story, travelling product, bento feature grid, floating glass cards, bottom nav, stat chips row). Plain
  HTML/CSS/JS, no framework, no build step; keyboard and touch support,
  reduced-motion handling, own README and credits each. Self-contained: shared
  fonts, and demo assets live in `components/_shared/`.
- **[guidance/](guidance/)** - Modern Web Guidance vendored from npm v1.0.4
  (content build 2026_12_03-43a3eefc): the `search` / `retrieve` /
  `legacy-scan` CLI and 214 guides across CSS, forms, performance,
  accessibility, UI components, security and more. Update with
  `npm run update-guidance`.
- **[docs/](docs/)** - design rules, the QA checklist, the skills source map,
  a teardown study of award-winning sites, motion references, a full case
  study, and [INTEGRATION.md](docs/INTEGRATION.md): which guidance guides to
  query at each step of each design skill.
- **[tools/](tools/)** - `validate.mjs` (repo self-check), `guidance.mjs`
  (telemetry-opted-out CLI wrapper), `update-guidance.mjs` (upstream refresh),
  plus the original toolkit: `credits-check.mjs` (credit gate over every
  asset), `credits-build.mjs`.
- **[tests/](tests/)** - dependency-free `node:test` smoke tests plus
  regression tests for the router's `--step` modes and the qa-harness
  collision check (the collision tests use the harness's own browser and skip
  with a message when it is not installed; they run wherever
  the browser is installed, and the CI workflow installs it).
- **CI status:** the workflow is at [.github/workflows/ci.yml](.github/workflows/ci.yml). Check the repo's Actions tab for the real result of the latest run; local results come from `npm run validate` and `npm test` (the exact commands are in [AGENTS.md](AGENTS.md) and [WORKFLOW.md](WORKFLOW.md)).
  There is no second copy of the workflow in this repo: a copy drifts, so `tools/ci.yml` is only a pointer to the live workflow, not a copy of it (R-05; an earlier line here claimed an A299 deletion that never landed on main, and that claim was wrong).

## The method in one paragraph

Design decisions come from the skills; implementation decisions get checked
against the guidance CLI *before* the code is written; nothing ships until the
QA gates pass and the evidence exists. "It works" means a measured page at
1440 / 390 / 360 px with zero console errors, a clean legacy-scan, passing
budget / accessibility / SEO / copy / credits scripts, and a record of what
was *not* tested. The full loop: [WORKFLOW.md](WORKFLOW.md).

## Honest scope

- The 20 component demos are self-contained, with shared fonts and demo
  assets in `_shared/`; run them locally with any static server
  (`npx serve components`).
- This repo is the **toolkit**. The owner's portfolio website lives in its own repo,
  [zyqor-portfolio](https://github.com/zyqorbusiness-lab/zyqor-portfolio), and is not part of this one.
  The skills originate from [best-website-designer](https://github.com/zyqorbusiness-lab/best-website-designer).
- Skills teach and scripts check; no tool guarantees an award-winning site.
  The skills' own claim is narrower: every shipped example passed its QA
  harness at three viewport sizes with zero console errors.

## Contributing, issues and questions

- Found a bug, a broken link or a wrong rule? Open an [issue](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/issues).
- Questions, ideas and show-and-tell go in [Discussions](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/discussions).
- Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md). Security reports: [SECURITY.md](SECURITY.md).
- Before a pull request run `npm run validate` and `npm test`; both must pass. Every added asset needs a `.credit.json` (see [AGENTS.md](AGENTS.md)).

## Credits and licence

Original work is MIT, (c) 2026 Sujon Hoque (Zyqor Studio) - see [LICENSE](LICENSE). Exception, all rights reserved: the Z favicon and the Blender podium test render (listed in LICENSE).
Third-party work keeps its own licence: Modern Web Guidance is Apache-2.0
(Google LLC and stewards), three.js is MIT, fonts are SIL OFL 1.1, HDRI/model
assets are CC0. Full attribution in [NOTICE](NOTICE) and [CREDITS.md](CREDITS.md).
This is an independent bundle; no upstream project endorses it.
