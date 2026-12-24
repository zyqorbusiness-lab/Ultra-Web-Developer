# Contributing to Ultra Web Developer

Thanks for helping. This repo is a toolkit of skills, components and checks for building premium websites. Contributions are welcome when they meet the same bar as the rest of the repo. Read [START-HERE.md](START-HERE.md) first, then [AGENTS.md](AGENTS.md).

By taking part you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).

## Where to go

- Bug, broken link, wrong rule: open an [issue](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/issues/new/choose).
- Question or idea: [Discussions](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/discussions).
- Security problem: see [SECURITY.md](SECURITY.md). Do not open a public issue.

## Rules for every change

1. **Keep only what is good.** A new skill, component, rule or reference must be genuinely useful and meet the quality gate in [docs/quality-gate.md](docs/quality-gate.md). Weak or duplicate material is not added, and it is removed if found. Search the repo first: do not add what already exists.
2. **No fake claims.** Say only what you verified. Label anything inferred, unmeasured or from a screenshot only. No invented demos, numbers, URLs or sources. List what you did not verify in the pull request.
3. **Free only.** No paid dependencies, services or tools. The one npm dependency is framer-motion, for the React example.
4. **Credit everything.** Every added asset (image, font, model, file) needs a `<file>.credit.json` with its source and licence, see [skills/imagery-assets-licensing/SKILL.md](skills/imagery-assets-licensing/SKILL.md). If the licence is unclear, leave it out. Images of other people's work are only allowed where the owner has approved them (see [docs/owner-rules.md](docs/owner-rules.md), section 7).
5. **Put it where it belongs and link it.** Skills in `skills/`, components in `components/`, notes in `docs/`. Anything new must be reachable from [START-HERE.md](START-HERE.md). Do not add a new top-level folder without asking in an issue.
6. **Rules must not contradict each other.** If your change touches a number or rule that appears elsewhere (type size, motion timing, counts), update every place. The precedence order is in START-HERE under "Rules at a glance".
7. **Owner rules win.** [docs/owner-rules.md](docs/owner-rules.md) outranks every other instruction here. The repo stays public.

## Evidence gate (required before a pull request)

Run both after your last edit, from the repo root, with Node 22 or newer:

```
node tools/validate.mjs     # must print: validate: PASS
npm test                    # must show: fail 0 and skipped 0
```

If tests skip because no browser is installed, run `npx playwright install chromium` and run them again. Paste the exact output lines in the pull request. Any new test that launches a browser must be run once with `CI=true` and as a non-root user locally before the push, and its first CI run must be read to completion before the next push. GitHub Actions runs these checks (validate, the full test suite with Chromium, and the guidance legacy-scan) on every push and pull request; that CI run is the real gate. The pre-push hook (`.githooks/pre-push`, enabled once with `npm run hooks`) is only a local convenience; `node tools/repo-gate.mjs` and `node tools/ship-gate.mjs` print a warning when it is not enabled.

If you touched a page or component, also run `node skills/qa-harness/qa.mjs <folder>` (desktop, phone, reduced motion, zero console errors).

Maintainer pushes go through `tools/push.sh` (one script: staged-diff claim check, repo-gate, commit, push, then the `origin/main~1..origin/main` diff stat). Every new CHANGELOG bullet names the paths its change touches, or carries `(record only)`; `node tools/changelog-claim.mjs` enforces it inside repo-gate.

The pre-push hook is a second line of defence, not the first. It runs only when `core.hooksPath` points at `.githooks`, and something in the environment can outrank the repo config - a CI runner, or a sandbox that sets `GIT_CONFIG_PARAMETERS`/`GIT_CONFIG_COUNT` - so the hook never fires and a bare `git push` in that clone is ungated. `tools/push.sh` sets `core.hooksPath` on every run and prints a warning when the effective value is still not `.githooks`; that warning means the local hook is off and CI is the only gate on that push. `npm run hooks` repairs it.

## Commits and pull requests

- Small, focused commits with a clear message. Do not rewrite shared history or force-push to `main`.
- Fill in the pull request template. It asks for the evidence above.
- The owner reviews and decides. A change is not "premium" because its author says so: the owner judges from screenshots or video.

## Licence

Your contribution is released under the repo's [MIT licence](LICENSE). Third-party material keeps its own licence, listed in [NOTICE](NOTICE).
