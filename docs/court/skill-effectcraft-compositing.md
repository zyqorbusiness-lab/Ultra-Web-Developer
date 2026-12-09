# skill: effectcraft-compositing
Status: rewrite
Round: 1

## DEFENCE
Measured values for reel effects (glow threshold 96, grain viewing mode, key spacing) and a working 16 s comp script that nobody else in the repo has.

## PROSECUTION
Premise was a tool the owner "picked" on 3 Nov, installed from a launcher, with version-specific diary blocks (v4, v5, face-lock v3, v5 notes) repeating the same gotchas; the ffmpeg fallback was one line, and ffmpeg is the tool that exists on every machine. Reel-only content in a site-building repo.

## JUDGE
Rewrite per C19 (critic): ffmpeg is the premise, EffectCraft one optional reels-only section with a dated install block. Verified 8 Dec 2026: the repo exists (storytold/effectcraft, Apache-2.0, created Oct 2026) and the homepage resolves. Critic C35: frames were rendered and viewed; glow and light leak shifted the picture to magenta on YUV, fixed with format=gbrp, flash 0.6 bleached (now 0.3), full-frame leak looked like haze (replaced by a corner blob). C35 UPHELD and executed. EffectCraft is not installed here, so its measured values are labelled "v0.19, Nov 2026, not re-run". 112 lines to 80; diary blocks merged into one deduplicated gotchas list; owner name and Pinterest-measured claim dropped from CREDITS. comp.jsx kept as the working example.

## CHALLENGES
(none yet)

## FINAL RULING
rewrite (executed, pending critic round)
