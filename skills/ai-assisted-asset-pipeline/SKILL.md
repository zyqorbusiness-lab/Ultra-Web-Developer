---
name: ai-assisted-asset-pipeline
description: How two working designers use AI without shipping AI slop - layout designed by hand in Figma first, AI for assets and a first draft only, exact frame sizes and named colours in every prompt, parallax layers cut out on flat green, scroll videos chained so each clip starts where the last ended, frames played by scroll. Marks which tools are free and which are paid so the free-only rule stays intact. From Ayaz and Mahsa captions and spoken steps.
when_to_use: a brief wants a scroll or parallax site fast, generating hero assets or 3D-style imagery, using Google Stitch or Claude for a first draft, deciding whether to use AI on a creative task, a client asks "is this made with AI"
license: MIT (text). Sources credited in CREDITS.md.
version: 1.0.0
---

# AI-assisted asset pipeline (and where not to use AI)

## Their stance, in their words (paraphrased)

- Ayaz (DgK9GVniL80 caption): he uses AI every day, but not for creative work, because creativity comes from experience and taste.
- Ayaz (Dgho9V2ilxd, spoken): a site that is "not AI slop" starts with a layout designed by hand in Figma. Rough assets are fine for ideation. AI builds from that design and generates the media; humans review animations, assets and design before publishing.
- Mahsa (DgVwolauV5z caption): treat AI output as a first draft. Spacing and small details still need a pass in Figma.

Our rule: **AI may draft and make assets. It never replaces the layout decision, the copy, or the review.** The final site must still pass the no-AI-feel rules in [anti-ui-slop-uizze](../anti-ui-slop-uizze/).

## Prompt rules that make output usable

1. Give the real frame size. Mahsa used 390 by 2960 for a mobile home screen so it pastes into Figma at the right scale with the full scroll (DgVwolauV5z).
2. Name colours, type and icon style in the prompt. If you do not, the model guesses.
3. Attach current screenshots as reference when redesigning.
4. Expect a draft. Plan a pass for spacing, alignment, states.

## Parallax site from AI images (Mahsa, DgawyJjTiVn caption)

1. Make every element its own image (for example arcade, statue, sky become three layers).
2. Put each element on flat green so it cuts out with clean edges.
3. Describe the motion in plain words: what the cursor does and which layer moves faster.

## Scroll-played site from video (Ayaz, DgPiMYIiR62 caption + audio)

1. Generate every scene from the same source painting or image, so it does not drift between shots.
2. Make each clip start on the exact frame the previous one ended, so the site reads as one camera move.
3. Turn the clips into frames that play as you scroll (his example: 8 clips became 968 frames).
4. Trace borders and accents from the source image so the UI matches it.

Related engine rules: [scroll-video-hero](../scroll-video-hero/) and [reference-to-video](../reference-to-video/).

## Tool status (checked from the posts, not from vendor pages)

| Tool | Used for | Free? |
|---|---|---|
| Google Stitch | first draft of a screen | Mahsa calls it "one free tool from Google" (spoken). Check limits before relying on it. |
| Figma | layout, cleanup | free tier exists; not verified here |
| Claude (with MCP connectors) | builds the code | we use our own agent; not part of this skill |
| Higgsfield | images, video, 3D elements | The post advertises a time-limited discount, so treat it as paid. **Skip under our free-only rule** unless the owner approves. We did not open the tool. |

We did not receive the prompts the posts offer in comments ("PROMPT", "process", "STITCH", "LANTERN"). Only the steps that were stated in captions and audio are here.

## Check

- [ ] Layout and copy were written by a person before any AI step.
- [ ] Every AI asset is labelled in the asset log and passes [imagery-assets-licensing](../imagery-assets-licensing/).
- [ ] Prompts carried frame size, named colours, fonts.
- [ ] A human pass fixed spacing and states.
- [ ] The site says nothing about being AI-made.
