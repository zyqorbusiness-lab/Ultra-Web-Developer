# ISSUE-REGISTER.md

One entry per issue found by the independent audit of `8c6d618` on 17 Dec 2026. Every entry carries a location, the actual problem, why it matters, a severity, a proposed correction and a verification method. Nothing here is a suggestion to rewrite the repo; each entry is a defect or a gap that a reader can confirm with the command in its last line.

**Severity, defined once, so the labels mean something:**

- **Critical** — a shipped site can be called done while a rule the repo promises is broken. (None found. The gate cannot PASS without running its own checks, and no checker was found that passes something it should fail outright.)
- **High** — two normative rules contradict each other, or the repo's headline promise is not enforced by anything that runs at ship time.
- **Medium** — a real gap, drift or duplication that can produce a wrong result or a misleading record.
- **Low** — stale text, a discoverability gap, a duplicated surface, a limit that is stated but easy to miss.
- **Info** — a measured fact or a decision the owner has to make; not a defect.

Statuses were all **OPEN** when the audit was written, because the audit changed no implementation. On
`repair/2026-12-17` the builder has since closed R-02; its entry carries the resolution and the evidence, and the rest
are still OPEN.

Totals: **19 issues — 0 critical, 3 high, 6 medium, 7 low, 3 info.**

---

## R-01 — The animation rule contradicts itself across two normative files

- **Severity:** High
- **Location:** `docs/owner-rules.md:90` and `docs/quality-gate.md:81-82`
- **Problem:** `owner-rules.md` says "Every element animates: buttons, cards, links, nav, section transitions, scroll, hover, load". `quality-gate.md` says "Motion budget is declared before building: motion lives in ONE loud layer (the scroll system OR the content/demo itself); every other layer stays calm." `owner-rules.md:4` adds that "The owner outranks every other instruction in this repo", so the first rule wins by the repo's own precedence — which makes the quality gate's motion item unpassable, because a page where every element animates has more than one loud layer by definition.
- **Why it matters:** every build decision about motion inherits this. An agent that reads both files has to choose which normative rule to break, and the choice is invisible in the build report. It is also the conflict the owner named first in his directive (section 3A), so a repair that does not settle it will be re-litigated.
- **Proposed correction:** state the resolved rule once, in `quality-gate.md`, in the owner's terms: every *interactive* element gets feedback (hover, press, focus), one dominant motion system per scene unless a deliberate composition needs more, and continuous ambient motion is never required of an element that does not earn it. Then replace `owner-rules.md:90` with that sentence plus a pointer to the quality gate, and keep the owner's original wording in the CHANGELOG bullet, not in two live rule files.
- **Verification:** `grep -n "Every element animates" docs/` returns nothing; the resolved rule appears once; `npm run validate` and `npm test` pass; a test asserts that no two files under `docs/` both contain a motion-budget instruction (or that one cites the other by path).

- **Resolution (17 Dec 2026, `repair/2026-12-17`):** `docs/quality-gate.md` section 4 is the one authority and states the resolved policy in eight parts (feedback on every interactive element, continuous animation not required, motion has a job, one dominant layer as the default with more coordinated layers allowed, no unnecessary simultaneous movement, reduced motion without losing function, a declared motion budget, creative freedom kept). `docs/owner-rules.md` section 12 keeps the owner's intent, names the quality gate as the file that holds the rule, and deliberately does not restate it. `tests/policy-conflicts.test.mjs` fails if the phrase returns anywhere in `docs/`, if the policy appears in more than one file, or if any of the eight parts stops being stated.
- **Status: FIXED.** Evidence: `node --test tests/policy-conflicts.test.mjs` gives 5 tests, 5 pass; `grep -rn "Every element animates" docs/` returns nothing.

## R-02 — slop-check has 38 rules; the ship gate enforces one of them

- **Severity:** High
- **Location:** `tools/ship-gate.mjs:59-65` (the checker list) and `tools/label-floor.mjs:41` (`filter((x) => x.rule === 'tiny-text')`)
- **Problem:** `ship-gate` runs seo-check, copy-lint, tier-check, web-security, a11y-check, qa-harness, parity-check and label-floor. `slop-check` is not among them. The only slop rule that reaches a shipping site is `tiny-text`, promoted by label-floor. The other 37 rules — including the three that ship as FAIL (`all-caps-body`, `blinking`, `autoplay-media`) and the ones the repo's own anti-slop skill is named for (`transition-all`, `purple-blue-gradient`, `three-equal-cards`, `emoji-icons`, `uniform-radius`) — never run at ship time. `tools/audit.mjs` does run the full checker, but nothing calls `audit.mjs` either.
- **Why it matters:** README sells "anti-AI-slop design rules" as one of the toolkit's differentiators, and `AGENTS.md` tells the builder that `GATE: PASS` means the site is done. A page with `<video autoplay>` and `transition: all` on every control can reach `GATE: PASS`. This is the record-versus-thing failure the repo itself warns about, at the level of the whole skill.
- **Proposed correction:** add `slop-check` to the gate's checker list and let its own exit code decide (it already exits 1 on any FAIL and 0 with WARNs). Keep label-floor as the promotion of `tiny-text` from WARN to FAIL. If the WARNs are judged too noisy to gate, gate the FAIL rules only and say so in `docs/ENFORCEMENT.md`.
- **Verification:** build a fixture page with `<video autoplay>` and `transition: all`; `node tools/ship-gate.mjs <fixture> --tier normal` must end `GATE: FAIL`; `npm test` still passes; `docs/ENFORCEMENT.md` names slop-check in the ship-gate list.

