---
name: figma-to-code-workflow
description: Handoff from a Figma file (or any design file) to code without drift: the Figma-side steps (Dev Mode, ready-for-dev frames, variable details with modes and alias chains, code snippets, asset export, checked against Figma Help on 8 Dec 2026), the export checklist (tokens, states, breakpoints, assets), static parity checks and the delta log. Motion comparison against a video lives in reference-frame-breakdown and reference-to-video. Not run on a real Figma file.
when_to_use: "build this Figma design", a client or designer hands over a Figma file, a built page drifts from its mockup, before any build that has a design file
license: MIT (text). Sources credited in CREDITS.md.
version: 2.0.0
---

# Design file to code, without unrecorded deltas

A design file is a promise; the browser is where it gets audited. Most "it doesn't look like the design" fights are unrecorded deltas: a token that never reached code, a hover state nobody exported. This skill closes them with an export, a build, a parity check and a delta log.
It has not been run on a real Figma file; the Figma steps below are read from Figma Help, not tried. The motion half (frame-by-frame against a reference video) is not here: use [reference-frame-breakdown](../reference-frame-breakdown/SKILL.md) and [reference-to-video](../reference-to-video/SKILL.md).

```
design file -> export (tokens, states, breakpoints, assets) -> build -> static parity -> delta log -> fix -> WORKFLOW Phase 9
```

## 0. Rules
1. Never build from a screenshot of the design: it loses tokens, states and breakpoints.
2. A static frame cannot prove an ease. Every animated element needs a motion source (prototype flow, video reference, or a written duration and curve). Anything else is labelled inference in the delta log.
3. Desktop-only file: the phone layout is a design decision still to make; make it on paper first ([build-spec-and-storyboard](../build-spec-and-storyboard/SKILL.md)), not by shrinking CSS afterwards.

## 1. Where it sits in WORKFLOW
| WORKFLOW phase | Job here |
|---|---|
| 1 Strategy | Confirm the file covers the brief's pages and states; gaps become questions, not guesses |
| 3 Structure | Open the delta log; build order = page order in the file |
| 4 Colour | Colour export becomes the token block; re-check with `palette.mjs` |
| 5 Typography | Type styles from the export; licence-check fonts before self-hosting |
| 6 Layout and UI | Spacing scale, radii, grid, breakpoint recomposition |
| 7 Motion | Motion tokens from the prototype or reference |
| 8 Build | Build from tokens; query Modern Web Guidance before hand-rolling a primitive |
| 9 Quality gate | Section 4 checks plus the full battery, after the last fix |
| 10 Delivery | Handover carries the closed delta log and what was not verified |

## 2. Figma side (from Figma Help, read 8 Dec 2026, not tried here)
- **Dev Mode** is the developer view of a Figma Design file: toolbar toggle or Shift D. It needs a paid plan (Professional, Education, Organization, Government or Enterprise); code snippets need a Full or Dev seat. https://help.figma.com/hc/en-us/articles/15023124644247-Guide-to-Dev-Mode-in-Figma
- Build only from frames, components or sections marked **Ready for dev** (the left panel lists them with last-edited dates). A frame not marked ready is a question for the designer.
- **Variables:** click a variable name in the Inspect panel to open Variable details: its collection, mode, value, the alias chain back to the raw value (e.g. a semantic token to Green/500 to #14AE5C), scope and a code snippet. Switch modes to read every value (light and dark, plan variants). Export each mode as its own token set. https://help.figma.com/hc/en-us/articles/27882809912471-Variables-in-Dev-Mode
- **Code snippets** in the Inspect panel give CSS per layer; treat them as a starting point and check them against section 4, not as final CSS. https://help.figma.com/hc/en-us/articles/15023202277399-Use-code-snippets-in-Dev-Mode
- **Assets:** download from Dev Mode; exports are the source, our own optimisation (AVIF/WebP, 2x) comes after.
- No plan or seat, no Dev Mode: ask the designer for an export of styles and variables, or work from the design's inspect view and label every value you read by eye as measured by eye.

## 3. Handoff export checklist (before any code)
**Tokens**
- [ ] Colour as named tokens by job (`--c-accent`, not `--orange`); each palette through `node skills/colour-systems/scripts/palette.mjs --check`. Design files often ship palettes that fail 4.5:1: fix the token, log it.
- [ ] Type styles per role (family, size, weight, line-height, tracking); font files and licences confirmed ([imagery-assets-licensing](../imagery-assets-licensing/SKILL.md)).
- [ ] Spacing scale and radii as numbers, grid columns and gutters per breakpoint.
- [ ] Motion tokens: duration and curve per animated element, or labelled inference.

**States**
- [ ] Every interactive element: default, hover, focus-visible, active, disabled, done.
- [ ] Every data surface: loading, empty, error, success.
- [ ] Every variant (colourway, theme, plan) as its own token set.
- [ ] A reduced-motion end state for every animation: the finished frame, never frame 0.

**Breakpoints and assets**
- [ ] Frame widths recorded (e.g. 1440 / 768 / 390); missing widths designed in the storyboard first; per breakpoint, what recomposes, stacks or hides is written down.
- [ ] Images at 2x in web formats, named by job, each with a credit file; icons as SVG with currentColor; any 3D or video asset has source, licence and a phone-weight version ([model-optimisation-phone](../model-optimisation-phone/SKILL.md)).

## 4. Static parity checks
- [ ] Design frame vs built page side by side at 1440 and 390, same content, animations settled.
- [ ] Token audit: `grep` the CSS for raw hex outside `:root`; every value traces to the export.
- [ ] Type audit: computed sizes and weights match the export at both widths.
- [ ] Spacing audit: section gaps and card padding match the scale; one-off pixel values are deltas.
- [ ] State audit: every state reachable and styled. Contrast re-checked on the built page.
Scripts for the Phase 9 battery belong to other skills and are referenced here, not run by this one: `parity-check.mjs` (responsive-phone-pc-parity, default 10 sizes), `a11y-check.mjs`, `tier-check.mjs`, `budget-check.mjs`, `seo-check.mjs`, `qa-harness`.

## 5. The delta log
One row per mismatch; the log is the contract between design and code. An empty log with no recordings is not evidence.
| # | Element | Design says | Build does | Fix | Verified by |
|---|---|---|---|---|---|
| D1 | Hero CTA hover | pill fills accent, 200ms | no hover state | add `:hover` | recording, date |
Every delta gets a fix or an "accepted deviation" with a reason (client decision, platform limit, licence), written in the handover.

## 6. Do and don't
| Do | Don't |
|---|---|
| Export tokens and states before coding | Build from a PNG of the design |
| Label guessed motion inference | Present a guess as the designer's intent |
| Fix a failing palette token and log it | Ship a failing palette because "the file said so" |
| Re-run every gate after the last fix | Reuse yesterday's green run |
