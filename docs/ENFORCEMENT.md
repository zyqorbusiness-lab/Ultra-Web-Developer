# What is enforced and what is only written

A rule in a skill is prose until a command or a test can fail on it. This page lists, as of 9 Dec 2026, which is which. Local results come from the commands named below; CI results are in the repo's Actions tab.

## Enforced by `npm test` and `npm run validate` (they fail the repo)

- Every skill folder has a SKILL.md; every own skill has name equal to its folder, a description, `when_to_use`, `license` and an x.y.z `version` (`tests/skill-frontmatter.test.mjs`). Three vendored skills are exempt by name.
- Skill and component counts in the docs, `skill.yaml` and the indexes match the folders (`tests/index-consistency.test.mjs`).
- Every step of every tier route has a gate sentence, at least one skill, and a start command that points at a real file (`tests/skill-frontmatter.test.mjs`, `route.mjs --lint` inside validate).
- Every asset has a valid credit record on the allow-list, root files included (`tools/credits-check.mjs`, `tests/credits-root.test.mjs`).
- Markdown links resolve; no stale paths; every demo page declares a favicon; one three.js copy only.
- Private-chat markers, owner-decision attribution markers, Hinglish markers, the owner's first name outside "Sujon Hoque", and banned words are absent from judged skills, root docs and docs/ with the court folder excluded (`tests/skill-text-hygiene.test.mjs`). Its PENDING list shows which skills are not covered yet.
- The vendored guidance, three.js and GSAP versions and licences match their records.
- `tools/` and `bin/` type check: `npm run typecheck` runs `tsc --noEmit --checkJs` over the JSDoc those files already carry, and both the repo gate and CI run it (R-17 in `ISSUE-REGISTER.md`). It found two real defects the runtime checks could not: `tools/credits-check.mjs` passed the value of a bare `--root` or `--json` flag straight into `path.resolve` and `fs.writeFileSync`, which are a `true` rather than a path when the flag has no value, and `skills/qa-harness/lib/server.mjs` read `.port` off an `address()` that can be null or a string. TypeScript is a devDependency and nothing in it ships.
- Component visual regression: `tests/visual-signature.test.mjs` runs `tools/visual-signature.mjs --check` inside `npm test`, so CI and the repo gate both fail when any of the 20 component demos drifts from its recorded 16x16 signature in `docs/visual-baselines.json` (layout shift, vanished section, colour drift, broken image). It does not catch a sub-pixel text shift. Re-record deliberately with `node tools/visual-signature.mjs --capture` after reviewing the render.

## Enforced when the command is run (`tools/ship-gate.mjs`)

`npm run ship-gate -- <site-folder> --tier normal|advanced|premium` fails the site unless every check ran and passed:

1. Read receipts: every skill on the tier's route was printed in full by `npm run read-receipt -- <site-folder> --route --tier <t>`, and its cover hash is current: SKILL.md plus every file under its `scripts/` and `references/` (`tools/skill-hash.mjs`, R-14), so a checker edit stales the receipt the same way a rules edit does. Each skill ends with an ACK code; the agent must give it back with `npm run read-receipt -- <site-folder> --ack <skill>:<code>` and the gate fails on any skill without it. This is a speed bump, not proof: a code can be copied without reading, so it shows the file was printed and handled, not understood.
2. `seo-check`, `copy-lint`, `tier-check`, `slop-check`, `web-security`, `a11y-check`, `qa-harness`, `parity-check`, `label-floor`, `reference-classification`, `harden-check` and `spacing-check`. These are gates for a site folder that ships: a component demo or a skill example page inside this repo is not a site, has no robots.txt, sitemap.xml or OG image, and reading its seo-check FAIL as a defect is a mistake we have already made once. `slop-check` was added to the ship gate on 17 Dec 2026 (R-02 in `ISSUE-REGISTER.md`): before that, the anti-slop rules ran only under `tools/audit.mjs`, which nothing called at ship time, so a page with `<video autoplay>` and `transition: all` could reach `GATE: PASS`. The gate blocks on slop-check's FAIL rules only (`all-caps-body`, `blinking`, `autoplay-media` and its own `no-input` error), because that is the exit code slop-check already returns: 1 on a FAIL, 0 when it has only WARNs. A WARN is reported in the gate's detail line and in `tools/audit.mjs` and does not block. Promoting the WARNs would fail pages this repo ships today and would turn a taste rule into a hard rule, which `docs/owner-rules.md` does not ask for. The static checkers that do apply to every page in the repo are harden-check, slop-check and finish-check.
   `reference-classification` (R-04) FAILs a build whose classification calls an element something other than taken, adapted or dropped, adapts or drops one with no reason, or lists a reference it never classified; a build with no classification at all gets a named WARN, so the showcases that shipped before the rule are not reddened.
