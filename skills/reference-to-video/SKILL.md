---
name: reference-to-video
description: Make a premium vertical reel from any reference or topic with the Zyqor Motion Kit — Pinterest first for everything (refs + actual files), 60 fps frame breakdown of the reference (the reference-frame-breakdown method, merged here in A451), make it ours (3+ changes), EffectCraft text/effects (never Blender text), ref8 kinetic captions, glow off, no AI colours, QC gate F1-F15. Also the frame-by-frame study on its own: per-second sheets, measured cuts, flashes, motion, colours and the study sheet to fill before editing anything.
when_to_use: "make a video like this reel", "copy this style", "edit my reel", "use this reference", any short vertical video; and before any edit that follows a reference reel / Pinterest video: "analyse this reel frame by frame", "what effects are in this video", "study this hero clip"
license: MIT (text + code). References stay links; downloaded pin media stays in the user's project, never in this repo.
version: 1.0.0
---

# Reference → video (Zyqor Motion Kit)

**Run status (8 Dec 2026, review sandbox):** ran and worked: `ref_breakdown.py` (--help, a 3 s fixture, `check`), `qc.py` on a synthetic 1080x1920 render with `templates/ec_kinetic/demo_shots.json` (F1 to F13 pass, QC: PASS, exit 0), and F14/F15 on a fake voice and sfx pair (both fail as they should, since the mix is the voice), the sound-design scripts `audio_gap.py`, `sfx_mix.py` and `master_mix.sh --help`, `get_references.py --list`, and the code-only fx tools (`fx_extrude_text.py` output viewed, `fx_cut_fx.py` all five modes, `fx_torn_reveal.py`). Not run: `ec_reel.py`, the EffectCraft templates and every recipe 07 to 17 (**needs EffectCraft app**; 12, 15 and 18 were removed on 8 Dec), `pin_download.py` downloads, `clean_voice.sh` (sound-design), `cut_pauses.py`. The fixture run found a real bug (hard cuts missed in a clip made only of cuts), fixed in `ref_breakdown.py`.

## Media and licences
**Pinterest-sourced clips, music and sfx are for study and private edits only. They are NOT for client or published deliverables unless the licence is cleared per asset (see `imagery-assets-licensing`).**

Take media from Pinterest read-only (no saving, no boards, no likes, no follows). For every asset log the pin URL, the creator and the licence if it states one, in `assets/pinterest/assets_log.json` (QC F7 and F12). Beast music (phonk, cinematic trailer, trap, high-energy) is welcome. Never put third-party media into a PUBLIC repo, page or release: downloaded media stays in the user's own project. Pinterest media is for study and private edits only; the licence is still logged per asset.

Read `kit/START.md` and follow it step by step. Give other agents `kit/MASTER_PROMPT.txt`.
Each step has a gate; do not start the next step until it is true.

1. **Pinterest first, for everything** — refs AND files for music, sfx, b-roll, subject, effect, background:
   `python3 kit/pin_download.py <pin_url> --cat <category> --project projects/<topic> --breakdown refs_breakdown/<ref>/breakdown.json`
   (best quality first; `--original` pulls the post the pin points to; `--name whoosh --clip A-B` for one sound).
   Gate: `assets/pinterest/assets_log.json` has a pin for all 6 categories. Needs a signed-in browser session for Pinterest; search examples per category: music "lofi beat reel", sfx "whoosh sound effect", b-roll "<topic> b roll", effect "light leak overlay", background "paper texture background". Skip pins that are purple, violet, blue neon or cyan glow: learn the motion, never the palette. A pin is "reviewed" only when its cover was seen; say so.
2. **60 fps breakdown** of every reference — `python3 kit/ref_breakdown.py <link|file> -o refs_breakdown/<ref>`; open every
   per-second sheet, fill every second in `breakdown.json`. Gate: `ref_breakdown.py check` → all seconds filled.
   Method: the "Reference frame breakdown" section below (merged from the old reference-frame-breakdown skill, A451).
3. **Make it ours** — keep structure/timing, change ≥ 3 visible things (palette preset, transition idea, text/layout,
   b-roll angle, set, sound) in `make_it_ours`.
