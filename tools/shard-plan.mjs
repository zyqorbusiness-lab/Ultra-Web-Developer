// shard-plan.mjs: how the test suite is split across the gate's windows. The split used to be a round-robin over an
// alphabetical list of files, which is a count, not a cost: adding two test files moved browser-heavy files into one
// shard, that shard then needed more time than the window the gate is given, and the step could not finish (R-25 in
// ISSUE-REGISTER.md). The rule is structural and checkable: a file that needs a window of its own gets one, and the rest
// are spread over shards capped at SHARD_FILE_CAP files, so the heaviest shard has a bound instead of a hope.
//
// What puts a file in BROWSER_HEAVY is one of two recorded reasons, and the test holds both:
//   1. it launches a browser - either its own text names one (any case) or it spawns a script whose source calls
//      chromium.launch / puppeteer.launch / launch( ; or
//   2. it is cost-heavy on a measurement someone took, recorded in COST_HEAVY with the number.
// A string literal in a test is not evidence by itself. It has to be the argument of a spawn call: a test that names a
// launcher as data - a compile target, an allowlist, a fixture - spawns nothing, and treating it as browser evidence can
// only be satisfied with a reason that is not true (C358: typecheck-ratchet was mislabelled that way).
//
// The old grep below is where the list started, not what it is:
//   grep -lE "playwright|chromium|puppeteer|launchBrowser|browser\.mjs|parity-site|qa\.mjs|consistency\.mjs" tests/*.test.mjs
// It is case-sensitive and it reads a file's text rather than its calls, so it both over- and under-counts (C357 found
// six of its hits missing from the list; C358 found it blind to capital-P "Playwright" and to a browser started through a
// spawned script). NOT_BROWSER records every file with browser evidence that still does not get a window, with the reason.
// R-25, the measured half: the gate is slow because six browser tests are slow, not because the split is lopsided.
// A full run on 25 Dec 2026 measured 675.6s: 7.7s of fixed steps and 667.9s (98.9%) in the 42 test shards, where the
// six single-file browser shards were 347s (51%) and the other 36 averaged 8.9s. Recording the seconds per file is what
// makes the next rebalance a measurement rather than a count - the first split was by file count, and that is how a shard
// came to outgrow its window in the first place.
export const SHARD_MEASURED_MS = {
  // measured 1 Jan 2027 on the builder lane, three runs with the gate's own invocation: 43,956 / 43,126 / 43,065 ms, slower
  // recorded. The 43,000 both ship-gate halves held was the unsplit figure halved, not measured per file (R-406)
  'tests/ship-gate-budget.test.mjs': 43956,
  // measured 1 Jan 2027 on the builder lane, three runs: 44,380 / 47,521 / 44,438 ms, slower recorded - the two halves are
  // not the same cost, which is what halving one figure had hidden (R-406)
  'tests/ship-gate-content.test.mjs': 47521,
  'tests/component-contrast-corpus.test.mjs': 67000,
  'tests/parity-phone-build.test.mjs': 59800,
  'tests/budget-time-to-content.test.mjs': 50200,
  'tests/ship-gate-deep.test.mjs': 44000,
  'tests/taste-smoke.test.mjs': 42800,
  // measured 27 Dec 2026 on the resume fixture: the first case ran 83 s end to end (a 65 s stall the walk waits out
  // before it resumes), and the second stalls twice, so the file is 83 s + one more 65 s stall
  'tests/hidden-walk-resume.test.mjs': 83000,
  'tests/hidden-walk-refusal.test.mjs': 148000,
  // measured 27 Dec 2026 on the settle fixture: 30.5 s for the case that catches the line and 23.3 s for the
  // negative control that reads before the settle, 53.9 s for the file
  'tests/hidden-walk-settle.test.mjs': 54000,
  // measured 27 Dec 2026 on the rebuild fixture: two cases, each one Chrome launch and one rebuild, 3.4 s of assertions
  // after a 30 s browser start, 68.6 s for the file
  'tests/cdp-recover-settle.test.mjs': 69000,
  'tests/consistency-paint-order.test.mjs': 38200,
  'tests/consistency-focus-cover.test.mjs': 36800,
  'tests/consistency-focus-rest.test.mjs': 36000,
  'tests/components-smoke.test.mjs': 23000,
  'tests/parity-check.test.mjs': 22300,
  'tests/typecheck-ratchet.test.mjs': 21400,
  'tests/qa-walk.test.mjs': 17900,
  'tests/visual-signature.test.mjs': 17500,
  'tests/a11y-opacity-contrast.test.mjs': 15700,
  // measured 1 Jan 2027 on the builder lane, three runs with the gate's own invocation: 21,084 / 22,041 / 21,866 ms, slower
  // recorded. The 14,900 it held gave a 22,350 + 117 budget and the gate timed out at 22,475 - eight milliseconds over. The
  // earlier note here said 23,900 agreed with a measurement, and that was wrong: 23,900 is 187's figure for this file on a
  // different branch, not this tree's 14,900 (R-406)
  'tests/slop-check.test.mjs': 22041,
  'tests/a11y-check.test.mjs': 12800,
  'tests/header-contrast.test.mjs': 12500,
  'tests/regression.test.mjs': 7000,
  // measured 31 Dec 2026 on the builder lane, three runs: 7,946 / 7,834 / 7,747 ms, slower recorded; the 6,600 it held put it
  // at 98% of its budget on a normal run (R-406)
  'tests/parity-resource-errors.test.mjs': 7946,
  // measured 1 Jan 2027 on the builder lane, three runs: 7,751 / 7,707 / 7,627 ms, slower recorded. The 6,100 it held gave a
  // 9,150 + 117 budget and the gate timed out at 9,276 under load - nine milliseconds over (R-406)
  'tests/qa-skill-example.test.mjs': 7751,
  // measured 31 Dec 2026 on the builder lane, three runs: 9,180 / 8,640 / 9,292 ms, slower recorded; the 5,900 it held put it at
  // 94.9% of its budget, and 187 was already raising it to 9,000 on a different measurement (R-406)
  'tests/ship-gate.test.mjs': 9292,
  'tests/a11y-transparent-fill.test.mjs': 4000,
  'tests/a11y-unmeasured-list.test.mjs': 4000,
  'tests/component-previews.test.mjs': 3300,
  // measured 31 Dec 2026 on the builder lane, three runs with the gate's own invocation: 3,989 / 3,943 / 4,205 ms, slower
  // recorded. The 3,100 it held gave a 4,650 ms budget and the gate timed out at 4,672 (R-406)
  'tests/component-mobile-tap.test.mjs': 4205,
  'tests/component-destroy-runtime.test.mjs': 2400,
  // measured 31 Dec 2026 on the builder lane, three runs of `node --import ./tests/_tmp-clean.mjs --test`: 3,817 / 3,025 /
  // 3,081 ms, slower recorded. The 2,300 it held gave a 3,450 ms budget, and the gate timed out at 3,470 - the row was on its
  // own boundary and passed or failed by luck of the run (R-406)
  'tests/consistency-cover-probes.test.mjs': 3817,
  'tests/marquee-keyboard.test.mjs': 2200,
  // measured 31 Dec 2026 on the builder lane: 6.5 s, two runs; the network calls to the GitHub API are most of it. Without a
  // token it is not cheap either: measured 1 Jan 2027 at 5,359 ms, checking 15 of 19 PRs and reporting the 4 it skipped,
  // because it checks what the remaining allowance covers rather than degrading to main-only - the "about 200 ms" this line
  // used to claim was true only of the version that gave up entirely (A917, A922)
  'tests/numbering-cross-branch.test.mjs': 7000,
  // measured 31 Dec 2026 on the builder lane, three runs with the gate's own invocation: 2,565 / 2,024 / 2,081 ms, slower
  // recorded. The 1,600 it held gave a 2,400 ms budget and the gate timed out at 2,425 - the third row in a row to fail 20-25 ms
  // over its own budget (R-406)
  'tests/neel-callout-clearance.test.mjs': 2565,
  // measured 1 Jan 2027 on the builder lane, three runs with the gate's own invocation: 92 / 87 / 85 ms, slower recorded. The
  // 100 it held was a placeholder below the startup pad itself, which is not a measurement of this file (R-406)
  'tests/gravitas-thinking.test.mjs': 92,
  'tests/vendored-skills.test.mjs': 100,
};
// A part declares how many tests it must report, because a filter that stops applying does not fail: a name pattern that
// matches nothing still reports a passing test, and a part letter past the number of parts takes an empty slice and passes
// over nothing. The gate fails a part whose count is not the declared one, so a broken filter is red instead of green.
// One shard ran past a minute and is split into two steps, so no step can outgrow the window it is given: the contrast
// corpus splits its sixteen pages in two halves through the env the test reads. ship-gate-budget was split the other way
// first, by --test-name-pattern, and that was withdrawn: node reports a file-level pass when a pattern matches nothing
// (`1..0`, then `ok 1 - <file>`), so a pattern that stopped applying looked exactly like a green step. Its second test now
// lives in tests/ship-gate-content.test.mjs, where one file is one test and no filter decides what runs.
// The slice rule itself, exported so the test that reads the env and the test that checks the plan cannot disagree about
// what a part means: page i belongs to part k of n when i % n === k - 1. Court found the shape this closes - a part whose
// env named its sibling's slice ran that sibling's pages and passed, because a count proves how many tests ran, not which.
export const corpusSlice = (all, part, parts) => (parts <= 1 ? all : all.filter((_, i) => i % parts === part - 1));

