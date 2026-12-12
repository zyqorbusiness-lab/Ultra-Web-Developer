# AGENTS.md: how to work in this repo

This repo is a toolkit for designing and building premium websites with an AI
coding agent. If you are that agent, open [START-HERE.md](START-HERE.md) first:
it links everything in the repo step by step. Then read these, in this order:

1. [WORKFLOW.md](WORKFLOW.md): the build loop (brief, design, guidance-checked
   build, measured QA, evidence-based ship). Its phase gates are not optional.
2. [skills/gravitas-thinking/SKILL.md](skills/gravitas-thinking/SKILL.md): the
   working discipline for every code change here (ground before mutating,
   declared scope, fresh executed evidence, no blind retries, say what you
   could not verify).
3. The route for the site you are building:
   `node skills/premium-website-playbook/scripts/route.mjs --tier <normal|advanced|premium>`.
4. Before you build, print every must-read skill (NORMAL: the six skills the gate checks, ADVANCED and PREMIUM: the whole route) and record the receipts:
   `npm run read-receipt -- <site-folder> --route --tier <t>`. Before you say a
   site is done: `npm run ship-gate -- <site-folder> --tier <t>` must end
   `GATE: PASS`. `GATE: INCOMPLETE` or `FAIL` means not done. What is enforced and
   what is only written: [docs/ENFORCEMENT.md](docs/ENFORCEMENT.md).
   While working, use `--step <id>` so only the current step's 1-2 skills are
   in context; open the next skill only when the current gate has passed.

CI is the real gate: GitHub Actions runs validate, the full test suite and the guidance
legacy-scan on every push and pull request. The pre-push hook
(`.githooks/pre-push`, enabled once with `npm run hooks`) is a local
convenience; repo-gate and ship-gate warn when it is not enabled.
Pushes: `bash tools/push.sh "<message>" <claimed paths...>` (aborts when a claimed path is not in the staged diff;
repo-gate runs `tools/changelog-claim.mjs`: every new CHANGELOG bullet names its paths or says `(record only)`).
The claim check is strict on one half and lenient on the other, and it is worth knowing which: a bullet declares its
paths before the first colon, and each declared path must be in that push's change set; the reverse guard, that every
touched path is named by some bullet, is satisfied by a mention anywhere in the bullet, the explanation included. So a
file named in an explanation can cover a change, and nothing reads whether the explanation is accurate - write it as
if a person will.
Two things that cost the pair of red runs on 2026-12-12 (bc50f32 and e9b8cbb; the same class hit three earlier commits, 29d4da4, 96f3860 and 8b5a180, under the older reading of the check), both from skipping the path above. Use `tools/push.sh`
rather than a bare `git push`: the pre-push hook only runs when the clone's core.hooksPath is `.githooks`
(`npm run hooks`), and a fresh clone is not configured that way - and some environments set it to `/dev/null` outright,
which repo-gate reports as a WARN and cannot fix from inside - so a bare push ships straight past repo-gate.
The gate is resumable: it records the steps that passed against the tree they ran on and skips them next time, so a
run cut short by a time limit is continued by running it again, never bypassed.
Never pipe a gate through `tail` or `grep` in a line that decides a push: the pipeline's exit code is the last
command's, so a refusal that prints one line reads exactly like success. A bare `git push` is a
failed run in its own right, whether or not CI happens to go green afterwards: the change was not gated when it
shipped, and a green CI says the gate would have passed, not that it ran.
The hook needs the environment to leave `core.hooksPath` alone: `GIT_CONFIG_PARAMETERS` outranks the repo config, so in
an environment that forces it to `/dev/null` no hook runs however the clone is configured, and push.sh says so in as
many words instead of reporting a value it could not change. That is how a stale receipt reached CI at
a82a749, and it had happened once before under a different tool. And put the CHANGELOG bullet in the same push as
the change it covers. The claim check judges one push range, so a change pushed alone fails for a missing bullet and
the bullet pushed alone fails for naming paths its range does not touch; no later push can satisfy either.

## Layout

- `skills/`: 43 self-contained design and build skills. Start with
  `skills/premium-website-playbook/`.
- `components/`: 16 reusable UI components (plain HTML/CSS/JS, keyboard,
  touch, reduced motion handled). Start from one before writing from scratch.
- `guidance/`: vendored Modern Web Guidance (Google, Apache-2.0). Query it
  before writing UI code: `npm run guidance -- search "<platform pattern>"`,
  and scan finished code with `npm run guidance -- legacy-scan <dir>`.
- `showcase/`: example builds.
- `examples/`: framework starters (React + framer-motion) that mirror the
  vanilla components for React projects.
- `docs/`: design notes, integration map, QA checklist, case studies.
- `tools/`, `tests/`: repo self-check (`npm run validate`) and smoke tests
  (`npm test`).

## Before you say done

- **Beast quality gate (house rule, the strictest rule, no time
  limit):** biggest focus on structure, colour theory, UI/UX design and
  animation. Keep upgrading until the site looks fully premium, a "beast"
  that cannot be upgraded further. Run the four-area checklist in
  [docs/quality-gate.md](docs/quality-gate.md) against the owner's
  references; iterate until no item fails; the owner judges from
  screenshots before anything is called done. Never rush a build to
  "done".
- `npm run validate` and `npm test` pass *after your last edit*.
- Every page you touched passes `node skills/qa-harness/qa.mjs <folder>`
  (1440 / 390 / 360 plus reduced motion, zero console errors; warnings read).
- Every asset you added carries a `<file>.credit.json`
  (see `skills/imagery-assets-licensing/`); unclear licence means skip.
- Your report says what was *not* verified.

## House rules

- No paid dependencies. Static files and Node >= 22 scripts; the React
  example in `examples/react-framer-motion/` installs its own free npm
  dependencies (framer-motion, React, Vite). The repo root has none and
  static builds stay dependency-free.
- Component demos reference shared assets relatively; do not move files
  without updating references (`npm run validate` checks them).
- Licences: original work is MIT (Zyqor Studio); `guidance/` is Apache-2.0
  (Google LLC and stewards). Keep attribution intact; see `NOTICE` and
  `CREDITS.md`.