4. **Edit** — `python3 kit/ec_reel.py shots.json` (EffectCraft via `kit/templates/ec_kinetic/zq_lib.jsx`; app screens
   `kit/templates/ui_screen`). ref8 captions: 1-3 words, ≥ 90 px, ink/off-white base, ONE gradient keyword + ONE italic
   serif accent, Inter + Instrument Serif only. Glow OFF (max one subtle glow on one object). Textured moving background,
   warm grade + grain. Something moves before 0.5 s, change every 0.4-1.0 s (the beat-plan rule, see video-editing-reels), no blank frames. Transitions are moves (push,
   zoom through a screen, warm spin-blur, light-leak burn, warm glitch). Sfx from Pinterest (`ZQ_SFX_DIR=…/assets/pinterest/sfx`):
   pop/card, click/tap, early whoosh + low hit/transition, riser into payoff, density and levels per the sound-design skill, voice on top.
5. **Colour ban** — no purple, violet, purple-blue neon, blue neon, cyan glow, AI palettes (the blocked hue range lives in `kit/zq_config.json` under `banned`).
6. **Export** — 1080×1920 30 fps, H.264 CRF 19, AAC 192k, 90 % title-safe, loudness per the sound-design skill, WhatsApp copy ≤ 16 MB.
7. **Check + QC** — contact sheet of the render (run `ref_breakdown.py` on it and look), speech-to-text vs script,
   `python3 kit/qc.py --video out.mp4 --spec shots.json --jsx build/reel.jsx` → PASS. Never send a failed render.

QC: F1 refs · F2 glow · F3/F4 gradient system + presets · F5 banned colour on screen · F6 Blender text · F7 sound source
logged · F8 loudness · F9 format · F10 safe area · F11 60 fps breakdown filled · F12 Pinterest pin per category · F13 ≥ 3 changes · F14 voice once · F15 sfx audible.
Downloaded media (pins, reels, stock) is for the private edits only and is never published or committed without the source's licence; the Pinterest tools stay read-only.
A 12-row sample of reference links: `kit/REFERENCE_LINKS.csv` (`get_references.py --list`). Worked example: `kit/examples/ref8_breakdown/breakdown.md`.

Past lessons (face-lock, word-behind-head, kit portability) and the old changelog: `kit/LESSONS.md`.

Accessibility: the exported reel follows the floor in [video-editing-reels](../video-editing-reels/SKILL.md) section 3 - captions for every spoken word at 4.5:1 over the brightest frame, and never more than 3 flashes in any one second.

## Reels routing: which of the six reels skills owns the job
## Reference frame breakdown (merged from reference-frame-breakdown, A451)


The method: sample every second of the reference at 60 frames, then read each frame for what is happening: effects, animation and when it starts, text, colour, glow, background, subject, b-roll.

One tool: `skills/reference-to-video/kit/ref_breakdown.py` (a local file or a link; ffmpeg, numpy, Pillow). The earlier lightweight extractor was removed on 8 Dec 2026 so there is one owner and one output format.

For a web-design clip (a hero video, a scroll sequence) add `--start S --end S` to study only the moment you need; a 24 or 30 fps source is sampled at 60 fps and repeats are marked `=`, so only the unique frames count.

Test, 8 Dec 2026: a synthetic 3 s clip (black, white, brown, 1 s each, 30 fps, 540x960) first reported 0 cuts. Cause: the cut threshold scaled with the median frame difference, which on a clip made only of cuts is the cut itself. Capped at 40 in `ref_breakdown.py`; the rerun reports cuts at t=1 and t=2 and 3 unique frames. Known limit: the cut test also needs a colour-histogram change above 0.28, so a cut between two colours of the same brightness and similar hue can still be missed. Never trust "0 cuts" alone; look at the sheets.

### Commands

```
python3 kit/ref_breakdown.py <instagram|pinterest|youtube link or file> -o refs_breakdown/<ref> [--title "..."]
python3 kit/ref_breakdown.py <file> -o refs_breakdown/<ref> --frames-at 5.0-5.6   # full-size frames of one moment
python3 kit/ref_breakdown.py md refs_breakdown/<ref>      # rewrite breakdown.md after filling the json
python3 kit/ref_breakdown.py check refs_breakdown/<ref>   # filled seconds, pins per category, make_it_ours count
```

(paths relative to `skills/reference-to-video/`)