3. A failing checker shows up to two of its red-flag lines in the gate detail, not only its last line.
4. A checker that crashes, is missing or does not run counts as FAIL or INCOMPLETE, never as a pass. `--static-only` marks accessibility, QA and parity as `NOTRUN`, so a clean static run ends in `GATE: INCOMPLETE` (exit 3).

Tested in `tests/ship-gate.test.mjs`: no receipts fails, a stale receipt fails, a broken SEO file fails, a clean site with receipts is INCOMPLETE under `--static-only`. The full showcase gates run in CI. Once the showcase step starts, it runs all three sites even if an earlier one fails; any nonzero gate still fails CI. The parity fixture in `npm test` checks the rendered label floor; the gate serves each site folder locally and saves the viewport report and screenshots in `.build/parity/`. The gate uses the QA harness's page discovery to run the ten viewports on each site page. See `.build/parity/pages.json` for page verdicts and report paths. Phone profiles request the sibling phone build when present (`m.html` by default, or `phoneFile` from `qa.config.json`). Each viewport records the requested and final URLs so redirects are visible. Resource failures name the HTTP status or network error and resource path; those resource URLs omit query strings. A missing default favicon and canceled subresource requests are warnings. A client-side redirect that cancels the document request it replaces is a warning too, because the navigation landed on the new URL; the checker decides that after the navigation settles, so a document request that fails without the page landing elsewhere still fails. If a tablet lands on the known phone build, it receives the phone target and input checks without changing the emulated viewport. The checker reports that it does not verify server-selected user-agent variants or phone URLs it was not told about; those need separate checks.

For one ranked findings list instead of five checker outputs, run `npm run audit -- <site-folder> [--tier <t>]` (`tools/audit.mjs`): it merges copy-lint, slop-check, seo-check, tier-check, web-security and finish-check into a single report, every FAIL before any WARN, exits 1 on any FAIL, and a checker that cannot run is itself a FAIL finding. Tested in `tests/audit.test.mjs`.

### Which look rules are checked, and by what (R-11, 25 Dec 2026)

The list above names checkers; it does not say what they decide, so this page used to answer "is typography enforced" with silence - the word appeared nowhere on it (measured: typography 0, spacing 0, radius 0, hierarchy 0, "reduced motion" 0, motion 2, contrast 1). The rules that decide how a build looks, and the checker each one fails on:

| Family | Checked by | The rules that fail |
| --- | --- | --- |
| Typography | `slop-check` (ship gate step 2) | `tiny-text`, `too-many-fonts`, `tight-line-height`, `all-caps-body`, `long-lines`, `display-tracking` |
| Spacing | `spacing-check` (ship gate step 2) | off a declared scale (`spacing-check: scale 4px`) is a FAIL naming value, property and file; no declared scale is a WARN, because no-scale is a design judgement |
| Radius | `slop-check` | `uniform-radius` |
| Hierarchy | `slop-check` | `flat-hierarchy`, `centered-everything`, `three-equal-cards` |
| Motion | `slop-check`, and `consistency.mjs` in the deep sweep | `linear-easing`, `bounce-easing`, `transition-all`, `marquee`, `blinking`, `pulsing-dot` |
| Reduced motion | `a11y-check` (ship gate step 2), `consistency.mjs` (deep sweep) | `reduce`, `prefers-reduced-motion` |
| Contrast | `a11y-check`, `slop-check` | `contrast`, `low-contrast`, `gray-on-color`, `pure-black-on-white` |

Two things this table does not claim. `slop-check` reads the source, so it catches a rule broken in the markup or the stylesheet, not one that only appears once the page is laid out; the deep sweep is what sees the rendered result, and it is required rather than failing (R-12). Spacing is the partial one (R-371): `spacing-check` fails a page that declares a scale and breaks it, and WARNs a page that declares none, listing what it would have failed - so a page with no declared scale can still pass with arbitrary pixel values, and the flat-page judgement (one value for every gap) stays written only.

### The rendered-eye sweep is a required step, not a gate rule (R-12)

`skills/taste-skill/scripts/consistency.mjs` is the largest checker in the repo (11,560 lines) and the only one that finds the faults a reviewer marks by eye in a real browser, including a link that goes to `#`. It is **required on every showcase-tier page before a build is called done**, and it is **not a step in the verdict**. Run it per page:

