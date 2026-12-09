# skill: asset-sources-and-licence-check
Status: rewrite
Round: 1

## DEFENCE
The most practical skill in the sourcing chain. A first-choice source per asset type with its licence and traps (Poly Haven, ambientCG, Commons, Smithsonian, Sketchfab, Openverse, Unsplash/Pexels, NASA, fonts); a licence-to-gate table (CC0 pass, BY pass plus visible text, SA review, ND/NC fail); a 5-minute verify procedure; two working scripts. Tested today (8 Dec 2026): licence-probe.mjs on polyhaven studio_small_09 returned CC0 1.0 with author Sergej Majboroda, exit 0; commons-search.mjs 'neapolitan pizza' --min 1600 returned 26 of 40 gate-passing hits. Stops takedown risk and keeps credits-check green.

## PROSECUTION (repo agent, first pass)
322 lines with real duplication. The credit.json block, the allow-list and 'credit on the page' are written again in imagery-assets-licensing sections 3 and 4, and the source table overlaps its section 2 (they disagree slightly: this skill has NASA/Openverse, that one has Mixkit/Lottie/icons). Section 8 Do and don't and section 9 checklist repeat sections 2, 7 and 11. Section 12 Tiers repeats premium-tiers-normal-advanced-premium. Section 11 'when the right asset does not exist' partly repeats build-spec-and-storyboard's worked example. 'Tested on 30 Oct 2026' paragraph and 'Sujon' narrative are history, not method. Two rules written twice: no AI images appears in the opening, section 7, 8 and 11 (four times).

## JUDGE
Rewrite and keep, ~220 lines. Keep: sources table (first choice by asset type), licence table, verify procedure, both scripts, source-by-source notes (trimmed), common mistakes, one checklist. Cut: section 12 Tiers (pointer), section 8 Do/Don't (merge unique lines, reference-images-are-style-only, into mistakes), the credit.json block and allow-list (replace with a pointer to imagery-assets-licensing section 4, which owns the credit format and the gate; keep only the per-source 'how to fill' notes here), history paragraph, repeated no-AI-image line (say it once). Merge the source tables: imagery section 2 gets icons/Lottie/video/code rows only if not already here; this skill stays the owner of photos/3D/HDRI/textures. Check by grep before cutting. No skill cut: count stays 48.

## CHALLENGES

**C17 (critic, via main): one-sided dedupe; do the mirror action on imagery-assets-licensing in the same commit; ownership rule; re-check each source's live terms and mark rows; section 11 to one line; targets about 200 lines each.** UPHELD in full.
- Ownership written into both descriptions and the first paragraph of each: asset-sources = where to get it + terms + licence-to-gate + scripts; imagery = what the page needs, credit.json format and on-page credit (owner of section 4), grading, crops, video.
- asset-sources: credit.json block, allow-list and on-page credit section removed (pointer to imagery section 4); tiers, Do/Don't removed; section 11 is a short paragraph pointing at build-spec-and-storyboard. 322 -> 201 lines.
- imagery (verdict skill-imagery-assets-licensing.md): tiers, Do/Don't, the source table, the "Generated assets: prompt and cutout rules" block (it taught AI generation and contradicted the no-AI rule), and the Oct 31 "Footage licensing" and "Longway swap" diaries removed. The reusable footage method was ported as a 5-step section 13 (Commons video). allow-list spelling plus the TASL on-page rule moved into section 4. 289 -> 243 lines (target 200 not met: the rest is credit format, grading code and crop rules that are not duplicated elsewhere).
- Conflict found and settled: imagery's footage note said Pexels, Unsplash and Mixkit are not allowed for pages, while the gate passes Unsplash/Pexels with "verified": true. Resolution: photos follow the gate; video in this repo comes from Commons or client footage, Mixkit is a review licence. Written in imagery section 13.
- Staleness: terms pages fetched 8 Dec 2026 for Poly Haven, ambientCG, Kenney, Sketchfab (licence agreement), Commons, Smithsonian, Openverse, Unsplash, Pexels, NASA. Each row in section 1 says what the page said and "yes" with URL, or "verify before use" (Quaternius, Google Fonts, Sketchfab per-model CC filter and login, Smithsonian per-item CC0 and API, Unsplash+). Nothing dropped.

## FINAL RULING
rewrite (executed). Pending critic confirmation of the imagery target miss (243 vs 200).
