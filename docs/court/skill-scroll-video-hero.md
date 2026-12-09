# Court: skill scroll-video-hero

## DEFENCE
Small working engine (5 KB JS plus CSS), one CC0 example, credits per file, honest fallbacks (poster, reduced motion, no JS).

## PROSECUTION
Worked example A repeated section 3 and the example page. The multi-scene section described an engine that is not in the repo (it cited site/scrub-engine.js, which does not exist). The phone-fallback list repeated section 4. Nobody had re-run the demo.

## JUDGE
Keep, trimmed 247 to about 115 lines. Demo re-run 8 Dec 2026 at 1440x900 and 390x844 over `npx serve`: currentTime 0 / 1.43 / 2.86 / 3.94 s (desktop) and 0 / 1.46 / 2.91 / 3.95 s (phone) at 0/30/60/95 %, no console errors, no overflow; phone frame viewed. New finding recorded in the skill: on `python3 -m http.server` (no range support) the video stays at frame 0. The multi-scene section is now rules only, labelled untested. Reduced-motion and real-phone runs not repeated.

## CHALLENGES
- C65 upheld: `cmp` showed scroll-video.js and .css IDENTICAL at root and in example/. Example copies deleted, example/index.html loads ../scroll-video.*; Files section and README say serve the skill folder and open /example/.
- C66 upheld: engine now fetches the clip as a Blob (about 4 lines). Demo on python3 -m http.server: currentTime 0 / 1.43 / 2.86 / 3.94 s at 1440, 0 / 1.46 / 2.91 / 3.95 s at 390, no errors. The move also exposed a bug (poster url() in a custom property resolved against the stylesheet, a 404 and a blank reduced-motion first screen); fixed with an absolute URL, re-run clean.
- C67 upheld: "-g 4 smooth" labelled headless Chromium only; iOS unlock labelled reported, not tested here.
- C68 upheld: Multi-scene and Seams sections cut to one line pointing to scroll-world (untested); motion-and-scroll pointer updated.
- C69 upheld: orphan Phone bullet merged into section 4. Reduced motion run (emulated): sv--still, 1975 px, 4 beats opacity 1, 0 clip requests, poster viewed.


## FINAL RULING
proposed-keep, trimmed
