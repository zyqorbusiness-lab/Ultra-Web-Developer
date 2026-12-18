# REPAIR-PLAN.md

The order of work for turning this audit into a repair, written for the builder who implements it. It assumes the independent audit (`REPOSITORY-AUDIT.md`, `ISSUE-REGISTER.md`) and the owner's master directive of 17 Dec 2026 as the specification. Nothing here has been implemented on this branch.

**Three rules for the whole plan**

1. **The owner's directive supplies the resolution for the rule conflicts.** Section 3 of the directive already decides how the animation rule, the universal restrictions and reference fidelity should read. Phase 1 is transcription and consistency, not a new opinion.
2. **A phase is done when its verification command fails before the change and passes after it.** Documentation changing is never "done" (directive section 14). If a phase has no command that can fail, it is a documentation phase and must say so in its commit message.
3. **Where the builder disagrees with a register entry**, it records the disagreement in the register with the evidence that settled it, and continues. Silently dropping an entry is the one thing this plan does not allow.

---

## Phase 1 — The three rule conflicts (do this first)

**Register entries:** R-01, R-03, R-04 (the rule half), R-11
**Why first:** every later phase inherits these. Phase 2's gate work depends on knowing which rules are hard; Phase 4's docs work depends on there being one authoritative text per rule. Building anything before this settles means building it twice.

**Work**

1. **Animation (R-01).** Write the resolved rule once in `docs/quality-gate.md` in the owner's own terms: every interactive element gets feedback; one dominant motion system per scene unless a deliberate composition needs more; continuous ambient motion is a choice the design earns, never an obligation. Replace `docs/owner-rules.md:90` with that sentence plus a link, and keep the owner's original wording quoted in the CHANGELOG bullet so the change is auditable.
2. **Universal restrictions (R-03).** Move "one saturated colour per screen", "pill buttons everywhere" and the glass-card treatment out of the pass/fail checklist and into a "house taste" list that a build may depart from with a stated reason. Keep the hard items exactly where they are: contrast, 44px touch targets, visible focus, no pure black or white canvas, no invented proof, keyboard and reduced-motion parity.
3. **Reference fidelity (R-04, the rule half).** Keep the classification in the quality gate, and align its vocabulary with the directive's — taken / adapted / intentionally excluded — so there is one set of words for the concept rather than two.
4. **The map (R-11).** Add all three to `docs/ENFORCEMENT.md`, each with its home and what would make it fail.

**Done when:** no two files under `docs/` state different motion budgets; the three former hard items are no longer `- [ ]` rows that fail a build; the three rules appear in `docs/ENFORCEMENT.md`.

**Verification:** `grep -rn "Every element animates" docs/` returns nothing; `npm run validate` and `npm test` pass; `node tools/ship-gate.mjs showcase/neel --tier normal` still reaches the same verdict it does today.

**Risk:** demoting a checklist item is the one change in this plan that could lower output quality if it is read as "anything goes". The commit message must say which hard constraints replaced it.

---

## Phase 2 — Make the gate match what the repo promises

**Register entries:** R-02, R-07, R-12, R-13
**Depends on:** Phase 1 (which rules are hard).
**Why second:** the gate is the only place a site is called done. Every other phase's value is multiplied or destroyed by whether the gate can see it.

**Work**

1. **slop-check into the gate (R-02).** Add it to `tools/ship-gate.mjs`'s checker list. Its exit code already distinguishes FAIL from WARN. Decide and record whether WARNs print in the verdict line (they should, at least a count) and keep label-floor's promotion of `tiny-text` to FAIL.
2. **Security severity (R-07).** Either promote "no headers config at all" to HIGH for a folder being shipped, or have the gate print the MEDIUM count in the verdict so a clean `PASS` is not read as "headers fine".
3. **Performance and hardening (R-13).** Add `budget-check` (which needs a served URL — the gate already serves the folder for parity) and `harden-check` to the gate for site folders, or make them required route steps with a report line that proves they ran. A site should not be able to reach `GATE: PASS` with no performance number taken.
4. **consistency.mjs (R-12).** Either wire it in with a stated time budget or name it in `docs/ENFORCEMENT.md` as a required manual step for the pages a build touched.

