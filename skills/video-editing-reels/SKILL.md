---
name: video-editing-reels
description: How to plan and judge a short vertical reel, promo or code-directed launch film so it does not look like a template - reference-first workflow, first-two-seconds story, shared-element handoffs, timed script rehearsal, pacing and caption numbers, honesty rules, and decoded-export QA. The build tools live in reference-to-video; sound lives in sound-design.
when_to_use: "edit a reel", "make a promo video", "why does my edit look cheap", "copy this reel's style", "talking head edit", planning any short vertical video
license: MIT (text)
version: 3.1.0
---

# Editing reels that do not look like templates

Owner feedback: an edit that was technically complete was rejected because it looked cheaper than the references. Every rule here closes that gap. Build tools, QC and recipes: [reference-to-video](../reference-to-video/SKILL.md) (`kit/START.md` is the step list). Sound: [sound-design](../sound-design/SKILL.md). Only code-checked rules are enforced by `kit/qc.py`; the rest is judgment.

## 1. Workflow
1. **Topic and format** in one line ("16 s promo, music only, concept product").
2. **References**: the owner's reels plus 3-5 Pinterest references for the topic. Pick the closest in format, not the prettiest. Log pin URL, creator and licence for every asset taken.
3. **Measure, do not describe**: `kit/ref_breakdown.py` gives cuts, motion, colours and audio onsets per second ([reference-to-video](../reference-to-video/SKILL.md), frame-breakdown section).
4. **Beat plan with timestamps** before any render: every 0.4-1.0 s something changes (camera move, type slam, UI action, caption, sfx).
5. **Build** with the kit (text and effects in EffectCraft, real 3D only for an object the story needs: [motion-graphics-blender](../motion-graphics-blender/SKILL.md)), then sound.
6. **QA** (section 5) and fix before anyone sees it.

## 2. Rules the owner set (enforced by `qc.py` where marked)
- Pinterest first for references, textures, caption styles and sfx pointers (F1, F12). Read-only: no saves, boards or follows.
- Text and effects are EffectCraft layers, never Blender text (F6).
- Glow: warm and only on big keywords; never blanket on a full-frame layer (F2).
- One caption colour system: ink or off-white base, the key word in ONE gradient preset from `kit/zq_config.json` (F3, F4). One highlight style per video.
- No purple, blue or cyan neon, no glow-on-black, no stock "AI" gradients (F5; range in `zq_config.json`).
- Backgrounds: warm paper with fibre noise and a soft light, a studio sweep with floor shadow, a photo plate or footage, always with grain. Never a flat dark fill.
- Sound is licensed, and levels and density follow the sound-design skill.
- Copy structure from a reference, never its colours, words or frames; write at least three "make it ours" changes (F13).

## 3. Pacing, captions, type
Measured on Pinterest references at 30 fps:
- Motion in the first 0.3 s, first word by 0.3 s. One camera move per shot (24-45 frames), then a 15-30 frame near-still hold: the hold reads as premium. Backgrounds push 4-5 % per shot, cards float about 7 px, no dead stills.
- Shots 1.2-2.0 s for product work, montage bursts 0.43-0.6 s, slam type 2-3 frames per word.
- Transitions are punctuation, 6-11 per 30 s: zoom-through 24-30 frames, whip 2-4 blurred frames each side, flash 2-4, light leak 15-20, shape wipe 12-20. The rest is a cut or a continuous camera.
- Eases: ease-out cubic for arrivals, ease-in-out cubic for long moves, back-out (about 10 % overshoot) for pops, ease-in before a whip.
- Word pop: rise 34 px, scale 86 to 104 to 100 percent, blur 16 to 0 in 0.18 s, opacity 0.12 s, exit rise 24 px plus fade 0.18 s. Titles: per-letter cascade 45 ms apart, rise 90 px from blur 26, one gradient across the word.
- Captions 1-3 words at a time, 90 px or more, lines at most 0.78 of the frame width, y 1380-1690 or behind the subject, inside the 90 % title-safe area and out of the bottom 320 px. One serif or script accent word at 1.18 times. Max 3 hues per frame.
- Accessibility floor (WCAG 2.3.1 / 1.2.2): never more than 3 flashes in any one second - a 2-4 frame flash transition repeated on a beat can cross it, so count flashes in the contact sheet, not by feel. Captions carry every spoken word (not a summary), caption text keeps 4.5:1 against its brightest background frame (scrim or solid plate when it does not), and nothing essential is conveyed by colour or motion alone.
- Motion check you can run in seconds: mean frame difference of a 108x192 grey decode; flag stretches of 0.45 s under 0.5 and spikes over 100 outside a planned transition.