export const SPLIT_SHARDS = {
  'tests/component-contrast-corpus.test.mjs': {
    measured: '67000ms on 25 Dec 2026, sixteen component pages in batches of four',
    parts: [
      { label: 'a', env: { CORPUS_PARTS: '2', CORPUS_PART: '1' }, expectTests: 2 },
      { label: 'b', env: { CORPUS_PARTS: '2', CORPUS_PART: '2' }, expectTests: 2 },
    ],
  },
};
export const SHARD_FILE_CAP = 12;
export const BROWSER_HEAVY = new Set([
  'tests/a11y-check.test.mjs',
  'tests/a11y-opacity-contrast.test.mjs',
  'tests/a11y-unmeasured-list.test.mjs',
  'tests/a11y-transparent-fill.test.mjs',
  'tests/budget-time-to-content.test.mjs',
  'tests/component-contrast-corpus.test.mjs',
  'tests/component-destroy-runtime.test.mjs',
  'tests/component-mobile-tap.test.mjs',
  'tests/component-previews.test.mjs',
  'tests/components-smoke.test.mjs',
  'tests/consistency-cover-probes.test.mjs',
  'tests/consistency-focus-cover.test.mjs',
  'tests/consistency-focus-rest.test.mjs',
  'tests/consistency-paint-order.test.mjs',
  'tests/gravitas-thinking.test.mjs',
  'tests/header-contrast.test.mjs',
  'tests/marquee-keyboard.test.mjs',
  'tests/neel-callout-clearance.test.mjs',
  'tests/parity-check.test.mjs',
  'tests/parity-phone-build.test.mjs',
  'tests/parity-resource-errors.test.mjs',
  'tests/qa-skill-example.test.mjs',
  'tests/qa-walk.test.mjs',
  'tests/regression.test.mjs',
  'tests/ship-gate-budget.test.mjs',
  'tests/ship-gate-content.test.mjs',
  'tests/ship-gate-deep.test.mjs',
  'tests/ship-gate.test.mjs',
  'tests/slop-check.test.mjs',
  'tests/taste-smoke.test.mjs',
  'tests/hidden-walk-resume.test.mjs',
  'tests/hidden-walk-refusal.test.mjs',
  'tests/hidden-walk-settle.test.mjs',
  'tests/cdp-recover-settle.test.mjs',
  'tests/typecheck-ratchet.test.mjs',
  'tests/vendored-skills.test.mjs',
  'tests/visual-signature.test.mjs',
]);

