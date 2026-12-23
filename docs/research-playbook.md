# Research playbook — from references to a build (one route)

How research works in this repo, end to end. Two stores, two skills, one
route. The house rules in [owner-rules.md](owner-rules.md) outrank everything
here; the quality gate in [quality-gate.md](quality-gate.md) is the
final check.

## The two stores (what each one is for)

| Store | What it holds | Use it when |
|---|---|---|
| [taste-profile/TASTE-PROFILE.md](taste-profile/TASTE-PROFILE.md) | The owner's taste: clean, product-focused, animated hero, clear hierarchy, plus the 14 study photos | **Always first.** Any product-hero or app work starts here. If a reference fights this taste, it loses |
| Live galleries + Pinterest (via skills) | Fresh award winners (Awwwards first, then FWA/CSSDA/Webby) and visual ideas | The stores don't cover this brief, or you need a *current* Site of the Day. Award claims verified on the gallery's own page, never from a thumbnail or pin |

## The two skills (what each one does)

- [reference-research](../skills/reference-research/SKILL.md) section 7
  — *find and verify* (merged from award-winning-reference-research, A596): source ladder, `award-refs.mjs collect/verify`,
  Pinterest mining with honest review status (`pin-log.mjs`), choosing the
  3–5 references for this project.
- [award-site-teardown-method](../skills/award-site-teardown-method/SKILL.md)
  — *study and extract*: `teardown.mjs` measured facts + judgment card,
  DevTools passes, timing motion by frames, take / never-take lines, jury
  lens. For video references, add
  [reference-to-video](../skills/reference-to-video/SKILL.md) (frame-breakdown section)
  (`ref_breakdown.py`, the one frame-breakdown tool, for a
  rebuild) and [reference-research](../skills/reference-research/SKILL.md)
  (section 7: Pinterest query table, sourcing rules).

## Step-by-step for a new project

1. **Start from taste.** Read the taste profile; pull candidates from the
   Site of the Day coverage. Only if the brief needs
   something outside that set, run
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
   [combinations.md](../skills/colour-systems/examples/combinations.md)
   (WCAG-checked), structure from the teardown cards, taste from step 1.
6. **Build, then judge against the references.** Run the quality gate
   (structure / colour / UI-UX / animation) with screenshots at
   1440 / 390 / 360 + reduced motion. Iterate until no item fails; the
   owner judges from screenshots before anything is called done.

## How animation gets documented (house rule)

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

## Honest limits

- The Site of the Day notes are design notes by observation; numbers appear only where a teardown or a page read produced them (see the INDEX column for which teardowns finished).
- Screenshots of other people's sites may stay in this public repo as study notes with credit to the source. Video frames and Pinterest media stay out of the repo. Never put either in a client deliverable.