**Done when:** a fixture page with `<video autoplay>` and `transition: all` fails the gate; a folder with no headers config produces a visible security warning; a shipped showcase shows a measured LCP/CLS line in `.build/gate-report.json`.

**Verification:** `node tools/ship-gate.mjs <fixture> --tier normal` ends `GATE: FAIL`; `node tools/ship-gate.mjs showcase/neel --tier normal --static-only` still ends `GATE: INCOMPLETE 3` (the browser checks must not silently become static); `npm test` passes with new fixtures.

**Risk:** each added checker is a new way for a known-good page to fail. Every FAIL rule needs the fixture plus a corpus run over the three showcases, the four kit blueprints and the skill reference CSS in the same commit — the rule the builder already wrote for the liquid-2027 rules, applied here.

---

## Phase 3 — Reference fidelity as an artifact, not a paragraph

**Register entries:** R-04 (the artifact half)
**Depends on:** Phase 1 (one vocabulary).

**Work:** add the taken / adapted / intentionally excluded table to the spec template, teach `spec-lint.mjs` to require a reason for every adapted and every excluded element, and have the gate report a named WARN when a shipping folder's `SPEC.md` has no table. `showcase/neel/SPEC.md:23` is the worked example; the other two showcases become the second and third.

**Done when:** a spec with an unreasoned exclusion exits 1 from `spec-lint`; all three showcases carry a table; the gate prints the WARN for a folder that does not.

**Verification:** `node skills/build-spec-and-storyboard/scripts/spec-lint.mjs showcase/neel/SPEC.md` exits 0; the same command on a fixture with a bare exclusion exits 1.

---

## Phase 4 — Records that have drifted from the things they record

**Register entries:** R-05, R-06, R-08, R-09, R-10, R-14, R-15, R-16
**Depends on:** nothing; can run in parallel with Phase 2 by a second person, but not by the same person on the same day as Phase 2's gate edits.
**Why grouped:** each is a case of a record that is no longer true, which is the failure class the repo's own review question names.

**Work**

1. `tools/ci.yml`: delete it or make it a pointer; if kept, a test asserts it is identical to the live workflow (R-05).
2. CI: fail on a skipped test (R-06).
3. Guidance index: add the missing `prompt-api` entry and make `validate.mjs` fail when files and index disagree, naming the ids (R-08).
4. One owner per literal rule: copy-lint owns the words, tier-check cites it, or the reverse (R-09).
5. Re-measure the route cost table or generate it (R-10).
6. Read receipts cover a skill's scripts, not just its SKILL.md (R-14).
7. START-HERE names the three showcase folders (R-15).
8. The fifteen off-route skills get a trigger line or an enforcement-page entry (R-16).

**Done when:** `diff tools/ci.yml .github/workflows/ci.yml` is empty or the file is gone; CI fails on a seeded skip; `validate` fails on a seeded index gap; one checker per literal; the cost table matches a fresh measurement; editing a routed skill's script invalidates its receipt; START-HERE names the folders.

**Verification:** each item above has a command in the register entry. Run them before and after.

---

## Phase 5 — The liquid-2027 mechanical rules, inside this plan

**Depends on:** Phase 2 (the gate must be able to carry them).
**Why here and not as a separate track:** the owner's directive puts rule conflicts and the kit's pending rules in one register so they are settled in one place. The kit's inventory (`docs/liquid-2027/RULE-INVENTORY.md`) already decides FAIL versus WARN for each rule; Phase 2 decides where a FAIL rule runs.

**Work:** the five literal rules — `muddy-glass`, `glass-without-fallback`, `canvas-without-fallback`, `dead-control`, `touch-action-none` — one per commit, each with a fixture that fails before the fix and passes after, plus the corpus run. `dead-control` covers the two literals `consistency.mjs` does not read (`javascript:void(0)`, an anchor with no href used as a button); the `href="#"` half already exists there and must not be duplicated. The four pattern heuristics (`display-tracking`, `white-on-pastel`, the `three-equal-cards` extension, the copy-lint word list) ship as WARN with the promotion criterion the inventory states.