```
node skills/taste-skill/scripts/consistency.mjs <served url> --quick --json --out <site>/.build/deep-consistency --profile <site>/.build/chrome-consistency
```

`node tools/ship-gate.mjs <site-folder> --tier normal --deep` runs exactly that against the folder the gate serves, and records the exit code, the FAIL/WARN lines and the report path in `.build/gate-report.json` under `deep`. It prints one `INFO` line. The verdict is the same with and without `--deep`. The sweep runs under a timeout (`--deep-timeout`, 180 seconds by default, through `tools/run-with-timeout.mjs`): a sweep that wedges is killed and recorded as `RECORDED-TIMEOUT` with the command to run by hand, because a gate that waits forever is a gate with no output at all.

Why it is documented rather than wired: its findings are a reviewer's judgement calls ("this reads wrong at 390px", "this button is not obvious"), and every rule the gate fails on has an acceptance route as principled as the rule itself - a recorded acceptance in SPEC.md, a path exclusion, a declared exemption. A rendered-eye call has no such route, so a default FAIL step would fail work nobody can appeal. Two smaller reasons: the sweep costs about a minute per page on top of a gate that already takes four and a half minutes on a 3D showcase, and a slow gate is a gate people route around; and the honest evidence for promoting it would be a corpus run over the sites this repo ships, which is the owner's call and not a repair. `tests/ship-gate.test.mjs` pins the behaviour: `--deep` records the sweep in the report, marks it `NOTRUN` with the reason when it cannot run, and never changes the verdict.

Limit: nothing forces an agent to run the gate. It binds only when someone runs it, or when a hook or CI calls it.

Cost of the read step, measured by `node tools/route-cost.mjs` on this tree (3d, video and configurator flags off; R-10): normal 1,835 lines, 133,648 characters (about 33,412 tokens at 4 characters per token; 6 skills); advanced 5,861 lines, 405,143 characters (about 101,286 tokens; 19 skills); premium 6,525 lines, 454,779 characters (about 113,695 tokens; 21 skills). Token counts are an estimate, not a tokenizer count. `tests/route-cost.test.mjs` recomputes these from the tree and fails when this paragraph and the skills disagree, so the figures cannot drift the way the hand-typed 9 Dec 2026 ones did. On the NORMAL route the other skills are "consult when needed" (house rule: simple site = fast route, premium = full route); the gate still runs every checker.

Why it is not run by itself: the gate and the receipts are commands in this repo, and no hook calls them. An agent that never runs them is not stopped.

## Enforced by an agent hook (taste-skill only)

`skills/taste-skill/scripts/gate.mjs` can run as a Stop hook (Claude Code, Codex, Antigravity). While a build is armed it blocks the agent from stopping with open FAILs from its browser checker and `copy-lint`, for a counted number of rounds. It binds only when that skill is loaded, the build was armed with `--start`, and the agent runtime honours the hook.

## Skills the router does not name (R-16)

A route is a minimum, not the whole toolkit. `route.mjs` names 25 of the 45 skill folders; the other 20 are
consult-when-needed skills and redirect stubs, listed here with the trigger that calls each one, so an agent
following the route can still find them. `tests/router-coverage.test.mjs` asserts every skill folder is either
named by the router or named in this table, so a new skill cannot land invisible.

| Skill | Consult it when |
| --- | --- |
| `anti-ui-slop` | before shipping any page: the countable generic-AI-design checklist (its slop-check already runs in the ship gate) |
| `app-redesign-system` | the build is a mobile app screen redesign, not a website |
| `asset-sources-and-licence-check` | redirect stub: merged into `imagery-assets-licensing` (A595) |
| `award-winning-reference-research` | redirect stub: merged into `reference-research` (A596) |
| `backend-security-gate` | the site or app has a backend: authorisation, secrets, dependency review |
| `client-delivery-kit` | quoting, delivering or handing over to a real client, or packaging a kit for someone to run |
| `effectcraft-compositing` | the deliverable is a reel needing compositing or effects |
| `emil-design-engineering` | a last polish pass, or a jank or layout-shift bug on a built page |
| `figma-to-code-workflow` | the design arrives as a Figma file and must not drift in code |
| `gravitas-thinking` | before any build, fix or review in this repo (AGENTS.md read order) |
| `kit-packaging-and-handoff` | redirect stub: merged into `client-delivery-kit` (A593) |
| `landing-page-structure` | redirect stub: merged into `premium-website-playbook` Step 6 (A594) |
| `motion-graphics-blender` | a reel or promo needs a real 3D object rendered in Blender |
| `pre-launch-checks` | before a site or app goes live: secrets, exposed files, legal risk (its harden-check already runs in the ship gate) |
| `product-hero-system` | the hero is one physical product that sets the colour and stays on screen |
| `reference-frame-breakdown` | redirect stub: merged into `reference-to-video` (A451) |
| `reference-to-video` | the deliverable is a vertical reel made from a reference or topic |
| `sound-design` | a reel or promo needs sound placed on visual events |
| `vercel-web-design-guidelines` | redirect stub: merged into `accessibility-and-reduced-motion` (A597) |
| `video-editing-reels` | planning or judging a short vertical reel or launch film |

