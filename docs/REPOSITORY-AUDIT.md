# REPOSITORY-AUDIT.md

Independent audit of `zyqorbusiness-lab/Ultra-Web-Developer`, written by an agent that did not build it and does not fix it.
This file measures the repository; it does not describe the repository from the repository's own documentation.

- **Audited commit:** `8c6d618` (A236, the reference copy), `origin/main` at 17 Dec 2026 13:50 IST.
- **Audit branch:** `audit/2026-12-17`, cut from that commit. Nothing in this branch changes implementation.
- **Environment:** Linux, 1 core, 1.99 GB RAM, no GPU, Node 22.24.0, npm 10.9.9, system Chrome at `/usr/bin/google-chrome`, `playwright-core` installed with `--no-save` for the browser checks. Every number below was produced on this machine, on this commit, in this session.
- **Method:** read the source, then run it. A claim in a `.md` file is treated as a claim until a command or a file confirms it. Where a claim could not be checked here, this file says so.

---

## 1. What the repository is, measured

| Thing | Count measured | How | What the docs say |
|---|---|---|---|
| Agent skills | **43** | `ls skills \| grep -v README \| wc -l`; `npm run validate` prints `43/43 skills have SKILL.md` | 43 (README, AGENTS.md, package.json, skill.yaml) — agree |
| Reusable components | **16** | `ls components` minus `_shared`, `README.md`, `index.html`; validate prints `16 components checked` | 16 — agree |
| Modern-web guides | **215 files on disk, 214 in the search index** | `find guidance/.../guides -name '*.md'` = 215; `gen/guides.json` = 214 | "214 guides" — that is the index count, not the file count (R-08) |
| Guides covered by `legacy-scan` | **38 of 214** (17.8%; the tool rounds it to "~20%") | `node tools/guidance.mjs legacy-scan components` prints "38 qualified guides (~20%)" | not stated in README; stated by the tool itself |
| Test files | **111** (`tests/*.test.mjs`) | `ls tests/*.test.mjs \| wc -l` | no count claimed — correct to leave it out |
| Tests | **599 total, 559 pass, 0 fail, 40 skipped** | `npm test`, 52.5 s wall on 1 core | no count claimed — correct |
| Why 40 skip | every skip is a missing browser binary; all 40 are Playwright/Chromium skips | `grep '# SKIP'` over the suite log | CI installs the browser; a machine without it cannot pass `repo-gate` (documented) |
| GitHub workflows | **1 real** (`.github/workflows/ci.yml`), **1 stale copy** (`tools/ci.yml`) | `ls .github/workflows`; `diff` of the two | README calls `tools/ci.yml` "a reference copy of the workflow" — it is not (R-05) |
| Repo tooling | **18 `.mjs` + 1 `.sh` in `tools/`, 1,290 lines** | `ls tools/*.mjs \| wc -l`; `cat tools/*.mjs \| wc -l` | — |
| Skill scripts | **65** files under `skills/*/scripts/` | `ls skills/*/scripts/* \| wc -l` | — |
| Scripts named like checkers | **43** by name pattern (`*check*`, `*lint*`, `*gate*`, `validate`, `*audit*`, `*score*`, `*scan*`, `*probe*`, `consistency`) | `find … \| wc -l` | — |
| HTML pages | **262** | `find . -name '*.html' \| wc -l` | — |
| Markdown files | **619** total; **302** outside `guidance/` and `docs/court/` | `find . -name '*.md' \| wc -l` | — |
| npm package | **1,124 files, 13,168,688 B (13.2 MB)** | `npm pack --dry-run --json` | "1,124 files as a 13.2 MB tarball" — agree, exactly |
| Vendored three.js | r187 in `vendor/three` | matches the 0.187.0 pin in `measure-bundle.mjs` | agree |

**Local command results on this commit**