**Done when:** each rule fires on its fixture, stays silent on the three showcases, the four kit blueprints and the skill reference CSS, and the inventory's row for it says `exists` rather than `planned`.

**Verification:** the per-rule fixture command plus `node tools/ship-gate.mjs showcase/<each>` unchanged verdicts.

---

## Phase 6 — Capability decisions the owner has to make

**Register entries:** R-17, R-18, R-19
**Depends on:** nothing, but must not block Phases 1 to 5.
**Why last:** these are decisions, not defects. Each has a cheap default if the owner says nothing.

| Decision | Cheap default if no answer |
|---|---|
| Type checking (R-17) | `tsc --noEmit --checkJs` over `tools/` and `bin/` as a dev-only gate step; no runtime dependency. If the owner prefers the plain-JS identity, say so in README instead. |
| Dependency audit (R-18) | `npm audit --audit-level=high` for `skills/qa-harness` as a non-blocking CI report, blocking once clean. |
| Forced `core.hooksPath` (R-19) | one line in AGENTS.md naming the variable; no code change. |

---

## What this plan deliberately does not do

- **It does not rewrite the repo.** The checkers work; the fixtures prove it. The work is in what gates and what records.
- **It does not remove features or effects.** The directive's section 1 forbids a visual downgrade as a way to buy performance, and nothing in the register asks for one.
- **It does not promote `linear-easing` to FAIL.** That decision already stands as WARN until a corpus run over the showcases and the kit blueprints comes back empty with a controls-only scope.
- **It does not touch the reference copy under `docs/liquid-2027/reference/`.** Those files stay verbatim; where a reference number disagrees with a rule, the rule wins and the reference keeps its text with a one-line note.
- **It does not claim CI is green.** Every result in this audit is a local result on `8c6d618`; the CI verdict is whatever the Actions tab says after the first push of this branch.

---

## Ordering summary

| Phase | Depends on | Can run in parallel with | Blocks |
|---|---|---|---|
| 1. Rule conflicts | — | nothing | 2, 3, 4 (docs), 5 |
| 2. Gate completeness | 1 | 4 (by another person) | 5 |
| 3. Reference artifact | 1 | 4 | — |
| 4. Record drift | — | 2, 3 | — |
| 5. Kit mechanical rules | 2 | 6 | — |
| 6. Owner decisions | — | 1 to 5 | — |

Phase 1 is one or two commits and a day's work. Phase 2 is the largest and the one most likely to surface new defects while it runs, because a checker that finally runs finds things. Phase 4 is mechanical and can be handed to a second agent without touching Phase 2's files.

## Later phases, recorded rather than smuggled in

- **R-27: the skill scripts are not type checked.** R-17 put a dev-only `tsc --checkJs` pass over `tools/` and `bin/`
  (22 files, 1,543 lines). `skills/*/scripts/*.mjs` is 38 files and 20,442 lines, `skills/taste-skill/scripts/consistency.mjs`
  alone 11,560, and none of it is read by that pass. It is a real gap and it is a separate piece of work: a second
  tsconfig, a sizing run that records the error count, then file-by-file fixes with no suppressions, then a gate step.
  Not folded into this repair; `ISSUE-REGISTER.md` R-27 carries the measurement and the order.

## Branch history, stated plainly (goes in the PR description too)

One intermediate push on this branch was red: **A240 at `0da0eb9`, on the changelog claim check.** Its bullet did not name
`tools/ship-gate.mjs` or `REPAIR-PLAN.md`, and CI judged the push range `00b153f..0da0eb9` while the local gate had judged
the wider `origin/main..HEAD` and passed. The commit was not rewritten; the correction rides in A242 and the mechanism is
R-20 in the register. The head of the branch is what CI judges and it is green, but nobody should read this branch later
and conclude every commit in it was green on the day.

## Post-merge steps (not the builder's to do)

