# skill: award-winning-reference-research

Status: rewrite (executed after C23)

## DEFENCE
The core rule is the one 2026 reference work needs: an award claim is proven only by the gallery's own page, opened and dated; thumbnails, footer badges and snippets are leads. Two scripts back it (award-refs.mjs, pin-log.mjs) with unit and CLI tests inside the 106-test suite. Source ladder, "curated is not award-winning", "a source that is down is down" and the 3-5 selection rules are short and correct.

## PROSECUTION
- Tested 8 Dec 2026 from this sandbox: `award-refs.mjs verify https://www.awwwards.com/sites/197-historias-ilustradas` returned `fetch-failed, HTTP 403`. The #1 source on the ladder cannot be verified by the script right now; the skill says "scriptable: yes" for Awwwards. `collect --source fwa` worked (44 listing candidates). Skill must say: Awwwards verify may be blocked, then verify in a browser and record what was seen.
- Rules 6, 7, 8 (about 30 lines) are script internals (redirect handling, title-suffix regex, exit codes). They belong in the script header and tests, not in agent-facing instructions.
- examples/REFERENCES.md (225 lines) and award-refs.json (977 lines) are a 21 Nov collect run: 66 stale listing candidates, none individually verified. Dated bloat; a reader may mistake them for a reference list. The two verified cards are also from that date and the one re-checked today failed to re-verify (403).
- "Measured pool" section tells a deletion story (552 library removed). History, not instruction.
- Owner quotes in Hinglish at the top, "Sujon said so" attribution, repeated.
- Pinterest section: cover-only pins are weak evidence; query table kept earlier by court phase 6 and accepted. Keep short; never claim award from a pin.
- Unverified: CSSDA and Webby rows not tested today; Pinterest query terms not re-run.

## JUDGE
Keep. Rewrite: lead with the proof rule and the 403 finding; keep the ladder table (fix Awwwards "scriptable" to "collect works from some networks, verify blocked 8 Dec: 403, use browser"); one line each for exit codes and fail-closed behaviour pointing to the script header; keep selection rules and a short Pinterest section with the query table; delete the measured-pool section, owner quotes and both stale example files (keep none; the tests do not read them, grep confirmed). Tests stay unchanged.

## CHALLENGES
C23 (critic): the 403 was the script's own mixed browser UA, not Awwwards. UPHELD and reproduced: the mixed UA gave 403; after switching to an honest tool UA (`award-refs/1.2 ...`, also pin-log) verify returned verified for floema (SOTD, jury 7.65) and continuance (SOTD, jury 7.47) and collect awwwards gave 31 candidates. My earlier "not scriptable" diagnosis was wrong. Skill now says Awwwards is scriptable with a browser fallback on non-200. UA is an exported constant with a new test (tests 106 to 107). Stale 21 Nov examples deleted; two fresh verified cards shipped. SKILL 172 to 107 lines.

## FINAL RULING
rewrite