| Command | Result |
|---|---|
| `npm run validate` | `validate: PASS` (43 skills, 16 components, 215/214 guides, 594 markdown links, route lint, credit gate) |
| `npm test` | 599 tests, 559 pass, **0 fail**, 40 skipped (browser absent) |
| `node tools/ship-gate.mjs showcase/neel --tier normal --static-only` | `GATE: INCOMPLETE 3` — receipts, SEO, copy, tier, security and label-floor all PASS; a11y/QA/parity NOTRUN, exactly as documented |
| `node tools/guidance.mjs search "modal dialog"` | 10 results |
| `node tools/guidance.mjs legacy-scan components` | 0 findings from 38 qualified guides |
| `node bin/ultra.mjs list` / `doctor` | 43 skills listed; every installed skill reported `clean` |
| `node tools/measure-bundle.mjs` | raw 570,829 B, **gzip-6 156,761 B**, "within" the ADVANCED 250 KB budget — reproduces the number quoted at `skills/premium-tiers-normal-advanced-premium/SKILL.md:162` byte for byte |
| `node tools/audit.mjs showcase/neel` | see §2 and §7 |
| `node skills/accessibility-and-reduced-motion/scripts/a11y-check.mjs showcase/neel` | `VERDICT: PASS`, 0 fail 0 warn at 1440 / 390 / reduced motion (with `PLAYWRIGHT` and `CHROME` set) |

The measurement discipline in this repo is real, not decorative: the bundle number, the package size and the guide count all reproduce on a 1-core box.

---

## 2. What each checker actually reads, and whether it gates

The question asked of every row: **does this prove the thing it is named for, or only the record of it?** Gate column: `ship` = `tools/ship-gate.mjs` on a site folder, `repo` = `npm run validate` / `npm test` / `repo-gate`, `none` = nothing runs it automatically.

