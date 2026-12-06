---
name: designer-rules-ayzz-mahsa
description: Hub for the rules taught by two working designers, Ayaz (@ayzz.thedesigner, ZzStudio) and Mahsa Nasiri (@uidesignmahsa, Mavelo). Every rule here comes from a reel Zyqor's agent actually downloaded and listened to, a caption it read, or a live site it measured on 5-6 Dec 2026. Covers process (structure before style, layout in Figma before code), strategy (landing page order, story, scarcity, price by value), colour and style (one picture, five styles; light-source gradients), app redesign (rank first, say what changed), and how they use AI without shipping AI slop. Each rule says where it came from and how sure we are.
when_to_use: before designing or redesigning any site or app screen, when the brief says "like @ayzz.thedesigner or @uidesignmahsa", when choosing a page order, a style or a gradient, when writing a redesign case study, when pricing a design job
license: MIT (text). Sources credited in CREDITS.md.
version: 1.1.0
---

# Rules from Ayaz and Mahsa (hub)

Two designers, two styles of teaching. Ayaz talks to camera and shows the screen; he teaches structure, style
choices, Figma tricks, agency business, and one AI pipeline. Mahsa posts short before/after app redesigns
with a numbered list of what changed, plus tool lists for each stage of the process.

Evidence rule for this skill: **a rule is listed only if it came from something we actually watched, read or
measured.** Provenance and gaps are in [references/source-log.md](references/source-log.md). Anything we
could not see is listed as unverified there, not folded into the rules.

## The 15 rules (short form)

| # | Rule | Source |
|---|---|---|
| 1 | **Structure comes before style.** A pretty page loses visitors in the first five seconds if the order does not build trust fast. Use the 7-section order in [landing-page-structure](../landing-page-structure/). | Ayaz, reel DgfTzuHpcJd (spoken + caption) |
| 2 | **Hero = the result they want, without the thing they fear.** Then proof right under it so they know they are in the right place. | same |
| 3 | **Show the problem and its real cost before the solution.** Features come after the visitor feels understood. | same |
| 4 | **Each feature = feature + benefit + a visual.** 5 to 8 of them, 3 to 4 steps max in "how it works" (it exists to remove fear of commitment). | same |
| 5 | **One picture can carry five styles.** Change the style by changing contrast, scale, colour count, type pairing and where the text sits, not the picture. See [style-and-light-recipes](../style-and-light-recipes/). | Ayaz, DgM2WzsS0mk |
| 6 | **Gradients: fake a light source.** Stack a base colour shape, a lighter shape, a white shape, order dark to light, then blur hard. | Ayaz, DgSeRKaCfOQ |
| 7 | **Design the layout in Figma first.** Rough assets are fine for ideation. Code starts from a finished layout, not from a prompt. | Ayaz, Dgho9V2ilxd |
| 8 | **Redesign by rank.** Name what is wrong in the current screen, fix it section by section, finish with before/after and a numbered change list. See [app-redesign-system](../app-redesign-system/) and its new reference. | Mahsa, 4 redesign reels read with audio (Amazon, Monzo, Facebook, Audible) |
| 9 | **Every step has a tool and a stage.** Sketch (Excalidraw, Whimsical, Balsamiq), research (Maze, Clarity, Dovetail), tokens (Storybook, Supernova, Style Dictionary). Sketch fast before high fidelity. | Mahsa, 7 carousel posts, all slides viewed (tool lists and designer-life notes) |
| 10 | **Price by project and by value, never by the hour; do not discount, trim the scope.** See [designer-business-rules](../designer-business-rules/). | Ayaz, DgT3iHIzPob |
| 11 | **Tell a story on the page; keep copy human.** Brand details (even the studio cats), a story arc, and simple pages beat busy ones. | Ayaz, DgHRucQC3SQ, DgK9GVniL80 (on-screen text only, sampled) |
| 12 | **AI is a tool for assets and drafts. Taste and experience do the creative work.** Treat AI output as a first draft and give it exact sizes, named colours and fonts. See [ai-assisted-asset-pipeline](../ai-assisted-asset-pipeline/). | Ayaz DgK9GVniL80 caption; Mahsa DgVwolauV5z caption |
| 13 | **Spend the motion budget in one layer.** Motion lives in the scroll system OR in the content/demo itself; every other layer stays calm. See [motion-and-scroll-storytelling](../motion-and-scroll-storytelling/) MO-R13. | Measured live 6 Dec 2026: two26.studio (all motion in Lenis + characters) vs attio.com (plain scroll, motion only inside the product demo) - [coverage](../../docs/featured-site-coverage/LESSONS.md) |
| 14 | **A headline is a statement, not a label.** If a title could sit in a nav bar or feature grid, it fails; write the sentence the client would say out loud. See [copywriting-for-premium-sites](../copywriting-for-premium-sites/) section 5. | Measured live 6 Dec 2026 on attio.com ("Spot the shift early.") - [coverage](../../docs/featured-site-coverage/attio-com/COVERAGE.md) |
| 15 | **The close is designed.** Final CTA and footer get a deliberate treatment (a theme flip or a bold brand sign-off), not a shrunken repeat of the nav. See [landing-page-structure](../landing-page-structure/) pre-ship check. | Measured live 6 Dec 2026: attio.com's hard flip to dark; two26.studio's brand footer - [coverage](../../docs/featured-site-coverage/LESSONS.md) |

