# Attack plan against the owner's own app

Scope reminder: local or the owner's own staging, test accounts, dummy data. Never production data, never third parties. Free tools only. This is a plan for agents; it does not run by itself.

## Setup

- Fresh seed data, at least two normal users in different tenants (A and B), one admin per tenant, one anonymous actor. Write each actor's token into the matrix file, test tokens only.
- Snapshot the database or reset it between lanes so one lane's damage does not hide another's finding.
- Give each lane agent: the scope file, the route map, its lane's cases, and the closure rules. Lanes work in separate scratch folders; only the coordinating agent writes the shared findings file.
- Split roughly 100 cases over parallel lanes (about 8 to 12 cases each). Fewer, sharper cases beat copied payload lists: each case names its invariant and the exact observable that breaks it.

## Lanes

1. **Account takeover**: reset token reuse and leakage, email change without re-auth, OAuth link on unverified email, magic link replay, session fixation, MFA skipped by calling the final endpoint, password change without current password, weak or default admin credentials, login and reset rate limits, user enumeration.
2. **Privilege escalation**: body fields `role`, `isAdmin`, `permissions`; invite to a higher role; self-promote through profile update, signup, import or SSO claim; admin route as normal user over REST, GraphQL, websocket and background job; role cached in token after demotion.
3. **Object-level access (IDOR/BOLA)**: every id in path, query, body, header, cookie and token claim swapped for tenant B's id; list, search, export, report, invoice, file, share link, notification, audit log; ids in other types (number vs string, array, duplicate keys, case variants).
4. **Function-level access (BFLA)**: every admin or staff function as each lower actor; verbs swapped (GET to PUT, DELETE); hidden UI features still live on the API; feature flags enforced only in the client.
5. **Sessions and tokens**: JWT with `alg` none or switched, expired token, wrong audience, token from another environment, token after logout and after password change, cookie flags, CSRF on state-changing routes.
6. **Injection**: SQL and NoSQL operators in every field, command and template injection, path traversal in file params, header injection, open redirect on login `next`.
7. **Business logic**: negative or huge quantities, price or coupon tampering, skipping steps in a checkout, replaying a paid callback, race conditions (double spend, double redeem, parallel requests on one balance), refund after delivery.
8. **Server-side requests and files**: SSRF through URL fields and webhooks to loopback and metadata addresses, upload of scripts and polyglots, zip path traversal, oversize files, content-type confusion.
9. **Data exposure**: over-returned fields, debug endpoints, stack traces, source maps, `.env` and backup files on the web root, verbose errors, public storage buckets, API docs exposing admin routes.
10. **Dependencies and config**: known-vulnerable packages (`npm audit`, `pip-audit`, OSV scanner; all free), default credentials, CORS wildcard with credentials, missing security headers (use `web-security`), secrets in git history.

## Per-case record

Case id, lane, invariant ("only the owner may read order N"), request sent, actor, expected result, actual result, state: confirmed, ruled_out (with named control) or needs_validation.

## Stop and escalate rules

- Any confirmed finding: run the auto-upgrade rule in SKILL.md (stop that area, fix, regression test, widen to siblings, rotate secrets).
- Anything that would touch non-test data, another host, or a paid service: stop and report it. Do not continue.
- If a lane finds nothing, say what it covered. "Found nothing" with no coverage list is not a result.

## Coverage ledger

Keep a table of units (route, mutation, job, webhook, file URL) against lanes. A unit with no lane that touched it is "not covered", written plainly in the report. Re-run on every release; carry forward only evidence from the current source.