| Checker | What it reads | Gate | Proves |
|---|---|---|---|
| `tools/validate.mjs` | files on disk: SKILL.md presence, component files, guidance build id, every relative markdown link, credit files, route lint | repo (CI + repo-gate) | the files exist and link; not that their content is right |
| `tools/repo-gate.mjs` | git tree key → build-llms, validate, 10 test shards, claim check; a **skipped** test fails it | repo, **local pre-push only** (not CI) | the tree passes everything on this machine |
| `tools/ship-gate.mjs` | runs 7 checkers + receipts + label-floor; exit 0/1/3 | ship | the checks it names ran and passed — not that its list is complete (R-02) |
| `tools/read-receipt.mjs` | sha256 of each route skill's **SKILL.md** only, plus a printed ACK code | ship (first check) | the file was printed and handled; not understood, and not the skill's scripts (R-15) |
| `tools/changelog-claim.mjs` | `git diff` paths vs new CHANGELOG bullets | repo (repo-gate + CI) | a bullet names the paths that changed; not that the explanation is true (documented in AGENTS.md) |
| `tools/label-floor.mjs` | runs `slop-check --json`, keeps **only** `rule === 'tiny-text'`, reads `SPEC.md` acceptances | ship | one of slop-check's 38 rules (R-02) |
| `tools/audit.mjs` | runs copy-lint, slop-check, seo-check, tier-check, web-security, finish-check; ranks FAIL before WARN | **none** | a merged view; nothing gates on it |
| `skills/seo-and-meta/scripts/seo-check.mjs` | the HTML: lang, charset, viewport, title, description, one h1, canonical, OG/Twitter, JSON-LD, alt; site-level robots.txt and sitemap.xml whose `<loc>` resolve to files | ship | the page's own markup and files — verified on a fixture: 7 errors on a page with no title, description, lang or alt |
| `skills/taste-skill/scripts/copy-lint.mjs` | the words a visitor reads (skips scripts, styles, svg, code, template, aria-hidden, UI mocks) | ship | copy tells — verified: AI mention, award claim, em dash and proof figure all fire |
| `skills/premium-tiers.../scripts/tier-check.mjs` | HTML+CSS text: assets by type and weight, feature detection, banned hex list, pure black/white, em dash | ship | tier fit and literal red flags — verified: banned hex, pure white and em dash fire |
| `skills/web-security/check.mjs` | files: secret patterns (AWS, Stripe, GitHub, Slack, OpenAI keys, password-in-URL, `.env`), headers config, CSP, localStorage secrets | ship | HIGH findings only; **MEDIUM does not fail** (R-07) |
| `skills/accessibility-and-reduced-motion/scripts/a11y-check.mjs` | a real browser at 1440x900 and 390x844 plus a reduced-motion pass: contrast, alt, accessible names, labels, heading order, landmarks, lang, tap targets, focus visibility, zoom, infinite animation under reduced motion | ship (browser) | the rendered page — verified: 5 FAILs on a fixture (lang, main, alt, label, h1 to h3) |
| `skills/qa-harness/qa.mjs` | a real browser at 1440x900, 390x844, 360x740 and reduced motion (plus `nowebgl` on request): console errors, failed requests, overflow, screenshots | ship (browser) | the rendered page at four profiles |
| `tools/parity-site.mjs` → `parity-check.mjs` | 10 viewports over loopback: overflow, console and resource errors, text under 12px, targets under 44px, inputs under 16px | ship (browser) | the rendered page across ten sizes |
| `tools/finish-check.mjs` | HTML/CSS text: img without dimensions, clipped or truncated text, 100vh without svh/dvh | **no** — all WARN, never gates | edge risks, by design |
| `skills/pre-launch-checks/scripts/harden-check.mjs` | HTML/CSS: long-text protection, form states, RTL, script-only content | **none** (its skill says a FAIL blocks a launch; `route.mjs` never names it) | hardening gaps, and whether the launch rule was applied at all (R-13) |
| `skills/anti-ui-slop/scripts/slop-check.mjs` | declared HTML/CSS: 38 rules (see `--rules`) | **none** except tiny-text via label-floor | static slop tells — verified: 1 FAIL + 5 WARN on a fixture |
| `skills/taste-skill/scripts/consistency.mjs` | a **real browser**, one page at a time, sweeping widths; ~11,560 lines, the largest checker in the repo | **none** (3 test files exercise it on fixtures) | rendered faults, including a link to `#` |
| `skills/taste-skill/scripts/gate.mjs` | Stop-hook: blocks an armed build from ending with open FAILs from consistency and copy-lint | none unless the runtime honours the hook | the agent could not stop; not that the page is good |
| `skills/performance.../scripts/budget-check.mjs` | a real browser with throttling: bytes by type, LCP, time-to-content, CLS, long tasks, fps during a scroll | **none** in the gate; the route's step 14 gate requires it | measured performance against tier budgets, when someone runs it (R-13) |
| `skills/performance.../scripts/vendor-size.mjs` | file bytes, gzip-6 | **none** | the unit the tier table uses |
| `tools/measure-bundle.mjs` | an esbuild bundle of the real vendor stack | none (manual) | the one quoted bundle number — reproduces exactly |
| `tools/product-check.mjs` | a filled `PRODUCT.md` against the template's own headings | **none** | the brief exists and is filled |
| `skills/build-spec.../spec-lint.mjs` | a `SPEC.md` | **none** (WORKFLOW Phase 3 tells you to run it) | the spec is complete enough to build |
| `tools/critique-score.mjs` | a scorecard JSON against `docs/critique-rubric.md` | none | the score adds up and clears the bar |
| `skills/backend-security-gate/scripts/authz-matrix.mjs` | your own loopback app, every route as every actor | none (refuses non-loopback) | status codes match expectations on a local copy |
| `skills/asset-sources.../licence-probe.mjs` | Wikimedia, Poly Haven and ambientCG APIs | none | the licence a source's own API reports |
| `skills/colour-systems/scripts/palette.mjs` | OKLCH maths plus WCAG ratios | none (WORKFLOW Phase 4) | contrast of the palette, not of the page |
| `tools/credits-check.mjs` | every asset file vs `<asset>.credit.json` on an allow-list | repo (validate) | a credit file exists and its licence is allowed; not that the page shows the credit (documented) |
| `tools/build-llms.mjs --check` | `llms.txt` and `llms-full.txt` freshness | repo (tests) | the index is regenerated |

**Concentration of risk.** Of the 43 checker-named scripts, **7 gate a shipping site** (seo, copy-lint, tier, web-security, a11y, qa, parity) plus label-floor's single slop rule. Everything that catches *design* slop (slop-check's other 37 rules, consistency.mjs, harden-check, finish-check, budget-check) runs either not at all, only against fixtures in `npm test`, or only where a route step asks for it in prose. That is the biggest structural fact about this repo's quality system. `docs/ENFORCEMENT.md` states it honestly; `AGENTS.md` — the file a builder reads first — says only that `npm run ship-gate` must end `GATE: PASS`.

