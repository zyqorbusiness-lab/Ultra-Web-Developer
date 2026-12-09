# Breakdown template (one folder per reference)

`python3 ../ref_breakdown.py <link|file> -o refs_breakdown/<ref>` writes `breakdown.json` and per-second sheets. Fill every second, then `ref_breakdown.py check` must pass (QC F11). Keep the sheets in your project, not in a public repo (they are frames of someone else's reel).

Per second, fill: effects, animation, easing, text, font, text colour, glow, background, subject, b-roll, transition, camera, sfx. Mark each note `measured` (from the 60 fps numbers) or `eyeballed` (from the 2 fps sheets). Flag banned colours (purple, violet, blue neon, cyan) as SKIP.

Top level: `meta` (source link, size, fps), `summary` (structure in 3-6 lines), `pinterest_sources` (one pin per category), `make_it_ours` (at least 3 visible changes), `seconds`, `events`. A filled example: `ref8_breakdown/`.
