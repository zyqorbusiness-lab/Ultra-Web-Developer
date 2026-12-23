# Quick start: five ways to use this, and what each one actually installs

The repository is five different products in one folder, and the commonest mistake is to expect one of them to bring the
others. This page separates them, gives the command for each, and says what the command does **not** do. Every command
below was run in a clean temporary directory on 18 Dec 2026 and its output is quoted from that run.

## Requirements

- **Node 22 or newer** (`package.json` → `engines.node: ">=22.0.0"`). Node 20 will run some of it and is not supported.
- **npm** (or `npx`, which ships with it) for the CLI. No other runtime dependency: the package has none, and the
  devDependencies exist only to type check `tools/` and `bin/` in the repository itself.
- **A browser with Chromium** only for the browser-driven checks (`tools/ship-gate.mjs`, `a11y-check`, `qa-harness`,
  `parity-site`). Install it with `npx playwright install chromium` inside `skills/qa-harness`. Everything else is static.
- **A static host** for anything you build from the components or the gallery. There is no server-side code anywhere.

## Supported environments

macOS, Linux and Windows with Node 22. The skills are Markdown and JSON and work anywhere an agent reads files. The
components are plain HTML/CSS/JS with no build step. The checkers are Node scripts; the browser ones need Chromium as
above. Nothing here needs a specific editor, framework or package manager.

## 1. Installing individual agent skills

Skills are folders of Markdown, JSON and small scripts that an agent reads. The CLI copies them; it does not merge them
into an agent, register them, or change anything outside the target folder.

```bash
npx ultra-web-developer list                                  # every skill, one line each
npx ultra-web-developer install threejs-3d-premium --to .      # -> ./skills/threejs-3d-premium/
npx ultra-web-developer install --all --to .                   # every skill
npx ultra-web-developer doctor --to .                          # verify what is installed
```

Measured output from `install threejs-3d-premium --to <dir>`:

```
installed threejs-3d-premium -> <dir>/skills/threejs-3d-premium
1 skill(s), 5 files.
```

and from `doctor --to <dir>` on a clean install:

```
threejs-3d-premium: clean (5 files match this package)
```

`doctor` compares every installed file against the package copy and exits **1** when something has drifted, gone missing
or been added:

```
    drifted: SKILL.md
ultra doctor: 1 skill(s) need attention
```

`install … --force` replaces the installed copy with this package's, pruning files you added, and `doctor` reports clean again.

**What this does not do:** it does not install components, documentation, the QA tools or the repository itself, and it
does not touch any file outside `<target>/skills/`.

## 2. Installing the complete repository

The repository is the source of everything, and the npm package is **not** the repository. Measured with
`npm pack --dry-run --json` on this tree: the tarball carries `LICENSE`, `README.md`, `bin`, `package.json` and `skills` — 1,137 files.
It does not carry `components/`, `docs/`, `tools/`, `showcase/`, `tests/`, `examples/` or the vendored `guidance/`,
and it does not carry the `reference-frame-breakdown`, `kit-packaging-and-handoff`, `landing-page-structure`, `asset-sources-and-licence-check` `award-winning-reference-research` or `vercel-web-design-guidelines` redirect stubs either: the skill folders in the pack are
exactly the 39 skills. Two versions must not be confused: `npx ultra-web-developer` today installs the published
2.0.1 (10 December 2026, 43 skills, 1,124 files in the registry's record), while this tree's `package.json` says
2.1.0, which is unpublished release preparation; publishing it needs a separate maintainer go-ahead, and until then no command
installs this tree's skills from npm. To vendor skills from this tree instead, clone the repo and use
`node tools/skills-add.mjs <target-dir> [skill ...]`, or copy a skill folder by hand and treat the copy as yours
to update.

```bash
git clone https://github.com/zyqorbusiness-lab/Ultra-Web-Developer.git
cd Ultra-Web-Developer
npm install          # dev tooling only: TypeScript and @types/node for `npm run typecheck`
npm test             # the full suite
npm run repo-gate    # the gate a push has to pass: build, validate, type check, every test, the changelog claim
```

## 3. Using the reusable UI components

The twenty components are in `components/`, each with a demo page, a README, its CSS and its JS. They are **not in the
npm package**, so the CLI cannot install them: take them from the repository.

```bash
git clone --depth 1 https://github.com/zyqorbusiness-lab/Ultra-Web-Developer.git
cp components/magnetic-button/magnetic-button.css components/magnetic-button/magnetic-button.js your-project/
```

Then link the two files and use the markup from `components/magnetic-button/README.md`. Each component's CSS carries a
`/* demo page only */` marker: everything below it styles the demo page and can be deleted. Open
`components/gallery.html` (from `npx serve components`) to see all twenty running before you copy one.

## 4. Using the documentation and reference material

`docs/` holds the rules, the enforcement map, the reference kit and the audit trail; `llms.txt` and `llms-full.txt` are
the same material as one file for an agent to read. None of it is in the npm package either.

```bash
git clone --depth 1 https://github.com/zyqorbusiness-lab/Ultra-Web-Developer.git
# read docs/START-HERE.md, then docs/ENFORCEMENT.md for what is checked and what is not
```

## 5. Running the automated QA tools

The checkers run **in place, from the repository**. They are not installed as commands by the CLI, and they are not on
your PATH after an install.

```bash
node skills/anti-ui-slop/scripts/slop-check.mjs <folder>          # 40 UI tells, HTML and CSS
node skills/anti-ui-slop/scripts/gpu-check.mjs <folder>           # WebGL fallback, per-frame work, disposal
node skills/accessibility-and-reduced-motion/scripts/a11y-check.mjs <folder>
node tools/ship-gate.mjs <site-folder> --tier normal|advanced|premium
node tools/repo-gate.mjs                                          # the repository's own gate
```

## Updating

- **Skills:** run `npx ultra-web-developer install <name> --to . --force` with the newer package, then `doctor`. Drift you
  wrote yourself is overwritten, so check `doctor` output before forcing.
- **The repository:** `git pull`, then `npm install` (the dev tooling), then `npm test`.

## Uninstalling

- **A skill:** delete its folder, `rm -rf <target>/skills/<name>`. Nothing else was written, so nothing else needs undoing.
- **All skills:** `rm -rf <target>/skills`.
- **The repository:** delete the clone. Nothing is installed globally unless you ran `npm i -g`.

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| `doctor` says `drifted: <file>` | The installed copy differs from the package. `install <name> --to <dir> --force` replaces the copy, pruning files you added. |
| `doctor` says `extra: <file>` | A file in the installed skill folder that the package does not ship. Delete it or move your own notes out. |
| `Cannot find module 'playwright'` | The browser checks need Chromium: `cd skills/qa-harness && npm install && npx playwright install chromium`. |
| `npm test` fails with `Cannot find module 'typescript'` | Run `npm install` at the repository root; the type check is a dev-only step. |
| `SyntaxError` on an old Node | Node 22 or newer is required. `node --version` first. |
| The gallery previews are blank | Open it through a server (`npx serve components`), not `file://`: the previews are iframes of the component pages. |

## What the CLI does not do

Stated plainly, because a tool that over-claims is worse than a small one: `ultra` lists skills, copies skills, and checks
the copies it made. It does not install components, documentation, the QA tools or the repository, it does not register
skills with any agent, and it writes nothing outside `<target>/skills/`.
