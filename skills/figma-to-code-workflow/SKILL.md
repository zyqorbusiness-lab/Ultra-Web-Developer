---
name: figma-to-code-workflow
description: Zyqor Studio's own Figma to code to motion-fix loop - export tokens and states from the design file, build guidance-checked, then compare the running page against the design and its video reference frame by frame, fix the motion deltas, and pass the WORKFLOW QA gates. Includes the handoff checklist (tokens, states, breakpoints), motion parity checks, a delta log format and gate mapping to WORKFLOW phases 0-7. An original method, inspired by publicly shared designer workflow themes; no third-party content is copied.
when_to_use: "build this Figma design", a client or designer hands over a Figma file, "the animation doesn't match the design/video", when a built page drifts from its mockup, before starting any build that has a design file or a motion reference video
license: MIT (text and code). Sources credited in CREDITS.md.
version: 1.0.0
---

# Figma to code to motion-fix loop

A design file is a promise; the browser is where promises get audited. Most "it doesn't look like
the design" fights are not taste fights - they are **unrecorded deltas**: a token that never made
it into code, a hover state nobody exported, a 400ms ease that became 800ms because nobody compared
against the reference. This skill is the loop that closes those deltas: export everything, build,
compare against the design *and* the motion reference, fix, re-compare, gate.

```
Figma file -> token/state export -> build (guidance-checked)
  -> side-by-side compare (design vs page, video vs page) -> delta log -> fix -> re-compare
  -> WORKFLOW Phase 6 QA gates -> ship
```

Inspiration, honestly labelled: the shape of this loop (design in Figma, build, compare against a
video reference, fix the animation) follows workflow themes @ayzz.thedesigner shares publicly
(process-as-content posts, `docs/how-top-designers-build-unique-sites.md` section 9 pattern J,
studied Oct 27 2026). The procedure, checklists and numbers below are Zyqor Studio's own method,
written for this repo's workflow; nothing of his is copied.

---

## 0. The design file is not the spec - the export is

1. **Never build from a screenshot of the design.** Screenshots lose tokens, states and breakpoints.
   Build from the export in section 2.
2. **Motion lives in the reference, not the frame.** A static Figma frame cannot prove an ease.
   Every animated element needs a motion source: a Figma prototype flow, a video reference, or a
   written token (duration + curve). Anything else is labelled *inference* in the delta log
   (`award-site-teardown-method` section 1).
3. **Desktop design, phone truth.** If the file only has desktop frames, the phone layout is a
   design decision still to make - make it on paper (section 2, breakpoints) before code, not by
   shrinking in CSS afterwards.

---

## 1. Where this sits in WORKFLOW

| WORKFLOW phase | This skill's job |
|---|---|
| Phase 0 - Brief and spec | Confirm the design file covers the brief's pages and states; list gaps as questions, not guesses |
| Phase 1 - Idea and concept | The file already carries an idea; extract its one-sentence form for the storyboard |
| Phase 2 - Design tokens | Section 2 export becomes the token block; palettes re-checked with `palette.mjs` |
| Phase 3 - Build plan | Delta log opened; build order = page order in the file |
| Phase 4 - Build, guidance-checked | Build from tokens; query Modern Web Guidance before hand-rolling a primitive |
| Phase 5 - Assets and credits | Exported assets get `<file>.credit.json`; fonts licence-checked before self-hosting |
| Phase 6 - QA gates | Section 4 parity checks + the full Phase 6 battery, after the last fix |
| Phase 7 - Ship | Handover includes the closed delta log and what was not verified |

---

## 2. Handoff export checklist (do this before writing code)

### Tokens
- [ ] Colour styles exported as named tokens (canvas / ink / accent + tints), mapped to jobs, not
      hues (`--c-accent`, not `--orange`). Run each palette through
      `node skills/colour-systems/scripts/palette.mjs --check` - design files routinely ship
      palettes that fail 4.5:1; fix the token, note it in the delta log.
- [ ] Type styles: family, size, weight, line-height, tracking for every role (display, body,
      caption, mono). Font files + licences confirmed; commercial fonts are not self-hosted
      without a licence (`imagery-assets-licensing`).
- [ ] Spacing scale and radii as numbers (4/8/12/16/24...), grid columns and gutters per breakpoint.
- [ ] Motion tokens: duration + easing curve per animated element, from prototype settings or the
      video reference (section 3). No token = inference, labelled.

### States
- [ ] Every interactive element: default, hover, focus-visible, active/pressed, disabled, done.
- [ ] Every data surface: loading, empty, error, success.
- [ ] Every variant (colourway, theme, plan) as its own token set, not a screenshot.
- [ ] Reduced-motion end state for every animation: the finished frame, never frame 0.

### Breakpoints
- [ ] Frame widths in the file recorded (e.g. 1440 / 768 / 390). Missing widths are designed in
      the storyboard first (`build-spec-and-storyboard`), then built.
- [ ] Per breakpoint: what recomposes, what stacks, what hides - written down, not discovered.

### Assets
- [ ] Images exported at 2x in web formats (AVIF/WebP), named by job, each with a credit file.
- [ ] Icons as SVG with currentColor; no icon fonts, no PNG icons.
- [ ] Any 3D/video asset: source file + licence + phone-weight version (`model-optimisation-phone`).

---

## 3. Motion parity: comparing against the reference

Static parity is a screenshot diff. Motion parity needs frames.

1. **Record the reference.** If the motion source is a video (client reel, Figma prototype export,
   screen recording), extract frames:
   `ffmpeg -i ref.mp4 -vf "fps=60,scale=720:-1" frames/%04d.png` - one PNG per 1/60s.
