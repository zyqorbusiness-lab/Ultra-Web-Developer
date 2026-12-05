# Research playbook — from references to a build (one route)

How research works in this repo, end to end. Three stores, two skills, one
route. Owner rules in [owner-rules.md](owner-rules.md) outrank everything
here; the Beast quality gate in [quality-gate.md](quality-gate.md) is the
final check.

## The three stores (what each one is for)

| Store | What it holds | Use it when |
|---|---|---|
| [taste-profile/TASTE-PROFILE.md](taste-profile/TASTE-PROFILE.md) | The owner's taste: clean, product-focused, animated hero, clear hierarchy. Two reference IDs only (@ayzz.thedesigner for websites, @uidesignmahsa for app redesign), 148 taste-matched live sites ([MATCHED-REFERENCES.md](taste-profile/MATCHED-REFERENCES.md)), 15 deep cards, taste-board analysis | **Always first.** Any product-hero or app work starts here. If a reference fights this taste, it loses |
| [website-references-500/index.md](website-references-500/index.md) | The wide pool: 552 structured breakdowns ([breakdowns.csv](website-references-500/breakdowns.csv)), pattern synthesis with real counts ([pattern-synthesis.md](website-references-500/pattern-synthesis.md)), Top-30 deep teardowns ([deep-teardowns/index.md](website-references-500/deep-teardowns/index.md)) | You need breadth: an unusual structure, a tier pattern, a technique outside the taste set. The pool is not the study — still pick 3–5 |
| Live galleries + Pinterest (via skills) | Fresh award winners (Awwwards first, then FWA/CSSDA/Webby) and visual ideas | The stores don't cover this brief, or you need a *current* Site of the Day. Award claims verified on the gallery's own page, never from a thumbnail or pin |

## The two skills (what each one does)

- [award-winning-reference-research](../skills/award-winning-reference-research/SKILL.md)
  — *find and verify*: source ladder, `award-refs.mjs collect/verify`,
  Pinterest mining with honest review status (`pin-log.mjs`), choosing the
  3–5 references for this project.
- [award-site-teardown-method](../skills/award-site-teardown-method/SKILL.md)
  — *study and extract*: `teardown.mjs` measured facts + judgment card,
  DevTools passes, timing motion by frames, take / never-take lines, jury
  lens. For video references, add
  [reference-frame-breakdown](../skills/reference-frame-breakdown/SKILL.md)
  (standalone `extract-frames.py` for a quick sample, full 60 fps kit for a
  rebuild) and [pinterest-reference-research](../skills/pinterest-reference-research/SKILL.md)
  (query table, pin-log template, sourcing rules).

## Step-by-step for a new project

1. **Start from taste.** Read the taste profile; pull candidates from the
   148 matched references and the 15 deep cards. Only if the brief needs
   something outside that set, widen to the 552 pool
   (`breakdowns.csv` filtered by tier/tech) or run
   `award-refs.mjs collect` for fresh winners.
2. **Pick 3–5, no more.** At least two from outside the client's industry,
   not three from the same agency, still live and phone-usable. Verify any
   award claim with `award-refs.mjs verify` before it goes on the list.
   Pinterest fills visual gaps (layout/type/motion) — log every kept pin
   with the pin-log template; technique only, never assets.
3. **Tear each pick down.** Visit as a visitor first (3 lines of feeling),
   then `teardown.mjs` for the measured half, then the judgment card:
   idea, structure, palette, type, motion, 3D/media, phone, sound,
   signature details. Video reference? Run the frame breakdown and fill
   every row.
4. **Write take / never-take per reference.** Take structure, rhythm,
   hierarchy, choreography, a measured technique. Never take logo, brand,
   copy, photos, illustrations, models, unlicensed fonts, unlicensed code.
   Map each taken technique to the skill or component that will carry it.
5. **Lock the pre-build map before code**
   ([PRE-BUILD-MAP.md](../skills/build-spec-and-storyboard/PRE-BUILD-MAP.md)):
   what goes where, which button, which animation, when. Colours from
   [combinations-30.md](../skills/colour-systems/examples/combinations-30.md)
   (WCAG-checked), structure from the teardown cards, taste from step 1.
6. **Build, then judge against the references.** Run the quality gate
   (structure / colour / UI-UX / animation) with screenshots at
   1440 / 390 / 360 + reduced motion. Iterate until no item fails; the
   owner judges from screenshots before anything is called done.

## How animation gets documented (owner rule)

Every reference card and every build documents animation as **three facts**:

- **What moves** — the element (product, headline, card, camera, background).
- **How it moves** — direction, distance, duration, easing feel (by frame
  count where possible: duration = frames / fps; big jump early + long
  settle = ease-out, slow-fast-slow = in-out).
- **What triggers it** — load, scroll, hover, pointer, cut, beat.

Honesty labels are mandatory: motion *measured* from frames/recordings is
written as measured; motion judged from static photos or a text fetch is
labelled *inference* (a still cannot prove motion); anything not checked
(fps on real hardware, real-phone behaviour) goes in "Not verified".
Component demos show the animation live, not only described. A teardown
whose viewing density was not recorded says so — never upgraded silently.

## Honest limits of the stores

- The 552 breakdowns are one polite static fetch per homepage (2026-12-04):
  JS-rendered content, rendered colours/layout, animation quality, fps and
  phone rendering were **not** measured. Per-site claims still need the
  rendered teardown pass on a networked machine.
- Top-30 deep teardowns are judgment cards from text fetches; their
  measured halves are labelled unavailable until `teardown.mjs` re-runs.
- Taste-matched references were opened by text fetch; visual cleanliness
  and motion were judged from structure, not measured fps. No awards are
  claimed anywhere in the taste folder.
- Screenshots and frames of other people's sites are private study notes:
  never committed to this public repo, never published.
