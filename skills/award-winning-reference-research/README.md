# award-winning-reference-research

Collect and verify award-winning website references from the top award galleries - **Awwwards first** (SOTD/SOTM/SOTY with jury scores), then FWA, CSS Design Awards and the Webby Awards, with curated galleries labelled as curated, never "award-winning" - plus Pinterest for visual web-design references, logged with an honest record of what was actually seen.

```bash
node scripts/award-refs.mjs collect --out work/references     # verified winners lists, dated
node scripts/award-refs.mjs verify <awwwards-site-url>        # URL validated before dispatch, every redirect hop validated before it is fetched, exact title award mark corroborated by the jury box; fails closed
node scripts/pin-log.mjs add <pin-url> --out work/references  # Pinterest refs, review status honest
```

Rules: award claims only from the gallery's own page or feed, read on the day you use them; collected lists are candidates until `verify` passes; an unreachable source is recorded unavailable, never substituted. Scripts use an honest tool user agent. Tests: `tests/award-refs*.test.mjs`.

Feeds step 2 (reference teardown) of [`premium-website-playbook`](../premium-website-playbook/); the shortlist is torn down with [`award-site-teardown-method`](../award-site-teardown-method/). Full method in [SKILL.md](SKILL.md); two dated verify cards in [examples/verified/](examples/verified/).

MIT (text and code), (c) 2026 Sujon Hoque (Zyqor Studio).