// Files that get a window for cost, not for a browser. The reason has to carry the measurement and be reproducible by a
// reader; the test rejects a cost claim on a file that also shows browser evidence, so this map cannot be used to park a
// browser test out of the way.
// The 2026-12-20 marker run. Method, so a reader can repeat it: insert a marker write before every chromium.launch /
// puppeteer.launch / launch( call in each .mjs and .js under skills/ and tools/ that matches those patterns (16 files),
// run every test that spawns a process - itself or through a local helper it imports - one at a time with LAUNCH_LOG set,
// and attribute each marker to the test by reading the spawning process's cmdline from /proc/<ppid>/cmdline.
//
// The 16 are not 16 launchers. 12 of them call a browser launcher: nine call chromium.launch directly (a11y-check,
// teardown, magnetic-check, model-optimisation verify, budget-check, qa-harness/lib/browser.mjs, qa-harness weight,
// parity-check, visual-signature), consistency.mjs and effects.mjs go through qa-harness/lib/browser.mjs, and qa.mjs
// through the harness. The other four matched the pattern without launching a browser: tools/shard-plan.mjs, which
// carries the pattern as this rule's own text, and three template .js files under skills/reference-to-video/kit/templates
// that no test reaches. A reader who greps gets 12 for the launchers, and that is the honest number.
//
// Two tests spawn through a local helper rather than in their own text - cross-platform-tools through runSync in
// tools/cross-platform.mjs, label-floor through labelFloor in tools/label-floor.mjs - so the run covered them too and
// they are recorded below. The drift test counts a test as spawning when its own text spawns or when a module it imports
// does, so a helper-spawner that launched a browser could not hide.
export const BROWSER_MEASURED = {
  'tests/a11y-check.test.mjs': 1,
  'tests/a11y-opacity-contrast.test.mjs': 1,
  'tests/a11y-unmeasured-list.test.mjs': 1,
  'tests/a11y-transparent-fill.test.mjs': 1,
  'tests/budget-time-to-content.test.mjs': 1,
  'tests/component-contrast-corpus.test.mjs': 1,
  'tests/consistency-focus-cover.test.mjs': 1,
  'tests/consistency-focus-rest.test.mjs': 1,
  'tests/consistency-paint-order.test.mjs': 1,
  'tests/parity-check.test.mjs': 1,
  'tests/parity-phone-build.test.mjs': 1,
  'tests/parity-resource-errors.test.mjs': 1,
  'tests/qa-skill-example.test.mjs': 1,
  'tests/qa-walk.test.mjs': 1,
  'tests/regression.test.mjs': 1,
  'tests/taste-smoke.test.mjs': 1,
  'tests/hidden-walk-resume.test.mjs': 1,
  'tests/hidden-walk-refusal.test.mjs': 1,
  'tests/hidden-walk-settle.test.mjs': 1,
  'tests/cdp-recover-settle.test.mjs': 1,
  'tests/ship-gate-budget.test.mjs': 1,
  'tests/ship-gate-content.test.mjs': 1,
  'tests/ship-gate-deep.test.mjs': 1,
  'tests/ship-gate.test.mjs': 1,
  'tests/visual-signature.test.mjs': 1,
};
// Spawning tests the same run covered and saw no launch marker for - including the two that spawn through a local
// helper. Measured, not assumed.
export const SPAWN_MEASURED_NOT_BROWSER = {
  'tests/audit.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/branch-base.test.mjs': 'spawns git in throwaway repositories; no browser, no page',
  'tests/spacing-check.test.mjs': 'spawns the spacing checker over temp CSS fixtures; no browser, no page',
  'tests/route-cost.test.mjs': 'spawns route.mjs through tools/route-cost.mjs to measure the read step (added 2026-12-25); it launches no browser',
  'tests/probe-lib-dts.test.mjs': 'spawns `npx tsc -p tsconfig.check.json` over a throwaway file to prove the check project still refuses a probe-library name (added 2026-12-27); a compiler run, no browser and no page',
  'tests/ship-gate-spacing.test.mjs': 'spawns the ship gate with --static-only over temp pages; no browser, no page',
  'tests/authz-matrix.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/award-refs-cli.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/build-spec.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/changelog-claim.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  // measured 31 Dec 2026 on the builder lane: 6.5 s, two runs, the HTTP calls to the GitHub API dominating
  'tests/numbering-cross-branch.test.mjs': 'spawns git (rev-parse, merge-base --is-ancestor, show) to read origin/main and this branch, and the rest is HTTP against the GitHub API or a local fixture server (added 2026-12-31); no browser, no page',
  'tests/repo-gate-skip.test.mjs': 'spawns the gate itself with --print-tree to resolve a --skip argument (added 2026-12-27); the gate runs no step under --print-tree, so no browser and no page',
  'tests/ci-showcase-gates.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/claim-range.test.mjs': 'spawns bash tools/upstream.sh and git in temp repos (added 2026-12-23); tools/upstream.sh and the git calls it makes launch no browser',
  'tests/cli.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/colour-palettes.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/conflict-markers.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/copy-lint.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/craft-floor.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/credits-build.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/credits-parity.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/credits-root.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/critique-score.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/device-report.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/finish-check.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/gallery.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/gpu-check.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/handover.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/harden-check.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/llms.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/measure-bundle.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/measure-table.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/no-duplicate-files.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/pack-integrity.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/pack-readme.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/packed-links.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/palette-cli.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/palette-dataset.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/playbook-skill.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/product-check.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/push-sh-target.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/quick-start.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/read-receipt-ack.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/read-receipts.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/repo-gate-ledger.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/repo-gate-shards.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/repo-gate-tree-clean.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/route-experience-class.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/route-must-read.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/seo-sites.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/skill-frontmatter.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/skill-text-hygiene.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/skills-add.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/slop-check.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/smoke.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/taste-assets.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/temp-clean.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/run-with-timeout.test.mjs': 'spawns node children to prove the kill path (added 2026-12-24); it launches no browser',
  'tests/test-strict.test.mjs': 'spawns node --test on temp fixtures to prove the skip rule bites (added 2026-12-24); it launches no browser',
  'tests/tier-colour.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/typecheck-ratchet.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/typography-consistency.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/unique-idea.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/update-guidance.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/validate-guidance-index.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/web-security-check.test.mjs': 'spawned a process in the 2026-12-20 marker run; no launch marker',
  'tests/cross-platform-tools.test.mjs': 'spawns through runSync in tools/cross-platform.mjs; covered by the 2026-12-20 marker run, no launch',
  'tests/label-floor.test.mjs': 'spawns through labelFloor in tools/label-floor.mjs; covered by the 2026-12-20 marker run, no launch',
  'tests/gradient-floor.test.mjs': 'spawns through gradientFloor in the same tools/label-floor.mjs helper as label-floor.test.mjs, which the 2026-12-20 marker run covered, no launch',
  'tests/contrast-floor.test.mjs': 'spawns through contrastFloor in the same tools/label-floor.mjs helper as label-floor.test.mjs, which the 2026-12-20 marker run covered, no launch',
  'tests/contrast-floor-size-aware.test.mjs': 'spawns through contrastFloor in the same tools/label-floor.mjs helper as label-floor.test.mjs, which the 2026-12-20 marker run covered, no launch',
  'tests/warn-floors.test.mjs': 'spawns through linearEasingFloor and bounceEasingFloor in the same tools/label-floor.mjs helper as label-floor.test.mjs, which the 2026-12-20 marker run covered, no launch',
};
export const COST_HEAVY = {
  'tests/typecheck-ratchet.test.mjs': 'runs npx tsc twice (tsconfig.skills.json, then a temp config): 12,790ms, no browser',
  'tests/slop-check.test.mjs': '79 tests scanning fixtures through slop-rules.mjs: 9,289ms, no browser',
};
// Every file that shows browser evidence and still does not get a window of its own, with the reason a reader can check.
// The test reads this map: an entry with no evidence fails, and evidence in neither place fails, so the record cannot
// drift in either direction (C357, C358).
export const NOT_BROWSER = {
  'tests/cross-platform-tools.test.mjs': 'asserts on playwright as a lockfile package name; it starts no browser, measured 60ms',
  'tests/repo-gate-shards.test.mjs': "carries the browser patterns as this rule's own text, which is not an import",
  'tests/security-defensive-only.test.mjs': 'names Playwright in prose about the defensive-only rule; measured 81ms',
  'tests/input-count.test.mjs': 'names playwright only inside the reason vocabulary it asserts on; it starts no browser',
  'tests/ship-gate-spacing.test.mjs': 'spawns ship-gate with --static-only, which marks every browser checker NOTRUN instead of launching one; the three runs take about 1s each, measured 25 Dec 2026',
};// Every file appears in exactly one shard: the heavy ones alone, the rest round-robin over just enough shards to stay
// under the cap. Deterministic for a given list, so the ledger's step ids stay stable between runs on the same tree.
export const planShards = (files, cap = SHARD_FILE_CAP, heavy = BROWSER_HEAVY) => {
  const sorted = [...files].sort();
  const rest = sorted.filter((f) => !heavy.has(f));
  const count = Math.max(1, Math.ceil(rest.length / cap));
  const groups = Array.from({ length: count }, () => []);
  rest.forEach((f, i) => groups[i % count].push(f));
  return [...groups.filter((g) => g.length), ...sorted.filter((f) => heavy.has(f)).map((f) => [f])];
};