## 4. Honesty (non-negotiable)
A concept product says "concept" on screen. No fake users, revenue, reviews or results. Numbers on screen are true or the speaker's own words. Real faces only with permission.

## 5. QA (every render)
1. Contact sheet at 2 fps, looked at as a viewer: cut-off text, washed-out or near-blank frames (the next shot's first card starts 0.1-0.2 s before the cut), anything static over 1 s, unreadable captions.
2. Comparison sheet: our frames next to the reference's at the same beats. Write down where ours is still cheaper (material, lighting, motion, density, type); that list is the next iteration.
3. Audio per sound-design: loudness, true peak, the voice exactly once (F14), speech-to-text on the mix. Say plainly when the audio was not listened to.
4. File: 1080x1920, 30 fps, H.264 plus AAC, WhatsApp copy at or under the 16 MB media cap (re-check the cap before a big send), target 15 MB for safety (2-pass x264, about 3.9 Mbps with `-tune grain`).
5. Run `kit/qc.py`. A failed render is never sent.

Reference formats studied (soft-3D explainer, 3D SaaS promo, framed talking head, raw vs edit): the Blender templates that built the first two were removed on 8 Dec 2026; the surviving recipes are in `reference-to-video/recipes/`.

## 6. Code-directed film (launch, demo and promo cuts)

When the film is built from code (HTML/GSAP, Remotion, canvas or a script), direct it as a film, not as a page with
animations pasted on. One timeline owns picture, words and sound; the editable source ships beside the export so the
next cut is a rebuild, not a re-record.

1. **First two seconds tell a miniature story.** Open mid-action with a subject-specific visible change (the product
   turns, the number lands, the before becomes the after). A bare headline on an empty field earns nothing; if the
   first frame could belong to any brand, it is wrong.
2. **Hand off one shared element across every cut.** The same product, word or baseline carries through, so the eye
   never has to search again. When a phrase opens a slot for a result, measure the slot (width, baseline, cap height)
   before animating into it; unmeasured slots are where type jumps.
3. **Rehearse the words at planned pace before locking picture.** Read the on-screen lines aloud at the cut's speed,
   one readable line at a time, then watch muted at phone width. A line that only works when paused is cut or split.
   Every second must earn its running time; the weakest passage is compared with the strongest, not with the average.
4. **Choose effects by job, not by name.** Reveal (a matte or seam opens on the subject), resolve (blur or scale
   settles into the sharp product), carry (a band or shared element moves the eye to the next claim), contact (light
   answers a touch or landing). If an effect has no job in that list, it is decoration and it goes.
5. **Judge the decoded export, not the preview.** Probe the delivered file: frame rate, frame count, duration,
   resolution, colour tags and audio stream. A repeated-frame or low-rate export passed off as smooth motion fails,
   however good the preview looked. Keep a one-line render manifest with the export (source commit or file, fps,
   resolution, duration, encoder settings) so any later claim about the film can be checked against the file itself.

This section adapts direction patterns studied from Cinetic v3 (MIT; see CREDITS.md) into this repo's own words and
tools. Its pipeline, scripts, sound catalog and assets are not imported: sound stays licensed per sound-design, and
the house taste rules above (giant type, one accent, no purple) outrank any outside taste rule.