2. **Record the build** the same way (browser screen recording or Playwright `recordVideo`).
3. **Time both.** Duration = frames / 60s. Note the moving element's position in 5-6 frames across
   the movement to read the easing family: big jump early + long settle = ease-out (our `settle`
   token, `cubic-bezier(.16,1,.3,1)`); slow-fast-slow = in-out (`wipe`, `cubic-bezier(.76,0,.24,1)`).
   Method: `award-site-teardown-method` section 5.
4. **Compare the four motion facts** per element: what moves first, duration, easing family, end
   state. Choreography order matters more than exact milliseconds.
5. **Log every delta** (section 5), fix, re-record. A delta is closed only by a fresh recording
   that matches, not by "looks right now".
6. **Phone pass**: repeat at 390px. Pointer physics in the reference needs a touch equivalent or a
   designed static state - never a dead frame.

---

## 4. Static parity checks

- [ ] Side-by-side at 1440 and 390: design frame vs built page, same content, animations settled.
      (Screenshot artifacts mid-animation are not bugs - re-measure after settling, per `WORKFLOW.md`
      Phase 6.)
- [ ] Token audit: `grep` the CSS for raw hex outside `:root`; every value traces to an exported token.
- [ ] Type audit: computed sizes/weights match the export at both widths; no browser-default margins.
- [ ] Spacing audit: section gaps and card padding match the scale; one-off pixel values are deltas.
- [ ] State audit: hover/focus/active/disabled/loading/empty/error all reachable and styled.
- [ ] Contrast re-checked on the built page (design-file contrast does not survive real photos).

---

## 5. The delta log (keep it in the project notes)

One row per mismatch. The log is the contract between design and code; an empty log with no
recordings is not evidence.

| # | Element | Design / reference says | Build does | Fix | Verified by |
|---|---|---|---|---|---|
| D1 | Hero CTA hover | pill fills accent, 200ms | no hover state | add `:hover` + `snap` token | recording 2026-12-04 |
| D2 | Colourway flood | 700ms ease-out | 300ms linear | `settle` 700ms | frame count 42/60s |

Rules: every delta gets a fix or an explicit "accepted deviation" with a reason (client decision,
platform limit, licence). Accepted deviations are written in the handover, not buried.

---

## 6. Procedure

1. **Intake**: open the file, list pages/frames/states against the brief (Phase 0). Gaps become
   questions to the designer/client before build.
2. **Export** per section 2. Tokens land in the project's single `:root` block (Phase 2 gate:
   palettes pass WCAG at the sizes the type scale assigns).
3. **Storyboard the gaps**: missing breakpoints and missing motion tokens are decided on paper
   (`build-spec-and-storyboard`), labelled inference where they are guesses.
4. **Build** page by page in file order, guidance-checked (Phase 4): query Modern Web Guidance
   before hand-rolling layout/animation primitives.
5. **Compare**: static parity (section 4) then motion parity (section 3). Open the delta log.
6. **Fix loop**: fix deltas in rank order (layout > colour/type > motion > polish), re-record,
   close rows with evidence.
7. **Gate**: full Phase 6 battery after the last fix - parity-check (10 sizes), budget-check,
   a11y-check, seo-check, tier-check, legacy-scan, QA harness at 1440/390/360 with zero console
   errors. A green run from before the final change does not count.
8. **Ship** (Phase 7): handover carries the closed delta log, accepted deviations, and what was
   not verified (real devices, screen readers, live URL).

---

## 7. Do and don't

| Do | Don't |
|---|---|
| Export tokens and states before coding | Build from a PNG of the design |
| Time motion by frames against the reference | Eyeball an ease and call it matched |
| Label guessed motion *inference* | Present a guess as the designer's intent |
| Fix the token when the design palette fails contrast, and log it | Ship a failing palette because "the file said so" |
| Re-run every gate after the last fix | Reuse yesterday's green run |
| Keep the delta log with the project | Fix from memory and lose the why |

---

## 8. Pre-ship checklist

- [ ] Section 2 export complete; every token in code traces to it (no raw hex outside `:root`).
- [ ] All states reachable: hover, focus, active, disabled, loading, empty, error, success.
- [ ] Motion parity: durations and easing families frame-checked against the reference, or
      labelled inference in the delta log.
- [ ] Delta log closed row by row with fresh evidence; accepted deviations written down.
- [ ] Phone recomposition designed and checked at 390/360 (not a shrunk desktop).
- [ ] Assets credited; fonts licence-checked; reduced-motion end states are finished frames.
- [ ] Phase 6 battery passed after the last edit; handover states what was not verified.

---

## 9. Files in this skill

| File | What |
|---|---|
| `SKILL.md` | this method |
| `CREDITS.md` | sources |

## Sources

- Workflow-theme inspiration: @ayzz.thedesigner (Abdul Mutakabar Ayaz), public posts studied
  Oct 27 2026 - Figma design, build, compare against video reference, fix animation; process as
  content (pattern J). Summarised in `docs/how-top-designers-build-unique-sites.md` section 9.
  The procedure above is original to Zyqor Studio; nothing of his is copied.
- This repo: `WORKFLOW.md` (phases 0-7 and their gates), `award-site-teardown-method` sections 1
  and 5 (inference labelling, frame timing), `colour-systems` (token jobs, palette checks),
  `build-spec-and-storyboard`, `imagery-assets-licensing`, `model-optimisation-phone`,
  `accessibility-and-reduced-motion`, `qa-harness`.
- Figma product documentation (styles, variables, prototype settings) as the export surface:
  https://help.figma.com/
- W3C WCAG 2.2: https://www.w3.org/TR/WCAG22/
