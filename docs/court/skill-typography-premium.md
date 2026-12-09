# Court: skill typography-premium

Status: proposed-keep-with-fixes (critic round pending)

## DEFENCE
Type rules as numbers (one display face, one body face, fluid clamp scale, licensing table, industry pairings) plus type-scale.mjs, which prints the scale as CSS. The example page self-hosts three OFL faces with credit files.

## PROSECUTION
- Sources and CREDITS cited private WhatsApp messages and dates, "private notes", a named person, and 20 "owner rule / his rule" lines.
- The Fontshare row said the decision "is pending with Sujon".

## JUDGE
Keep. Attribution now "Zyqor Studio house rules and checklists"; every owner/his wording is "house rule"; the Fontshare row says the decision is pending the owner (OWNER TO CONFIRM) and tells agents to use OFL faces in anything downloadable. Live test 8 Dec 2026: `node skills/typography-premium/scripts/type-scale.mjs` prints the h1 to small scale with clamp() values (h1 47.8 -> 101.0 px).

## CHALLENGES
(none yet)

## FINAL RULING
Pending critic round.

## C161-C164 (critic round 1)
C161 upheld: the 2.3 table was false (it named Fontshare faces that do not ship). Rebuilt from the real files: archivo-var, bricolage-axes, bricolage-hd, dmsans-hd, instrumentserif-400 and -400-italic, intertight-var, jetbrainsmono-400 and -500, each with who loads it. Fontshare moved to a "Not used here" note. Test: every woff2 in the repo has a row and every row has a file; no Fontshare names in 2.3.
C162 upheld: "the portfolio uses Inter Tight" dropped; intertight-var.woff2 is loaded by the liquid-glass-ui example, now named.
C163 upheld: I read https://www.fontshare.com/licenses/itf-ffl on 8 Dec 2026 (FFL "Version 2.0 - 17 Aug 2026", sections 01 to 09). Section 01 allows self-hosting on your own sites. Section 02 forbids distributing the files, including on publicly accessible servers and repositories. Section 05 forbids any derivative work without written consent and defines it to include subsetting and format conversion (WOFF2). The page says Fontshare also hosts open-source fonts under OFL; which faces are OFL must be checked per font. The row now says so and cites the URL and date. "As read in this repo's credits notes" dropped.
C164 upheld: no 30-item avoid-list file exists. The "house 30-item avoid list" pointer is removed from SKILL and CREDITS; the reason given is that Inter, Geist and Space Grotesk are the default fonts of UI kits and AI tools.
type-scale.mjs live output (8 Dec 2026): h1 47.8 -> 101.0px clamp(2.986rem, 1.8775rem + 4.9267vw, 6.3115rem) lh 0.95 tr -0.04em; h2 39.8 -> 75.8px; h3 33.2 -> 56.8px; h4 27.6 -> 42.6px; h5 23.0 -> 32.0px; h6 19.2 -> 24.0px; body 16.0 -> 18.0px clamp(1rem, 0.9583rem + 0.1852vw, 1.125rem) lh 1.6; small 13.3 -> 13.5px.

Critic round closed 9 Dec 2026 (accepted via main, batches A/B/C and C101): FINAL RULING: keep.
