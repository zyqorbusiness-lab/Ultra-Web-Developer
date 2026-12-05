---
name: reference-frame-breakdown
description: Break a reference video into frames you can study — interval samples plus scene-change frames with a contact sheet and a per-frame study sheet (effect, animation what/how/trigger, easing, text, font, text colour, glow, background, subject, b-roll, transition, camera, sfx) — before editing anything. Ships a standalone ffmpeg extractor (scripts/extract-frames.py) and documents the full 60 fps kit in reference-to-video.
when_to_use: before any edit that follows a reference reel / Pinterest video; "analyse this reel frame by frame", "what effects are in this video", "study this hero clip"
license: MIT
version: 1.2.0
---

# Reference frame breakdown

Sujon, Nov 3 2026: "har ek 1 seconds ka 60 frames karega fir har ek frame dekhega kya effects kaise animation kab kya
kaisa text text colour glow background subject b roll".

Two tools, pick by depth:

| Tool | Where | What it gives | Use when |
|---|---|---|---|
| **Standalone extractor** (this skill) | `scripts/extract-frames.py` | Interval frames + scene-change frames, one contact sheet, `frames.json` + `frames.md` study sheet | Quick honest sample of any clip; no kit needed; local file only |
| **Full 60 fps kit** | `skills/reference-to-video/kit/ref_breakdown.py` | Every frame measured (motion, cuts, flashes, colours, audio onsets), per-second sheets, `breakdown.json` | A reel you will actually rebuild; the edit gate (qc F11) |

## Standalone extractor (this skill, no kit needed)

```bash
python3 skills/reference-frame-breakdown/scripts/extract-frames.py <video.mp4> -o refs_breakdown/<ref> \
  [--every 0.5] [--scene 0.40] [--width 480] [--cols 6] [--max-frames 120]
```

Output in `<outdir>`: `frames/i_*.jpg` (one frame every `--every` seconds) +
`frames/s_*.jpg` (frames where ffmpeg's scene score passes `--scene`, i.e.
cuts), `contact-sheet.jpg` (all thumbnails in one grid, `#n kind t=…s` on
each cell), `frames.json` (probe facts + one row per frame with empty study
fields) and `frames.md` (the same rows as a table to fill). Needs
python3 + pillow + ffmpeg/ffprobe. It never downloads anything: you pass a
local file you have the right to study.

Verified runs (2026-12-05, this repo):

```text
$ python3 scripts/extract-frames.py <owner hero clip d-studio.mp4> -o /tmp/rfb-test1 --every 0.5 --scene 0.40
extract-frames: 5 interval + 0 scene = 5 frames   (2.5 s, 1920x1080, 24 fps, h264; one continuous move, no cuts)
$ python3 scripts/extract-frames.py <synthetic black→white→black 3 s> -o /tmp/rfb-test2c --every 0.5 --scene 0.40
extract-frames: 6 interval + 2 scene = 8 frames   (both cuts found, t=1.0 and t=2.0)
$ python3 scripts/extract-frames.py <scroll-video-hero example clip-d.mp4> -o /tmp/rfb-test3 --every 0.5 --scene 0.40
extract-frames: 8 interval + 0 scene = 8 frames   (4.0 s, 1280x720, 30 fps, h264; continuous flight, no cuts)
```

Known limit, measured: ffmpeg's scene score is luma-weighted, so a cut
between two colours of similar brightness can score under the threshold
(red→green scored < 0.1 and was missed at `--scene 0.30` and `0.40`;
black→white scored 0.40 and was caught). Interval sampling is the safety
net: never trust "0 scenes" to mean "no cuts" — look at the contact sheet.

## Full 60 fps kit (reference-to-video)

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

## The study itself (either tool)

Do:
1. Open EVERY sheet / the contact sheet. For every second (kit) or frame
   (extractor) fill effect, animation, easing, text, font, text_colour,
   glow (yes/no/how much), background, subject, broll, transition, camera,
   sfx, pin_ref. Fill the main events (cuts, transitions, pops).
   **Animation is three facts, not one:** what moves, how it moves
   (direction, distance, duration, easing feel), and what triggers it
   (load, scroll, hover, cut, beat). Owner rule, 2026-12-04. Anything you
   did not see move is labelled *inference* — a still cannot prove motion.
2. Write `summary` (structure, rhythm, text system, colour, sound, b-roll tricks). Mark banned colours as SKIP.
3. Write `make_it_ours` (≥ 3 changes) and log Pinterest pins per category in `pinterest_sources` (pin_download.py does it).
4. List the folder in the project's shots.json `refs` and `breakdowns`; qc_v5.py F11-F13 check all of this.

Worked example (every second filled): `kit/examples/ref8_breakdown/` — ref8 is 30 fps, 1,968 frames sampled, 926 real,
7 cuts, 32 animation segments; scene changes are moves (push-down to a phone set 5.05 s, zoom into the phone 19.5 s,
spin-blur 23.7 s, light-leak burn 26.6 s).

## How much did you actually look? (v5.3, Nov 4 2026)
The tool measures every one of the 60 frames per second (motion, flashes, colours, audio hits); a person or model cannot
usefully view 60 sheets of 60 thumbnails per reel, and saying so is the honest part. What worked for 9 references in one pass:
1. Run the tool, then view a 2 fps contact sheet (one frame every 0.5 s, 30 frames per sheet) per reference and write the
   per-segment fields once (effect, animation, text, font, colour, glow, background, subject, b-roll, transition, camera, sfx).
2. Merge the segment text into every per-second row and every event row by script, so `ref_breakdown.py check` passes - and
   put a `viewed` flag on each row: "sampled every 0.5 s; 60 fps motion/colour/audio measured by the tool; frames between
   samples NOT individually viewed". Open any 0.5 s window at full size with `--frames-at A-B` when the detail matters.
3. The cut counter is thresholded and undercounts soft transitions (a reference of 12 blur-swaps read 0 cuts). Trust your eyes
   for transitions, the graph for timing. (Same lesson as the standalone extractor's luma-weighted scene score above.)
4. A reference in a banned palette (cyan, blue neon, purple/violet) is still broken down - the motion is the lesson - but every
   take/skip says SKIP for the colour and the make_it_ours rows name the replacement palette.
5. A breakdown whose viewing density was not recorded (ref8 in v5.2) is shipped with that stated, never upgraded silently.
6. Ship breakdown.md + breakdown.json + motion_graph.png; do not ship the sheets (they are third-party frames and ~13 MB each).
   Same for the extractor: `frames/` and `contact-sheet.jpg` are private study notes — never commit them to a public repo.

## Files

| File | What |
|---|---|
| `scripts/extract-frames.py` | Standalone interval + scene extractor (this skill). Local file in, contact sheet + `frames.json`/`frames.md` out. |
| `../reference-to-video/kit/ref_breakdown.py` | Full 60 fps measured breakdown (motion, colours, audio). Use for rebuilds. |
