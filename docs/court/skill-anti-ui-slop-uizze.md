# skill: anti-ui-slop-uizze
Status: rewrite
Round: 1

## DEFENCE
A countable checklist (S1-S20, each with a grep or an observable test and a target), a state test (empty, error, loading, keyboard, no-JS), a fix order, documented exceptions and a one-block report template. This is the 'slop detector' the owner asked for in manual form; nothing else in the repo lists the colour/shadow/radius/label tells with counts. Linked from landing-page-structure, app-redesign-system, START-HERE.

## PROSECUTION (repo agent, first pass)
277 lines. The name and the closing section carry a paid third-party product (Uizze library, MCP, 'paid plan, do not subscribe') into a repo with a no-paid-tools rule; the two free pages it credits are the source of five tells, so credit is enough and the pitch is not needed. Section 2 'before/after' repeats the tells as prose and repeats component links already in components/README. The intro restates owner rules 2 and 3 and colour-systems R4-R10 that live in docs/owner-rules.md and colour-systems. S2 (no black canvas) and S4 (no white canvas) are colour-systems rules restated, with different numbers in places. Automated checks exist now in taste-skill (copy-lint.mjs, consistency.mjs, gate.mjs) and the skill never points at them, so a reader runs only grep. No example run on a real page.

## JUDGE
Rewrite, keep, and rename to anti-ui-slop (vendor name out of the id), about 170 lines. Keep S1-S20 with counts, the state tests, fix order, exceptions, report template, consistency checks. Cut: section 7 Uizze pitch (credit two free-page URLs in Sources only), the intro restating owner rules, most of the section 2 prose (keep hero, buttons and cards pairs, one line each), duplicate colour numbers (point at colour-systems). Add one line pointing at taste-skill's scripts for the automated half. Rename touches landing-page-structure, app-redesign-system, START-HERE, skills/README, NOTICE, docs/taste-profile/app-ui-patterns.md; count stays 47. Ask critic: rename now or leave id and fix description only?

## CHALLENGES
**C20 (critic, via main): rename now to anti-ui-slop; collapse colour rows S1-S4/S8 into one pointing at palette.mjs; drop duplicate greps; fold absolutes into default-with-exception; add 2026 structural tells; run the surviving checks on one real page and publish the result; drop "Beast"; say what gate.mjs enforces vs eye-only; target 150 lines.** UPHELD in full.
- Renamed skills/anti-ui-slop-uizze to skills/anti-ui-slop (no redirect). Fixed START-HERE (2 lines), skills/README, landing-page-structure, app-redesign-system, docs/taste-profile/app-ui-patterns.md, NOTICE. CHANGELOG history lines keep the old name. Count stays 47.
- Colour tells are now one row (S1) pointing at palette.mjs --check and colour-systems section 12; hex tables and the noisy #fff/#000 greps removed (inspect every hit). Shadows and glass are default-with-exception.
- Structural tells added, taken from the repo's own taste-skill rather than invented: same skeleton in every section and a card layout more than twice a page (taste-skill copy-voice.md and references/sections.md), gradient-text headlines, identical fade-ups. Section 0 states which gate.mjs ids exist and that S1-S12, S14-S16 are eye-only. One correction: `action-repeat` checks one action on 3+ controls, not differing labels, so S11 stays eye-only.
- Run on showcase/humdinger (published in section 1): gradient 0, one box-shadow (a focus ring, pass), radii of six values with no stated scale (S6 fires), palette.mjs on its three main colours = VERDICT FAIL (accent 2.92:1 vs 3:1 floor). The accent choice among its colours is my guess. consistency.mjs produced no output in 100 s on that page, so the script half is unverified there; no check was dropped because the ones that fired did so meaningfully.
- "Beast" removed from title and description. 277 -> 103 lines (long lines; under the 150 target).

## FINAL RULING
rewrite and rename (executed).
