# Verification records

Saved local results, because GitHub Actions is not running on this repo (the workflow is parked at `.github/disabled/ci.yml.disabled`) and GitHub secret scanning is disabled. Nothing here is a GitHub check.

## 2026-12-05 (working tree after the review corrections)

| File | What it is |
|---|---|
| validate-output.txt | `node tools/validate.mjs`, exit 0, "validate: PASS" |
| npm-test-output.txt | `npm test`: 94 tests, 54 pass, 0 fail, 40 skipped (browser-dependent tests skip when the browser is not installed), exit 0 |
| secret-scan-counts.txt | Fresh scan of the tracked files done 5 Dec 2026 with patterns for common key formats. Counts of matching files only, no values. One file matched the generic "token =" pattern: `skills/taste-skill/assets/layout/heroes.json`, a CSS variable name (`--ly-h1-mega`), not a secret. This is a pattern scan, not a replacement for a real secret-scanning service. |
| paths-only-in-ultra.txt, paths-only-in-source.txt, paths-hash-differs.txt | Path and git-blob-hash comparison (sanitized, paths and 10-char hashes only) of this repo's import commit `2ed22fa` against `zyqorbusiness-lab/beast-website-builder` main at `3ae18e5` (2026-12-04 15:26 IST) |

### What the comparison shows

- Source main: 2,861 files. This repo at the import commit: 4,033 files. Common paths: 2,860, of which 2,817 are byte-identical and 43 differ.
- Updated 6 Dec 2026: `showcase/zyqor-portfolio` (884 paths) was removed - the portfolio's source of truth is the best-website-designer repo. Earlier note: 1,173 paths existed only here (the earlier "1,172" count plus the parked CI file). Largest groups: `library/_assets` 129, `assets/font` 18, `docs/taste-profile` 16, 10 `components/scrub-video`, 10 `examples/react-framer-motion`, and extra component folders.
- 1 path exists only in the source: `.github/workflows/*` (here it is parked as `.github/disabled/ci.yml.disabled`).
- The 43 differing files include `package.json` (here version 2.0.0 and "37 reusable components"; source main says 1.1.0 and "23"), `README.md`, `AGENTS.md`, `CHANGELOG.md`, `components/README.md`, `docs/README.md`, `docs/taste-profile/*` and five component pages.
- So this repo is a different, newer snapshot than source main (2.0.0, 37 components versus 1.1.0, 23). It is not an exact copy of that commit, and it is not called verified.
- Not checked: the six-part ZIP itself was not available to this task, so no hash match against it was done. The ZIP-split binary files listed in `tools/parts.json` (six `.glb` files split into 2 to 6 parts) are not compared against the ZIP either.
