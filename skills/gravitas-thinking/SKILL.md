---
name: gravitas-thinking
description: The working discipline for every code change in this repo, adapted from the Gravitas project (udaysharmadev, MIT). Six agreements (ground before mutating, declared scope, fresh executed evidence, no exact retry, satisfy the stated contract, say what you cannot verify), planning depth by risk, this repo's verification commands in order, and a report format. Model-neutral. Use before any build, fix or review.
when_to_use: before any build, fix or review in this repo; briefing any coding agent; when "done" has no evidence behind it
license: MIT (adapted from Gravitas, github.com/udaysharmadev/Gravitas; see LICENSE and CREDITS.md)
version: 2.0.0
---

# Gravitas thinking

[AGENTS.md](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/blob/main/AGENTS.md) is the entry point for agents and points here; this file holds the six agreements, the planning depths, the verification order and a worked example.
Upstream: [Gravitas](https://github.com/udaysharmadev/Gravitas) (MIT), a reliability runtime for coding agents with hooks, validators and a CLI. Only the agreements travel here; the runtime is not vendored and needs upstream.
One honest line: these agreements make any model's work verifiable; they do not turn one model into another. They remove the failures that make built sites look finished when they are not: ungrounded edits, silent scope creep, "done" with no evidence, the same failing command retried.

## The six agreements
1. **Ground before mutating.** Read the file you will change, its tests and its callers first. Never act on assumed file state.
2. **Stay in declared scope.** Say which files you will touch before writing. If the list was wrong, amend it openly.
3. **Completion needs fresh, executed evidence.** A check ran after your last edit and passed, and you paste its output. A green run from before the final change does not count. Neither does self-review.
4. **Never exact-retry a failure.** Retry only after the diagnosis, the context or the strategy changed.
5. **Satisfy the stated contract.** The brief's acceptance criteria gate completion; "tests passed" does not cover a criterion nobody tested.
6. **Say what you cannot verify.** Mark it, lower the confidence. "Not verified" is a normal section of a report.

## Planning depth follows risk
Pick one and say which: **direct** (trivial, localised, files read), **compact** (a few dependent changes), **deep** (architecture, security, migration: plan first and get it agreed), **replan** (evidence broke the assumptions, scope grew or an approach failed twice: stop and re-plan).

## Verification, strongest first (this repo)
1. The acceptance check named in the brief, run fresh.
2. `node skills/qa-harness/qa.mjs <site>`: rendered pages at 1440 / 390 / 360 plus reduced motion, 0 console errors, 0 overflow, screenshots looked at.
3. The scripts for the layer you touched: `parity-check.mjs`, `budget-check.mjs`, `a11y-check.mjs`, `seo-check.mjs`, `tier-check.mjs`, `skills/taste-skill/scripts/copy-lint.mjs`, `tools/credits-check.mjs`.
4. `npm run guidance -- legacy-scan <site-dir>` for legacy platform patterns.
5. `npm run validate` and `npm test` for repo-level work.
6. A second reviewer, then self-review last. Self-review alone is never completion evidence.
End every verification with exactly `VERDICT: PASS` or `VERDICT: FAIL - <reason> with the failing output`.

## Report format
Every non-trivial answer ends with **What changed** (files, behaviour), **Evidence** (the actual command output), **Why** (the key decision) and **Not verified** (what you did not or could not check).

## Worked example: "the hero text overlaps the product on phones" (compact)
**Ground.** Read `index.html`, `hero.css` and the component README. Run the QA harness and look at the 390 px screenshot: the overlap is real and the cause is an absolutely positioned headline with no phone rule, not the font size the brief guessed. Scope: `hero.css` only. Acceptance: no overlap at 390 and 360, 0 console errors, desktop unchanged.
**Mutate.** One phone media query that puts the headline into flow above the product. No markup change, no new files.
**Evidence.** Re-run `qa.mjs` after the edit and paste the 390 and 1440 results: desktop unchanged, phone overlap gone. Not verified: real iOS Safari (emulated widths only). `VERDICT: PASS`.
What this prevents: editing the font size on a hunch (ungrounded), declaring done from a QA run made before the edit (stale), never mentioning Safari (silent gap), and restyling three other sections "while I'm here" (scope creep, put it in the report as a note).
