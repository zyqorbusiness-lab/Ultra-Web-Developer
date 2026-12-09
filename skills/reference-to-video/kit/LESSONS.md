# Lessons from past reels

Short, technical, kept only where a recipe does not already say it. Recipes: `../recipes/`.

Face-lock reel 1 (`recipes/08`):
- Pull stills from the ORIGINAL post a pin points to (`yt-dlp -S res:1920`), not the 720p pin stream; a blank or half-built frame at a cut is a bug, so the incoming shot's main element is on screen at the cut.
- EffectCraft: set `layer.startTime` to the shot start for video plates, and push a keyframed layer with an additive position expression (parenting does not move it).

Face-lock reel 2 (`recipes/09`, helpers `kit/templates/ec_transitions/`):
- Compare your reel with the reference by a frame-difference profile (mean motion, spikes above 100 outside a planned transition are bugs) and by timing numbers per transition, with an honest "partial / no" column.
- Scenes are rigs: overlap scenes by the transition, extend the outgoing background when the next tone wipes in, and avoid cyan side effects (chromatic aberration, RGB split).

Word-behind-head reel (`recipes/11`, helpers `kit/word_behind_head/`):
- Cut-out on CPU: BiRefNet-general-lite through onnxruntime directly, one worker at a time (the rembg wrapper held 12 GB and a second worker was OOM-killed).
- Unknown font names fall back silently in EffectCraft (compare `sourceRectAtTime` widths); verify the voice is in the mix once (F14) and look at hair-edge crops before sending.

Kit rule that this batch applied: text is cheap but only rules that were tested or measured stay. Untested recipes and unrunnable templates are deleted, not annotated.