// A shard step's budget, derived from what the plan already knows rather than one flat cap for every step.
//
// The gate had no per-step limit at all: a test that hung held the job until the runner killed it, with no line saying
// which file hung or what it was expected to cost. A flat cap would be worse in the other direction - it would fail a
// legitimately slow browser test for being slow, and keep failing every slow test we ever add. So the budget is the sum
// of the measured costs of the files in the step, with headroom, plus a fixed allowance for each file nobody has
// measured; the ceiling only stops a runaway from holding a slice for ever. A step that exceeds it is reported with the
// file, its measured cost and the time it actually took (A828).
// Worst observed cost per file, from gate runs that timed the step in milliseconds. The recorded table above is one
// measurement of a row; a row whose own spread is wider than the 50% headroom passed or failed by luck of the run, and four
// gates in a row failed 20-25 ms over budget on four different rows because of exactly that (R-406). So a row's budget is
// now the larger of its recorded cost times 1.5 and its worst recent observation times 1.25 - a stable row keeps the
// headroom, a row with spread gets a budget that reflects the spread. Observations come from the gate's own step times,
// which is why every step's duration is recorded and not only a single-file shard's (A919). A row with no observation here
// has never been timed on a tree that printed milliseconds, and keeps the recorded rule rather than an invented number.
// Every entry names the commit the observation was read at, because that is what makes it checkable: anyone can check out
// that sha, run the gate and see the step time. A log path under /tmp is not evidence to anyone but the lane that wrote it,
// and a number that now sets a step's budget cannot rest on one (A922). The log id is kept as a second field for whoever
// has it, never as the provenance.
export const OBSERVED_MS = {
  'tests/a11y-check.test.mjs': { ms: 12999, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
  'tests/a11y-opacity-contrast.test.mjs': { ms: 16849, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
  'tests/a11y-transparent-fill.test.mjs': { ms: 4265, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
  'tests/a11y-unmeasured-list.test.mjs': { ms: 4284, at: '3c758e3', from: '2027-01-01-3c758e3-a8fcc491e3e05fc5.log', kind: 'measured' },
  'tests/budget-time-to-content.test.mjs': { ms: 57144, at: '3c758e3', from: '2027-01-01-3c758e3-a8fcc491e3e05fc5.log', kind: 'measured' },
  'tests/cdp-recover-settle.test.mjs': { ms: 68720, at: '3c758e3', from: '2027-01-01-3c758e3-a8fcc491e3e05fc5.log', kind: 'measured' },
  'tests/component-destroy-runtime.test.mjs': { ms: 2864, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
  'tests/component-mobile-tap.test.mjs': { ms: 4372, at: '3c758e3', from: '2027-01-01-3c758e3-a8fcc491e3e05fc5.log', kind: 'measured' },
  'tests/component-previews.test.mjs': { ms: 3268, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
  'tests/components-smoke.test.mjs': { ms: 25633, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
  'tests/consistency-cover-probes.test.mjs': { ms: 3062, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
  'tests/consistency-focus-cover.test.mjs': { ms: 40648, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
  'tests/consistency-focus-rest.test.mjs': { ms: 35836, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
  'tests/consistency-paint-order.test.mjs': { ms: 39051, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
  'tests/gravitas-thinking.test.mjs': { ms: 90, at: '3c758e3', from: '2027-01-01-3c758e3-a8fcc491e3e05fc5.log', kind: 'measured' },
  'tests/header-contrast.test.mjs': { ms: 14812, at: '3c758e3', from: '2027-01-01-3c758e3-a8fcc491e3e05fc5.log', kind: 'measured' },
  'tests/hidden-walk-refusal.test.mjs': { ms: 143361, at: '3c758e3', from: '2027-01-01-3c758e3-a8fcc491e3e05fc5.log', kind: 'measured' },
  'tests/hidden-walk-resume.test.mjs': { ms: 83344, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
  'tests/hidden-walk-settle.test.mjs': { ms: 51415, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
  'tests/marquee-keyboard.test.mjs': { ms: 3154, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
  'tests/neel-callout-clearance.test.mjs': { ms: 2150, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
  'tests/parity-check.test.mjs': { ms: 24122, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
  'tests/parity-phone-build.test.mjs': { ms: 61821, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
  'tests/parity-resource-errors.test.mjs': { ms: 12052, at: '3c758e3', from: '2027-01-01-3c758e3-a8fcc491e3e05fc5.log', kind: 'capped' },
  'tests/qa-skill-example.test.mjs': { ms: 7662, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
  'tests/qa-walk.test.mjs': { ms: 19170, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
  'tests/regression.test.mjs': { ms: 7862, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
  'tests/ship-gate-deep.test.mjs': { ms: 44675, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
  'tests/ship-gate.test.mjs': { ms: 8581, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
  'tests/slop-check.test.mjs': { ms: 21322, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
  'tests/taste-smoke.test.mjs': { ms: 43539, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
  'tests/typecheck-ratchet.test.mjs': { ms: 26535, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
  'tests/vendored-skills.test.mjs': { ms: 87, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
  'tests/visual-signature.test.mjs': { ms: 20825, at: '7a181b6', from: '2027-01-01-7a181b6-92171184.log', kind: 'measured' },
};
export const OBSERVED_HEADROOM = 1.25;
// A file split into parts runs once per part, so each part gets a share of the file's budget. This is a named function
// because the arithmetic is invisible when it is wrong: a part allotted the whole budget looks exactly like a part allotted
// half of it until one hangs, which is how `component-contrast-corpus` came to be allotted 201,000 ms against a recorded
// 67,000 (R-407). A test mutates the share and must fail, naming the part.
export const partBudgetMs = (fileBudgetMs, partCount) => (partCount <= 1 ? fileBudgetMs : Math.ceil(fileBudgetMs / partCount));
// A pad on every step, added once per step after the per-file budgets are summed - not once per file. A multi-file shard runs one
// node process for all its files, so a per-file pad would hand a twelve-file shard twelve pads of free wall time while a
// single-file step got one, which is the 60 s default wearing a measured number (R-406).
//
// It is not the cost of starting a process, and the repo's own figures rule that out: `gravitas-thinking` costs 92 ms end to end
// while this pad is 117. What it covers is the variance between runs of the same step. The recorded costs in the table above come from the gate's own step timings,
// which already include the process, so a row recorded at 100 ms is a row that took 100 ms process and all. What it does not
// include is how much that start varies between a warm idle machine and a loaded one: the same trivial test file cost 103-117 ms
// warm idle and 80-94 ms with a gate running at load average 0.84, and a row whose whole budget is 150 ms cannot absorb that
// spread. The pad covers the spread. A comment that called it "work plus startup" would describe arithmetic these numbers do
// not implement, and a reader who believed the split would reason wrongly about the next row.
//
// Measured 1 Jan 2027 on the builder lane with the gate's own invocation on a trivial test file, in two conditions:
//   warm idle, after the gate had finished:      103, 103, 105, 105, 107, 104, 117, 107, 115, 103 ms  (slower 117)
//   warm, with a gate running, load average 0.84: 80, 81, 81, 83, 83, 84, 84, 84, 85, 94 ms           (slower 94)
// The loaded set came back LOWER, which is not a claim that load speeds up process start. Both sets are warm, so the likelier
// explanation is that the quiet set was the odd one - first-run disk reads and a cold page cache, since it was taken straight
// after the gate released the machine. The condition you label a baseline is a condition like any other.
//
// The numbers are kept in a table rather than in this comment because the constant is derived from them and a test holds the
// two together: a pad that stops matching its own measurement, or that grows past a plausible startup, fails the suite
// instead of quietly widening every budget in the repo.
export const STEP_PAD_MEASURED_MS = {
  warmIdle: [103, 103, 105, 105, 107, 104, 117, 107, 115, 103],
  warmWithGate: [80, 81, 81, 83, 83, 84, 84, 84, 85, 94],
};
// The larger of the two conditions, and a pad rather than a ceiling. Its size is a known limit, not a debt (A937): the pad
// prices process-start variance on a warm lane, and it was not measured under contention because this lane has one core and a
// generator competing for that core measures the generator - the number it produced would raise every step's budget to price a
// machine nobody runs. The rows that did run past it are covered by the capped mechanism instead: on the two committed logs
// that is one row of twenty-four (parity-resource-errors, 12,052 against 7,669), and the next worst is component-mobile-tap at
// +10.1% (4,372 against 3,971), a measured row. A reader who wants a contended figure knows exactly what is missing and why.
export const STEP_PAD_MS = 117;
// A pad this large is not a pad; it is slack. The test refuses anything above it.
export const STEP_PAD_MAX_MS = 500;
export const STEP_HEADROOM = 1.5;
export const STEP_ALLOWANCE_MS = 60000;   // a file with no measurement: the flat default, named in the report when it runs out
export const STEP_CEILING_MS = 30 * 60000;
/**
 * @param {string[]} files
 * @returns {{ ms: number, measured: { file: string, ms: number | null }[], unmeasured: string[], ceiling: boolean }}
 */
// R-25, the last structural piece: the table above is written by hand and dated, so it describes the repo as it was the
// last time someone measured. The gate already times every step it runs, so `--record-costs` writes those times back into
// this table and the next budget starts from what the tests actually cost. The rewrite is a pure function over the
// module's own text: it changes the number on an entry that already exists, never invents one - a file with no entry is
// reported for a human to add with its reason - and it throws if the table cannot be found, because a silent no-op would
// report success while changing nothing.
/**
 * @param {string} text the module's source
 * @param {Record<string, number>} costs file -> measured ms
 * @returns {{ text: string, updated: string[], added: string[], ignored: string[] }}
 */
export function updateMeasuredTable(text, costs) {
  const start = text.indexOf('export const SHARD_MEASURED_MS = {');
  if (start < 0) throw new Error('SHARD_MEASURED_MS not found: the table was renamed, so this rewrite would change nothing');
  const end = text.indexOf('\n};', start);
  if (end < 0) throw new Error('SHARD_MEASURED_MS has no closing brace: refusing to rewrite a table it cannot read');
  const block = text.slice(start, end);
  const updated = [];
  // The comma is optional because the last entry in the table has none: matching only `,` there made an entry that exists
  // look absent, and the run then told a human to add a line that was already there.
  const next = block.replace(/^(  '([^']+)': )(\d+)(,?)$/gm, (all, prefix, file, ms, comma) => {
    if (!Object.hasOwn(costs, file)) return all;
    const value = Math.round(costs[file]);
    if (!Number.isFinite(value) || value <= 0 || value === Number(ms)) return all;
    updated.push(`${file} ${ms} -> ${value}`);
    return `${prefix}${value}${comma}`;
  });
  const current = new Map([...block.matchAll(/^  '([^']+)': (\d+),?$/gm)].map((m) => [m[1], Number(m[2])]));
  const added = [];
  const ignored = [];
  for (const [file, ms] of Object.entries(costs)) {
    if (!current.has(file)) { added.push(file); continue; }
    const value = Math.round(ms);
    // A cost it was given and did not write is a miss, not a quiet no-op: the caller asked for this number to be recorded
    // and it was not, so it is reported and the gate refuses the run rather than printing "changed nothing".
    if (!Number.isFinite(value) || value <= 0) ignored.push(`${file} (${ms})`);
  }
  return { text: text.slice(0, start) + next + text.slice(end), updated, added, ignored };
}

export function stepBudgetMs(files) {
  const measured = files.map((file) => ({ file, ms: Object.hasOwn(SHARD_MEASURED_MS, file) ? SHARD_MEASURED_MS[file] : null }));
  const unmeasured = measured.filter((m) => m.ms == null).map((m) => m.file);
  const recorded = measured.reduce((sum, m) => sum + (m.ms == null ? STEP_ALLOWANCE_MS : m.ms), 0) * STEP_HEADROOM;
  // Only the files that have been observed contribute to the observation side; a file with no observation contributes
  // nothing rather than a guess, so the rule can only raise a budget on evidence.
  const observed = files.reduce((sum, file) => sum + (OBSERVED_MS[file]?.ms == null ? 0 : OBSERVED_MS[file].ms * OBSERVED_HEADROOM), 0);
  const raw = Math.max(recorded, observed);
  const clamped = Math.min(Math.round(raw), STEP_CEILING_MS);
  // The allowance is added once, after the clamp, and the rule string says so: a budget that grew by a fixed amount without
  // saying it stops explaining its own number.
  const ms = clamped + STEP_PAD_MS;
  // A budget set from a cap says so: the row was killed at its budget, so the number is a lower bound on its cost, not a
  // measurement of it (A934).
  const cappedWinner = files.some((f) => OBSERVED_MS[f]?.kind === 'capped' && OBSERVED_MS[f].ms * OBSERVED_HEADROOM === Math.max(...files.map((g) => (OBSERVED_MS[g]?.ms ?? 0) * OBSERVED_HEADROOM)) && OBSERVED_MS[f].ms > 0);
  const base = observed > recorded ? `worst observation x ${OBSERVED_HEADROOM}${cappedWinner ? ' (capped, a lower bound)' : ''}` : `recorded x ${STEP_HEADROOM}`;
  const rule = `${base} + ${STEP_PAD_MS} ms pad`;
  return { ms, measured, unmeasured, rule, ceiling: Math.round(raw) > STEP_CEILING_MS };
}