- **Resolution (17 Dec 2026, `repair/2026-12-17`):** `slop-check` is now in the gate's checker list (`tools/ship-gate.mjs:65`, after `tier-check`). **What the gate does with WARNs:** it blocks on the FAIL rules only, because that is the exit code slop-check already returns (1 on a FAIL, 0 with only WARNs). A WARN appears in the gate's detail line and in `tools/audit.mjs` and does not block a site. The reason for choosing this over gating all 38 rules: gating WARNs would fail pages this repo ships today, and a taste WARN is not what `docs/owner-rules.md` asks the gate to enforce. `docs/ENFORCEMENT.md` now says this in its own words and names slop-check in the ship-gate list.
- **Showcase impact, measured:** `slop-check` run on each showcase folder after the change: humdinger PASS (0 fail, 0 warn; 4 files on the court's recount, 5 on the first reading, verdict and both counts unchanged), neel PASS (0 fail, 0 warn, 2 files), tidepool PASS (0 fail, 0 warn, 2 files). No showcase changes verdict, so no threshold was touched.
- **Status: FIXED.** Evidence: `tests/ship-gate.test.mjs` tests 9 and 10 - a page with `<video autoplay>` and `transition: all` ends `GATE: FAIL` with the `slop-check` line naming `autoplay-media` and read-receipts still PASS, and the same page with the video muted and a real easing curve keeps the `slop-check` line PASS with the verdict INCOMPLETE (static-only). `npm test` green on the same commit.

## R-03 — Taste is written as a universal restriction and enforced as pass/fail

- **Severity:** High
- **Location:** `docs/quality-gate.md:52` ("One saturated colour per screen"), `:67` ("Pill buttons everywhere"), `:69-70` (floating glass cards), `docs/owner-rules.md:35`
- **Problem:** the strictest gate in the repo turns three stylistic preferences into checklist items a build fails on: exactly one saturated colour per screen, pill buttons everywhere, glass cards with a specific treatment. `owner-rules.md:35` lists the same items as "combined taste". A design that is right for the product — square buttons, two accent colours, no glass — cannot pass the gate as written.
- **Why it matters:** this is the directive's section 3B, and it also fights the repo's own anti-slop rules: `slop-check` warns on `uniform-radius` (six identical radii) and on `glass-overuse` (more than three backdrop-filters), so a page that follows "pill buttons everywhere" and "floating glass cards" literally walks toward two other warnings. Two parts of the same system pull in opposite directions, and the builder resolves it silently.
- **Proposed correction:** move the three items from pass/fail to a recommendation section ("house taste: consider these; say why when you don't"), and keep the hard constraints that are actually hard: WCAG contrast, 44px touch targets, visible focus, no pure black or white canvas, no invented proof. Record the demotion in the quality gate itself so a reader can see the old rule and its replacement side by side.
- **Verification:** the three items no longer appear as `- [ ]` checklist rows that fail a build; the accessibility and usability items still do; `showcase/neel` still passes the gate; the CHANGELOG bullet names the demotion.

- **Resolution (17 Dec 2026, `repair/2026-12-17`):** the three items left the checklist and now live in `docs/quality-gate.md` section 6, "House taste (recommendations, not requirements)", each with its exception path; the rows that remain in sections 1 to 3 are the hard ones (contrast, one primary action, visible press/focus/disabled states, 44px targets, real proof). `docs/owner-rules.md` section 4 and `docs/taste-profile/TASTE-PROFILE.md` now say in their own words that the taste list is defaults. The regression test asserts the recommendation section exists, that neither phrase appears in a `- [ ]` row, and that the alternatives are enumerated, so swapping mandatory pills for mandatory sharp corners fails it.
- **Status: FIXED.** Evidence: `node --test tests/policy-conflicts.test.mjs` - tests 4 and 5 pass; `node tools/ship-gate.mjs showcase/neel --tier normal` (the tier CI uses) ends `GATE: PASS` with the new `slop-check` line PASS; `grep -rn "Pill buttons everywhere" docs/` returns nothing.

## R-04 — Reference fidelity is a rule with no artifact and no check

- **Severity:** Medium
- **Location:** `docs/quality-gate.md:20-27` (the rule), `docs/templates/` (only `PRODUCT.md`), `skills/build-spec-and-storyboard/scripts/spec-lint.mjs` (does not read it), `showcase/neel/SPEC.md:23` (the only build that follows it)
- **Problem:** the gate requires every salient element of every reference to be classified as taken, adapted with a reason, or dropped with a reason, and calls an uncited difference a defect. No template carries the table, no checker reads one, and the gate's own report does not ask for it. One showcase does it; the other two do not.
- **Why it matters:** the directive's section 3C is the rule that stops a build from copying a reference wholesale or drifting from it silently. As written it is prose that a builder can skip without any command noticing, which is the exact category `docs/ENFORCEMENT.md` calls "written only" — but it is not listed there.
- **Proposed correction:** add the classification table to the spec template and to `spec-lint.mjs` (three columns, a reason required for adapted and dropped), and make the gate report it as a WARN when `SPEC.md` has none. Add the rule to `docs/ENFORCEMENT.md`'s enforced list with the command that fails on it.
- **Verification:** `node skills/build-spec-and-storyboard/scripts/spec-lint.mjs` on a spec with an adapted element and no reason exits 1; on `showcase/neel/SPEC.md` it exits 0; a showcase without the table produces a named WARN in the gate report.

## R-05 — `tools/ci.yml` is an old workflow presented as a copy of the live one

- **Severity:** Medium
- **Location:** `tools/ci.yml` (29 lines) vs `.github/workflows/ci.yml` (44 lines); described at `README.md:113` as "A reference copy of the workflow"
- **Problem:** `diff` shows the copy lacks four things the live workflow has: `fetch-depth: 0`, the `--range` argument to `changelog-claim.mjs` (so a multi-commit push would be judged on `HEAD~1..HEAD` only), the `pip install pillow` step, and — the largest — the whole "Ship gate on the showcases" step that runs `ship-gate` on tidepool, humdinger and neel. It is not a copy; it is an earlier version.
- **Why it matters:** anyone who reads it to learn what CI does, or copies it into `.github/workflows`, silently loses the only place the site gate is enforced end to end. The claim check also degrades to a per-commit judgement, which `AGENTS.md` explicitly says is wrong for a split push.
- **Proposed correction:** delete `tools/ci.yml`, or replace it with a pointer file that says the workflow lives in `.github/workflows/ci.yml`. If a copy is genuinely wanted, add a test that fails when the two files differ.
- **Verification:** `diff tools/ci.yml .github/workflows/ci.yml` exits 0 (or `tools/ci.yml` no longer exists); README line 113 matches what the file is.
- **Resolution (19 Dec 2026, A550):** `tools/ci.yml` is now a pointer file only - comments naming `.github/workflows/ci.yml` as the one live workflow, no `jobs:`, `on:` or `steps:` of its own - and the README line that claimed the stale copy "was deleted in A299" is corrected: that deletion never landed on main, so the claim was false while the stale copy sat in the tree. `tests/pack-integrity.test.mjs` pins both halves, so a second workflow copy or the false deletion claim fails the suite.
- **Status: FIXED.**

## R-06 — CI cannot fail on a skipped test

- **Severity:** Medium
- **Location:** `.github/workflows/ci.yml:29` (`run: npm test`); contrast `tools/repo-gate.mjs` (a skip fails the gate)
- **Problem:** `npm test` exits 0 with skipped tests. On this machine 40 of 599 tests skip when the browser binary is absent, and the suite still exits 0. CI installs Playwright first, so in a healthy run nothing skips — but if that install step degrades (registry flake, a changed package name, a cached image without the browser), CI stays green while 40 tests, including the collision and parity regressions, do not run.
- **Why it matters:** the repo already decided a skip is a failure (`repo-gate` says so in as many words: "a machine without it cannot pass the gate"). CI, the "real gate" per AGENTS.md, does not apply that rule.
- **Proposed correction:** after `npm test`, assert zero skips in CI (parse the TAP summary, or run `node tools/repo-gate.mjs --only test-N` style steps), or add `npm run repo-gate` as the CI test step and keep `npm test` for local use.
- **Verification:** in a job without the browser, CI fails with a named skipped test instead of passing; with the browser installed, CI passes with `skipped 0`.

## R-07 — A site with no security headers passes the security check

- **Severity:** Medium
- **Location:** `skills/web-security/check.mjs:116` (`process.exit(counts.HIGH ? 1 : 0)`)
- **Problem:** "No security headers config found" is reported at MEDIUM, so a site folder with no CSP, HSTS, X-Content-Type-Options or Referrer-Policy prints `-> PASS` and the ship gate records `PASS web-security`. Measured: a fixture folder with one HTML page and no headers config returns `HIGH 0 MEDIUM 1 LOW 0 -> PASS`.
- **Why it matters:** the directive's section 7 asks for security headers and CSP verification, and the gate is the last place a site is looked at. `PASS` reads as "security checked" to the person signing off.
- **Proposed correction:** either promote "no headers config at all" to HIGH for a folder that is being shipped (the check already distinguishes a folder scan from a `--url` scan), or have the gate treat a MEDIUM security finding as a WARN it prints in the verdict line rather than a clean PASS.
- **Verification:** the fixture above makes the gate print a security warning or fail; `showcase/neel` (which has a headers config or none) shows the same behaviour it does today; a test in `tests/web-security-check.test.mjs` covers the no-config case.

## R-08 — One guide exists but is not in the search index, and validate passes

- **Severity:** Medium
- **Location:** `guidance/skills/modern-web-guidance/guides/built-in-ai/prompt-api.md`; `guidance/skills/modern-web-guidance/gen/guides.json`; `tools/validate.mjs:48-51`
- **Problem:** 215 guide files exist; `gen/guides.json` holds 214 ids; `prompt-api` is the one id missing, so `guidance search` can never return that guide by id (a search for "prompt api" returns `language-model`, `webmcp` and `agentic-javascript-tools` instead). `validate.mjs` prints both numbers and only fails below 200, so the mismatch is visible and ignored. README's "214 modern-web guides" is the index count, not the file count.
- **Why it matters:** the guidance CLI is the repo's "check the platform pattern before writing UI" step. A guide that cannot be found by its own id is a silent hole in that step, and the count in three documents is one number off from what is on disk.
- **Proposed correction:** regenerate the index (`npm run update-guidance` with network, or add the entry by hand from the file's frontmatter), and make `validate.mjs` fail when the file count and the index count differ, naming the missing ids.
- **Verification:** `node -e` comparing `guides/**/*.md` basenames to `gen/guides.json` ids returns an empty difference; `node tools/guidance.mjs search "prompt api"` returns `prompt-api`; `npm run validate` still passes.

## R-09 — Two checkers own the same literal rules

- **Severity:** Medium
- **Location:** `skills/premium-tiers.../scripts/tier-check.mjs` (red flags: banned AI/neon hex, pure black/white, em dash in visible copy) and `skills/taste-skill/scripts/copy-lint.mjs` (`copy-em-dash`, `copy-ai-mention`, `copy-proof-figure`)
- **Problem:** the em dash, the AI mention and the unsourced proof figure are each checked twice, by two scripts with different scopes, different allow lists and different severities. Measured on one fixture: copy-lint returned `FAIL copy-em-dash` and tier-check returned `RED FLAG em dash in visible copy` for the same sentence. `slop-check`'s own header states the rule the repo follows elsewhere: copy rules stay in copy-lint "to avoid two sources of truth".
- **Why it matters:** two owners of one rule drift. A fix to one allow list (say, an em dash inside a code block) leaves the other flagging it, and the gate then depends on which checker a route happens to run.
- **Proposed correction:** give each literal one owner. Copy-lint owns the words; tier-check keeps only the colour and asset red flags and cites copy-lint for the copy ones, or vice versa, with the decision recorded in both headers.
- **Verification:** a fixture with an em dash fails in exactly one checker; `grep -rn "em dash" skills/*/scripts/*.mjs` shows one implementation and one citation.

## R-10 — The route-cost figures in ENFORCEMENT.md are stale

- **Severity:** Low
- **Location:** `docs/ENFORCEMENT.md:30`
- **Problem:** the table says "normal 1,551 lines, 112,149 characters … advanced 5,350 lines, 357,001 … premium 6,003 lines, 405,512", measured 9 Dec 2026. Measured today on this commit: normal **1,514** lines; advanced **5,279** lines and **361,834** characters; premium **5,923** lines and **410,329** characters. Lines fell and characters rose, so the two figures disagree in opposite directions.
- **Why it matters:** the numbers are how an agent and its owner decide what a route costs in context, and the token estimates (28k / 89k / 101k) are derived from them. A 2% drift is small, but the table is presented as a measurement, so it invites being quoted.
- **Proposed correction:** re-measure and stamp the date, or generate the row from `route.mjs` in a script so it cannot drift.
- **Verification:** a script prints the three line and character totals and they match the table; the table's date matches the last commit that changed a routed SKILL.md.

## R-11 — The enforced/not-enforced map omits the two rules that decide how a build looks

- **Severity:** Low
- **Location:** `docs/ENFORCEMENT.md` (whole file)
- **Problem:** the page lists what `npm test` and `npm run validate` enforce and what is "written only". The animation rule, the pill-button and one-colour items, and the reference classification appear in neither list — although two of them are checklist items that fail a build, and one is a rule with no checker at all.
- **Why it matters:** this page is the honest map of what is real. The three highest-stakes judgement rules are missing from it, so a reader concludes the map is complete when it is not.
- **Proposed correction:** add all three, each with its home (checklist item, prose rule, or gate WARN) and what would make it fail.
- **Verification:** every rule the quality gate states appears in exactly one of the page's two lists; a test can assert the checklist headings are all named.

## R-12 — The largest checker in the repo never runs on a shipping site

- **Severity:** Low
- **Location:** `skills/taste-skill/scripts/consistency.mjs` (11,560 lines), exercised by `tests/consistency-*.test.mjs` only
- **Problem:** consistency.mjs sweeps a real browser for the faults a reviewer marks by eye — including a link that goes to `#`, which nothing else catches — and its own header says it is not part of the ship gate. It runs on fixtures in `npm test`, never on the site being shipped.
- **Why it matters:** the repo's most capable rendered check is disconnected from the moment a site is called done. It is not a false claim (the header says so), but the capability is idle where it would matter most.
- **Proposed correction:** either wire it into `ship-gate` for showcase-tier sites with a documented time budget, or state in `docs/ENFORCEMENT.md` that it is a per-page tool a builder must run and record.
- **Verification:** `node tools/ship-gate.mjs showcase/tidepool --tier normal` either runs it and names it, or the enforcement page names it as a required manual step.

## R-13 — Two checkers that block a launch are invisible to the gate

- **Severity:** Low
- **Location:** `skills/pre-launch-checks/scripts/harden-check.mjs` and `skills/pre-launch-checks/SKILL.md:29` ("always run on sites with text or forms; any FAIL blocks launch"); `skills/performance-desktop-max-and-mobile/scripts/budget-check.mjs` and the route's step 14 gate ("budget-check inside the tier budget; LCP <= 2.5 s, CLS <= 0.1, INP <= 200 ms measured"); `tools/ship-gate.mjs:59-65`
- **Problem:** both checks are requirements, not suggestions: the skill says a `harden-check` FAIL blocks a launch, and the route's step 14 gate requires a measured budget run. Neither is a step in `ship-gate`, so `GATE: PASS` can be produced on a site where neither ever ran, and nothing in the gate's report says so. Measured: `route.mjs` names `budget-check` twice and `harden-check` not at all; `ship-gate` names neither.
- **Why it matters:** the directive's sections 5 and 13 ask for real performance measurement before a site is called done, and the gate is where "done" is decided. A step gate in the route is a sentence an agent can skip; the gate's report is the only artifact a reviewer reads afterwards.
- **Proposed correction:** add both to the gate for a site folder (`budget-check` needs a served URL, which the gate already creates for parity), or have the gate print a NOTRUN line for each with the command to run, so an absent measurement is visible in the verdict rather than absent from it.
- **Verification:** a shipped showcase shows a measured LCP/CLS line and a harden-check result in `.build/gate-report.json`, or the gate prints them as NOTRUN; a fixture with no long-text protection does not reach a clean `GATE: PASS` without that being named.

- **Status: FIXED (24 Dec 2026).** Both checkers are gate steps now (`tools/ship-gate.mjs`).
- `harden-check` runs in every mode because it reads text, and passes on all three showcases (`PASS (0 fail, 0 warn, 0 allowed, 2 files)` on neel, the same on tidepool and humdinger). A site with no long-text protection FAILs the gate, and `tests/ship-gate.test.mjs` proves it: the clean fixture loses its `overflow-wrap` rule and the gate goes red on `harden-check`.
- `budget-check` is a default step too. The gate serves the site folder, spawns the checker without blocking, and maps its exit code: 0 within budget PASS, 1 over budget FAIL, 2 Playwright missing NOTRUN naming the exact command, and `--static-only` prints NOTRUN rather than passing. Two tests pin it: `--static-only` must print the NOTRUN line and name both commands, and a fixture carrying 200 KB of incompressible script FAILs the gate at `budget-check` on `OVER javascript` against the NORMAL 80 KB limit.
- Measured on the three showcases, served, 1440x900, at the tier CI runs them: neel `--tier normal` own 83 KB / js 1 KB / fonts 74 KB / LCP 104 ms / content 62 ms / CLS 0, `BUDGET OK`; tidepool `--tier normal` own 110 KB / fonts 104 KB / LCP 96 ms / content 67 ms / CLS 0, `BUDGET OK`; humdinger `--tier advanced` own 102 KB / js 231 KB (limit 250) / fonts 70 KB / LCP 176 ms / CLS 0, but `content ms not reached`, `BUDGET FAIL`.
- **Correction to the previous entry.** The earlier `BUDGET FAIL` on neel and tidepool was not the pages. It came from measuring with a synchronous child process in the same process that served the page: the blocking wait starved the local server, every navigation timed out at 30 s, and the timeout was read as a budget failure. Measured with a non-blocking spawn, neel was inside its budget all along and tidepool was over on fonts alone.
- Tidepool's fonts were 202 KB (bricolage 110, archivo 69, jetbrains 21) against the NORMAL 120 KB limit. Each file is subset now to the ASCII the page uses, with the variable axes limited to the weights and widths it asks for: bricolage 63 KB, archivo 23 KB, jetbrains 16 KB, 103 KB total. The folder's CREDITS.md records the subset.
- **Humdinger's `content ms`, closed the same day.** Its content sits behind a full-viewport boot screen until the first WebGL frame paints, and the hosts that run this gate have no GPU: the checker's own reading is SwiftShader, `scroll fps 4`, 129 long tasks. `content ms` therefore measured the software rasteriser (the loader cleared at 5.9 s), and it sat in the same checks array as the byte counts, so `ship-gate` mapped it to FAIL - a red CI for a number the page cannot fix. The rule now lives in the checker, where the condition was already detected: `skills/performance-desktop-max-and-mobile/scripts/budget-3d.mjs` says a page that draws in WebGL, measured on a software-rendered host, is not judged on `content ms` or scroll fps, and the checker prints both as INFO instead. Own files, javascript, fonts, LCP and CLS are judged everywhere, on every page. The signal is the page's own behaviour - whether it asked for a WebGL context, recorded before its scripts run - because humdinger builds its model in code and ships no `.glb` to count; the checker's own renderer probe is held off while it reads the string, or every page would look like a 3D page. Four tests in `tests/budget-3d.test.mjs` pin the rule, and the stuck-cover fixture in `tests/budget-time-to-content.test.mjs` still fails a 2D page. Measured after: humdinger `--tier advanced` BUDGET OK (own 102 KB, js 231 KB of 250, fonts 70 KB, LCP 124 ms, CLS 0, content and fps as INFO), tidepool `--tier normal` BUDGET OK with content 91 ms judged, neel `--tier normal` BUDGET OK.

## R-14 — A read receipt covers SKILL.md, not the skill

- **Severity:** Low
- **Location:** `tools/read-receipt.mjs` (hashes `skills/<name>/SKILL.md`), `tools/ship-gate.mjs` (compares that hash)
- **Problem:** the receipt is a sha256 of the SKILL.md only. A skill's rules live in SKILL.md, but its behaviour lives in `scripts/`. Editing `slop-rules.mjs`, `copy-lint.mjs` or `a11y-check.mjs` leaves every receipt valid, so the gate can pass on a route the agent read before those files changed. The docs say "its SKILL.md has not changed since", so the claim is honest; the gate's purpose is not fully served.
- **Why it matters:** the receipt exists to stop a build being gated against rules the agent never read. A rules change in a script is exactly that case.
- **Proposed correction:** hash the skill folder's `SKILL.md` plus every file under `scripts/` and the skill's `references/`, and print which files are covered. Keep the ACK code as is.
- **Verification:** editing a script under a routed skill invalidates its receipt and the gate names the skill; an unchanged tree still passes with the committed receipts.

## R-15 — START-HERE names the three showcases by metaphor, not by folder

- **Severity:** Low
- **Location:** `START-HERE.md:31`
- **Problem:** the line reads "3 full example builds (a groovebox, a tide clock, an ink house)" without the folder names `showcase/humdinger`, `showcase/tidepool`, `showcase/neel`. The mapping lives only in `showcase/README.md`.
- **Why it matters:** START-HERE is the entry point every agent is told to read first; a build that wants to look at the finished example has to guess which folder is the groovebox.
- **Proposed correction:** name the folders in the line.
- **Verification:** `grep -n "humdinger\|tidepool\|neel" START-HERE.md` returns the line.

## R-16 — Sixteen of 43 skills are never named by the router

- **Severity:** Low
- **Location:** `skills/premium-website-playbook/scripts/route.mjs`
- **Problem:** sixteen skills are not named anywhere in the router, on any tier, with any flag: `anti-ui-slop`, `asset-sources-and-licence-check`, `backend-security-gate`, `effectcraft-compositing`, `emil-design-engineering`, `figma-to-code-workflow`, `gravitas-thinking`, `kit-packaging-and-handoff`, `motion-graphics-blender`, `pre-launch-checks`, `product-hero-system`, `reference-frame-breakdown`, `reference-to-video`, `sound-design`, `vercel-web-design-guidelines`, `video-editing-reels`. Each is linked from START-HERE, so none is lost, but an agent that follows `route.mjs` — which AGENTS.md names as the way to pick the route — never sees them.
- **Why it matters:** `anti-ui-slop` and `pre-launch-checks` are the two whose checkers the gate half-uses (R-02, R-13), and `gravitas-thinking` is in AGENTS.md's own read order, so the omission is uneven rather than deliberate. A router that names 27 of 43 skills should say what the other 16 are for.
- **Proposed correction:** add the ones a build should always consult to the route's step list with a one-line trigger, or state in `docs/ENFORCEMENT.md` that a route is a minimum and list the sixteen by trigger ("when the build needs audio, when a client asks for a kit handover, when the page has a video reference").
- **Verification:** `route.mjs` names each skill it expects, or the enforcement page lists all sixteen with the trigger that calls them; a test can assert every skill folder is either routed or named in that list.

## R-17 — There is no type checking anywhere, and the directive asks for it

- **Severity:** Info (decision needed)
- **Location:** repository-wide; `package.json` has no `typescript`, no `checkJs`, no JSDoc-typed entry points
- **Problem:** the directive's section 7 lists "TypeScript correctness" among the production-engineering requirements. The repo is deliberately plain JS with zero dependencies, and README says so.
- **Why it matters:** this is a conflict between a stated engineering goal and the repo's stated identity, so it is the owner's call, not a defect to fix silently. A partial answer exists and is cheap: `tsc --checkJs` with JSDoc annotations over `tools/` and `bin/` would catch the class of bug the checkers cannot (a wrong field name in a JSON contract), without adding a runtime dependency.
- **Proposed correction:** decide one of: (a) add `tsc --noEmit --checkJs` as a dev-only step in `repo-gate`, no runtime dependency; (b) record in README that type checking is out of scope by design, so the gap is stated rather than implied.
- **Verification:** whichever is chosen is visible in `package.json` scripts and in `docs/ENFORCEMENT.md`.
- **Scope, measured (17 Dec 2026):** the check covers `tools/*.mjs` and `bin/*.mjs` - `git ls-files 'tools/*.mjs' 'bin/*.mjs' | wc -l` gives 22 files and `| xargs wc -l` gives 1,543 lines. It does **not** cover the skill scripts: `git ls-files 'skills/*/scripts/*.mjs' | wc -l` gives 38 files and 1,543 becomes 20,442 lines, of which `skills/taste-skill/scripts/consistency.mjs` alone is 11,560. Those are checked only by their own tests. R-27 records the decision about them.
- **Status: PARTIALLY FIXED (17 Dec 2026), option (a), over tools/ and bin/ only.** `tsconfig.check.json` runs `allowJs`, `checkJs`, `noEmit` over `tools/*.mjs` and `bin/*.mjs` with `types: ["node"]`; `npm run typecheck` is a step in `tools/repo-gate.mjs` and in `.github/workflows/ci.yml`, and TypeScript with `@types/node` are the repo root's only devDependencies, which nothing ships. No suppression is used anywhere: the one optional tool a checker imports without it being a dependency (`esbuild`, in `tools/measure-bundle.mjs`) is typed by `tools/types/optional-tools.d.ts`, which declares the surface this repo uses rather than hiding the call behind `any` or `@ts-expect-error`. Measured before the fix, with no node types: 162 errors over `tools/*.mjs`, 160 of them `TS2591` missing node types. With the types in place there were four, and two were real defects the runtime checks could not see: `tools/credits-check.mjs` passed a bare `--root` or `--json` flag's value (`true`, not a path) into `path.resolve` and `fs.writeFileSync`, and `skills/qa-harness/lib/server.mjs` read `.port` from an `address()` that is `null` before the bind and a string for a pipe. Both are fixed rather than suppressed, and the check now exits 0 over both trees.

## R-18 — No dependency-vulnerability check in CI

- **Severity:** Info
- **Location:** `.github/workflows/ci.yml`; `skills/qa-harness/package.json` (Playwright) and `examples/react-framer-motion/` (React, Vite, framer-motion)
- **Problem:** the root has no dependencies, but two sub-projects do, and CI installs one of them without an audit step. `npm audit` is not run anywhere.
- **Why it matters:** the directive's section 7 asks for dependency vulnerability checks. The exposure is small (a dev-only browser driver and an example), which is why this is Info rather than Medium.
- **Proposed correction:** add `npm audit --audit-level=high` for `skills/qa-harness` (and the React example, if it is installed in CI) as a non-blocking report first, then blocking once it is clean.
- **Verification:** CI prints an audit result for both sub-projects; a seeded vulnerable dependency fails the step.

## R-19 — `push.sh` cannot repair a forced `core.hooksPath`

- **Severity:** Info
- **Location:** `tools/push.sh` (the hooks banner); this environment
- **Problem:** where the environment sets `GIT_CONFIG_PARAMETERS='core.hookspath'='/dev/null'`, `git config core.hooksPath .githooks` has no effect and no pre-push hook runs. The script detects this, warns in as many words and tells the reader to push through the script only — so the behaviour is honest. But the protection it advertises (a bare `git push` is gated after one run) silently does not hold in such an environment.
- **Why it matters:** the push path is where the repo's evidence chain starts; a sandbox that sets this variable gets the accidental-push protection and not the hook.
- **Proposed correction:** none required for correctness. Worth one line in `AGENTS.md` naming `GIT_CONFIG_PARAMETERS` as the variable that can defeat it, since it is already mentioned but easy to miss in the middle of a long paragraph.
- **Verification:** `bash tools/push.sh --push-only` in such an environment prints the warning and refuses to claim the hook is active.

---

## What was checked and found sound

Recorded so the repair plan does not spend effort on non-defects: the guide count and package size claims are exact; `npm test` is 0 failures; the ship gate's INCOMPLETE path works; the ADVANCED bundle number reproduces byte for byte; the read receipts are current for all three showcases; every component has a credit file and reduced-motion handling; every skill has a valid frontmatter; no documented command failed silently; the static checkers caught every defect I planted in a fixture page.

## R-20 - The local gate's claim check runs a wider range than CI, so it passes commits CI fails

- **Severity:** Medium
- **Location:** `tools/repo-gate.mjs:96-101` (the `claim` step, which ran `node tools/changelog-claim.mjs` with no range) against `.github/workflows/ci.yml:20` (which passes `--range ${{ github.event.before }}..${{ github.event.after }}`).
- **Problem:** `changelog-claim.mjs` without `--range` picks the staged diff, then `origin/main..HEAD`. CI judges the push range, which for a branch pushed more than once starts at the last pushed commit. A240 was pushed alone, so CI judged `00b153f..0da0eb9` and failed it: the A240 bullet did not name `tools/ship-gate.mjs` or `REPAIR-PLAN.md`. The local gate passed the same commit because A238's and A239's bullets, inside the wider `origin/main..HEAD` range, named both paths.
- **Why it matters:** this is the record-versus-thing failure the repair exists to remove, inside the gate itself: the local step that stands for the claim check passed while the claim check failed. Every single-commit push on a branch would go red after a green local gate.
- **Proposed correction:** the claim step resolves the upstream branch and passes `--range <upstream>..HEAD` when that range has commits, falling back to the tool's own default when there is no upstream or nothing to push.
- **Verification:** `node tools/repo-gate.mjs` on a branch whose upstream is behind prints a `changelog-claim` line naming `<upstream>..HEAD`; with a deliberately incomplete bullet in the last commit the step fails locally, matching CI.
- **Residual gaps, both found after the first fix, both reproduced:** (1) the first version only engaged when the branch had an upstream, so a never-pushed branch fell back to no range; closed by treating a missing upstream as `origin/main`. (2) **A stale remote-tracking ref.** Pushing with an explicit URL leaves `origin/<branch>` behind, so `upstream..HEAD` silently covers commits CI already judged in an earlier push, and a bullet from one of them names a path this push changed. That is how A248 at `089eb25` passed the local gate and failed CI on the same nominal range: `git rev-parse origin/repair/2026-12-17` was `40e295a` while HEAD was `089eb25`. The fix is that the upstream is fetched, best effort, before the range is decided, and the gate prints `upstream not refreshed` when it cannot.
- **What this now guarantees, stated narrowly:** the local claim check judges `origin/<branch>..HEAD` after refreshing that ref, which is the range CI judges when the push carries every unpushed commit. It does not guarantee agreement when a push carries a subset of local commits, and it does not guarantee agreement when the fetch fails.

- **Status: FIXED.** Evidence: `node --test tests/claim-range.test.mjs` - 4 tests, 4 pass, covering upstream, no upstream, nothing to push, and an unresolvable base; the gate now prints `claim range: <base>..HEAD (<why>)` on every run; the A240 bullet is corrected in the same push with both paths named and the gate-comment change given its own clause.

## R-21 - One shared glass rule carries no fallback, and every component page renders it

- **Severity:** Medium
- **Location:** `components/_shared/base.css:23`, the `.cx-top` rule: `backdrop-filter:blur(10px)` with its `-webkit-` partner and no `@supports` fallback. This is the only `backdrop-filter` in `components/`; every component page renders `.cx-top` as its top bar, which is how one rule reaches all of them.
- **Problem:** in a browser without `backdrop-filter` the bar's translucent tint over a busy background leaves the label on it unreadable. Found by the new `glass-without-fallback` rule: `slop-check components` reports exactly one warning, not one per folder.
- **Why it matters:** the repo teaches the fallback as a rule in `skills/liquid-glass-ui` and the reference kit's own CSS carries it, and the shared bar every component demo wears breaks it. A component is a thing people copy.
- **Proposed correction:** one `@supports not (backdrop-filter: blur(1px))` block for `.cx-top` in `base.css`, the way `skills/liquid-glass-ui/kit/liquid-glass.css` already does it. That is a visual change to a shared surface, so it is its own commit with a screenshot of one component page before and after.
- **Verification:** `node skills/anti-ui-slop/scripts/slop-check.mjs components` reports zero `glass-without-fallback` warnings, and a rendered check of one component page with the filter unsupported shows the bar still readable over its background. A per-folder count would pass trivially for the sixteen folders that contain no `backdrop-filter` at all, which is the record-versus-thing mistake this entry exists to fix.
- **Status: PARTIALLY FIXED (17 Dec 2026).** `components/_shared/base.css` now carries an `@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px)))` block setting `.cx-top` to `background:var(--bg)`, and `slop-check components` reports 0 warnings for the rule (10 warns overall, down from 11). The rendered half of the verification is **NOT RUN**: this environment's browser supports `backdrop-filter`, so the fallback path cannot be exercised without a browser that does not, and forcing `backdrop-filter:none` in devtools does not select an `@supports not` block. The manual step, for whoever has such a browser: open `components/magnetic-button/`, disable the filter, and confirm the top bar is solid and its label readable.
- **Closed for the example pages too (17 Dec 2026):** the same `@supports not` block went into `skills/layout-grid-spacing/examples/index.html` (`.nav div`), `skills/responsive-phone-pc-parity/examples/index.html` (`.sticky`) and `skills/threejs-3d-premium/examples/index.html` (`.studio button`, `.beat .copy`), each keeping its own background colour with the alpha removed so the fallback is the same hue, opaque. `slop-check` reports 0 `glass-without-fallback` findings for all three.
- **The rule is now FAIL, and the number that cleared it is five** (17 Dec 2026): `skills/layout-grid-spacing/examples`, `skills/responsive-phone-pc-parity/examples`, `skills/threejs-3d-premium/examples` (A249), `skills/taste-skill/assets` across 12 files, and `skills/taste-skill/scripts` (fx-lab.template.html). `skills/qa-harness/example/site-fixed` got the block too, because a fixture that claims to be the fixed example and is not fully fixed is a defect. `skills/qa-harness/example/site-buggy` is **not excluded by the rule**, and the threshold text now says so: the rule reports there if you run it by hand (`slop-check skills/qa-harness/example/site-buggy` gives 1 fail, 2 warn over 4 files), and the ship gate never runs on that folder. The first version of that sentence claimed an exclusion no code performed, which is the record-versus-thing failure inside the sentence written to prevent one (C302). The vendored changes are recorded in `skills/taste-skill/UPSTREAM-ASSETS.md` with the file list and the reason.
- **Status: FIXED** for the repo's own pages and the vendored assets, with the rendered half NOT RUN as described above.

- **Measured scope for the remaining finding (17 Dec 2026):** `grep -rl backdrop-filter skills/taste-skill/assets` lists 12 files, and `grep -c "@supports not"` on each returns 0, so none of them carries a fallback; `node skills/anti-ui-slop/scripts/slop-check.mjs skills/taste-skill/assets` reports one `glass-without-fallback` finding, because the checker reports one finding per rule per run, not per file. The earlier sentence naming three skill example pages was measured over a different scope (the FAIL promotion run, which covered those pages and not the taste assets); both numbers were right about their own scope and neither was written with its command.
- **Correction (17 Dec 2026):** the first version of this entry said 17 component folders and listed them. That was the folder list, not a measurement: `grep -rl backdrop-filter components` returns one file, and slop-check reports one warning. The count in front of a list has to come from a command.

## R-22 - Canvases with no fallback text or accessible name

- **Severity:** Low
- **Location, as first measured** (`node skills/anti-ui-slop/scripts/slop-check.mjs <folder>`, before the aria-hidden exemption): `showcase/humdinger` 4 (2 per page: the third canvas in each carries aria-label and role="img"), `skills/threejs-3d-premium/examples` 1, `skills/taste-skill/assets` 1, `skills/anti-ui-slop/fixtures` 1, `skills/qa-harness/example/site-buggy` 1, `skills/qa-harness/example/site-fixed` 1. Clean: `showcase/neel`, `showcase/tidepool`, `components`.
- **What those numbers actually were:** humdinger's 5 included aria-hidden false positives (the `#rings` canvas in both pages among them), so the real count there was 2. `site-fixed`'s single finding was the same false positive: its canvas is `aria-hidden="true"`, the correct marking for a purely visual layer. `skills/anti-ui-slop/fixtures` and `site-buggy` are deliberately-defective folders and stay in scope for the rule on purpose, the same way the glass rule reports on site-buggy: the rule does not exclude them, the ship gate simply never runs on them.
- **Problem:** a `<canvas>` with no text between its tags and no `aria-label` or `role="img"` is blank to a screen reader, to a browser without WebGL and to a crawler. The page can still be fully usable for everyone else, which is why this is Low and the rule is a WARN rather than a FAIL.
- **Why it matters:** the kit's own rule is a fallback that keeps the composition, and the showcase is the page people copy.
- **Proposed correction:** a sentence of fallback text inside each canvas, or `aria-label` where the canvas is decorative and the meaning is in the surrounding copy. No visual change either way.
- **Verification:** the counts above drop to zero with the same command, and `npm test` stays green.
- **Correction and fix (17 Dec 2026):** the first measurement over-counted, and the rule had a false positive: a canvas marked `aria-hidden="true"` is a valid answer (a decorative surface a screen reader should skip), and the rule did not exempt it. With that exemption humdinger went from 5 findings to 2. The 4 real ones are fixed with no visual change: the wipe overlay in `showcase/humdinger/index.html` and `m.html` and the generator surface in `skills/taste-skill/assets/scenes/_demo/make-object.html` are decorative and now say so; the hero canvas in `skills/threejs-3d-premium/examples/index.html` carries `role="img"` and a label. Every folder in the Location line now reports 0 with the same command.
- **Status: FIXED.** Evidence: those counts are 0; `tests/slop-check.test.mjs` passes with the exemption in the rule and its threshold text.

## R-23 - Measurement lines in the register are typed, not generated

- **Severity:** Low
- **Location:** the Location and measured-scope lines in this file, for example R-21 and R-22.
- **Problem:** five hand-written numbers went wrong today (17 folders, three skill pages, one vendored page, humdinger 5 for 4, and the first glass count). Every one was corrected only because someone ran the command again. The two count tests in `tests/` catch the same class in README and UPSTREAM-ASSETS.md, which is the argument for generating those lines too.
- **Why it matters:** a register is the document the repair is graded against, and a wrong number in it is a wrong claim about the repo in the one place nobody re-measures by habit.
- **Proposed correction:** a small script, `tools/measure-table.mjs`, that runs slop-check over a named list of folders and prints markdown rows with the command it used, so an entry pastes generated output instead of typed counts. Not retrofitted across the register in one pass; applied to each entry as it is next touched.
- **Verification:** the script exists, its output pasted into an entry matches a hand run of the same command, and the entry names the script and its invocation.
- **Status: FIXED (17 Dec 2026).** `tools/measure-table.mjs` exists: `node tools/measure-table.mjs [--script <checker.mjs>] [--rule <rule-id>] <target...>` runs the checker once per target and prints the markdown table with the command under it, so an entry pastes generated output. The measured-scope block in R-24 below is that output unchanged. `tests/measure-table.test.mjs` proves the numbers in a row equal the checker's own `--json` counts rather than a snapshot of the table's formatting, that a target which cannot be measured becomes a named row and an exit 1 instead of a row of zeros, and that a checker printing prose instead of the `{files, results, fails}` contract is refused. The tool reads the contract `slop-check` and `gpu-check` both emit, so one tool covers both checkers.

## R-24 - The three GPU and shader checkers, built as WARN with their limits written beside them

- **Severity:** Low
- **Location:** `skills/anti-ui-slop/scripts/gpu-check.mjs`, run by `tools/ship-gate.mjs` on every site folder after `slop-check`. Rule ids `shader-quality-fallback`, `gpu-frame-allocation`, `gpu-resource-disposal`.
- **Problem:** the owner's phase 3 lists all three, and `REPAIR-PLAN.md` recorded all three as missing with the file that would have to read them: nothing in the repo read a render loop, a WebGL entry point or a disposal path. `tier-check` reads a video `poster` and `budget-check` measures delivered bytes, and neither is this.
- **What each rule reads, and what it cannot:**
  - `shader-quality-fallback` reads a `getContext('webgl'|'webgl2'|'experimental-webgl')` result that is assigned to a name the file never tests - no `!name`, `if (name)`, `while (name)`, `name == null`, `name ? :`, `name ||`, `name &&`, `name = null` - and no `webglcontextcreationerror` or `webglcontextlost` listener anywhere in the file; and a context used straight through as `getContext(...).method()`, which cannot be guarded at all. **Limit:** one file read as text. A guard in the module that imports this one is not seen, and the rule cannot tell whether the fallback shows anything worth seeing.
  - `gpu-frame-allocation` reads the body of a `requestAnimationFrame` or `setAnimationLoop` callback, resolving a named callback in the same file, and reports `new X(` (including `new THREE.X(`), an object or array literal assigned in the body, `.map/.filter/.slice/.concat/.sort/.split/.flat/.flatMap`, `Object.keys/values/entries`, `Array.from`, `JSON.parse/stringify`; and a layout read (`getBoundingClientRect`, `getComputedStyle`, `offsetWidth/Height/Top/Left`, `clientWidth/Height`, `scrollTop/Left`) **that comes after a style write in the same body**. **Limit:** work inside a function the body calls is not seen, a value the engine scalar-replaces is still reported, and the rule reports that the pattern is there, not that a frame drops.
  - `gpu-resource-disposal` reads a file that creates a Three.js resource - `WebGLRenderer`, `Scene`, `PMREMGenerator`, a `*Geometry`, a `*Material`, a `*Texture`, or a loader's `.load()` - and calls no `.dispose()` and no `.forceContextLoss()` anywhere in it. **Limit:** file scope, so a disposal in the importing module is not seen; a resource that lives as long as the document is the accepted case and the file says so with `// gpu-check: allow gpu-resource-disposal - <reason>`.
- **Why all three are WARN:** each is a reading of source text rather than a proof about a running page, and the house rule asks for the limit to be stated rather than for a guess to be dressed as a verdict. Nothing here blocks a site; the last line always carries the source count, so a run that read nothing says so instead of passing quietly.
- **Four false positives found while building them, each now a test:** a capability probe (`!!getContext(...)`) was read as an unguarded context; the commonest guard of all, `if (gl)`, was not in the guard list; a layout read taken **before** the first style write was reported although that is the order a scroll loop is supposed to use; and `new THREE.Vector3(` was missed entirely because the pattern only matched a bare class name. The first two and the fourth would have made the rules wrong in both directions at once, which is why the fixtures and the regression tests carry them.
- **Measured scope (17 Dec 2026), generated by `node tools/measure-table.mjs --script skills/anti-ui-slop/scripts/gpu-check.mjs <targets>` over the 27 folders the ship gate runs on:**

| target | files | fail | warn |
| --- | --- | --- | --- |
| `components` | 36 | 0 | 0 |
| `showcase/humdinger` | 7 | 0 | 1 |
| `showcase/neel` | 2 | 0 | 0 |
| `showcase/tidepool` | 1 | 0 | 0 |
| `skills/accessibility-and-reduced-motion/examples` | 1 | 0 | 0 |
| `skills/award-site-teardown-method/examples` | 0 | 0 | 0 |
| `skills/award-winning-reference-research/examples` | 0 | 0 | 0 |
| `skills/backend-security-gate/examples` | 0 | 0 | 0 |
| `skills/client-site-delivery-workflow/examples` | 0 | 0 | 0 |
| `skills/colour-systems/examples` | 1 | 0 | 0 |
| `skills/imagery-assets-licensing/examples` | 1 | 0 | 0 |
| `skills/interactive-product-configurator/examples` | 1 | 0 | 0 |
| `skills/layout-grid-spacing/examples` | 1 | 0 | 1 |
| `skills/micro-interactions-and-cursor/examples` | 1 | 0 | 0 |
| `skills/motion-and-scroll-storytelling/examples` | 1 | 0 | 0 |
| `skills/motion-graphics-blender/examples` | 0 | 0 | 0 |
| `skills/performance-desktop-max-and-mobile/examples` | 1 | 0 | 0 |
| `skills/premium-tiers-normal-advanced-premium/examples` | 0 | 0 | 0 |
| `skills/premium-website-playbook/examples` | 1 | 0 | 0 |
| `skills/responsive-phone-pc-parity/examples` | 1 | 0 | 0 |
| `skills/seo-and-meta/examples` | 1 | 0 | 0 |
| `skills/taste-skill/assets` | 268 | 0 | 4 |
| `skills/threejs-3d-premium/examples` | 1 | 0 | 0 |
| `skills/typography-premium/examples` | 1 | 0 | 0 |
| `skills/unique-idea-and-concept/examples` | 0 | 0 | 0 |
| `skills/web-security/examples` | 1 | 0 | 0 |
| **total** | 328 | 0 | 6 |

  Per rule over the same targets: `shader-quality-fallback` 0, `gpu-frame-allocation` 6, `gpu-resource-disposal` 0. The 6 are real per-frame allocations or a layout read after a style write: `showcase/humdinger/js/story.js` builds a pose object inside its main loop, and `skills/taste-skill/assets` has 4 (its `components/fx-map`, `objects/index.html`, `ui/files/fragment.js` and `components/shared.js`), plus `skills/layout-grid-spacing/examples` for the read-after-write order. `gpu-resource-disposal` reports nothing on the repo's own pages because every file here that creates a Three.js resource already carries a dispose path (`skills/model-optimisation-phone/starter/loader.js` disposes the renderer, the loaders and the textures; `skills/threejs-3d-premium/examples/index.html` disposes the environment map and the generator); its fixture is what proves it fires.
- **Status: FIXED as three WARN rules with fixtures and tests** - `tests/gpu-check.test.mjs`, 9 tests, covering the bad/clean pair per rule, the four false positives, one finding per named loop however many places register it, the allow line with and without a reason, a folder with no JavaScript, and bad input. The 6 measured findings are recorded here and **not** fixed in this commit: the showcase and the vendored taste-skill assets are not this commit's to change, and a per-frame allocation is a real defect to fix on its own evidence rather than a rule to soften.

## R-25 - One test shard can outgrow the window the gate is run in, and the split is round-robin

- **Severity:** Medium
- **Location:** `tools/repo-gate.mjs`, the shard construction (`SHARDS = 8`, files assigned round-robin over an alphabetical list, with `tests/consistency-focus-cover.test.mjs` and `tests/taste-smoke.test.mjs` pulled into windows of their own).
- **Problem:** the split is by file count, not by cost, so which files share a shard changes whenever a test file is added. On 17 Dec 2026 adding `tests/gpu-check.test.mjs` and `tests/measure-table.test.mjs` moved browser-heavy files into shard 3, and that shard then needed about 133s (`26 + 28` tests in two measured halves, 64s and 69s) against the roughly 112s a single command is given in this environment. The gate could not finish the step, so the tree was pushed on chunked runs - every test file read, 0 fail, 0 skipped - rather than on one `node tools/repo-gate.mjs` verdict. That is the record standing in for the thing, which is the failure this register exists to catch, and it happened because a count-balanced split has no invariant behind it.
- **Why it matters:** a gate that cannot complete a step in the window it is given silently stops being the gate, and the person who wrote the change becomes the one reading the evidence. CI is unaffected (no window), which is exactly why this would not show up as a red build.
- **Proposed correction:** assign by cost rather than by count - every known browser-heavy file in a window of its own, the remainder split into shards small enough that the heaviest measured shard stays under the window, and the assignment printable (`--shards`) so the next person can see it. The invariant to hold, and to test: no shard can outgrow the shortest window the gate is expected to run in.
- **Verification:** the assignment lists every test file exactly once, every browser-heavy file alone in its shard, and no other shard above the stated file cap; the numbers above are the measured cost of the shard that broke.
- **Status: PARTIALLY FIXED (17 Dec 2026).** The split lives in `tools/shard-plan.mjs` and is printed by `node tools/repo-gate.mjs --shards`: every file in the browser-heavy list gets a window of its own and the rest are spread under a 12-file cap, so the heaviest shard has a bound instead of a hope. `tests/repo-gate-shards.test.mjs` holds the invariants against the real test list - every file in exactly one shard, every heavy file alone, no shard over the cap, a deterministic plan - and the gate now runs 25 shards where it ran 10. **What is still structural rather than measured:** the heavy list comes from the `grep -lE "playwright|chromium|..."` command recorded in the module, which says what those files import, not what they cost, so a file that turns out slow can still fill a shard. A per-file cost table, written by the gate from what it measures, is the next step if a shard goes long again.

## R-26 - A pointer gesture on an element with no keyboard path

- **Severity:** Low
- **Location:** `skills/accessibility-and-reduced-motion/scripts/a11y-check.mjs`, rule `pointer-only`, run by the ship gate with the rest of the accessibility pass. This is the gap `REPAIR-PLAN.md` recorded as the one third of the touch-equivalent requirement that was genuinely missing: the keyboard walk and the tap-size floor existed, a check that a pointer-only interaction has a keyboard equivalent did not.
- **What it reads, and why it is read in the browser rather than from the source:** an init script wraps `EventTarget.prototype.addEventListener` before the page's own scripts run, so the checker sees the listeners the page actually registers - which elements were given a pointer gesture, and which were given a key handler. That is the difference between this and a text search: a `<div role="slider">` that listens for `pointerdown` and nothing else is reported, the same div with a `keydown` handler is not, a real `<button>` is not (it brings its own keyboard path), an element that holds a focusable control is not (the control takes the keys), and a listener on `document` or `window` is not recorded at all, which is what keeps a custom cursor's global `pointermove` out of the report.
- **Why it is a warning:** whether the gesture is usable by keyboard depends on what it does, and the checker cannot see that. It reports that the gesture has no key path, not that the page is unusable.
- **Measured scope (17 Dec 2026), one run per page:** the 3 showcase folders report 0. Of the 16 component pages, `components/marquee` reports the drag-to-scroll row on a `div` with no key handler (2 findings per size, 4 across the desktop and phone runs) and `components/quote-carousel` reports 2. The other 14 component pages report 0. The marquee is the honest case for a warning rather than a failure: the row's links are reachable by Tab, so the content has a path, while the drag itself does not - which is exactly the distinction the rule refuses to guess at.
- **C304, and what it changed (17 Dec 2026):** the first version looked for a key handler on the element itself and for a native control, and nothing else. The standard build of these widgets is a focusable element with a role that carries the keyboard contract, driven by one document-level key dispatcher, and that shape warned - both halves of the pair the rule exists to separate. A rule that reports the accessible version of the thing it is looking for is worse than no rule. The rule now counts four keyboard paths: a native control, a key handler on the element, a focusable element whose role carries the contract (`slider`, `button`, `tab`, `switch`, `checkbox`, `option`, `radio`, `menuitem`, `combobox`, `textbox`, `spinbutton`, `treeitem`), and a focusable element reached by a `keydown` on `document` or `window`. An element with none of them still warns, and the message now says what was looked for and what was absent rather than "no key handler on it". The rule is also read once, on the desktop pass, because the listener wiring does not change with the viewport - that is why the earlier counts were doubled. `tests/a11y-check.test.mjs` carries the court's four cases plus the deciding one: an accessible slider with `role="slider"`, `tabindex="0"` and a document-level ArrowRight dispatcher is clean, and the same role without a tabindex still warns.
- **Re-measured after C304 (17 Dec 2026):** `components/marquee` 2 lines, not 4 - two distinct elements (`mq-words`, `mq-imgs`), each printed once instead of once per viewport - and `components/quote-carousel` 1, not 2, one element. Both are real under the corrected rule: a drag-to-scroll container that is a `div` with no role, no tabindex and no key handler, so a keyboard user cannot scroll that row, which matters most under `prefers-reduced-motion` where the component's own copy says the row becomes a normal horizontal scroller. The showcases and `components/orbit-fan` report 0.
- **Status: FIXED as a WARN rule with a test.** `tests/a11y-check.test.mjs` builds one page holding all five cases - a bare `role="slider"` div, the same div with a `keydown` handler, a div holding a button, a native button, and a document-level `pointermove` - and asserts that only the bare one warns and that the run still passes. The two component findings are recorded here and not fixed in this commit.

## R-27 - The skill scripts are not type checked, and the largest of them is 11,560 lines

- **Severity:** Low
- **Location:** `skills/*/scripts/*.mjs`. Measured 17 Dec 2026: `git ls-files 'skills/*/scripts/*.mjs' | wc -l` is 38 files, `| xargs wc -l` is 20,442 lines, and the largest is `skills/taste-skill/scripts/consistency.mjs` at 11,560 lines. None of it is read by the type check R-17 added, which covers `tools/*.mjs` and `bin/*.mjs` (22 files, 1,543 lines).
- **Problem:** the same class of defect R-17 found twice in the small tree can sit in the large one: a value that is a path or a flag, a field read off a value that can be null. `consistency.mjs` is a checker that several other skills and the ship gate run, so a wrong field there is a wrong verdict everywhere.
- **Decision, with the reason (17 Dec 2026):** not in this repair. Extending the same `tsc` pass over 38 more files, one of them 11,560 lines, is not a config change: it will surface an unknown number of errors in code this repair has not otherwise touched, and fixing them is its own measured piece of work rather than something to fold into a gate step that has to stay fast. It belongs in the repair plan as its own item, so this entry exists to make the gap a recorded one instead of an implied one.
- **Proposed correction:** a second tsconfig (`tsconfig.check.skills.json`) over `skills/*/scripts/*.mjs`, run first as a report to size the work - file count, error count, and the worst offenders - then fixed file by file with no suppressions, then made a gate step once it is clean. `consistency.mjs` first, because it is the largest and the most used.
- **Verification:** the report run's numbers recorded here, then a gate step that passes with 0 errors over the skill scripts.
- **Status: OPEN, deferred deliberately.** The measurement is above; the sizing run is the next step whenever this is picked up.

## R-28 - No physical device has ever been tested, and the protocol now says so

- **Severity:** Medium
- **Location:** every showcase page's performance status. The owner's phase 4 names the defect directly: Chromium CPU throttling does not prove low-end Android performance, and this repo has been reporting category A results - a desktop Chromium at an emulated viewport, with `budget-check.mjs`'s delivered bytes and timings - in a project whose brief asks for device evidence.
- **Problem:** there was no device protocol, no report template, and no rule that a physical claim needs evidence. That is the shape that lets "performance verified" mean "a browser on a laptop held 60 fps", which is the claim the directive forbids.
- **What now exists:** `docs/DEVICE-TESTING-PROTOCOL.md` separates the three kinds of evidence (A automated browser simulation, B physical-device measurements, C manual visual inspection), gives eight reproducible scenarios, says what each recorded field is for, sets a minimum device matrix, and states the rule: never claim physical testing without a filled report. `docs/DEVICE-REPORT-TEMPLATE.md` is the report, and `tools/device-report.mjs` checks it - a report that says a physical device was used must carry every field the protocol asks for (a placeholder, a dash or a `<angle-bracket>` value counts as missing, and "not measurable" is accepted only for memory and battery), a report that says no is `NOT RUN` with exit code 3, and a physical claim with a hole in it is `FAIL` with the missing fields named.
- **Status of the measurements themselves: NOT RUN.** No physical device is available in the environment this repo is built in. Every category B row for the showcase pages is `NOT RUN`, and the protocol says so in its own final section rather than leaving it to be inferred.
- **The manual steps for whoever has a device:** run the eight scenarios on a mid-range Android phone on current Chrome and an iPhone on current Safari, fill `docs/DEVICE-REPORT-TEMPLATE.md` for each, and run `node tools/device-report.mjs <report>`; a `PASS` there is the first category B evidence this repo has.
- **Evidence the tool works:** `tests/device-report.test.mjs`, 7 tests - a complete report passes, a physical claim missing the device pixel ratio fails and names it, a placeholder fails, "not measurable" is accepted for memory and battery and refused for a frame time, no device is NOT RUN rather than a pass, the shipped template and the protocol are both NOT RUN (so a filled example cannot land in the template's place), and bad input exits 2.

## R-29 - The gate passed on a tree that was not the tree being pushed

- **Severity:** High
- **Location:** `tools/repo-gate.mjs`, the `build-llms` step, and the commit A263 (`426608a`) which it let through to a red CI run.
- **Problem:** `build-llms` regenerates `llms.txt` and `llms-full.txt` in the working tree before the tests run. A263 edited `docs/ENFORCEMENT.md`, which changes `llms-full.txt`, and the commit did not carry the regenerated file. Locally the step rewrote it, `tests/llms.test.mjs` compared the regenerated file against the generator and passed, and the gate reported 29 of 29 PASS. On CI, which regenerates nothing before testing, the same test reported `out of date: llms-full.txt`. The check verified something other than the thing being pushed, which is the same shape as the five hand-written numbers and the two range bugs.
- **Why it matters more than the red run:** a green gate that can be earned on a tree nobody pushed is worse than no gate, because it is trusted. Every later "gate PASS" on this branch rested on the same mechanism.
- **Fix:** a `tree-clean` step in `tools/repo-gate.mjs`, straight after `build-llms`: if `git status --porcelain` is not empty, the step fails and names the paths, and the run stops there rather than testing the regenerated copy. It covers `build-llms`, the README pack line, the warn counts and anything generated later, because it asks the general question rather than naming the generator.
- **Evidence:** `tests/repo-gate-tree-clean.test.mjs`, 3 tests - a generator that rewrites a tracked file fails the gate and the path is named and the suite never runs, a generator that changes nothing passes and the run continues, and an untracked file fails too because the commit has to match the tree the tests ran on. `AGENTS.md` carries the rule as the explanation, with the mechanism left to the step.
- **Second correction (C306, 17 Dec 2026): the snapshot could be beaten by pressing up-arrow.** Comparing against a snapshot taken at gate startup made the first run's own rewrite part of the second run's baseline: run 1 failed, run 2 passed on the same tree, and the ledger then recorded tree-clean as passed for that tree so every later invocation skipped it. One accidental PASS became permanent, and the flow it broke is the manual one - edit, commit, run the gate to verify, `push.sh --push-only` - which is A263 one keystroke later. The step is now `git diff --name-only` after the generators: anything the generators wrote and nobody staged fails it. Repeat-safe, no snapshot, no generator list to maintain, and it is what `push.sh` already means by staging everything first. The cost is that a manual run must `git add -A` first, which is written in AGENTS.md next to the build-llms line. The regression test is two consecutive runs on the same tree with a doc edit that changes a generated file, both of which must fail.
- **Third correction (C307, C308, 17 Dec 2026): half the output was invisible, and the message blamed the wrong author.** `git diff --name-only` is worktree against index, so a file a generator *creates* is in neither side and passed the step - the A263 shape for new output rather than rewritten output (C307). The step now also fails on `git ls-files --others --exclude-standard`, which is repeat-safe for the same reason as before: nothing is snapshotted, so an untracked file stays untracked and fails again. And the failure message said "the generators wrote these paths" while listing the caller's own unstaged edits beside the generated file; the step cannot tell them apart, so it now says "unstaged paths a commit cannot carry" and does not attribute them (C308). Both have tests, and the wording is asserted rather than assumed: the test checks the sentence and checks that the false clause is gone.
- **Status: FIXED for the red, then CORRECTED three times (C305, C306, C307/C308, 17 Dec 2026).** The first version of the step asked whether the tree was clean, and `tools/push.sh` stages everything with `git add -A` before running the gate, so on the ordinary push path the tree is dirty by construction and every normal push would have failed at step 2. CI could not see it because a CI checkout is clean, which is exactly why the first version passed everywhere it was tested and was wrong where it is used. The step now snapshots `git status --porcelain` before any step runs and fails only on paths that appear or change after the generators, so the caller's own staged work cancels out and generator output does not. Verified two ways: `tests/repo-gate-tree-clean.test.mjs` has the push-path case as its own test (a staged change plus a generator that changes nothing must PASS, and a staged change the generator also rewrites must FAIL), and the court's reproduction - stage an edit to `README.md`, run `npm run repo-gate -- --only tree-clean` - now reports `tree-clean: PASS (no path changed under the generators; 3 path(s) were already staged or changed by the caller)`. The red itself stays fixed: `llms-full.txt` is regenerated and committed.

## R-30 - The component gallery exists locally and is not published

- **Severity:** Low
- **Location:** `components/gallery.html`, generated by `tools/gallery.mjs`; the sixteen component folders it reads.
- **Problem:** the owner's phase 5 asks for a hosted interactive gallery: every component discoverable, live previews, source visibility, copy-code, responsive previews, keyboard and reduced-motion demonstration, accessibility and performance notes, attribution, install instructions. What existed was `components/index.html`, a grid of static `preview.webp` screenshots linking to each demo page.
- **What now exists:** a generated page with, for each of the sixteen components, the component's own demo page in an iframe with a desktop/phone width switch and a link to open it alone; the shipped source of every HTML, CSS and JS file in a panel with a copy button; the file count and byte weight read from disk; the licence and attribution read from the component's own credit file; the install line naming the actual files; and accessibility and reduced-motion notes taken from the component's README, printed as "not stated in the README" when the README does not state them rather than invented. No image appears anywhere on the page: a preview that is a screenshot is the thing the brief forbids, and a test asserts there is no `<img>`.
- **Reduced motion, stated honestly:** the page cannot switch a media query on the reader's behalf, so it does not pretend to. It says how to set the operating system's preference on macOS, Windows and Android, and notes that a toggle on the page could only fake it.
- **Measured:** `node tools/gallery.mjs` writes 16 sections and 386,936 bytes; `node skills/anti-ui-slop/scripts/slop-check.mjs components/gallery.html` reports 0 fail and 0 warn over 40 rules; `tests/gallery.test.mjs` has 4 tests - the committed page matches the generator, every component folder has a section and an iframe pointing at its own `index.html`, no `<img>` anywhere, and every shipped file has a source panel and a copy button.
- **C309 and C310, both about what the page says (18 Dec 2026):** the Accessibility and Reduced-motion rows printed whatever line of the README matched a loose keyword, so twelve of sixteen accessibility rows began with a markdown heading, an HTML tag or a table row, all sixteen reduced-motion rows were a heading (eight literally "## Behaviour (desktop, phone, keyboard, reduced motion)"), the "not stated in the README" fallback never fired on this corpus, and "aria" inside "variant" handed three components their own tagline back as an accessibility note. A note is now a bullet, with no table pipe and no tag, preferred from the README's Behaviour section where every component states keyboard, touch and reduced-motion behaviour; the keyword test uses word boundaries; and the fallback now fires for one component, so it is exercised rather than assumed. The Licence row took the credit file's `attribution` field, which describes the repo's own preview screenshot, so a page promising no screenshots printed the word Screenshot in its licence line; it now uses the credit's title, author and licence (C310). Three tests hold it: no note may start with a heading marker, a pipe, a tag or a backtick, the fallback must appear at least once, and no licence row may mention a screenshot.
- **Status: FIXED locally. Publishing is NOT RUN and is the owner's.** No hosting credentials exist in this environment, and enabling GitHub Pages is a settings change on his account. `components/README.md` states exactly what a publish requires: upload the whole `components/` folder, keep `gallery.html` beside the component folders, serve `index.html` as the directory index, no server code and no keys.

## R-31 - The five ways to use this repo were one README section, and the npm package is not the repository

- **Severity:** Low
- **Location:** `README.md` lines 30-33 and the absence of a quick start; `package.json`'s `files` list.
- **Problem:** the owner's phase 6 asks for the difference between installing individual skills, installing the complete repository, using the components, using the documentation, and running the QA tools to be obvious, with every install command verified and the requirements, environments, updating, uninstalling and troubleshooting documented. What existed was four `npx` lines in the README and no statement of what the package does not carry.
- **The fact that matters most:** the npm package is not the repository. Measured with `npm pack --dry-run --json`: the tarball carries `LICENSE`, `README.md`, `bin`, `package.json` and `skills` - 1,143 files - and **not** `components/`, `docs/`, `tools/`, `showcase/`, `tests/` or `examples/`. So the CLI cannot install the components or the documentation, and the QA tools run in place from the repository rather than being installed as commands.
- **What now exists:** `docs/QUICK-START.md`, one section per way of using it, each with the command and what the command does **not** do; requirements (Node 22+, Chromium only for the browser checks, a static host for anything built from the components); supported environments; updating, uninstalling and a troubleshooting table; and a closing section stating plainly what the CLI does not do.
- **Every command was run in a clean temporary directory and its output quoted from that run:** `install threejs-3d-premium --to <dir>` gives `installed threejs-3d-premium -> <dir>/skills/threejs-3d-premium` and `1 skill(s), 5 files.`; `doctor` gives `threejs-3d-premium: clean (5 files match this package)` and exits 0; a drifted file gives `drifted: SKILL.md` with exit **1**; an added file gives `extra: EXTRA.md` with exit **1**; `install --force` comes back clean.
- **Evidence:** `tests/quick-start.test.mjs`, 6 tests - `list` names skills with descriptions, install lands the files and doctor reports clean, doctor exits 1 on drift and on an extra file and `--force` restores, the CLI changes nothing in the repository it runs from, the package's `files` list is exactly `bin` and `skills` (so the guide's sentence stays true), and every `ultra-web-developer <verb>` in the guide is a verb the CLI has.
- **Status: FIXED.**

## R-32 - `--force` overwrote files but never removed the ones you added, so `doctor` stayed red

- **Severity:** Medium
- **Location:** `bin/ultra.mjs`, the `install` branch.
- **Problem:** `--force` copied the package's files over the installed copy and left everything else in place. A reader who ran `install <name> --to . --force` after adding a file of their own got `extra: EXTRA.md` from `doctor` and a non-zero exit, which is the one thing `--force` exists to prevent. The test then hid it: it deleted the extra file itself with `rmSync` before running `--force`, so the check passed on a state no caller is ever in.
- **Fix:** `--force` removes the installed directory and copies the package's copy in its place, so the result is the package's tree and nothing else. The help text now says "replace the installed copy with this package's, pruning files you added" rather than "overwrite".
- **Evidence:** `tests/quick-start.test.mjs` - the extra file is no longer removed by the test; after `--force`, `existsSync(EXTRA.md)` must be false and `doctor` must exit 0. 6 tests, 0 fail. Run by hand: `install --force` prints `1 skill(s), 5 files.` and `doctor` prints clean.
- **Status: FIXED.**

## R-33 - Two component pages put text below the contrast floor, and nothing ran the corpus

- **Severity:** Medium
- **Location:** `components/quote-carousel/quote-carousel.css`, `components/quote-carousel/index.html`, `components/image-trail/image-trail.css`, and five components fixed in the same pass (`orbit-fan`, `magnetic-button`, `page-transition`, `footer-wordmark`, `sticky-story`).
- **Problem:** the reduced-motion and dim states are painted with CSS `opacity`, and several dim factors were chosen for depth with no contrast figure behind them. On `#ECE4D4` the quote carousel's inactive slide measured 3.57:1 for its 12px numerals and 4.47:1 for its caption, and its accent `#6E8B74` measured 2.96:1 on the same ground; image-trail's 12px numerals at `opacity:.6` measured 3.57:1. Each fix was verified on its own page, which is how two of them survived to a second round: no check ran the whole set.
- **Fix:** quote-carousel's slide dim `.5` to `.72` (4.72:1), its caption `.7` to `.72`, and its accent `#6E8B74` to `#566C5A` (4.50:1); image-trail's numerals `.6` to `.72` (4.98:1). No acceptance-marker mechanism was added and no rule was softened.
- **Evidence:** the full corpus - `node skills/accessibility-and-reduced-motion/scripts/a11y-check.mjs components --pages <all 16>` - now reports **0 FAIL contrast** and `VERDICT: PASS` over 16 pages, 3 passes each (desktop, reduced motion, phone). `tests/component-contrast-corpus.test.mjs` runs that corpus and fails on any finding, naming it; it is 1 test and passes.
- **Still to check by eye:** the run leaves 130 text blocks on images, glass or media, which the checker reports rather than judges; that is unchanged by this fix and is listed as unverified in the report.
- **Status: FIXED.**

## R-34 - `push.sh --push-only` moved main, and the script's own line saying so was cut off

- **Severity:** High
- **Location:** `tools/push.sh`, the `--push-only` branch and `push_head`.
- **Problem:** the `--push-only` branch set `REFSPEC=HEAD:main` inside the script, before it read the environment, so a caller's `REFSPEC=repair/2026-12-17` was silently discarded and the push went to `main`. Measured: `origin/main` moved from `72e8296` (249 commits) to `40872bd` (284), gaining 35 commits - the 34 repair commits that were only on `origin/repair/2026-12-17` plus A272. It is a fast-forward: one parent, 0 merge commits, `72e8296` an ancestor. Nothing was rewritten and nothing was force-pushed. The push line printed `pushing repair/2026-12-17 -> main`; the caller's `tail -6` cut it, and the check afterwards was `git rev-parse origin/main`, which proves a push arrived and not which branch moved.
- **Fix:** one resolved target - `<src>` or `<src>:<dst>`, destination is the branch that moves - defaulting to the branch checked out here, never main. `--allow-main` is required to move main and `--allow-branch-mismatch` to move a branch other than the checked-out one. After the push the script prints the destination ref with the remote's value before, after and the local HEAD, exits non-zero when they disagree, and its last line names the branch that moved. `--dry-run` resolves and prints the target without a push.
- **Evidence:** `tests/push-sh-target.test.mjs`, 5 tests, 0 fail, 0 skipped.
- **What this does not do:** it does not undo the push. Moving main back is a force-push and takes the choice away from the owner, who has not been asked; the keep-or-move-back decision is his. It also cannot stop a caller who bypasses the script, which is why the pre-push hook and CI remain.
- **Status: FIXED** for the script; the state of main is **OPEN** pending his keep-or-move-back call.
- **Follow-ups C314 and C315, fixed in A275:** on the deliberate cross-branch path the push succeeded and then aborted, because the read-back compared the destination against `git rev-parse HEAD` rather than against the refspec's source; and the banner named the checked-out branch as the source instead of the refspec's. The source is now `${REFSPEC%%:*}`, HEAD only when the refspec is a bare branch, the failure message names what it compared against, and the banner prints `pushing <source> -> <destination>`. Two source assertions named PROXY, since a driven cross-branch push needs a scratch remote this harness refuses.

## R-35 - The contrast check reported unmeasured text as a count, so nobody could check it

- **Severity:** Low
- **Location:** `skills/accessibility-and-reduced-motion/scripts/a11y-check.mjs`, the contrast loop.
- **Problem:** text whose background cannot be resolved is counted and not judged, which is right, but the only output was `9 text blocks sit on images, glass or media: check those by eye or with the screenshot`. The person told to check them had a number and no list. On `components/sticky-story` that was 9 blocks across three runs.
- **Fix:** each unmeasured block is recorded as `{text, selector, why}` - the text it shows, a selector of the element and up to four ancestors, and the reason (transparent text fill, no background colour behind it, opacity under 0.05 at measure time) - printed under its run and carried in the `--json` output as `unknownDetail`. The count is unchanged and still printed.
- **Measured on sticky-story after the change:** 9 across three runs, named: desktop lists 5 (`header.cx-top` All components, Zyqor, Components, the Source link, and `figure.ss-frame.is-active > figcaption` Project one), phone lists 4 of the same, reduced motion 0.
- **Margin note, not a defect:** `STEP 02` measures 4.56:1 against a 4.5 floor and the rail numbers 4.75:1. Both pass and both are within one hex value of a regression, so a later colour tweak can cross the line without anyone noticing; the corpus test in A272 is what would catch it.
- **Evidence:** `tests/a11y-unmeasured-list.test.mjs`, 1 test, 0 fail; `tests/a11y-check.test.mjs` and `tests/a11y-opacity-contrast.test.mjs` still pass, 4 tests, 0 fail.
- **Status: FIXED.**

## R-36 - Phase 7's performance audit, measured item by item

- **Severity:** Low
- **Location:** `showcase/humdinger/js/story.js` and the rest of the phase 7 list in the owner's spec.
- **Problem:** the owner's phase 7 names ten priorities and one rule - profile before changing visual effects, and never silently remove a signature shader, animation, 3D scene, material quality, visual depth or essential interaction. The repo had checkers for some of them and no single record of what had been measured.
- **Done so far:** per-frame allocation. `gpu-check` over `showcase/` reported one finding, `showcase/humdinger/js/story.js:230` building a pose object literal inside the frame loop; it now mutates one buffer. After: 0 fail, 0 warn over 11 sources in 10 files, 3 rules. Pixel-identical before and after under a deterministic render (md5 `caef2bf7c4d448df6fa46d859e5e461d` both times), `window.__hd.firstFrame` true, no console errors.
- **Item 4, pause invisible scenes - measured, and it does not apply to this showcase.** The WebGL stage is two `position: fixed` canvases covering the viewport (`getBoundingClientRect` 0..900 at scrollY 0, 9600 and back), so it is never geometrically invisible: it is the composition behind every section, and `targetPose(w)` poses it per section. A rect-based visibility gate therefore cannot pause anything, and an IntersectionObserver on the canvas stops reporting once the element it holds is replaced by the stage, which is what an earlier attempt measured as a working pause - 0 renders offscreen and 0 after returning, because the observed node was detached and its rect was all zeros. Both attempts are reverted. What the loop already does is correct for the only real invisibility: `if (document.hidden) return`. The 3 fps seen in this environment is software rasterisation, not a page defect - `UNMASKED_RENDERER_WEBGL` reports `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)` - so absolute frame rates here are not evidence about a device, which is what `docs/DEVICE-TESTING-PROTOCOL.md` already says about category A. Measured in the same environment: 70 rAF callbacks per 2s at the hero before boot completes, 120 per 2s afterwards with a 16.7ms median gap, 284 DOM nodes and 9.5 MB heap constant across four samples.
- **Item 7, adaptive DPR - measured, policy landed, not yet wired.** `scene.js` set `setPixelRatio(Math.min(devicePixelRatio || 1, phone ? 1.75 : 2))`, a static cap that is never lowered. Measured here at 1440x900: deviceScaleFactor 1 gives 6 frames per 2s at a 400ms median gap with 1440x900 backing stores, deviceScaleFactor 2 gives 3 per 2s at 1516ms with 2880x1800. `showcase/humdinger/js/dpr-policy.js` holds the decision as a pure function with hysteresis (down on a miss, up after ~2s of good frames, hold in between), and `tests/dpr-policy.test.mjs` covers the five decisions. The scene is wired as of A280: the old value is the ceiling, the floor is 1, one frame time is sampled per rendered frame and a change costs one setPixelRatio plus resize. Measured on this software renderer at deviceScaleFactor 2: the WebGL stage went 2880x1800 at 4s, 2520x1575 at 7s, 1440x900 at 10s and held, while the 2D overlay canvas stayed 2880x1800 because that path is untouched - ratio 2 to 1.75 to 1, stopping at the floor. The composition holds at the lower ratio (screenshot in the changelog bullet). Browser files run one per command against it: harden-check 13, motion-consistency 8, consistency-paint-order 1, consistency-focus-cover 1, ci-showcase-gates 4, budget-time-to-content 1, all 0 fail.
- **Items 5 and 6, asset loading and texture compression - measured, and there is nothing to compress.** Shipped payload, tracked files only, at f030de7, by `git ls-tree -r --long f030de7 -- showcase/<name> | grep -v "/\.build/" | awk '{n++; s+=$4} END {print n" files, "s" bytes}'`: humdinger 38 files / 457,176 bytes, neel 18 / 231,330, tidepool 14 / 229,930. With `.build/` counted the same command gives 39 / 460,860, 19 / 235,014 and 15 / 231,011.
- **The first figure did not reproduce, and is corrected here.** A286 said humdinger 39 files / 460,120 bytes "excluding .build/", which matches the with-`.build/` count of a different tree and contradicts its own stated exclusion. A288 then said 39 / 472,548, measured with `find` over the working tree, which counts an ignored build artifact - `showcase/humdinger/.taste-skill/consistency/rendered.html`, 15,372 bytes - that is not in the repository. A288 also explained the gap as `dpr-policy.js` and its test landing after the measurement; that was wrong, both landed in A278, three commits before A286. The real difference between the two figures is 740 bytes, A287's edit to `dpr-policy.js`. The numbers above are from `git ls-tree` on the commit the sentence names, which is the only thing a reader can rerun and get the same answer.
- **Item 6, texture compression: not applicable.** Every texture in `scene.js` is a `THREE.CanvasTexture` built at runtime, 6 of them; there is no `GLTFLoader` or `TextureLoader`, and no `.glb`, `.gltf`, `.ktx2` or `.hdr` anywhere in the folder; the environment is `PMREMGenerator` over `RoomEnvironment` rather than a downloaded HDR; and the seven webp files are the no-WebGL fallback that `nogl.js` references as `img` elements. A compressed-texture pipeline would compress nothing.
- **Item 8, rendering and scheduling - measured.** At rest on the booted hero, a MutationObserver over the whole document counted 18 DOM mutations in 2,572ms on this machine, about 7 a second: 16 child-list and 2 attribute changes. The reviewer measured 7 in 3,238ms on the same page with the same method, and the difference is frame rate on a software renderer. Both support the same conclusion - the loop is not rewriting the DOM every frame - but the number is a shape, not a budget: a reader who treats 18-in-2,572ms as a threshold will be measuring their machine, so the machine belongs beside the figure. The loop is not rewriting the DOM every frame, and the two candidate hot spots (`domFor(w)` and `seq.frame()`) only touch nodes whose state actually changed. Nothing to change here, and the number is recorded so a future regression has a baseline.
- **Item 9, caching - measured, and the gap is recorded rather than fixed.** `grep -ci cache-control showcase/*/vercel.json` returns 0 for all three showcases: the only cache header in those files is HSTS's max-age. Asset filenames are unhashed (`stills/hero.webp`, `fonts/bricolage-hd.woff2`), so every visit revalidates them instead of reusing them from cache. Adding a Cache-Control policy is a deployment-config change that cannot be verified from here - there is no deploy in this run and no host to measure against - so it is written down as the next caching step rather than claimed as done.
- **Still to measure, named rather than implied:** redundant GPU work and buffer/texture/geometry reuse beyond what `gpu-check` reads; pausing scenes that are offscreen; asset loading order and texture compression (no compressed-texture path exists in the showcases); adaptive DPR against measured device capability; frame scheduling; caching. Each gets its own entry here with the command that produced its number, in the commits that follow.
- **Status: PARTIALLY FIXED.**

## R-37 - The corpus contrast test could not tell a killed child from a verdict, and CI proved it

- **Severity:** Medium
- **Location:** `tests/component-contrast-corpus.test.mjs` (added in A272).
- **Problem:** one child process ran all sixteen component pages, about fifty seconds of work, and the test asserted `/VERDICT: PASS/` in its output. On CI that child died around the fifty-second mark with its output truncated mid-page-list, so the assertion failed with a message that read like a contrast finding. CI run 50167068951: 674 tests, 673 pass, 1 fail, `not ok 142 - every component page passes the contrast check`. Nothing had actually failed the contrast check - the findings list was empty.
- **Fix:** the corpus runs in batches of four, each its own child (120s limit, 32MB buffer), and the invariant is the child's exit status, not its output: a batch passes only by exiting 0. The old version was safe by accident of the tool printing exactly one verdict at the very end, so a tool that printed a verdict earlier would have let a killed batch pass with the contrast lines empty. An abnormal exit now fails with `exited abnormally (status null, signal SIGTERM, spawn error ETIMEDOUT, 0 bytes) - a batch must exit 0, and this is the process dying, not a contrast finding`; an exit 0 with no verdict fails as `the output is not the run this test thinks it read`; an exit 0 carrying a FAIL contrast line fails as a finding.
- **Evidence:** the abnormal path driven deliberately - a 50ms batch timeout reds the test naming status null, SIGTERM, ETIMEDOUT and 0 bytes - and the real run passes, 1 test, 54.7s, all sixteen pages.
- **What this does not explain:** why the child died on that runner. It is reported now instead of disguised; if it happens again the message will say killed and name the batch.
- **Status: FIXED.**

## R-38 - changelog-claim could not see a bullet that lost its newline

- **Severity:** Medium
- **Location:** `tools/changelog-claim.mjs`, the bullet parser and the range comparison.
- **Problem:** bullets were parsed as lines starting with `- `. A bullet written without a newline before the previous one therefore read as a single bullet led by the newest id, so the older ids were never compared and were never missed. By A280, A272 through A279 were joined onto one 12,978-character line with every word intact. Measured bullet counts per commit: 77 at each of 40872bd through 48c0c16 with a different newest id each time, 78 at the A280 commit - a flat count with a new newest bullet is the signature of replacement rather than addition.
- **Fix:** split on the `- A<number> ` boundary, not on newlines, so a joined bullet is still read as itself; and compare the full bullet set between a commit and its parent, with the missing bullet quoted. One comparison catches joined, deleted and duplicated bullets.
- **Evidence:** `tests/changelog-claim.test.mjs`, 40 tests, 0 fail - including a commit that drops a bullet exiting 1 with `a bullet present in the parent is missing from this commit: "- A899 second bullet naming a.txt"`, and a commit that keeps every bullet exiting 0. The real range now reports 8 bullets for A273-A280.
- **Status: FIXED.** The changelog itself was repaired in A280 (85 bullets, A272-A280 each once, newest first, no duplicates).

## R-39 - The repo gate does not cover the DPR sampler, and two defects passed it green

- **Severity:** Medium
- **Location:** `tools/repo-gate.mjs` and the test suite, against `showcase/humdinger/js/dpr-policy.js` and `scene.js`.
- **Problem:** C316 and C317 - a `changed: true` on moves that did not move, and a limit cycle in the hysteresis - were both present in the tree when CI returned green on 0cf04fe. Nothing in the suite reads the flag the scene acts on, and nothing drives the sampler across a ratio boundary, so a full green gate said nothing about the behaviour this feature exists for.
- **What covers it:** the ten tests in `tests/dpr-policy.test.mjs`, and only those. They drive 4000 frames on a monotonic cost model and 2000 more with zero changes, drive the non-monotonic 34ms/17ms model and require it to settle, pin the ratio at both ends and require zero changed events, and require the down path to respect dwell.
- **What a reader should take from it:** green on a DPR change does not mean the sampler behaves. The gate covers the repo's structure, links, claims and pages; it does not cover frame-time policy, and this is the second time tonight a green gate has been silent about the thing that mattered.
- **Status: RECORDED.** No gate change is proposed here; a sampler test at the gate level would need a device or a simulator, which is R-28's open problem.

## R-40 - The DPR policy's down dwell, and the conservative behaviour that is deliberate

- **Severity:** Low
- **Location:** `showcase/humdinger/js/dpr-policy.js`.
- **Change (A285):** the down path had inherited the up path's 120-frame dwell, so a device four times too slow took 19.3 seconds to reach the floor. It now waits 12 frames - about half a second at 40ms a frame - which cannot reintroduce a cycle because the period of any oscillation is set by the up path's 360 good frames.
- **Five models, 4000 frames each, all bounded and settled (no change in the last thousand):** always-slow 40ms - 4 changes at frames 2, 15, 28, 41, final 1; slow at the floor - 3 changes at 2, 15, 28, final 1.25; fast at the ceiling - 0 changes, final 2; the 1.75/1.5 limit cycle - 2 changes at 2 and 15, final 1.5; jank every 150 frames - 4 changes at 2, 152, 302, 452, final 1.
- **Deliberate, recorded rather than fixed:** a mildly janky device settles at the lowest ratio it reached, because climbing back to a ratio the policy abandoned needs four times the good run (360 frames). That is the conservative direction, and without a device to measure against, loosening it would be a guess.
- **Status: FIXED** for the down dwell; the conservative climb is **recorded behaviour**.

## R-41 - A ratio abandoned twice is excluded for the session

- **Severity:** Medium
- **Location:** `showcase/humdinger/js/dpr-policy.js`.
- **Problem (C318):** the abandoned map multiplied the climb requirement by four, which lengthened the period of a cycle without bounding it. A cost cliff between adjacent notches - 10ms at 1.25, 34ms at 1.5 - gave 33 changes in 6000 frames at gaps of 360 and 13: climb, drop thirteen frames later, repeat. Two renderer resizes every 373 frames on exactly the device the sampler exists for.
- **Fix:** structural, not temporal. A ratio may be abandoned once and re-entered once; a second abandonment excludes it for the session, and the up path skips any excluded ratio. No cost model can buy more than one climb-back per ratio.
- **Measured (6000 frames each):** 10ms/34ms cliff from 1.5 - 3 changes at frames 2, 362, 375, final 1.25; from the ceiling - 5 changes (descent at 2, 15, 28, climb-back at 388, drop at 401), nothing after frame 3000. 12ms/40ms - 3 changes from 1.5. Always-slow 40ms - 4 at 2, 15, 28, 41, final 1. Slow at the floor - 3 at 2, 15, 28, final 1.25. Fast at the ceiling - 0. 1.75/1.5 limit cycle - 2 at 2, 15, final 1.5. Jank every 150 - 4 at 2, 152, 302, 452, final 1.
- **Why per session, not per page load:** a page load re-measures the device from scratch, and the exclusion exists to stop a session oscillating, not to punish a device. Reloading is a fresh measurement and a fresh decision.
- **What a user sees when a ratio is excluded:** nothing at the moment of exclusion. The sampler simply stops offering that ratio; the page keeps rendering at the ratio it settled on. The only visible effect is that resolution does not go back up if the device later becomes capable, which is the deliberate conservative direction recorded in R-40.
- **Status: FIXED.**

## R-42 - gpu-frame-allocation cannot see a per-frame allocation reached through another file

- **Severity:** Medium
- **Location:** `skills/anti-ui-slop/scripts/gpu-check.mjs` (the rule), `showcase/humdinger/js/story.js` and `scene.js` (the site).
- **Problem:** the rule reads the body of a `requestAnimationFrame` or `setAnimationLoop` callback and resolves named callbacks in the same file. In humdinger the frame loop calls `drawLeaders(w)`, which calls `dev.anchors()` - five `THREE.Vector3` plus an object literal - and `stage.project()` per leader anchor, which cloned a vector. Seven allocations per frame while the "inside" section is pinned, and the rule reported 0 warnings for it because both allocations are in `scene.js`.
- **Fix (A289):** `anchors()` fills five vectors allocated once, `project()` reuses one scratch vector. Pixel-identical at the pinned section: md5 `5c2bdbf5fdcb6a6790aa6889c87048ad` before and after, at scrollY 5000 with five leader lines, and the same md5 twice on the unchanged code first, so the render is deterministic and the comparison means something.
- **Measurement attempted and inconclusive:** heap sampling via CDP at a 1024-byte interval over four-second windows gave 18KB and 8KB before the change and 8KB and 7KB after, which swings both ways. At this size the sampler cannot resolve it, and the register says so rather than quoting the run that agreed with the fix.
- **What the rule would need:** to follow a call into another module, which is a whole-program question rather than a text one. Until then the honest statement is that the rule covers allocations written in the animation callback's own file and nothing else, and this entry is the list of the ones it does not cover - one site, now fixed.
- **Status: FIXED** for this site; **RECORDED** as a limit of the rule.

## R-43 - Lint: measured, configured, and parked with the numbers

- **Severity:** Low
- **Location:** the repository has no lint step; phase 8 asks for one.
- **What was done:** ESLint 9.39.5 installed as a dev-only dependency (86 packages), a flat config with correctness rules only - `no-unused-vars`, `no-undef`, `no-unreachable`, `no-dupe-keys`, `no-dupe-args`, `no-cond-assign`, `no-self-compare`, `no-constant-condition`, `no-fallthrough`, `no-redeclare`, `no-unsafe-negation`, `valid-typeof`, `use-isnan` - and nothing disabled to reach green.
- **Measured counts, per directory, each its own process with a 2GB heap:** tools 1, bin 0, tests 27, skills 1,200, showcase 76, components 241 - 1,545 total. A single process over the whole repository runs out of memory; the per-directory loop does not, so the OOM was a heap budget, not a size problem.
- **Shape of the findings:** 1,250 of the 1,545 are `no-undef` and almost all are browser globals inside `page.evaluate` bodies in the Playwright-driven skill scripts and the showcase code - a config gap, not 1,250 defects. That leaves 295 from the other twelve rules. Of those, 24 are identified: 22 unused imports or variables (mostly test files; one is `tests/quick-start.test.mjs`, which imports `rmSync` at line 7 among six names from `node:fs` and uses it nowhere, after C311 stopped needing it), one unused `src` in `tools/finish-check.mjs`, and one `no-constant-condition`. **The remaining 271 are untriaged, and that is not a rounding error: 18% of the measurement has no stated class.** The run counted problems per directory, not a breakdown per rule, so which of the twelve rules they come from is not recoverable from what was kept; re-running per rule is the first step of the triage. A292's bullet read as a complete account of the findings and was not one (C320).
- **Why parked:** the owner re-prioritised physical-device verification above lint. Nothing is left in the tree: `package.json` and `package-lock.json` are reverted, the config file is removed, and `npm pack --dry-run --json` reported the same file count as before the experiment, so the published package was unchanged.
- **What landing it needs, in order:** declare browser globals per file group (showcase JS, the page-driving skill scripts, the two test files) so a genuine undefined identifier in Node code still fails; re-measure; fix by rule; add a `lint` script and a CI step; add a fixture that trips the linter deliberately and confirm the job goes red, because a lint step that cannot fail is not a check.
- **Status: PARKED** with the measurements above.

## R-44 - Two shell-injection sites in the guidance re-vendor tool

- **Severity:** High (a shell command built from an argument, in a tool the repo's own scripts run).
- **Location:** `tools/update-guidance.mjs`, the two `execSync` calls in `main()`.
- **Problem:** both child processes were command strings. The version came straight from `process.argv[2]` into `` `npm pack modern-web-guidance@${version}` ``, and the tarball name, read back from the temp directory, went into `` `tar xzf ${tgz}` ``. `npm run update-guidance -- '1.2.3; curl ... | sh'` was an arbitrary command with the invoking user's rights. The tarball name needed its own guard for a second reason: an argument-array call is not automatically safe when the argument is parsed as an option, and a file named `--checkpoint-action=exec=...` is a flag to `tar` rather than a name.
- **Fix (A293):** `spawnSync` with argument arrays and `shell: false` for both children; `resolveVersion` allows `latest` or a strict semver and throws on everything else before any child starts; `extractArgs` allows only a bare `<name>.tgz` (no path separator, no leading dash, no shell character); both children's exit status, signal and spawn error are checked and reported with a non-zero exit code.
- **Regression test:** `tests/update-guidance.test.mjs` runs the script with a hostile version and a shim `npm` first on PATH, and requires a non-zero exit, no marker from the payload, no invocation of the shim, and `refusing version` on stderr. It fails on the pre-fix code on the marker assertion. 6 tests in the file, 0 fail.
- **Sweep:** four remaining `execSync` call sites in three files, all literal command strings with no interpolation (`skills/model-optimisation-phone/starter/verify.mjs` twice, `tests/no-duplicate-files.test.mjs`, `tests/playbook-skill.test.mjs`), and all `execFileSync` sites pass argument arrays. Nothing in the repository now interpolates a variable into a shell string. The literals are left as they are: there is no value flowing into them, and rewriting them would be churn in a different change.
- **Status: FIXED.**

## R-45 - A test whose expectation was the branch it happened to run on

- **Severity:** Medium (it reddened main on the merge commit, and it hid behind a green local gate).
- **Location:** `tests/push-sh-target.test.mjs`, the first two tests.
- **Problem:** both ran `tools/push.sh` in this clone and derived the expected target branch from `git rev-parse --abbrev-ref HEAD`. Locally that is `repair/2026-12-17` and the script agrees. On a runner that checks out `main` the expectation became `main`, the script correctly refused to move the owner's branch, and both tests failed with the script's own refusal text as the error. CI on merge commit `21c8164`: 691 tests, 689 pass, 2 fail, these two.
- **Why the gate could not see it:** the local gate runs in a clone that sits on the repair branch, so the fixture's assumption held there. A check that reads its own environment is not portable by construction, and the gate has no second environment to run it in. This is the second entry in this register where a green gate said nothing about the behaviour that mattered (see R-39, R-42).
- **Fix (A294):** each run builds a throwaway repository with `git init -b repair/fixture-branch`, one commit and `tools/push.sh` copied in, and clears `REFSPEC` in the child's environment so an ambient value cannot decide what is measured. All five tests ask their question of a branch the fixture names.
- **Evidence:** reproduced before the fix in a worktree with main checked out - 3 pass, 2 fail, the same two test names. After it: 5 pass 0 fail on the repair branch and 5 pass 0 fail on a checkout of main. `tools/push.sh` is unchanged.
- **Status: FIXED.**

## R-46 - A guard whose test could not fail for it

- **Severity:** High. The guard protected the owner's branch, and the test that named it stayed green with the guard deleted.
- **Location:** the main guard in `tools/push.sh`, tested by `tests/push-sh-target.test.mjs`.
- **Problem:** the case ran in a fixture checked out on `repair/fixture-branch`, so `REFSPEC=main` hit the branch-mismatch guard first. The assertion matched `/would move main/`, and the mismatch message - "this push would move main while repair/fixture-branch is checked out" - contains that text too. Replacing the main guard with `if false` left 5 pass. The test could not distinguish "refused because it is main" from "refused because it is not the checked-out branch", which is the exact distinction the guard exists for.
- **Fix (A296):** the main case runs in a second fixture initialised with `git init -b main`, where main is checked out and the mismatch guard cannot fire, so the only possible refusal is the main guard's. The assertion now checks which guard spoke: it requires `/would move main/` and rejects `/while .* is checked out/`, across all three ways of naming main.
- **Controls, run not reasoned:** main guard replaced by `if false` - test 3 red, 4 pass. Mismatch guard replaced instead - test 4 red, 3 pass. Restored - 5 pass 0 fail on the repair branch and 5 pass 0 fail on a checkout of main.
- **The class:** a refusal test that matches text shared by two guards measures neither. The question to ask of every refusal assertion is which guard could have produced this message, and whether a second guard can produce the same words.
- **Status: FIXED.**

## R-55 - route.mjs had no experience-class routing

- **Severity:** Medium (the router is what an agent follows; two of the directive's three classes were unroutable).
- **Location:** `skills/premium-website-playbook/scripts/route.mjs`.
- **What it knew before (at d86a715):** one class-shaped flag, `--tier` NORMAL/ADVANCED/PREMIUM, parsed at line 133; the 3D default derived from the tier alone at lines 94-95; a printed route naming the tier and nothing else at line 155. The strings Beast and Flagship did not occur in the file (`grep -c -iE 'beast|flagship'` = 0), so a Beast Experience and a Production Flagship produced the same route.
- **What the directive asks for:** three experience classes - Production Flagship, Beast Experience, and Hybrid Flagship as the default (`docs/liquid-2027/reference/README.md`, "Three Experience Classes"; `02-ai-skills/tactile-liquid-web-2027/SKILL.md`, "Experience Classes"), all sharing one quality floor.
- **Fix (A310):** `--class production|beast|hybrid`, default hybrid, accepting the directive's display names; unknown classes exit 2. The class resolves the brief where it is silent - Beast routes the 3D step, Production never gains one - and PREMIUM's own 3D default yields to a Production Flagship, because the class is the more specific instruction. The class and its quoted requirement are printed above the route and carried in `--json`.
- **Precedence, and the one exception:** explicit `--3d`/`--no-3d`, then class, then tier. NORMAL stays a hard cap whatever the class asks for, because the budget is what cannot carry a 3D hero; when that happens the route says so on the class line rather than printing a class it is not delivering.
- **Evidence:** 8 tests in `tests/route-experience-class.test.mjs`; with the router change stashed, 1 pass and 7 fail; with it, 8 pass and 0 fail.
- **Status: FIXED.**

## R-56 - muddy-glass shipped, and the two fixtures it corrected

- **Severity:** Medium (a visual-quality FAIL rule; the kit's own guardrail 3).
- **Location:** `skills/anti-ui-slop/scripts/slop-rules.mjs`, fixtures, `SKILL.md`, `tests/slop-check.test.mjs`.
- **Rule:** a `backdrop-filter` on a surface with no tint (no background, or a fully transparent one) or no rim (no border and no inset highlight). Both halves are read from the declarations the stylesheet carries; the finding names the half that is missing.
- **Why WARN, not FAIL:** the corpus run over the repo's own pages - components, skill example pages, the Humdinger showcase - is clean. `slop-check skills/taste-skill/assets` is not: it reports `muddy-glass 3`, three blur-only surfaces in vendored third-party assets this repo does not edit. The inventory's severity rule is that a FAIL rule hitting a known-good file is not shipped, so it ships as WARN with those three recorded. **Promotion:** those three gone - fixed upstream or recorded as a deliberate surface - and the count is zero.
- **What it corrected on the way:** `glass-overuse-clean.html` and `glass-without-fallback-clean.html` were blur-only surfaces, so the new rule fired on both and their "silent on its clean fixture" tests went red. A clean fixture for a glass rule has to be real glass; both now carry a tint and a rim, and the rule was not softened to accommodate them.
- **Counts:** 41 rules, 82 fixtures (41 bad, 41 clean), and the three assertions that hold the number moved with the table. `tests/slop-check.test.mjs`: 72 tests, 0 fail.
- **Status: SHIPPED as WARN**, with the promotion criterion above.

## Renumbering record - C326: A298-A301 to A310-A313, R-47/R-48 to R-55/R-56

`upgrade/2026-12-18-muse`, pushed under the owner's GitHub identity by another agent and still moving, carries
A298-A303 and its own R-47. This branch carried A298-A301 and R-47/R-48, so four A-numbers and one R-number each
named two different changes. This branch moved: its five commits were rewritten so each bullet is born with its
final number, because a forward renumber cannot pass the claim check - a renamed bullet disappears under its old
id and names files the renumber commit does not touch. Old to new, with the SHA a reader will find now:

- A298 -> A310 - route experience classes - `319594e` rewritten as `4f02e34`.
- A299 -> A311 - RULE-INVENTORY Part 12, the three verified lists - `07140a0` rewritten as `d5ec110`, and its
  docs-hygiene amend `7f57be0` as `2c04f95`.
- A300 -> A312 - the class requirements as the directive's bullets verbatim, and the tier-check message quoted as
  it is (C324, C325) - `f11761e` rewritten as `2b86f45`.
- A301 -> A313 - `muddy-glass` shipped as WARN with its fixtures and the three vendored hits recorded -
  `3376b9e` rewritten as `9d63589`.
- R-47 -> R-55 - the router had no experience-class routing.
- R-48 -> R-56 - `muddy-glass` shipped, and the two blur-only fixtures it corrected.

The old SHAs are not reachable from any branch any more; they are recorded here because the review record of
C324, C325 and C326 names them. Nothing on the upgrade branch was touched.

## R-57 - the claim check was blind on a force push

- **Severity:** Medium. The gate that exists to stop a claim disappearing examined one commit on the only push that can delete a claim outright.
- **Location:** `tools/changelog-claim.mjs`, the `--range` branch that handles an unusable base.
- **Problem:** GitHub reports `before` as all zeros on a force push and on a new branch. The tool read that as "no usable base" and fell back to `HEAD~1..HEAD`, judging a single commit. A bullet deleted two commits back was invisible, and the run reported PASS.
- **Fix (A315):** widen to the merge base with the default branch - `origin/main`, `origin/master`, `main`, `master`, the first that resolves - and print that base in the mode line so the judged range is visible. `HEAD~1..HEAD` remains only as the last resort when no default branch resolves, which is the shallow-checkout case.
- **Evidence:** a fixture with the exact shape - a bullet on the base branch, deleted on the feature branch's first commit, then an unrelated commit - exits 1 on the new tool naming the dropped bullet and the widened range, and exits 0 on the old one. 43 tests in `tests/changelog-claim.test.mjs`, 0 fail.
- **Status: FIXED.**

### R-56 addendum - the reading was wrong in both directions (C328, A316)

`muddy-glass` first took the first `background` in a block and ran one `.test()` for a border anywhere in it. CSS
applies the last declaration, so the rule was wrong on the ordinary reset-then-override pattern: a tint after
`background:transparent` was reported as "no tint" (false positive), and a `background:transparent` or a `border:0`
declared last was reported as glass (two false negatives). Both halves now resolve last-declaration-wins per
selector, through the same `effective` machinery the rule's trigger already used. The three vendored findings
survive and are now specific - all three are "blur with no rim". R-56's promotion criterion stands unchanged and is
now measured by a rule that reads CSS the way the browser does.

## R-58 - content taken from upgrade/2026-12-18-muse instead of merging it

- **What it is:** a branch under the owner's GitHub identity carrying six A-numbers (A298-A303) in two commits, pushed by an agent that cannot be reached and that has since pushed again.
- **Why it was not merged:** the six-bullets-in-one-commit shape makes the claim check red commit-against-parent by construction, which is a red branch; its latest subject claims a rebase onto main `7374173` that git denies (`7374173` is not an ancestor of that tip); and nobody can ask its author to fix either.
- **What was taken, as our own commits with our own tests:** the Node 24 spec-reporter summary parser with absence-is-failure (A320), the guidance-index gate with the byte-verified `prompt-api` exception (A321), and the marquee and quote-carousel keyboard paths with `gallery.html` regenerated from its generator (A322). The marquee `role="region"` was shipped there without an accessible name, noted in that branch's own README; here it is only set when the row has a name to carry.
- **What was not taken:** that branch's lint triage - the 21 unused imports and variables it removed, and its counts (424 findings, no-undef 229, no-unused-vars 185). Those counts are its report, not a measurement this repo reproduces, and the removals are mechanical churn that belongs with the lint work in R-43 rather than in this rebuild. One line in it is a real defect and is left available as its own commit: `if (o.geometry === 'draco' || true)` in `skills/model-optimisation-phone/starter/optimise.mjs` always tried to import the Draco decoder.
- **Their branch was left exactly as it is:** no merge, no force-push, no comment, PR 4 still open.
- **Status: RECORDED.**

## R-60 - upgrade/2026-12-18-beast is superseded, not merged (A344)

- **What it is:** PR 13 at `0ddb34e` and PR 12 at `fe3aff8` carried the same tree apart from one CHANGELOG sentence; the fuller sentence was PR 12's.
- **What landed instead:** the ecosystem content was integrated on current main as its own change (PR 15, merge `984eddd`), with C337 fixed as A343 in the same integration. Both branch heads are now behind main and no longer merge cleanly.
- **Status: SUPERSEDED.** PR 13 stays open and unmerged on purpose, and nothing in it is lost: its content is on main. Do not merge it later; take any further change from main.

## R-90 - skill merges planned, not done in the beast round (A375)

- **Severity:** Medium. Six duplicate-ownership clusters make routing guesswork: asset/licence (asset-sources-and-licence-check into imagery-assets-licensing), award research (award-winning-reference-research into reference-research), client paperwork (kit-packaging-and-handoff into client-delivery-kit; client-delivery-kit vs client-site-delivery-workflow price duplication), structure (landing-page-structure into premium-website-playbook), vendored review (vercel-web-design-guidelines into accessibility-and-reduced-motion as an appendix), frame breakdown (reference-frame-breakdown into reference-to-video).
- **Why not in this round:** each merge deletes a standalone folder, which changes the skill count, the route, both indexes and every test that counts skills, and external agents may link the old paths. Doing six at once risks losing knowledge silently; quality over quantity was the round's rule.
- **Plan, one merge per commit, in this order:** reference-frame-breakdown, kit-packaging-and-handoff, landing-page-structure, asset-sources-and-licence-check, award-winning-reference-research, vercel-web-design-guidelines. Each commit: move content verbatim into the named home as a section, keep scripts, leave a redirect stub at the old path for one release, update skills/README.md, START-HERE.md, llms files and the count tests in the same commit, run validate + full tests + repo-gate. Boundary lines and the reels router landed in A375 so routing is unambiguous until then. 45 skills become 39 after these six (the audit's 34 also counted routing-only merges that keep their folders).
- **Verification:** after each merge, grep for the old skill name returns only the stub and the changelog; counts in README, START-HERE, package.json, skill.yaml and llms.txt agree with the folder count.
- **Status: FIXED (6 of 6 done).** A451 (19 Dec 2026) merged reference-frame-breakdown into reference-to-video: method text verbatim as its "Reference frame breakdown" section, old folder left as a README redirect stub (no SKILL.md, not counted; validate and the count tests are stub-aware), counts 45 -> 44 everywhere, internal links repointed. A593 (20 Dec 2026) merged kit-packaging-and-handoff into client-delivery-kit: the four packaging rules verbatim as its section J, `templates/handoff-checklist.md` moved unchanged, old folder left as a README redirect stub (LICENSE and CREDITS kept), counts 44 -> 43 everywhere, internal links repointed. A594 (20 Dec 2026) merged landing-page-structure into premium-website-playbook Step 6 verbatim (route 26 -> 25), old folder left as a README redirect stub (LICENSE and CREDITS kept), counts 43 -> 42. A595 (20 Dec 2026) merged asset-sources-and-licence-check into imagery-assets-licensing section 2 (source table, gate table, verify procedure, fastest paths; both scripts moved unchanged, tsconfig paths follow), old folder left as a README redirect stub (LICENSE and CREDITS kept), counts 42 -> 41. A596 (20 Dec 2026) merged award-winning-reference-research into reference-research section 7 (proof doctrine, source ladder, choosing, scripts, Pinterest, reference-to-build; both scripts and verified examples moved unchanged, PARKED typecheck path and tsconfig path follow, playbook route swaps the entry so the route stays 25), old folder left as a README redirect stub (LICENSE and CREDITS kept), counts 41 -> 40. A597 (20 Dec 2026) merged vercel-web-design-guidelines into accessibility-and-reduced-motion as its review appendix (top-20, source pin and SHA, usage, worked example, updating; references/command.md moved byte-identical, ATTRIBUTION.md and the upstream licence record moved with it, stub keeps LICENSE, CREDITS and ATTRIBUTION copies until stub removal, after which provenance lives only in the target), counts 40 -> 39. All six merges done: 45 skills became 39. The six redirect stub folders are removed one release later as a separate deletion. The reference-frame-breakdown stub folder is removed in the release after this merge lands, with its LICENSE and CREDITS provenance moving into reference-to-video at that point.

## R-91 - four component preview screenshots need a binary upload (A361, A374)

- **Severity:** Low. bento-feature-grid, bottom-nav, floating-glass-cards and stat-chips-row showed inline SVG placeholder cards in components/index.html because preview.webp binaries cannot travel through a text-only push.
- **Fix (A413, verified 20 Dec 2026):** the four screenshots were captured from their own demo pages, resized to 720x450 WebP and published as assets on the `component-previews-2026-12-19` release; the cards point at those URLs, with provenance written in components/README.md instead of credit sidecars the filesystem credit gate would fail as orphans. All 20 previews (16 local, 4 remote) were re-verified on 20 Dec 2026: bytes and sha256 match components/previews.json exactly, every one 720x450, and tests/component-previews.test.mjs pins the manifest, the page references and the browser naturalWidth. This entry stayed OPEN after A413 landed; A569 is the register catching up, not new preview work.
- **Status: FIXED (release-asset route).** The binary constraint itself is unchanged: if a preview is ever regenerated, it travels as a release asset (or an owner binary upload) and components/previews.json hashes move in the same change.

## R-230 - the tree and the published npm package shared one version with different contents

- **Severity:** High. `package.json` in this tree said 2.0.1, the same version the registry serves as `latest`, while the contents differed: the published tarball (10 December 2026, registry record 1124 files, `gitHead` `7c9f9c4`) carries 43 skills including `reference-frame-breakdown` as a skill and neither `app-redesign-system` nor `client-delivery-kit`; this tree carries 44 skills plus that name as a redirect stub. The registry description for 2.0.1 also claims "16 reusable components + vendored Modern Web Guidance" for a tarball that never contained `components/` or `guidance/`. A publish from the tree as it stood would have collided with the existing 2.0.1, and every count quoted for "the package" was ambiguous about which artifact it described.
- **Verification, measured 19 Dec 2026:** `npm view ultra-web-developer --json` (latest 2.0.1, fileCount 1,124, unpackedSize 21,170,318) against the `gitHead` tree with that commit's own `files` list applied, which reproduces 1,124 exactly once the two `.gitignore` files npm always excludes are removed; `npm pack --dry-run --json` on this tree for the local side. The published tarball itself was not unpacked.
- **Fix (A549):** the tree version moves to 2.1.0 as unpublished release preparation (`package.json` and `package-lock.json` together), the package description now says the components, guidance, docs and workflow are in the GitHub repo and not in this package, the redirect stub is excluded from the pack by a `files` negation so pack skill folders are exactly the 44 skills, and README plus `docs/QUICK-START.md` state the distribution contract surface by surface (repo clone, published 2.0.1, unpublished tree pack, vendored guidance repo-only). `tests/pack-integrity.test.mjs` pins the artifact: expected files present, dev and repo-only layers absent, every packed skill's frontmatter name and description, the `ultra` bin entry point and `--version`, README and description counts against the pack, and the tree version above the last published one.
- **Status: FIXED in the tree; owner action open.** Publishing 2.1.0 (or choosing a different next version first) is a maintainer call and has not happened; until it does, `npx` still installs 2.0.1 with its old registry description, and the GitHub repository description still says "43 agent skills, 16 UI components". At publish time the version pin in `tests/pack-integrity.test.mjs` and the published-version sentences in README and `docs/QUICK-START.md` must move with it.

## R-231 — Workflow hardening prepared, integration cannot write workflow files

- **Severity:** Medium. `.github/workflows/ci.yml` on main has no explicit `permissions:` (default token scope), no concurrency cancellation, no job timeouts, installs the qa-harness tree with `npm install` against a committed lockfile, and runs only on Linux, so the P3 cross-platform work has no Windows/macOS CI evidence.
- **Verified 20 Dec 2026:** pushing the prepared workflow change through the connected GitHub integration fails with `403 Resource not accessible by integration` on both the git-trees and contents APIs. This is the known workflows-permission limit, not a content problem.
- **Owner action:** apply the prepared patch (permissions contents:read, concurrency, timeout-minutes 30/15, qa-harness `npm ci --no-audit --no-fund`, cross-platform smoke job on windows-latest + macos-latest) and restore `tests/workflow-hardening.test.mjs` pinning it, in one commit. Until then P4 is NOT FIXED and no document may claim the hardening landed.
- **Status: REQUIRES OWNER ACTION.**