---

## 3. Documentation against implementation

Verified disagreements, in the register's numbering:

- **R-02** `slop-check` has 38 rules; the ship gate enforces 1. README and AGENTS.md sell anti-slop as the differentiator.
- **R-05** `tools/ci.yml` is an older workflow, not a copy of the live one. It lacks the showcase ship-gate step entirely.
- **R-08** README says "214 modern-web guides"; 215 files exist and one (`guides/built-in-ai/prompt-api.md`) is in no index, so `guidance search` cannot return it by id.
- **R-07** `web-security` prints `-> PASS` with a MEDIUM finding ("No security headers config found"), so a site with no CSP or HSTS passes the gate.
- **R-10** `docs/ENFORCEMENT.md`'s route-cost table (measured 9 Dec) is stale: it says 1,551 / 5,350 / 6,003 lines; measured today 1,514 / 5,279 / 5,923 (advanced 361,834 characters, premium 410,329).
- **R-11** The animation rule and the pill-button rule are not in `docs/ENFORCEMENT.md`'s enforced/not-enforced map at all, although they are the two rules that decide what a build looks like.

**Claims I checked that hold** (a register of only faults is not an audit):

- "1,124 files as a 13.2 MB tarball" — exact.
- "`npm run validate` and `npm test` pass" — pass, 0 failures.
- "the gate can never PASS with `--static-only`" — INCOMPLETE 3, as documented.
- "receipts are a speed bump, not proof" — the code says so and behaves that way.
- "`changelog-claim` cannot read whether the explanation is true" — true, and AGENTS.md says so.
- "the ADVANCED stack is 156,761 B gzip-6 within 250 KB" — reproduces byte for byte.
- "`legacy-scan` covers about 20% of the corpus" — 38 of 214.
- "no paid dependencies" — `package.json` has none; the React example installs its own.
- The QA checklist tells the builder to write "emulated only" when no real phone was used, so the directive's section 8 requirement is already in the repo.

---

## 4. Documented commands, run as written

| Command from the docs | Result |
|---|---|
| `npm run validate` / `npm test` | pass |
| `npm run guidance -- search "modal dialog"` / `retrieve "dialog,animate-to-from-top-layer"` | work; retrieve writes to `/tmp` and prints a path (upstream behaviour) |
| `npm run guidance -- legacy-scan components` | works |
| `node skills/premium-website-playbook/scripts/route.mjs --tier premium` | works |
| `npm run read-receipt -- <site> --route --tier normal` | works (the site folder must exist) |
| `npm run ship-gate -- <site> --tier t` | works; needs receipts and a browser for a PASS |
| `node tools/audit.mjs <site>` | works |
| `node skills/qa-harness/qa.mjs <folder>` | works only with a Playwright browser installed; skips with a message otherwise (documented) |
| `node skills/.../a11y-check.mjs <folder>` | needs `npm i -D playwright`, or `PLAYWRIGHT=` plus `CHROME=`; exits 2 with a clear message when neither is present (correct) |
| `npx ultra-web-developer list`, `install`, `doctor` | work from the local package; `doctor` reports every skill clean |
| `node tools/measure-bundle.mjs` | works after `npm i --no-save esbuild three@0.187.0`, as documented |
| `bash tools/push.sh` | **cannot run correctly in this environment**: `GIT_CONFIG_PARAMETERS` forces `core.hooksPath=/dev/null`, which the script detects and warns about but cannot repair. Documented in AGENTS.md, and still a trap for any sandbox that sets that variable. |

No documented command failed silently.

---

## 5. The three rule conflicts the directive names (section 3)

**A. Animation.** `docs/owner-rules.md:90` — "**Every element animates**: buttons, cards, links, nav, section transitions, scroll, hover, load". `docs/quality-gate.md:81-82` — "Motion budget is declared before building: motion lives in **ONE loud layer** (the scroll system OR the content/demo itself); every other layer stays calm." `owner-rules.md:4` says the owner "outranks every other instruction in this repo", so an agent reading both is told to animate everything and to keep exactly one loud layer. Both are normative; neither cites the other. This is R-01 and it comes first because every motion decision downstream inherits it.