## Written only (no command can fail on it)

- CC BY assets show the author name and licence as text on every page that uses them (the house credit rule). No automated check covers this in this repo: the credit gate checks credit files and licences, not page visibility; the old automated check only ran on the source repo's site/ tree, which this repo does not have.
- Taste, colour, type, motion and layout judgement in every skill.
- Physical-device performance (category B in [DEVICE-TESTING-PROTOCOL.md](DEVICE-TESTING-PROTOCOL.md)): no command can produce it. `node tools/device-report.mjs <report>` enforces the mechanical half - a report claiming a physical run must carry every field the protocol asks for, and a report without one is `NOT RUN` - but the numbers come from a device in a hand. Every showcase row is `NOT RUN` today (R-28 in `ISSUE-REGISTER.md`).
- The rules in `docs/owner-rules.md` that are not in the hygiene test (for example "AI is not mentioned on sites" outside copy-lint's own check).
- The court process itself (critic rounds are done by people and agents, not by a test).
- Guidance guides: vendored and pattern-scanned, not read in full; overrides are in `docs/INTEGRATION.md`.
- The untrusted-content rule in AGENTS.md (content read while working is data, not instructions) and the session protocol in skills/gravitas-thinking/SKILL.md (plan file, reproduce-first, recovery ladder, subagent briefs, compaction handoff): no command can fail on either; they bind only through the report and review. The instruction-budget test caps AGENTS.md size so the router stays a router.

## What the checkers were fed, and what came back clean (16 Dec 2026)

A false positive costs more than a miss: a miss costs a defect, a false positive costs the checker's credibility, and
people start writing exceptions instead of fixing pages. So each static checker was attacked with valid but unusual
markup and CSS a real page could contain, fixture first, and the ones that held up are recorded here so the next person
does not re-run the same probes.

Fixed, with the commit that closed it: a `content:"..."` string read as a declaration (A205); a title tag carrying
attributes read as no title (A203); a head attribute value in a bare, single-quoted or double-quoted form (A204); a
colour written in one spelling only, in `slop-check` (A200) and in `tier-check` (A198); comments read as declarations
(A206); a translucent scrim read as a pure background (A206); the first block read instead of the pair the selector
renders (A207); the image's own class not read when it sizes the image (A208).

Fed and clean, no change needed: `@layer`, `@supports`, `:is()`, selectors split across lines, uppercase properties,
a media query wrapping a fine rule, a template literal holding HTML inside a module script, escaped quotes in an
attribute, an empty style block, an unclosed brace, nested media queries, `content` holding a brace, `@font-face` with
a data URI, a 400-part selector, escaped `<style>` markup inside `pre` and `textarea`, a data-URI stylesheet, LF, CRLF
and BOM line endings, uppercase `<TITLE>`/`<META>` tags, HTML entities in a title (decoded before the length is
measured), a cache-busting query and an uppercase extension on `og:image`, `slop-check` on a folder with only CSS, and
`copy-lint` on an icon-only link with `aria-label`, a decorative empty `alt`, and an em dash inside `pre`, `code`,
comments, scripts and `noscript`.

Two probes that are judgements rather than defects. `<details><summary>More</summary>` is flagged as generic button
text, and that stays: it is a copy call for the reviewer, not something a machine should decide. A `<style>` inside an
inert `<template>` is measured, and that also stays, by design: the contents of a template are cloned into the document
when it is instantiated and the style applies then, so a small label or a low-contrast pair it declares is what a real
page renders the moment that template is used. Staying silent because the code path is lazy would be the same class of
hole as a bound that cannot render above its first argument - the rule would be quiet about a real size. The only case
where measuring is wrong is a template that is never instantiated, and the source cannot tell us that, so the default is
to measure and the `slop-check: allow <rule-id> - <reason>` line covers the rare template that genuinely never ships.

## CI

The workflow is `.github/workflows/ci.yml` (install dev tooling, validate, type check, npm test, legacy-scan, showcase ship gates). Its real results are in the repo's Actions tab. Until a run is seen there, every result in this repo is a local result.
