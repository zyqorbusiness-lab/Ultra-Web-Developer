# Court: showcase/humdinger and showcase/README (batch 86)

## DEFENCE
A fictional brand, fully our own: the 3D device is built in code, every sound is synthesised, fonts are OFL and self-hosted, stills are rendered from the page's own scene, og.jpg is a screenshot. Live run 8 Dec 2026 (software GL, scrolled the full page): index.html at 1440 and m.html at 390, 2 canvases each, 0 console errors, 0 failed requests, no horizontal overflow (scrollWidth equals clientWidth).

## PROSECUTION
SPEC.md still described a deleted `site/` layout, a `story-m.js` that was never shipped, "8 poses" (there are 7 stills), a named third-party site as the model, and a google-site-verification note for a site that is not here. One font credit file pointed at a path in the deleted library. The README said "owner rule".

## JUDGE
KEEP. SPEC.md fixed to match the shipped files; third-party site naming removed; showcase README says "house rule". C183: jetbrainsmono-500.woff2.credit.json now says it is the Latin woff2 of JetBrains Mono Medium from the upstream release files, and records Version 2.211 from the font's own name table (read 8 Dec 2026). No upstream tag named v2.211 exists (the GitHub tag lookup returned 404), so the release page is deliberately not linked. Grep of every `*.credit.json` for "library/" and "site/": none left. README CI note de-dated and the "done by the owner" phrase replaced.

## CHALLENGES
C183 upheld (above).

## FINAL RULING
Pending critic round