## How to use it on a build

1. Brief: pick the page order from rule 1 to 4. Write the hero sentence as result minus fear.
2. Style: name one style (rule 5), set the palette to at most the number of colours the style allows.
3. Layout in Figma or a written wireframe (rule 7). Check rank on each screen (rule 8).
4. Motion: if the brief has product-flip scrolling, use [figma-prototype-animation](../figma-prototype-animation/) to prototype it first, then build.
5. Assets: rule 12 and the licence check in [asset-sources-and-licence-check](../asset-sources-and-licence-check/).
6. Run the checklist below.

## Checklist before shipping

- [ ] Sections follow the order: hero, proof, problem, solution, features, how it works, FAQ, final CTA, footer (or a written reason for each change).
- [ ] The hero sentence names the result and removes one fear.
- [ ] The problem section says what it costs the visitor.
- [ ] Every feature has a benefit line and a visual.
- [ ] "How it works" has 4 steps or fewer.
- [ ] One named style; the palette matches what that style allows.
- [ ] Any gradient has a visible light direction (not a flat two-stop fade).
- [ ] Each app screen has one primary action in the first screen.
- [ ] The result says what changed, in a numbered list, with before and after.
- [ ] Anything made or edited with AI (images, copy, code) is labelled as such to the client, not presented as hand-made.
- [ ] No filler copy, and no claim we did not verify.
- [ ] Motion lives in one loud layer (scroll system OR content demo); the rest is calm.
- [ ] No headline is a bare label that could sit in a nav bar.
- [ ] The final CTA and footer are deliberately designed (theme flip or bold sign-off).

## Where this skill is honest about limits

- Instagram showed us 12 posts per profile signed out (Ayaz: 11 of his own plus 1 from his studio account; Mahsa: 12; all 24 are in source-log.md). Ayaz's profile shows 526 posts. Rules from older Instagram posts are not here; the YouTube channel adds more, see the newer skills.
- Four of the posts (DDHfjS_AB8l, DgHRucQC3SQ, DgK9GVniL80, DgawyJjTiVn) have no speech, only video and on-screen text. We sampled 12 frames from each, so smaller points may be missing.
- Ayaz and Mahsa both use AI in some posts (Claude, Higgsfield, Google Stitch). The "they do not use AI" idea is only half true: Ayaz says he uses AI daily, but not for creative work (his words in the DgK9GVniL80 caption). We record both.

See also references/ayaz-frame-by-frame.md (frame-by-frame notes of eight reels) and, for Mahsa, skills/app-redesign-system/references/frame-by-frame-storyboards.md.

Strategy map: references/strategy-map.md.
More notes: references/older-ayaz-reels.md, references/mahsa-talk-reels.md.
Coverage and status: references/coverage-report.md, references/uncited-youtube-list.md.
YouTube notes: references/uncited-youtube-notes.md.
More YouTube notes: references/youtube-short-tips-batch2.md.
