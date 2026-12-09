# Changelog

## Unreleased - 2026-12-08
- C250+C251: tools/changelog-claim.mjs lists both sides of a rename (--no-renames in all three change-set modes) so a renamed file's old path cannot escape unnamed, and a bare file name covers only the root file of that name (nested files need the path or parent folder; supersedes the short-lived bare-workflow-name rule). Fixtures in tests/changelog-claim.test.mjs (24 total): rename with only the new path named fails, both named passes, a bare name against a nested readme fails, and the earlier bare workflow-name fixture now expects failure while the full path passes.
- C249: the reverse guard in tools/changelog-claim.mjs is rule-based: every touched tracked path must now be named by a new bullet (full path, parent folder, or bare file name), with an explicit allow list (the changelog itself, the two generated llms text files, and the npm lockfile only when the manifest is named). Six new fixtures in tests/changelog-claim.test.mjs (22 total): a workflow change under .github named and unnamed, a bare workflow-file name, the conditional lockfile pass and fail, a new root config file named and unnamed, and the updated allow-list fixture.
- tools/changelog-claim.mjs now checks .github/ both ways (a touched .github/ path no bullet names is a FAIL; a bullet may claim a .github/ path), after the ci.yml fix rode the last diff unnamed; two fixtures in tests/changelog-claim.test.mjs (unnamed workflow change exits 1, named exits 0).
- CI fix for the previous commit: the ubuntu runner has no Pillow, so the two contact-sheet tests in tests/build-spec.test.mjs passed locally but failed on CI; the workflow now installs Pillow before npm test and the test file documents the dependency.
- Audit A17: skills/build-spec-and-storyboard/SKILL.md neutralized ("Rule from the owner" -> "House rule"); its two scripts gained their first tests: tests/build-spec.test.mjs runs spec-lint.mjs on the worked example (READY, exit 0) and on a gapped spec (exit 1), and contact-sheet.py with 3 frames (refused) and 4 frames (exit 0). tests/skill-text-hygiene.test.mjs OWNER_ATTR adds the "rules? from the owner" marker. Route skills re-checked with no findings: client-site-delivery-workflow, unique-idea-and-concept, award-winning-reference-research, award-site-teardown-method, landing-page-structure (referenced paths, claimed test results and cross-references verified against the tree).
- Owner-decision attributions neutralized across the public tree (plain house-rule wording; wording provenance stays in the court verdict files): skills/premium-tiers-normal-advanced-premium/SKILL.md, skills/motion-graphics-blender/SKILL.md, skills/motion-and-scroll-storytelling/SKILL.md, skills/sound-design/SKILL.md, skills/backend-security-gate/SKILL.md, skills/award-site-teardown-method/SKILL.md, skills/award-winning-reference-research/SKILL.md, skills/premium-website-playbook/scripts/route.mjs, docs/ENFORCEMENT.md, docs/owner-rules.md, BUILD-RULES.md, ROADMAP.md, AGENTS.md, START-HERE.md, components/footer-wordmark/README.md, examples/react-framer-motion/README.md; new OWNER_ATTR markers in tests/skill-text-hygiene.test.mjs (skills, root docs and docs/ scans; CHANGELOG.md keeps its dated record); skills/gravitas-thinking/SKILL.md no longer claims its six agreements sit at the top of AGENTS.md (tests/cross-references.test.mjs).
- Audit A16 + ENFORCEMENT addition: skills/premium-tiers-normal-advanced-premium/SKILL.md Sources claimed its library sizes were gzip -9 while section 2.5 and vendor-size.mjs use gzip -6; corrected and pinned by tests/unit-consistency.test.mjs (the skill must state the level the script computes, never another). docs/ENFORCEMENT.md written-only section now lists the CC BY on-page attribution rule, honestly marked as having no automated check in this repo.
- Audit A14-A15 (cross-skill number conflicts): the playbook's typography step quoted body line-height 1.5-1.65, measure 60-75 and tracking -0.03em at 56px; typography-premium (the owning skill, the repo standard per the START-HERE precedence rule) says body 1.5-1.7, measure 45-75 and -0.035em at 56-80px. skills/premium-website-playbook/SKILL.md now quotes the owning skill; tests/typography-consistency.test.mjs extracts all three numbers from both files and fails on any future drift.
- C248 + credits trim: tools/credits-check.mjs no longer walks the source repo's site/ and assets/ trees (both absent here) and the site/-only CC BY attribution-visibility branch is removed with its helpers; the CC BY visibility rule stays as a written house rule (it never fired in this repo). Gate behaviour for the real folders is unchanged (158 assets, 0 fail). tools/credits-build.mjs walks the same real set the gate walks (skills/, components/, showcase/ and root files), groups component and showcase credits under their own names instead of a leftover Home page group, and its generated header names the folders it walked, built from the walk list itself. skills/asset-sources-and-licence-check/scripts/licence-probe.mjs message updated to match. tests/credits-build.test.mjs pins it: header names only folders that exist, the root favicon lands in a real Repo root group, no Home page group.
- C247: tools/changelog-claim.mjs drops the typed seven-name list; both guards now cover every root-level markdown doc (the allow list keeps CHANGELOG.md exempt), closing the hole where a doc outside the named seven rode along unannounced. A bare doc-name mention in a bullet now counts as a root-doc claim, so bullets name paths only when touched. tests/changelog-claim.test.mjs gains fixtures for a root markdown doc outside the old list: unnamed fails with the path printed, named passes.
- Audit A12-A13 (tools/): tools/validate.mjs guidance line no longer claims the unindexed guide file is an alias (wrong: the file is on disk but missing from the upstream index); it now prints both counts computed live (on disk vs in the search index). tools/audit.mjs header comment listed five merged checkers and omitted finish-check; corrected to six.
- C246 + A10 fixture: tests/measure-bundle.test.mjs now runs a copy of the bundle-measure tool from a temp tools/ layout, so it passes whether or not esbuild/three are installed in the checkout (verified both ways; with deps installed the tool run from a foreign cwd bundles correctly: raw 570,829 B, gzip-6 156.8 KB, within the ADVANCED 250 KB budget). tools/update-guidance.mjs exports indexGap and buildVendored behind a direct-execution guard; tests/update-guidance.test.mjs pins the gap re-derivation without network (two guides plus a one-entry index names the missing file; a complete index yields no key).
- Audit A11 (approved option a): tools/changelog-claim.mjs forward and reverse guards now cover the seven root docs named in its ROOT_DOCS constant; previously a root-doc-only commit could not pass the guard at all. tests/changelog-claim.test.mjs gains fixtures: root-doc-only commit with a naming bullet passes, unnamed fails with the path printed.
- Audit A10 (tools/): tools/update-guidance.mjs rewrites the vendored-guidance metadata file from a hardcoded template, which would silently drop the C245 known_upstream_index_gap record on the next re-vendor; it now re-derives the gap from the fresh copy and writes the field only when a gap exists. The invariant stays enforced by the readme-consistency test (on-disk minus indexed equals the one named exception, and VENDORED.json names it).
- Audit A9 (tools/): tools/measure-bundle.mjs anchored its dependency check, temp entry file and esbuild aliases to the caller's working directory, so it broke or lied when run from anywhere but the repo root; all paths now resolve from the tool's own location. tests/measure-bundle.test.mjs pins it (a foreign CWD faking the dependencies must not make it proceed).
- C245: guidance/VENDORED.json records the upstream index gap (one on-disk guide, built-in-ai/prompt-api.md, is missing from the upstream search index and stays vendored unmodified); tests/readme-consistency.test.mjs asserts on-disk guides minus indexed ids is exactly that one named file.
- Audit A5-A8 (root docs): AGENTS.md house rules no longer claim a root npm dependency (the React example self-installs; root has none, stale since A1); START-HERE.md drops Matter.js from the vendor list (not vendored) and fixes the tests run locally only line (CI runs the suite); docs/ENFORCEMENT.md hygiene line now states the docs/ scan scope (court folder excluded). All four pinned in tests/readme-consistency.test.mjs.
- Audit A2-A4 + C244: README.md drift fixed and pinned by tests/readme-consistency.test.mjs (guide count 203 -> 214 and feature count 250 -> 280 from the vendored index, content-build stamp matches the vendored guidance metadata, component list names the 16 real folders and dropped three removed ones, the stale byte-equivalent-to-gallery claim replaced with the current self-contained-demos fact). examples/react-framer-motion/README.md: root-dependency line corrected (root has no npm deps) and a Bundle size section added (about 397 KB raw / 131 KB gzip JS, above the NORMAL 80 KB budget, a starting point to tree-shake). tests/changelog-claim.test.mjs gains examples/ fixtures (unnamed change fails, named change passes).
- Audit A1: the root package.json framer-motion dependency was redundant - examples/react-framer-motion/README.md installs its own copy via its own package.json, CI never installs root deps, and nothing else imports it. Removed from package.json and package-lock.json; README.md tech-stack line and examples/react-framer-motion/README.md now say the example self-installs and the repo root has no npm dependencies. tools/changelog-claim.mjs: examples/ added to the checked-and-nameable folders.
- docs/ hygiene: the verbatim Hinglish line with timestamp in docs/owner-rules.md rewritten as a neutral house rule (no quote, no timestamp, no attribution); "owner rules" phrasings in docs/ENFORCEMENT.md, docs/owner-rules.md, docs/research-playbook.md reworded neutral; the docs/ scan in tests/skill-text-hygiene.test.mjs now runs the full marker set (PRIVATE + SKILL_ONLY + HINGLISH) with one explicit allowed line (English "cutting mat" in the oryzo-ai coverage doc; stale allowances fail the test).
- C243: tests/skill-text-hygiene.test.mjs now scans docs/ (the court folder excluded, it quotes banned phrases as evidence) against the PRIVATE private-chat marker list.
- History compacted to a fresh root on the owner's decision (9 Dec 2026): the 73-commit purge-day history was force-pushed away; this CHANGELOG and docs/court/ remain the work record, and a verified mirror bundle of the old history is kept outside the repo. (record only)
- C242: START-HERE.md step 6 no longer quotes the chat or the misspelt alias - now "Anti-slop (also called anti-AI-slop): polish until nothing reads as a default template"; same attribution removed from docs/owner-rules.md; tests/skill-text-hygiene.test.mjs PRIVATE list now bans owner-chat attribution patterns.
- Glass wording resolved (owner delegated the pick 9 Dec 2026): skills/premium-tiers-normal-advanced-premium now rules glass on chrome and controls only, never on reading text; the older every-screen line and its OWNER TO CONFIRM marker are dropped from SKILL.md and CREDITS.md; tests/skill-text-hygiene.test.mjs pins the resolved wording; verdict note in docs/court/skill-premium-tiers-normal-advanced-premium.md. Tier price labels and their OWNER TO CONFIRM markers stay (prices not final, per the owner 9 Dec 2026).
- Court: 11 proposed-* LEDGER cells flipped to keep where the critic round is confirmed closed (batches A/B/C + C101, accepted via main 9 Dec 2026); each verdict file in docs/court/ records the closure. 10 proposed-* skill rows remain (critic round not confirmed closed).
- C101 executed: the five product-hero-system pattern components stay; tests/component-provenance.test.mjs fails on any "ayzz" string in components/, any asset hash leaving the pinned manifest, or any new file in the five folders without a deliberate manifest edit; docs/court/skill-product-hero-system.md records the resolution.
- Court LEDGER repair, components: 36 stale pending cells set to the component court file's rulings (16 keep, 20 cut), cited per row; zero pending rows remain in docs/court/LEDGER.md.
- C241 + court LEDGER repair: every byte-to-KB/MB conversion in skills/ is now decimal (1 KB = 1000 bytes) - skills/qa-harness, skills/seo-and-meta, skills/award-site-teardown-method, skills/model-optimisation-phone, skills/taste-skill, skills/emil-design-engineering (DevTools presets kept bit-exact, labelled KiB-based); a pixel-average /1024 in skills/taste-skill/scripts/consistency.mjs rewritten as px.length/4; guard tests/decimal-units.test.mjs fails any unlabelled binary conversion. docs/court/LEDGER.md: 15 stale pending cells corrected to their verdict files' rulings (unique-concepts was already cut, batch 54). skills/pre-launch-checks/SKILL.md legal rows re-verified against live sources 9 Dec 2026 (e-Gazette DPDP text, gesetze-bayern ruling page); verdict files docs/court/ updated.
- Court round 2: verdict files extended (docs/court/), LEDGER statuses corrected. Fixes: skills/premium-tiers-normal-advanced-premium/scripts/tier-check.mjs now uses the decimal megabyte (was 1024*1024, 4.8% looser than the skills' own text); "1-1.5 MB" ranges now the single enforced "<= 1.5 MB" in skills/premium-tiers-normal-advanced-premium/SKILL.md and skills/performance-desktop-max-and-mobile/SKILL.md; docs/harden.md items 9 and 28 marked [lint] for harden-check (count now 6 machine-checked); tests/budget-table.test.mjs pins the total budgets across both SKILL.mds and both checkers.
- C239/C240: tools/product-check.mjs strips the template’s own sentences before judging a section (an unfilled template fails empty-section, not passes), flags only the template’s own fill-in tokens plus TODO/[NEED/lorem (markdown links and [sic] pass), and warns on an unsourced figure in Facts; tests/product-check.test.mjs. Stray-file guard in tools/changelog-claim.mjs: a touched path under skills/, tools/, tests/, docs/, showcase/, components/ or vendor/ that no new bullet names fails the push (allow list: llms-full.txt, package-lock.json, CHANGELOG.md); tests/changelog-claim.test.mjs
- gap 6: tools/product-check.mjs checks a filled PRODUCT.md brief against the template’s own section list (missing/empty sections and leftover fill-in tokens FAIL, thin answers WARN); docs/README.md index row; tests/product-check.test.mjs
- C238: craft-floor item 3 names low-contrast (under 3:1) beside tiny-text (under 9px); slop rules that can reach FAIL carry a machine-readable failAt, printed by slop-check --rules --json; the craft-floor test compares against that set with no hard-coded exceptions (skills/anti-ui-slop/scripts/slop-rules.mjs, skills/anti-ui-slop/scripts/slop-check.mjs, docs/craft-floor.md, tests/craft-floor.test.mjs)
- gap 5: docs/craft-floor.md, the machine-enforced ship minimum (every item names its checker and FAIL rule ids, verified by tests/craft-floor.test.mjs); docs/README.md index row; N19: finish-check strips CSS comments before printing a selector, with a fixture (tools/finish-check.mjs, tests/finish-check.test.mjs)
- finish-check: tool-internal output under skills/ excluded from tree walks by a visible EXCLUDE list (fragment.*, report.html, lab.html, *.template.html, make-fallbacks.html), never in a site folder or single file; ${template} img srcs skipped like [placeholders]; audit.mjs documents it inherits the same list (tools/finish-check.mjs, tools/audit.mjs, tests/finish-check.test.mjs)
- finish-check (tools/finish-check.mjs): actionable warnings with file:line and the real tag or selector; skips full-viewport fixed layers (position:fixed + inset:0), script-filled and [placeholder] imgs, imgs in aspect-ratio/fixed-height stages, and 100vh honoured by an m.html twin with svh/dvh/lvh; docs/harden.md and docs/polish.md state their [lint]-vs-person-read counts, computed in tests/finish-check.test.mjs
- gap 4 finish playbooks: docs/harden.md (long text, empty states, error states, i18n, layout under stress) and docs/polish.md (control states, spacing, type, surfaces, cold first look), linked from docs/README.md; their lintable items are tools/finish-check.mjs (finish-img-dimensions, finish-clipped-text, finish-truncated-text, finish-vh-fallback; all WARN review prompts, exit 0) with tests/finish-check.test.mjs, merged into tools/audit.mjs as the sixth checker (area finish) and wired as npm run finish-check in package.json; docs/ENFORCEMENT.md updated.
- seo-check no longer crashes on a corrupt og image (guarded PNG/JPEG/WebP readers; a short or truncated file returns null and the page gets an og:image unreadable WARN): skills/seo-and-meta/scripts/seo-check.mjs, tests/seo-sites.test.mjs. C234: tools/audit.mjs gains --fragment (auto-detected under skills/ without robots.txt and sitemap.xml), downgrading those two seo findings to INFO with a header note, and showcase/humdinger/vercel.json adds the recommended security headers so its web-security warn is gone; tests/audit.test.mjs.
- N18: the santioni INDEX cell keeps only the measured canvas value: docs/featured-site-coverage/awwwards-sotd/INDEX.md.
- tools/audit.mjs: one ranked findings report merging copy-lint, slop-check, seo-check, tier-check and web-security (every FAIL before any WARN; a checker that cannot run is itself a FAIL finding; exit 1 on any FAIL), wired as npm run audit in package.json, pointed to from tools/ship-gate.mjs on FAIL and documented in docs/ENFORCEMENT.md; tests/audit.test.mjs.
- colour-systems: santionispirits.com measured through a real browser session and added (near-black #1D1D1D, #FFFFFF type, #C82924 collection red; table now nine sites); gq accent #ADD8E6 marked not confirmed (it sits on a hidden dev-nav block); R4 dark-canvas band reworded to measured L 0.23-0.37 with 0.26-0.34 as the safe default; R5 notes plum at hue 347 is not purple; two26.studio award verified 9 Dec (SOTD, 7.39); INDEX.md drops the stale #121212 (it read the unsupported-browser page): skills/colour-systems/SKILL.md, docs/featured-site-coverage/awwwards-sotd/INDEX.md.
- colour-systems measured table gains a real two26.studio row (canvas #FAE3E2 over body #F8EEE8, ink #000000, accent #FF5400, probed 9 Dec) and now names why the-renaissance-edition (WebGL first viewport) and santioni-spirits (browser-unsupported page to headless Chromium) stay unmeasured: skills/colour-systems/SKILL.md.
- uniform-shadow now exempts 1px hairline rings and 1px inset top highlights (inset, blur 0, spread at most 1px) and warns only on real drop shadows: skills/anti-ui-slop/scripts/slop-rules.mjs, with the clean fixture extended both ways in skills/anti-ui-slop/scripts/gen-fixtures.mjs and skills/anti-ui-slop/fixtures/uniform-shadow-clean.html; skills/taste-skill/UPSTREAM-ASSETS.md recomputes to FAIL 0 / warn 7 and its glass-overuse verdict names the 12 files.
- slop-check stylesheet dedupe: `skills/anti-ui-slop/scripts/slop-check.mjs` counts each linked stylesheet once per run (Set keyed by resolved absolute path, so in-folder files linked by a page are not double-counted either), with a two-pages-one-stylesheet fixture in `tests/slop-check.test.mjs`. Taste assets re-run: 0 FAIL, 71 warn becomes 11 warn (three-equal-cards 25 to 3, uniform-shadow 41 to 4, glass-overuse 47 to 1 at the true 21 declarations, gradient-text 3 to 2); `skills/taste-skill/UPSTREAM-ASSETS.md` quotes the computed counts and `tests/taste-assets.test.mjs` recomputes them from `slop-check --json` instead of hardcoding.
- Docs/tests sweep: two stale "CI is parked" comments corrected in `tests/regression.test.mjs` and `tests/components-smoke.test.mjs` (CI runs on every push with Chromium, so those tests always run there); the rest of the docs/ and tests/ sweep found no changes needed.
- N16/N17: `docs/avoid-list.md` rows 41/44 no longer overlap - 41 names sparkles, emoji and the icon sets, 44 owns every arrow clause of MI-R11 (44 distinct rules still). `skills/taste-skill/UPSTREAM-ASSETS.md` names the last two asset warns: flat-hierarchy is moments/gallery.html (the library index page, left as upstream), and glass-overuse counts 47 because slop-check concatenates a shared linked stylesheet once per linking page (21 declarations really exist, library-wide, 1-3 per component). `CONTRIBUTING.md`: a new test that launches a browser must run once with CI=true as a non-root user before the push, and its first CI run read to completion before the next push.
- Fix for red CI on cc99256 and 280bbb9: `tests/taste-smoke.test.mjs` consistency.mjs smoke gave empty output in 0.4s on the runner (Chrome could not start; cause not yet seen in the log, hypothesis: no sandbox on the runner), so the test now launches Chrome through a --no-sandbox wrapper (script stays unmodified) and prints exit code, stdout and stderr on failure (record only on the cause).
- C228/C229: `skills/taste-skill/assets/layout/layout.css` hero--film pure #000/#fff pair set to the repo tints (colour-systems R8), `skills/taste-skill/assets/components/fx-feature-card/component.css` and `skills/taste-skill/assets/scenes/parts-lock-into-the-whole/demo.html` label sizes raised to 11px, `skills/taste-skill/assets/moments/giant-type-pass/moment.css` and `skills/taste-skill/assets/components/fx-stat/component.css` gradient-clipped type noted "off by default, cites R7" with `tests/taste-assets.test.mjs` counting them; `docs/avoid-list.md` grows to 44 items (confetti MI-R3 and arrow glyphs MI-R11 as judgement-only rows), `skills/taste-skill/UPSTREAM-ASSETS.md` records the verdict: assets 71 warn 0 FAIL, which were changed and which only labelled.
- Avoid list compiled: `docs/avoid-list.md` is the house avoid list the skills kept pointing at, built only from rules already written and checkable - 5 tier-check flags, 26 slop-check rules, 9 copy-lint FAIL bans, and MI-R11/L-R6 as judgement-only rows; 42 items, no "30-item" padding. `tests/avoid-list.test.mjs` enforces the title count, that every named rule id exists in slop-rules.mjs, tier-check.mjs or copy-lint.mjs, and that every "avoid list" mention in the repo links the file. All 15 refs repointed (premium-tiers, micro-interactions, layout-grid-spacing, colour-systems, typography, motion CREDITS, tier-check labels); the premium-tiers CREDITS row keeps its Zyqor Studio attribution because the compiled list is that list; the layout legal-pages line no longer cites a list that never held it.
- C227 slop-check: `skills/anti-ui-slop/scripts/slop-rules.mjs` linear-easing now exempts visibility switches and zero-duration transitions (a `visibility 0s linear 120ms` menu transition is not easing on a state change), and tight-line-height exempts the `.mo-wh-*` word-highlight display moment (display face at h2 size, not reading text); clean fixtures extended in `skills/anti-ui-slop/fixtures/` via `scripts/gen-fixtures.mjs`, including a plain #000-on-#fff bad fixture that still warns and an unresolvable color-mix/var clean case. Taste assets re-run: 170 warn to 88 warn, 0 FAIL. New `tests/taste-smoke.test.mjs` runs consistency.mjs end to end on a generated minimal page (exit 0/1 + summary line) and gate.mjs (GATE: OFF, exit 0), Chromium-detected with the parity-check skip pattern. `skills/taste-skill/UPSTREAM-ASSETS.md` records script sizes and that consistency.mjs is byte-identical to upstream commit 952435f (HEAD 4 Dec 2026).
- C220 slop-check: `skills/anti-ui-slop/scripts/slop-rules.mjs` stops guessing at values it cannot resolve - em font sizes are skipped by tiny-text (a 0.32em stat unit is not 5px), the blinking rule fails only a real flash (steps or an opacity drop to 0 at 1s or faster, carets exempt) so a slow pulse named blink is quiet, low-contrast and pure-black-on-white use a strict resolver that skips var(), color-mix(), gradients and translucent rgba instead of failing ratio 1.00, and tight-line-height exempts h1-h4 and display classes. One clean-fixture case per former false positive (`skills/anti-ui-slop/fixtures/`, `scripts/gen-fixtures.mjs`); re-run over the 209 taste-skill asset files: 51 FAIL to 0, 230 warn to 170, no real defects left by FAIL severity.
- Chunk 4 (vercel-web-design-guidelines read, no change; video-editing-reels read): WhatsApp size rule conflict fixed - skills/video-editing-reels/SKILL.md said under 15 MB, skills/reference-to-video/kit/START.md said 16 MB; both now "16 MB media cap, target 15 MB". F8 loudness cross-ref verified in kit/qc.py (-14 +/-1 LUFS, zq_config.json).
- C225: CI runs tools/changelog-claim.mjs as its own step, and a SKIP exits 1 when CI=true (shallow fetch cannot disable it silently). C226: tools/push.sh prints build-llms stderr on failure, aborts on untracked strays outside the known set, claimed-path match anchored.
- Chunk 4 (typography-premium, read in full): skills/typography-premium/SKILL.md - T-R11 "for Zyqor sites" -> house rule, "the avoid list" -> "the house avoid list", desktop 60-72ch tied to T-R7 45-75. Finding flagged: the "30-item avoid list" has no home file (8 dangling references).
- C221-224: tools/changelog-claim.mjs holds the claim check (every new bullet names its paths or "(record only)"); tools/push.sh committed; ci fetch-depth 2; tests/changelog-claim.test.mjs tests the tool in a temp git repo.
- Chunk 4 (threejs-3d-premium, read in full): Hyper3D URL corrected to https://hyper3d.ai (hyper3d.site was wrong; imageto3d.com, Meshy pricing and the TRELLIS.2 Space verified); draw-call budget contradiction fixed (section 11 said < 50-100, section 3 says under 30 per scene - section 3 wins); N004 private codes removed earlier in 898c23b.
- C219: tools/repo-gate.mjs now fails when the newest CHANGELOG bullet names a skills/tools/tests/docs path absent from the commit diff (staged diff pre-commit, HEAD~1..HEAD at hook/CI; escape: "(record only)"); tests/hooks-warn.test.mjs updated; push script quotes the origin/main diff stat.
- Process: one-script push flow (set -euo pipefail, staged-diff claim check); repo-gate warns when a CHANGELOG line names a path the commit does not touch; threejs N004 private-code mentions removed.
- Record fix: b919467 held only the CHANGELOG entry for the taste-skill 360 change (the edit script aborted before writing); the edits land in this commit.
- C218: responsive 11b gets the real 10-size parity-check output (run 9 Dec 2026 on the skill's own example, command named) and fail/warning formats from the script source; taste-skill 360 gate note added (missed in b919467).
- Chunk 4 (taste-skill): 360x740 (the repo weak width) added to the documented check commands, house rule 2 and the checklist; the vendored kit gate keeps its own widths, noted in text.
- C216: repo-gate and ship-gate print a WARN with the fix (npm run hooks) when core.hooksPath is not .githooks; CONTRIBUTING and AGENTS.md now say CI is the real gate and the hook is a local convenience (stale "GitHub Actions is not active" claim removed).
- C217: motion frontmatter "reveal timings the owner actually chose" changed to "house reveal timings"; hygiene test bars the phrase in every skill, frontmatter included.
- Pin-ratio wording: Humdinger ships about 70% (0.70-0.71 across its pinned chapters), not exactly 0.70 each.
- C215: pin-length rule gets its measured basis (Humdinger ships 70%: --pin 300 desktop / 210 phone on the same chapter, named with files) plus the phone-parity explanation; responsive section 11b results table for an unnamed site generalized into guidance.
- 0a17718 is the clean commit after the accidentally pushed red 6c0f928 (repo-gate output had been piped through tail, hiding its exit code; pre-push hook was found disabled via core.hooksPath=/dev/null and is re-enabled).
- N15: reproduce command and version pin stated next to the 156.8 KB figure, tested against vendor README.
- Chunk 4 (scroll-video-hero read, no change; responsive-phone-pc-parity read to section 7): phone pin length rule made consistent between motion and responsive skills.
- C213: tools/measure-bundle.mjs reproduces the tree-shaken ADVANCED-stack number; vendor README notes SkeletonUtils.
- vendor/three/addons/utils/SkeletonUtils.js added (GLTFLoader imports it); new test checks every relative import in vendored addons resolves.
- C211, C212: showcase/humdinger gets canonical, Open Graph, twitter card, robots.txt, sitemap.xml (placeholder base humdinger.example); react-framer-motion starter passes seo-check; new test runs seo-check on every showcase and examples site.
- N13, N14: Draco row re-measured (120 KB JS, 75 KB wasm build), full ADVANCED stack built with esbuild: 156.8 KB gzip-6 (measured, replaces arithmetic).
- C209-C210, N12: ADVANCED JS sizes recomputed with vendor-size.mjs (gzip-6, 1 KB = 1000 B; 286 KB, over budget), tree-shaken humdinger example measured, glass wording flagged OWNER TO CONFIRM, seo-and-meta head/threshold/private wording fixes.
- Chunk 3/4 follow-ups (C207, C208, N11): private-source pointers replaced by house-rule wording, glass budget labelled a guess, per-block GOP test, playbook count/SEO/GOP fixes, premium-tiers JS sums recomputed and tested.
- Audit chunk 2 follow-ups (C202-C206, N10): kit-packaging worked example removed, colour-systems table 7 sites with computed count, private chat dates stripped from skill bodies (tested), gravitas stat removed, emil CREDITS added.
- Audit chunk 3 (landing-page-structure, layout-grid-spacing, liquid-glass-ui, micro-interactions, model-optimisation, motion-and-scroll, motion-graphics-blender, performance): scroll-scrub GOP made -g 4 everywhere, softworld hero_text example removed (v5 scope), private-source wording removed, exception notes added; 3 hygiene tests.
- 28902df is the clean commit of audit chunk 1; bfd1f05 (one commit earlier) was pushed with a red test by mistake. tools/repo-gate.mjs (npm run repo-gate, pre-push hook via npm run hooks) now fails on any failing or SKIPPED test. backend-security-gate lanes rewritten as invariants plus the enforcing code line.
- Audit chunk 2 (colour-systems, effectcraft-compositing, emil-design-engineering, figma-to-code, gravitas-thinking, imagery-assets-licensing, interactive-product-configurator, kit-packaging): duplicate rule table removed, filter-vs-photo bake contradiction labelled, Node version aligned to 22, doubled dividers removed, tests added.
- Audit chunk 1 (accessibility, anti-ui-slop, asset-sources, award-site-teardown, award-winning-reference-research, backend-security-gate, build-spec, client-site-delivery): attack-plan file renamed review-lanes, README no-override fix, orphan table removed from playbook, deleted-portfolio mentions removed, vague phrases tightened, slop-check to S-tell map.
- slop-check: documented-exception comment (reason required); liquid-glass example .concept 11px; Humdinger sticker overshoot recorded as an object-motion exception.
- slop-check grows from 6 to 26 rules (rule table, generated bad/clean fixtures, documented thresholds, tests); filler copy and focus rings stay with copy-lint and a11y-check.
- 9 Dec 2026: skills/anti-ui-slop/scripts/slop-check.mjs (6 rules) + 12 fixtures + tests/slop-check (impeccable gap 2, own rules, topic credit).
- 9 Dec 2026: critic N8/N9: "(done)" removed from the example fix strings; scorecard.md in premium-tiers says it is a different scorecard from the critique rubric.
- 9 Dec 2026: Humdinger fixes: tagline larger at 1440, 390 empty band closed; hero name overlap still open (outline-copy attempt rejected, stray strokes from variable-font contours). critique-score now blocks on open severity 3 fixes too; worked example re-scored 32/40, still NOT READY.
- 9 Dec 2026: critique worked example docs/critique-examples/humdinger.json (31/40, NOT READY, unseen parts stated), test pins it.
- 9 Dec 2026: harden-check test scope and exclusions written out (qa-harness fixtures, vendored taste-skill assets, video template, 24 text-only skills); scroll-video-hero and honeypot-form examples fixed; role=status counts as a live region.
- 9 Dec 2026: docs/critique-rubric.md + tools/critique-score.mjs + tests/critique-score (impeccable gap 1; topic idea credited, own criteria and code).
- 9 Dec 2026: seo-and-meta example: horizontal overflow at 390 px fixed (grid minmax(0,1fr), serp width) and the header lost its side padding on phones (header.top padding override); both fixed, checked in Chromium at 390 and 1440.
- 9 Dec 2026: critic C196: harden-check follows linked stylesheets; all 16 components and 12 skill example pages pass (6 examples got body overflow-wrap, the parity example form got real error markup and validation); tests run it over every one; credit wording made exact.
- 9 Dec 2026: pre-launch-checks row 5 + skills/pre-launch-checks/scripts/harden-check.mjs (long text, form errors, empty states, RTL; FAIL blocks) with tests/harden-check; first impeccable-gap item (credited, own wording). Humdinger showcase got overflow-wrap:break-word to pass it.
- 9 Dec 2026: critic C194/C195 and ROADMAP CI claim: skills-add header corrected and warns per skill about links outside the skill (tested over every such skill); ROADMAP cites the read CI run; BUILD-RULES last line reworded.
- 9 Dec 2026: tools/skills-add.mjs (copy skills into another project, --list/--dry-run/--force, never overwrites by default; package stays private, no npm publish), tests/skills-add.
- 9 Dec 2026: ROADMAP.md and a START-HERE roadmap section (owner ask 8 Dec), tests/roadmap.
- 9 Dec 2026: BUILD-RULES.md re-added on owner order as a number-free rule index (seen-in sites + owning skill), tests/build-rules; linked in START-HERE.
- 9 Dec 2026: START-HERE listed 9 of the 10 SOTD sites (two26-studio was missing); added, plus tests/sotd-listed (cap 10, every folder listed in START-HERE and INDEX).
- 9 Dec 2026: defensive-only security rule + test (tests/security-defensive-only); NORMAL route reads only the six gate-checked skills (route.mjs mustRead, ENFORCEMENT numbers re-measured, tests/route-must-read); duplicate HDRI, two fonts and a second gsap copy removed and demos repointed (tests/no-duplicate-files); preloader exemption named and tested (C193).
- Components: destroy() added to mega-menu, quote-carousel, split-text and page-transition; sticky-story now removes its scroll listener (a real leak); tests/component-destroy.test.mjs fails any component that adds listeners without a cleanup. Palette search (palette-search.mjs, combinations.json) with tests.
- llms.txt and llms-full.txt (index and full text of core docs and every skill) built by tools/build-llms.mjs, with a freshness test.
- History rewritten to a single root commit on 9 Dec 2026 (owner order): earlier commits, deleted material and private names are no longer reachable. Court records reworded to match.
- CI workflow moved to .github/workflows/ci.yml.
- Removed the owner's personal name and location from docs/owner-rules.md and a stray generated rendered.html from showcase/humdinger; .taste-skill/ is now ignored.
- Enforcement round 2: ACK code per skill (second factor), red-flag lines in gate detail, measured read cost per tier in ENFORCEMENT.md.
- Enforcement: tools/ship-gate.mjs and tools/read-receipt.mjs (read receipts plus all checkers, INCOMPLETE is never a pass), tests for skill frontmatter and route gates, docs/ENFORCEMENT.md lists enforced vs written; qa-harness frontmatter fixed.
- Court batch 91: contact-template link fixed, two26 services count marked unverified, guidance house overrides recorded in docs/INTEGRATION.md (pattern scan, not a full read).
- credits-check now scans repo-root assets (favicon.svg and its credit record), with a test.
- Rights correction: Z favicon and podium png credit records back to "All rights reserved (own work)" as before batch 57; LICENSE, NOTICE, README carry the exception. MIT was never approved for them.
- Court batch 90: C187: private working path removed from 15 credit files.
- Court batch 89: final pass: counts (43 skills, 16 components, 214 guides) checked, stale "Beast" wording in the vanilla-route comment and a deleted-studies history line removed.
- Court batch 88: C184-C186 (plus the one legacy-scan finding fixed in sticky-story): gsap 3.15.1, Lenis 1.3.30, modern-web-guidance 1.0.4; vendor/README with GSAP licence and a version test; counts updated.
- Court batch 87: tools/vendor/examples court: dead join-parts tool and manifest, unused serve.mjs and matter.min.js removed; react example de-branded and build-tested.
- Court batch 86: C183 font credit path fixed; humdinger SPEC matched to shipped files; showcase README and CI note reworded.
- Court batch 85: C181-C182: reference-notes, ROADMAP, external-skills, verification and screens removed; quality-gate, QA checklist, research-playbook, legal templates tidied.
- Court batch 84: taste-profile court: 12 unmeasured deep cards deleted, pointers fixed, reference-photos README tidied.
- Court batch 83: C178-C180, two26-studio moved into the SOTD set as 10th site, personal names and email removed, dates read from own Awwwards pages, teardown column.
- Court batch 82: C175-C177 (name and chat leftovers, slogan, Baseline claim); featured-site-coverage LESSONS removed and INDEX rewritten; two new hygiene tests.
- Court batch 81: mechanical sweep (repeated slogan opener, chat-attribution wording, version tags), hygiene test widened, root .gitignore qa-report/, verify.mjs 4-view run.
- Court batch 80: vercel-web-design-guidelines attribution corrected; qa-harness trimmed and live-tested; TRELLIS.2 hardware pointer.
- Court batch 79: C170-C173 reference-research dead ends re-read, owner wording out; GPU figures from READMEs; favicon link on 94 pages + favicon-sweep test.
- Court batch 78: C168 single three.js copy (example uses vendor/three, test added); C169 generator table limits cut; web-security and reference-research wording fixed.
- Court batch 77: threejs-3d-premium judged (last pending skill); C167 parity-check tolerates favicon 404 (warning), responsive example gets inline-CTA-driven sticky bar and favicon, new parity-check test.
- Court batch 76: responsive-phone-pc-parity judged; PENDING list in hygiene test now 1.
- Court batch 75: C165-C166 FAQ rich result removed from seo-and-meta, preview debuggers named; typography leftovers removed.
- Court batch 74: typography C161-C164: shipped-font table computed from files and tested, Fontshare FFL read and cited.
- Court batch 73: seo-and-meta judged; seo-check ignores script strings; example passes; test added.
- Court batch 72: typography-premium judged; PENDING list in hygiene test now 3.
- Court batch 71: C159 composite.py requires --plate; C160 Pinterest media limit stated in reference-to-video SKILL and START.
- Court batch 70: C156-C158: dead assets pointers and tools removed, START-HERE rewritten in English, showcase count tested.
- Court batch 69: premium-website-playbook judged; C152-C155 chat quotes and names removed across reference-to-video, skills/README, reference-photos README; hygiene test covers all text files under skills/.
- Court batch 68: C151 hygiene recheck on 7 skills; test scans README and examples, more markers.
- Court batch 67: premium-tiers C149-C150; skill-text-hygiene test (pending list shrinks as skills are judged).
- Court batch 66: premium-tiers skill: private chat attribution removed from CREDITS, SKILL sources and script comment.
- Court batch 65: demo pages preload their two main fonts (page-transition CLS 0.103 to 0.003); components measured at PREMIUM budget; budget-check uses decimal KB with a table-vs-script test; house vs Google budgets labelled.
- Court batch 64: performance skill without owner chat dates; Vercel Hobby claim cited; budget-check prints KB for byte checks.
- Court batch 63: handover.mjs writes ./HANDOVER.md, refuses to overwrite without --force (tested); hosting terms re-read with URLs; approval wording.
- Court batch 62: client-site-delivery-workflow concept-site paragraph no longer points at the removed library; Vercel Hobby terms re-checked 8 Dec 2026.
- Court batch 61: unique-idea-and-concept without owner chat quotes or message dates; scroll-world cited by file, not line numbers.
- Court batch 60: showcase/pizza-brand-redesign removed (another company's trademark and logo, weak 3D toppings, 4.7 MB); threejs worked-fix lessons kept; remaining SOTM wording in floema, teardown description and the SOTD index fixed.
- Court batch 59: every Awwwards claim says Site of the Day with date and jury score (verified 8 Dec 2026); docs/featured-site-coverage/awwwards-sotm renamed awwwards-sotd; weights re-checked at awwwards.com/about-evaluation; shopify row cut from the colour table.
- Court batch 58: wrong or unverifiable award claims (Messenger, Don't Board Me, Opal Tadpole and seven other names) cut from seven skills, with their study-doc pointers.
- Court batch 57: skill.yaml skill count fixed and tested; unique-idea-and-concept examples are original; brief.example.json passes brief.mjs --check (tested); favicon and podium render credited MIT; humdinger tap targets 44 px.
- Court batch 56: interactive-product-configurator rewritten without P041, the reel handle and the client-reference sections; performance 10c table and premium-tiers 7b cut; P041 mentions removed from four skills.
- Court batch 55: vendor/three r170 to r187 (RGBELoader to HDRLoader); owner-Drive citations removed; example brief rewritten as a fresh fictional brief; repo pointers and credit files point to this repo; owner-rules sections 10-11 reworded; fx-search 390 overflow and fx-prompt/fx-search focus rings fixed.

- Court batch 54: unique-concepts cut (300-concept library framing, tools tied to it; sentence test and filter already live in unique-idea-and-concept; skill count 44 to 43); docs/motion-references, reel-site-inventory, PROJECTS, CREDITS_NOTES and DESIGN_NOTES cut; reel-designer names removed everywhere outside court history; component demo images are flat colour blocks (no gradients, no purple), neutral Project one..six labels, no tier badges; fx-photo stand-in replaces a missing third-party photo; landing-page-structure re-checked on two live sites (8 Dec 2026).
- Court batch 53: product-hero-system rewritten to the five patterns that have runnable components (84 lines, one owner per rule, no named designer); taste-profile cut to the owner's own rules (taste-board-2, ayzz-patterns, similar-designers removed, photos and deep cards kept); component demo images replaced by generated gradients, screenshots of former concept pages deleted.
- Court batch 52: docs/beast, docs/case-studies, docs/scroll.gif, tools/video-flow, assets/ (fonts) removed with every pointer to them; humdinger spec moved to showcase/humdinger/SPEC.md; component demo images renamed to neutral stills with own-render credits; credit gate now also scans showcase/ and assets and no longer carries library rules; portfolio/vercel/sites.tab.bot source URLs in credit files replaced by the repo URL.
- Court batch 51: showcase/studio-ui and assets/glass removed (owner-portfolio origin), product-hero-system reworded away from naming a designer and from an unverifiable post count.
- Court batch 50: library/ and its three dead tools, tools/check-links.mjs, assets/hdri, assets/color and two unused glass stylesheets removed; a11y fixes in five component demos (contrast, heading order); a test now checks the component count stated in components docs.
- Court batch 49: components cut from 36 to 16 (owner order: the nine portfolio-derived components deleted; ten weak or unverifiable and two duplicate parts deleted; unused three.js copy and HDRI removed). Credits rewritten, counts now derived from the folder list, pointers in skills and docs fixed.
- Court batch 48: video-editing-reels 123 to 51 lines (diary, dead tool table and format build notes out, measured numbers kept, hiring-reel lessons moved into recipe 10); REFERENCE_LINKS.csv cleaned (UTF-8 artefacts, version tag); reference-frame-breakdown verdict.
- Court batch 47: product-hero-system names the real component folders, points to the Phase 9 quality gate, drops an unverifiable social-search paragraph.
- Court batch 46 (C76-C82): committed .pyc files removed and ignored, version strings dropped (reference-to-video 1.0.0), recipes 12, 15, 18 deleted, hue range and loudness each have one owner, LESSONS.md cut, media-licence line in the skill, analyze_ref.py face cascade fixed.
- Court batch 45 (C70-C75): reference-to-video SKILL.md 43 lines with a run-status line, kit cut to 592 KB (breakdowns, link lists, Blender-dependent templates and recipes, duplicate docs removed), one start file, qc.py run on a fixture, ref_breakdown.py cut-detection bug fixed, sound scripts moved to sound-design with the measured-gap table, one frame-breakdown tool.
- Court batch 44: reference-to-video step 1 (duplicate Blender scripts and the lint-failing REFERENCE_LINKS.html removed, links repointed), verdict written as proposed-rewrite; scroll-video-hero revokes its Blob URL on pagehide; playbook says keyframe every 4 frames.
- Court batch 43 (C65-C69): scroll-video engine loads clips as Blobs (works on python http.server), duplicate engine copies removed, poster-path bug fixed, multi-scene rules cut to a pointer, reduced-motion run recorded.
- Court batch 42: scroll-video-hero trimmed 247 to about 115 lines, demo re-run at 1440 and 390 (scrubs on npx serve, freezes at frame 0 on python http.server, now documented), unbacked engine references removed.
- Court batch 40 (C57-C61): pre-launch-checks loses two unrun third-party skill rows and the structure pass; exposed-files check is now a curl loop, Lighthouse and autocannon were run once and their results recorded, legal rows labelled unverified.
- Court batch 41 (C62-C64): load test re-run on npx serve (34k req, no errors), DPDP sections 2(f) and 9 and the Munich Google Fonts ruling read and cited, median-of-3 Lighthouse note.
- Court batch 38 (C53-C56): motion-graphics-blender tested on Blender 4.5.9 (4.2 is EOL), 3D-text script and 1.9 MB example cut; motion-and-scroll-storytelling sections 7, 9, 12 became pointers, GSAP 3.15.1 and Lenis 1.3.30 vendored; premium-tiers section 7 re-run on current examples, library sizes re-measured; performance section 10c labelled as unreproducible.
- Court batch 34 (C40-C42): interactive-product-configurator kept (dead paths and diary removed, demo fixed to shipped sprites, run at 390 px), kit-packaging-and-handoff trimmed to four testable rules plus checklist, landing-page-structure rewritten (reference-image notes moved to docs/reference-notes). kit-packaging-and-handoff SKILL.md now holds four rules plus a pointer; the checklist lives only in the template.
- Court batch 37 (C49-C52, plus remaining dollar mentions removed): model-optimisation-phone re-run on Flight Helmet (IDENTICAL), section 7 shrunk, three bumped to 0.187; GLB-EXPORT.md no longer duplicates the optimiser; motion-and-scroll-storytelling and motion-graphics-blender verdicts.
- Court batch 36 (C45-C48): tier tables in 11 skills lose dollar figures (prices live only in premium-tiers); owner-diary quotes in section 0 and Sources replaced across skills; micro-interactions section 16 merged into 2 with a magnetic-button test; liquid-glass-ui screenshots 8 to 2, browser claim sourced; layout-grid-spacing structures labelled built/untested.
- Court batch 35: layout-grid-spacing, liquid-glass-ui, micro-interactions-and-cursor kept (chat attributions removed, liquid-glass LICENSE cleaned, demos run at 1440 and 390 px).
- Court batch 33 (C38, C39): figma-to-code-workflow rewritten (207 to 82 lines; real Figma Dev Mode steps from Figma Help, motion half moved to reference-frame-breakdown; WORKFLOW phase table fixed). gravitas-thinking trimmed (199 to 42 lines; five adapters deleted; name kept per the owner). Screenshots-stay rule updated to the owner's decision.
- Court batch 30 (C35, C36): effectcraft-compositing recipes rendered and viewed; glow and light leak fixed (RGB blend, was magenta), flash 0.6 to 0.3, haze leak replaced. emil-design-engineering trimmed from 21 sub-skills (576 KB) to 3 (124 KB); shifts.cjs run on a fixture.
- Court batch 29: effectcraft-compositing rewritten (112 to 80 lines): ffmpeg recipes first (9 run on a test clip), EffectCraft an optional second engine with a dated, re-verified source; diary blocks merged.
- Court batch 28: cut copywriting-for-premium-sites (45 to 44 skills); taste-skill's copy rules and copy-lint own copy now. copy-lint gained copy-ai-mention (--allow-ai for AI products), copy-award-claim, copy-check-bullet, copy-generic-cta, a strict copy-em-dash FAIL, TBD residue and 8 more stock phrases; regression test added.
- Court batch 26: deleted BUILD-RULES.md (2024-2025 measurements, no 2026 evidence) and dropped brunos-portfolio (award date unreadable); 9 Sites of the Day studies remain; START-HERE precedence list renumbered.
- Court batch 24: deleted the 24 Awwwards 2024-2025 study folders (about 24 MB); kept the 10 2026 studies, moved up from out-of-scope/; INDEX and START-HERE rewritten; colour-systems follow-ups (Firefox 128 sourced from browser-compat-data, three distinct light papers, first-viewport label); sites.tab.bot provenance marked unverified-for-owner in 54 credit.json files.
- Court batch 22: colour-systems rewritten (441 to 350 lines): measured 2026-winner colour table, R4/R8/R9/R11/R12 corrected with exceptions and sources, tiers and Do/Don't and project logs cut; 30 combinations cut to 7 regenerated palettes; colour-pipeline lines added to threejs-3d-premium; sites.tab.bot marked optional/unverified.
- Court phase 15: cut client-delivery-kit and merged it into client-site-delivery-workflow (307 to 226 lines; price table once, no owner contact details, Vercel Hobby non-commercial and AI-training terms stated with URL, tracker page deleted). Skills 46 to 45.
- Court phase 14: build-spec-and-storyboard merged into one spec template (PRE-BUILD-MAP.md, two passes); SKILL 407 to 109 lines; filled map example, history section, fictional comparison and tier/legal blocks removed. Skills stay 46.
- Court phase 13: award-winning-reference-research rewritten (172 to 107 lines); scripts now use an honest tool user agent (the old mixed browser string got HTTP 403 from Awwwards); stale 21 Nov examples replaced by two fresh verify cards; tests 106 to 107. Skills stay 46.
- Court phase 12: accessibility-and-reduced-motion trimmed (278 to ~209 lines): WCAG 2.2 rows 3.3.8, 3.3.7, 3.2.6 added, stale 30 Oct audit, tiers, do/dont and Drive citations removed, tested on showcase/humdinger. Skills stay 46.
- Court phase 11: cut app-redesign-system (rules and procedure folded into anti-ui-slop section 5a; 3 reference files of second-hand reel notes, unverified spacing numbers and the 18-pattern table removed); also removed docs/taste-profile/mahsa-app-patterns.md and app-ui-patterns.md (512 lines, from social-search summaries). Skills 47 to 46.
- Court phase 10: anti-ui-slop-uizze rewritten (277 to 103 lines) and renamed anti-ui-slop; paid-product pitch removed, structural 2026 tells added, script-vs-eye split stated, checks run on showcase/humdinger. Skills stay 47.
- Court phase 9: cut artcraft-tools (catalogue of alpha apps; .aep note and the no-sole-path fallback rule ported to effectcraft-compositing). Skills 48 to 47. Also rewrote award-site-teardown-method (303 to 157 lines, one 2026 Floema card), asset-sources-and-licence-check (322 to 201) and imagery-assets-licensing (289 to 243).
- Court phase 6: cut pinterest-reference-research (query table and 2 rules moved into award-winning-reference-research section 4; reel steps already in reference-to-video; duplicate PINTEREST_STYLE_BIBLE.md removed, docs copy kept with a reels-only header); deleted kit/pins (168 third-party pin links, covers only, audio never heard). Skills 49 to 48.
- Court phase 5: cut designer-rules-ayzz-mahsa (hub plus 12 reference files); gradient recipe added to colour-systems R7, AI-honesty bullet added to START-HERE. Skills 50 to 49.
- Court phase 4: cut client-design-process (6 lines ported into client-site-delivery-workflow); thinkui-references rewritten and renamed reference-research (290 to 136 lines, paid-MCP section dropped). Skills 51 to 50.
- Court phase 2: cut 3 skills (ui-polish-eight-mistakes, ai-assisted-asset-pipeline, ai-design-first-build) after the critic round; unique lines ported to anti-ui-slop-uizze, imagery-assets-licensing and WORKFLOW.md. Skills 55 to 52.
- Court phase 3: cut figma-scroll-motion-recipes (footer wordmark row ported to motion-and-scroll-storytelling); rewrote sound-design to 34 lines (reels only, one table, 3 shipped scripts); trimmed backend-security-gate (applicability line, source-study folded into CREDITS). Skills 52 to 51.
- Court phase 1: cut 5 skills (figma-prototype-animation, inspiration-and-practice-method, designer-business-rules, style-and-light-recipes, site-audit-rate-and-redesign); their unique content was ported into product-hero-system, colour-systems, unique-idea-and-concept, client-design-process and landing-page-structure. Skills 60 to 55. Verdicts in docs/court/.
- Size cleanup (owner: repo too big): re-encoded every award-study screenshot over 150 KB to max 1400 px wide, palette-reduced PNG; docs/featured-site-coverage went from about 140 MB to 30 MB. Same file names.
- Award-study cleanup (owner, 8 Dec: only 2026-level quality, no dated or weak material): deleted 35 of the 45 out-of-scope Awwwards studies (23 borderline plus 12 older than 2026). Kept the 10 winners from 2026. INDEX rows say removed; START-HERE lists updated. Backup tag `pre-oos-removal`.
- Added `DESIGN.md` at the root: the owner's taste in one drop-in file, every line sourced from existing repo docs (owner-rules, taste profile, lessons). No new rules invented.
- Reference audit (owner asked 8 Dec after seeing "552"): the 552-site library was already removed on 6 Dec; the number only survived in a few history lines. Removed the 148-site taste-matched list (`MATCHED-REFERENCES.md`, `matched-references.csv`: text-fetch only, 36 of them filtered out of the removed 552 pool, never seen rendered) and 4 thin or JS-shell deep cards (Nothing, Teenage Engineering, Rimac, Tesla Model 3). Links and counts updated. Backup tag `pre-reference-audit`.
- Discoverability: GitHub description and 14 topics set (there were none), README keyword line added.
- Launch gate corrected (supersedes 031184e): defensive checks only (source/config review, expected-access fixture tests, dependency and secret checks, manual triage, remediation verification). Removed the "run every tool" rule and Strix as a launch step; no autonomous offensive runs on any host; authz-matrix.mjs no longer has --allow-host. The full gate has not been run on a real app.
- Removed all 97 bundled 3D model files (.glb) at the owner's request. Models are now made or fetched per project (client product, free AI generators, code or Blender). Tag `pre-3d-removal` keeps the old tree.
- Removed what depended on them: component `scroll-3d-stage` (components now 36), 13 built library concepts (library now 7 built of 300), the Warby Parker showcase, and the demo pages of liquid-glass-ui (3D scene) and model-optimisation-phone. The threejs-3d-premium example now builds its vase in code and its import map is fixed.
- Added the owner's free 3D generator list to docs/external-skills.md and threejs-3d-premium section 2. The older "no AI-generated meshes" line is replaced.
- Added skill `pre-launch-checks` from four launch-check reels shared by the owner on 8 Dec (skills now 60).
- BUILD-RULES: measured watson, inkfish, akaru and bennett-clive; recorded why six sites stay unmeasured.
- Added link-integrity tests for component demos and for markdown docs.

## 2026-12-07 consolidation

- Moved the 45 out-of-scope SOTM studies to `docs/featured-site-coverage/awwwards-sotm/out-of-scope/`; the 24 sites of the 2024-2025 set stay at the top level.
- Added `BUILD-RULES.md` (type, colour, UI/UX, motion rules from the 24 sites, evidence-tagged) and a "Rules at a glance" page with a precedence order in `START-HERE.md`.
- Removed stale logs (audit reports, 5 Dec verification dumps, colour command log); git history keeps them.
- Added community-health files: CONTRIBUTING, CODE_OF_CONDUCT (Contributor Covenant 2.1), SECURITY, issue templates, PR template.
- Added `docs/external-skills.md`: Oil UI (free part), Stageshow and Emil `animate` (already vendored), checked against their sources.
- Fixed contradictions: skill count (59 everywhere), portfolio repo location (`zyqor-portfolio`), body size and line-height (BUILD-RULES now defers to typography-premium), scope of library-only design rules.

## 2.0.0 — 2026-12-05 (branch `upgrade/merged-beast`)

Merged beast repo: this toolkit (A) + the owner's portfolio repo
`best-website-designer` (B) merged into one. B's skills were a strict older
subset of A's (verified skill-by-skill), so A stays the base; B contributes
the finished flagship, production assets and proven patterns. Every weak
point from the 2026-12-05 rated inventory was fixed; target was no item
below 8/10.

### Added
- `showcase/zyqor-portfolio/` — owner's flagship site ported byte-identical
  (880 files + 4 joined GLBs): three.js/GSAP/Lenis worlds, scrub-engine,
  13 Lab concepts, phone build. Lab kit gained a skip link. `vercel.json`
  at root (config only, no deploy per owner rule).
- 9 components (28 → 37) extracted from B patterns: `scrub-video`,
  `worlds-sequence`, `liquid-glass-refraction`, `horizontal-gallery`,
  `aurora`, `paper-tear`, `accordion-colour-bars`, `price-odometer`,
  `flavour-flood` — each with demo, Animation + Why-this-tech sections,
  tier-check and preview.
- `library/_assets/models/` — 64 production GLBs (Khronos LOD sets + Lab
  models, header-verified, credited) + models index.
- 9 fonts ported (Cormorant Garamond ×6, JetBrains Mono 400/500,
  Instrument Serif italic) with OFL credits.
- `examples/react-framer-motion/` — React starter (framer-motion 15.0.1,
  MIT, installed at root) mirroring colourway-morph, travelling-product
  and orbit-fan; `vanilla-route.js` documents the `motion` package route
  for static sites.
- `docs/how-the-best-start.md` — sourced playbook of how top premium/3D
  creators start (strategy → colour → structure → 3D → animation → QA)
  + ranked top-topics list.
- `docs/research-playbook.md` — one research route tying taste profile,
  552 breakdowns and teardown method.
- `docs/PROJECTS.md`, `docs/screens/`, `docs/scroll.gif` from B.
- `tools/serve.mjs` + `serve:showcase` script; `tools/parts.json` now
  covers the 5 showcase split GLBs.
- `tests/components-smoke.test.mjs` — Playwright smoke over every component
  demo (38 tests).
- Owner rule §14 "Best tool for each job" in `docs/owner-rules.md`.

### Fixed (weak points from the ratings)
- thinkui-references 3.6 → self-contained free-first research skill;
  anti-ui-slop-uizze 4.0 → 20-tell countable rule set; artcraft-tools 5.0
  → job column + date-stamped maturity; kit-packaging-and-handoff 5.0 →
  full handoff checklist + template; client-delivery-kit 6.8 → owner
  facts filled, unknowns marked OWNER TO CONFIRM.
- vercel-web-design-guidelines 6.6 → inlined top-20 checklist;
  gravitas-thinking 6.6 → one-page checklist + worked examples;
  reference-frame-breakdown 6.2 → working ffmpeg extraction script
  (tested); pinterest-reference-research 6.3 → query table + pin-log +
  ethics; scroll-video-hero 7.9 → two worked examples + phone fallback.
- Components footer-wordmark, cursor-follower, image-trail,
  bento-feature-grid, floating-glass-cards, stat-chips-row,
  liquid-glass-card polished (destroy-safe listeners, colour vars,
  keyboard parity, reduced-transparency fallbacks, CSS vars, refraction
  bug fix); 5 missing previews generated; aurora init-order bug fixed.
- Counts updated openly everywhere (28 → 37 components); skills/README
  now lists all 46 skills.

### Notes
- `library/_assets/models/lab/cadence/` (talus) is CC BY-SA 4.0 and
  flagged REVIEW in the source credits — owner decision pending.
- Showcase `/downloads/*.apk` links have no files in the copy (not in
  B's zip) — owner to supply or repoint.
- Reference photos stay local-only (unchanged rule); no deploy made.

## 1.1.0 — 2026-12-04 (branch `upgrade/552-breakdowns`, PR #1)

Taste round + big upgrade. The owner rejected the award-library Top 30 and
gave @ayzz.thedesigner (product-hero websites) and @uidesignmahsa (app
redesigns) as taste references; this release rebuilds around that taste.

### Added
- `docs/taste-profile/` — Zyqor Taste Profile, ayzz pattern notes, mahsa app
  pattern summary, 114 taste-matched live references
  (`matched-references.csv`), 15 deep teardown cards, 18 app UI pattern
  cards, 9 similar designers.
- 3 skills (43 → 46): `app-redesign-system`, `product-hero-system`,
  `figma-to-code-workflow`.
- 8 components (15 → 23): `colourway-morph`, `travelling-product`,
  `giant-type-hero`, `orbit-fan`, `exploded-callouts`, `app-product-page`,
  `info-cards`, `bottom-nav`. Gallery `components/index.html` now shows all
  23 (previews are screenshots of each demo, credited).
- Blender: `product_podium.py` (product-in-a-world podium scene) and
  `colourway_variants.py` (4 colourway renders/GLBs); renders stay out of
  git, scripts + credits in repo.
- `docs/README.md` index linking references, taste profile, teardowns,
  legal templates and the pre-build map.

### Earlier on this branch (same PR)
- 552-site breakdown library + Top-30 deep teardowns
  (`docs/website-references-500/`), 30 WCAG-checked palettes, pre-build map,
  original legal templates, Blender font fix + `product_hero.py`,
  `search-expand` component (15th).

### Removed
- `assets/font/instrumentserif-italic.woff2` — exact duplicate (md5) of
  `instrumentserif-400-italic.woff2`, zero references. Its credit file is
  kept for the owner to decide (credits are never removed silently).
  Everything else audited stays: see the faltu audit summary in the PR
  discussion (duplicate pool and the 14.4 MB GLB double-storage are
  owner-decision items, not deletions).

### Not verified
Browser QA of new components (1440/390/360 + reduced motion), real devices,
Safari/WebKit, screen readers, EEVEE/GPU renders, GLBs in a browser
configurator. Instagram profiles not directly read (not connected).
