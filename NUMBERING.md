# Numbering

`CHANGELOG.md` bullets carry an `A`-number and `docs/ISSUE-REGISTER.md` entries carry an `R`-number. Three workstreams
have written into both files at once, and three times now two branches have produced the same number for different
changes - which is not bad luck, it is an allocator that did not exist.

**Before your first commit on a branch, reserve a block here.** That commit is the reservation; nobody else can take
your range without editing this file, and the merge conflict is the point.

The block below is machine-read by `tests/numbering.test.mjs`, which fails if two bullets in `CHANGELOG.md` carry the
same `A`-number, if two register entries carry the same `R`-number, if `nextA`/`nextR` are not above everything already
used, or if two reservations overlap.

```json
{
  "nextA": 920,
  "nextR": 414,
  "reservations": [
    {
      "by": "repair/2026-12-18",
      "A": "A340-A349",
      "R": "R-60-R-69",
      "since": "2026-12-18",
      "note": "takes A340 for the allocator itself"
    },
    {
      "by": "upgrade/2026-12-18-root-cleanup",
      "A": "A350-A359",
      "R": "R-70-R-79",
      "since": "2026-12-18",
      "note": "root cleanup renumbered A325-A328 -> A350-A353 after PR 6 took A325-A327 and the allocator landed as A340"
    },
    {
      "by": "upgrade/2026-12-18-ecosystem",
      "A": "A360-A369",
      "R": "R-80-R-89",
      "since": "2026-12-18",
      "note": "ecosystem consolidation renumbered A329 -> A360 after root cleanup took A350-A354"
    },
    {
      "by": "upgrade/2026-12-18-beast-final",
      "A": "A390-A399",
      "R": "R-100-R-109",
      "since": "2026-12-18",
      "note": "beast final: agent thinking loop from deep research, full skills/components audit"
    },
    {
      "by": "upgrade/2026-12-18-beast",
      "A": "A370-A389",
      "R": "R-90-R-99",
      "since": "2026-12-18",
      "note": "beast integration: agent session protocol, component routing and destroy, distribution truth, gate strengthening, safe skill routing"
    },
    {
      "by": "repair/2026-12-18-skills-typecheck",
      "A": "A400-A409",
      "R": "R-110-R-119",
      "since": "2026-12-19",
      "note": "typecheck ratchet for the skill scripts; starts at A400 because A340-A349 is spent and beast-final already uses A390 outside its own block"
    },
    {
      "by": "repair/2026-12-19-visual",
      "A": "A410-A419",
      "R": "R-120-R-129",
      "since": "2026-12-19",
      "note": "visual regression signatures for the 16 original components"
    },
    {
      "by": "upgrade/2026-12-19-news-patterns",
      "A": "A420-A429",
      "R": "R-130-R-139",
      "since": "2026-12-19",
      "note": "morning-news patterns adapted into existing skills: code-directed film, MCP tool approval, CVE remediation loop"
    },
    {
      "by": "upgrade/2026-12-19-visual-gate",
      "A": "A430-A439",
      "R": "R-140-R-149",
      "since": "2026-12-19",
      "note": "visual regression wired into the required gate, baselines for the 4 imported components"
    },
    {
      "by": "upgrade/2026-12-19-docs-consistency",
      "A": "A440-A449",
      "R": "R-150-R-159",
      "since": "2026-12-19",
      "note": "docs consistency audit: stale counts, docs index completeness, quick-start claims; renumbered from A430 after the visual-gate round landed that block first"
    },
    {
      "by": "upgrade/2026-12-19-accessibility-audit-v3",
      "A": "A460-A469",
      "R": "R-170-R-179",
      "since": "2026-12-19",
      "note": "accessibility audit round across components and skills, renumbered twice as parallel rounds landed A430 and A440 first"
    },
    {
      "by": "upgrade/2026-12-19-sec-perf",
      "A": "A480-A489",
      "R": "R-190-R-199",
      "since": "2026-12-19",
      "note": "security and performance audit round; block leapfrogged past parallel rounds after A430 and A440 were both taken while in CI"
    },
    {
      "by": "upgrade/2026-12-19-mobile-components",
      "A": "A500-A509",
      "R": "R-210-R-219",
      "since": "2026-12-19",
      "note": "components mobile/responsive audit; renumbered from A480 after sec-perf landed that block first"
    },
    {
      "by": "upgrade/2026-12-19-r90-skill-merge",
      "A": "A450-A459",
      "R": "R-160-R-169",
      "since": "2026-12-19",
      "note": "R-90 first skill merge: reference-frame-breakdown into reference-to-video, redirect stub left for one release"
    },
    {
      "by": "repair/changelog-conflict-markers",
      "A": "A520-A529",
      "R": "R-220-R-229",
      "since": "2026-12-19",
      "note": "remove conflict markers PR 56 merge left in CHANGELOG.md; A520 because open PR 57 claims A511"
    },
    {
      "by": "repair/master-p2-p3",
      "A": "A548-A567",
      "R": "R-230-R-249",
      "since": "2026-12-20",
      "note": "master remediation P2 npm consistency + P3 cross-platform, renumbered after main took A535-A546"
    },
    {
      "by": "repair/master-p5-p8-p6",
      "A": "A568-A587",
      "R": "R-250-R-259",
      "since": "2026-12-20",
      "note": "master remediation P8 preview register close, P5 component destroy/lifecycle fixes with runtime test, P6 typecheck ratchet small parked files"
    },
    {
      "by": "repair/label-floor-acceptance",
      "A": "A601-A610",
      "R": "R-260-R-269",
      "since": "2026-12-21",
      "note": "label-floor reads an acceptance selector as written; starts at A601 rather than main's nextA 593 because repair/p7-skill-merges at 6ce6080 reserves A591-A600, so a block taken at 593 would collide with a live reservation. Takes A601 only; the rest of the block is unused"
    },
    {
      "by": "upgrade/aas-ai-search-seo",
      "A": "A611-A620",
      "R": "R-270-R-279",
      "since": "2026-12-21",
      "note": "agentic-awesome-skills audit: ai-seo (AEO) adapted into seo-and-meta; starts at A611 above PR 75 reservation A593-A602 and PR 77 block A601-A610, so P7 merge path untouched"
    },
    {
      "by": "repair/p7-skill-merges",
      "A": "A593-A600",
      "R": "R-280-R-289",
      "since": "2026-12-20",
      "note": "R-90 remaining five duplicate-skill merges A593-A599; R block moved R-260s to R-280s on reconcile because repair/label-floor-acceptance took R-260-R-269 on main and no P7 register entry used the old block; A block shrunk A593-A602 to A593-A600 on reconcile because repair/label-floor-acceptance holds A601-A610 and P7 used only A593-A599"
    },
    {
      "by": "repair/p7-skill-merges-v3",
      "A": "A621-A630",
      "R": "R-290-R-299",
      "since": "2026-12-22",
      "note": "reconcile P7 onto main 5dd68e6 (PR 77/78 landed); takes A621 only"
    },
    {
      "by": "repair/validate-markdown-fences",
      "A": "A631-A640",
      "R": "R-300-R-309",
      "since": "2026-12-23",
      "note": "validate reads a markdown link as the document makes it, not as a code block demonstrates it; takes A631 only"
    },
    {
      "by": "repair/a631-docs-correct",
      "A": "A641-A650",
      "R": "R-310-R-319",
      "since": "2026-12-23",
      "note": "documentation corrections to A631; takes A641 only"
    },
    {
      "by": "repair/gradient-text-floor",
      "A": "A651-A660",
      "R": "R-320-R-329",
      "since": "2026-12-23",
      "note": "the ship gate promotes gradient-text to a FAIL on a showcase, with a SPEC.md acceptance escape; takes A651 only"
    },
    {
      "by": "repair/a11y-transparent-fill",
      "A": "A661-A670",
      "R": "R-330-R-339",
      "since": "2026-12-23",
      "note": "a11y-check reports a transparent text fill over a resolved background as unresolved instead of nothing to measure; takes A661 only"
    },
    {
      "by": "repair/gradient-shared-block",
      "A": "A671-A680",
      "R": "R-340-R-349",
      "since": "2026-12-23",
      "note": "pins the shared-block case of the gradient floor in its own test; takes A671 only"
    },
    {
      "by": "repair/contrast-floor",
      "A": "A681-A690",
      "R": "R-350-R-359",
      "since": "2026-12-23",
      "note": "the ship gate fails an ink/background pair between 3:1 and 4.5:1, with a SPEC.md acceptance escape; takes A681 only"
    },
    {
      "by": "repair/contrast-floor-size-aware",
      "A": "A691-A700",
      "R": "R-360-R-369",
      "since": "2026-12-23",
      "note": "the contrast floor reads the text size and asks WCAG's threshold for it; takes A691 only"
    },
    {
      "by": "repair/open-register-2026-12-25",
      "A": "A772-A781",
      "R": "R-374-R-383",
      "since": "2026-12-25",
      "note": "open register bundle: R-14 receipt cover, R-10 route cost, R-16 router coverage, R-27 ratchet; takes A772-A775 (A771 landed on main as the spacing wiring)"
    },
    {
      "by": "check/numbering-cross-branch",
      "A": "A910-A919",
      "R": "R-404-R-413",
      "since": "2026-12-31",
      "note": "numbering check reads every open PR's register; takes A910 for the ms failure line and A911 for the separate ci.yml permission commit. The block starts at A910 / R-404, not at main's nextA 866 / nextR 389, and the gap is documented here rather than silent: A866-A909 and R-389-R-403 are not in this tree and are not free either - they are held by three unmerged branches (measure/batch-1, measure/batch-2-stacked, lint/stale-figures), which is why this branch sits above them instead of taking main's next number. If those branches never land, the gap is theirs to close or to record as unused; this branch does not take a number out of their range"
    }
  ]
}
```

A reservation is only visible inside the branch that writes it, so two branches cut from the same base can reserve the same block and neither test can see the other - the collision first appears as a merge conflict in this file, or as a changelog asserting numbers another change already owns. Anyone merging a branch that carries a reservation should expect to resolve it here and renumber rather than assume the block is theirs.

Take the next free block when you start: `nextA` upward for `A`, `nextR` upward for `R`, then raise `nextA`/`nextR`
past what you reserved. If you only need one number, reserve ten anyway - the cost of a block is one line, and the
cost of a collision is a rewritten branch.