**B. Universal design restrictions.** `docs/quality-gate.md:52` — "One saturated colour per screen" (a checklist item that fails a build). `:67` — "**Pill buttons everywhere**; one primary action per screen". `:69-70` — "floating glass cards have hairline borders…". `docs/owner-rules.md:35` lists "floating glass cards, stat chips, bento sections, pill buttons, one saturated colour per screen" as the studio's combined taste. The gate turns taste into pass/fail, so a square-buttoned, two-colour page cannot pass the strictest rule in the repo even when it is the right design. R-03.

**C. Reference fidelity.** `docs/quality-gate.md:20-27` already requires the classification: "classify its salient elements: taken, adapted with the reason named… or dropped with the reason named. A difference with no cited reason is a defect to fix, not a choice." Section 3C is therefore mostly implemented as prose. What is missing is an artifact and a check: `docs/templates/` holds only `PRODUCT.md`, `spec-lint.mjs` does not read a reference table, and the only build carrying the classification is `showcase/neel/SPEC.md:23`. Nothing fails when a build ships without it. R-04.

---

## 6. What I read fully, what I sampled, what I could not check

**Read in full:** `AGENTS.md`, `WORKFLOW.md`, `README.md`, `docs/ENFORCEMENT.md`, `docs/owner-rules.md`, `docs/quality-gate.md`, `docs/QA_CHECKLIST.md`, `package.json`, `skill.yaml`, both CI files, and the source of `ship-gate.mjs`, `repo-gate.mjs`, `validate.mjs`, `audit.mjs`, `label-floor.mjs`, `read-receipt.mjs`, `changelog-claim.mjs`; the header contract of every other checker in §2; all 38 slop rules via `--rules`; the frontmatter of the four reference-research skills; the component inventory and `preloader.js`.

**Sampled, not read in full:** the 43 `SKILL.md` bodies (line counts and frontmatter only; 5,923 lines on the premium route is more than one pass can honestly read), the 214 vendored guides (counts and CLI behaviour only), `docs/court/` (history, skipped), `skills/taste-skill/assets/` (143 effect, moment and UI modules, not read), the three showcase builds (run through the checkers, not read line by line), `consistency.mjs` (11,560 lines; header and behaviour only).

**Could not check, and why:**

- **CI results.** No access to the Actions tab from this audit, and the directive's "no fake test results" applies to me too: every result here is a local result. The court's CI claims (4026ccb and 1f8d896 green) are unverified by me.
- **The 40 browser tests.** Playwright's own Chromium is not installed here; I ran `a11y-check` and the static checkers through `playwright-core` plus system Chrome instead. The 40 skipped tests are unverified, not failed.
- **Real-device behaviour** (Android Chrome, iOS Safari), screen readers, WebGPU and GPU-bound rendering: this box has 1 core and no GPU. A smoothness or rendering claim that needs more than that is not verified by this audit.
- **Network-dependent scripts** (`award-refs.mjs collect`, `licence-probe.mjs`, `teardown.mjs`): not run, so their parsers are unverified against live pages.
- **Blender and ffmpeg pipelines** (`skills/motion-graphics-blender`, `skills/reference-to-video`): not run; neither tool exists in this environment.

---

## 7. Where this repo is stronger than its documentation claims

Worth recording, so the repair plan does not flatten what works:

- The gates are honest about their own limits in their source. `push.sh` says a gate log proves a file said PASS. `read-receipt.mjs` says a receipt is a speed bump. `changelog-claim.mjs` says the explanation is unread. That self-awareness is rarer than the checks themselves.
- `repo-gate` treats a **skipped** test as a failure, and keys its ledger to a tree hash that includes untracked files. Both are the right shape.
- `ship-gate` separates FAIL from INCOMPLETE and exits 3 for the latter, so "a check did not run" can never read as a pass.
- The static checkers survived deliberate probes. One fixture page raised 7 SEO errors, 3 copy FAILs, 3 tier red flags, 6 slop findings, 5 a11y FAILs and 2 finish warnings. They are not decorative.
- Every component carries a credit file and reduced-motion handling; 15 of 16 expose a `destroy()` that removes listeners and cancels frames (the 16th, the preloader, is a one-shot overlay that removes itself and clears its own timer, so it has nothing to tear down).