- **Delete the branch.** `repair/2026-12-17` is visible on the public repo, so once the owner merges it the branch is
  deleted (`git push origin --delete repair/2026-12-17`) so the public surface matches the compacted story in main.
  The owner merges; the builder does neither the merge nor the deletion before it.

## Phase 3 mapping: the seven checkers his spec lists, against what the repo actually has

Checked by reading the checker source, not by searching for a name. "Exists" means the rule is implemented and runs
somewhere that can fail a build; "missing" means nothing reads the thing.

| Spec checker | Status | Evidence |
| --- | --- | --- |
| `glass-overuse` | **verified-existing** | `skills/anti-ui-slop/scripts/slop-rules.mjs:309`, rule id `glass-overuse`, WARN, counts backdrop-filter rules as surfaces and counts a rule with its `-webkit-` prefix once. In the ship gate since A239. |
| `motion-reduced-support` | **verified-existing** | `skills/premium-tiers-normal-advanced-premium/scripts/tier-check.mjs:106` (infinite animation without `prefers-reduced-motion`), `skills/accessibility-and-reduced-motion/scripts/a11y-check.mjs`, `skills/pre-launch-checks/scripts/harden-check.mjs`. |
| `liquid-touch-equivalent` | **implemented, WARN** (A259) | Keyboard: `a11y-check.mjs` walks the page with Tab and fails unreachable controls. Touch size: `tap-size` in `skills/taste-skill/scripts/consistency.mjs`. The missing third is now `pointer-only` in `a11y-check.mjs`: an init script records the pointer and key listeners the page registers, and a pointer gesture on an element with no key handler that is not a native control warns. A warning, because the checker can see the gesture has no key path and cannot see what the gesture does. R-26 in `ISSUE-REGISTER.md`. |
| `glass-without-fallback` | **missing** | Nothing reads `@supports`. `glass-overuse` counts surfaces and the pending `muddy-glass` reads tint; neither reads the fallback. Build: a FAIL literal in `slop-check`, as `docs/liquid-2027/RULE-INVENTORY.md` already specifies. |
| `shader-quality-fallback` | **implemented, WARN** (A257) | `skills/anti-ui-slop/scripts/gpu-check.mjs`, rule id `shader-quality-fallback`: a WebGL context assigned to a name the file never tests for null or absence, or used straight through, with no context-loss handler. Bad and clean fixtures plus the probe and `if (gl)` false positives are in `tests/gpu-check.test.mjs`. Limit stated in the rule: one file read as text, so a guard in the importing module is not seen. |
| `gpu-frame-allocation` | **implemented, WARN** (A257) | `skills/anti-ui-slop/scripts/gpu-check.mjs`, rule id `gpu-frame-allocation`: the body of a `requestAnimationFrame` or `setAnimationLoop` callback that allocates, or that reads layout after a style write in the same frame. Named callbacks are resolved in the same file and counted once. Limit stated in the rule: work inside a function the body calls is not seen, and the rule reports the pattern, not a dropped frame. |
| `gpu-resource-disposal` | **implemented, WARN** (A257) | `skills/anti-ui-slop/scripts/gpu-check.mjs`, rule id `gpu-resource-disposal`: a file that creates a Three.js renderer, scene, geometry, material or texture and calls no `.dispose()` and no `.forceContextLoss()` anywhere. The accepted case - a resource that lives as long as the document - is marked in the file with `gpu-check: allow gpu-resource-disposal - <reason>`. Limit stated in the rule: file scope. |

Order of work, each its own commit with a fixture and a corpus run: `glass-without-fallback` (a literal, so it can earn
FAIL), then the three heuristics as WARN with their limits written beside them, then the touch-equivalent gap.

Done so far: `glass-without-fallback` is FAIL with the repo's own pages clean (A249, A251), `canvas-without-fallback`
(A253, A254), the three heuristics (A257, all WARN, measured over the 27 folders the ship gate runs on - R-24 in
`ISSUE-REGISTER.md`) and the touch-equivalent gap (A259, `pointer-only` in `a11y-check.mjs` - R-26). Every row in the
table above is now either existing code this plan did not rebuild or a rule that runs in the ship gate.