Output: `sheets/sec_NNN.jpg` (60 thumbnails = 1 second, time + frame number on each; "=" = repeated frame of a 25/30 fps
source, not new information; red box = cut; yellow = flash), `motion_graph.png` (motion per frame, cuts, flashes,
animation start→end shaded, audio onsets, dominant colours per second), `breakdown.json` + `breakdown.md` (measured facts
filled: cuts, motion, easing guess, colours with a banned purple/blue/cyan flag, sfx hits; empty fields for your eyes).
Raw frames never touch the disk; it stops if less than 1.5 GB is free. Needs python3, numpy, pillow, ffmpeg (+ yt-dlp for links).

### The study itself

Do:
1. Open EVERY sheet, or the contact sheet. For every second fill effect, animation, easing, text, font, text_colour,
   glow (yes/no/how much), background, subject, broll, transition, camera,
   sfx, pin_ref. Fill the main events (cuts, transitions, pops).
   **Animation is three facts, not one:** what moves, how it moves
   (direction, distance, duration, easing feel), and what triggers it
   (load, scroll, hover, cut, beat). House rule. Anything you
   did not see move is labelled *inference* — a still cannot prove motion.
2. Write `summary` (structure, rhythm, text system, colour, sound, b-roll tricks). Mark banned colours as SKIP.
3. Write `make_it_ours` (≥ 3 changes) and log Pinterest pins per category in `pinterest_sources` (pin_download.py does it).
4. List the folder in the project's shots.json `refs` and `breakdowns`; qc.py F11-F13 check all of this.

Worked example (every second filled): `kit/examples/ref8_breakdown/` — ref8 is 30 fps, 1,968 frames sampled, 926 real,
7 cuts, 32 animation segments; scene changes are moves (push-down to a phone set 5.05 s, zoom into the phone 19.5 s,
spin-blur 23.7 s, light-leak burn 26.6 s).

### How much did you actually look?
The tool measures every one of the 60 frames per second (motion, flashes, colours, audio hits); a person or model cannot
usefully view 60 sheets of 60 thumbnails per reel, and saying so is the honest part. What worked for 9 references in one pass:
1. Run the tool, then view a 2 fps contact sheet (one frame every 0.5 s, 30 frames per sheet) per reference and write the
   per-segment fields once (effect, animation, text, font, colour, glow, background, subject, b-roll, transition, camera, sfx).
2. Merge the segment text into every per-second row and every event row by script, so `ref_breakdown.py check` passes - and
   put a `viewed` flag on each row: "sampled every 0.5 s; 60 fps motion/colour/audio measured by the tool; frames between
   samples NOT individually viewed". Open any 0.5 s window at full size with `--frames-at A-B` when the detail matters.
3. The cut counter is thresholded and undercounts soft transitions (a reference of 12 blur-swaps read 0 cuts). Trust your eyes
   for transitions, the graph for timing.
4. A reference in a banned palette (cyan, blue neon, purple/violet) is still broken down - the motion is the lesson - but every
   take/skip says SKIP for the colour and the make_it_ours rows name the replacement palette.
5. A breakdown whose viewing density was not recorded is shipped with that stated, never upgraded silently.
6. Ship breakdown.md + breakdown.json + motion_graph.png; do not ship the sheets (they are third-party frames and ~13 MB each).
   Same for the sheets: `sheets/` and `motion_graph.png` are frames of other people's videos, so they stay in the project folder and are not committed (the 8 Dec 2026 decision to keep screenshots covers screenshots of reference sites, not video frames).

### Files

| File | What |
|---|---|
| `kit/ref_breakdown.py` | Full 60 fps measured breakdown (motion, colours, audio). Use for rebuilds. |

## Reels routing: which of the five reels skills owns the job
This skill is the door for reel work; the others are chapters, not rivals.
- Study the reference frame by frame first: the "Reference frame breakdown" section below (its tool is `kit/ref_breakdown.py` here).
- Edit pacing, captions and cuts: [video-editing-reels](../video-editing-reels/SKILL.md).
- Sound on each visual event, mix levels: [sound-design](../sound-design/SKILL.md).
- Real 3D objects and hero renders: [motion-graphics-blender](../motion-graphics-blender/SKILL.md).
- EffectCraft compositing and text effects: [effectcraft-compositing](../effectcraft-compositing/SKILL.md).
- Make the reel end to end from a reference or topic: this skill.
