# Review lanes for the owner's own app

Scope reminder: defensive review only. Every lane is a code and config review checklist plus expected-access fixture tests on a local copy with dummy data (loopback only). Nothing here asks anyone to attack a running app, on any host. Free tools only.

## Setup

- Fresh seed data, at least two normal users in different tenants (A and B), one admin per tenant, one anonymous actor. Write each actor's test token into the matrix file.
- Reset the fixture database between lanes so one lane's state does not hide another's finding.
- Give each lane reviewer: the scope file, the route map, the lane's cases, the closure rules. Only the coordinating reviewer writes the shared findings file.
- Fewer, sharper cases beat long lists. Every case is written as an **invariant** (a sentence that must always be true) and **the code line or config that enforces it**. If no line enforces it, that is the finding.

## Lanes (invariant, then where to look)

1. **Account takeover**
   - A reset token works once and expires: find where it is stored, hashed and deleted on use.
   - Changing the email or password asks for the current password or a fresh login: find the handler's re-auth check.
   - An OAuth account link requires a verified email: find the check on the provider's `email_verified` claim.
   - The final MFA step cannot be reached without the first: check that each step reads server-side session state.
   - Login and reset have rate limits and give the same answer for unknown and known users: read the limiter config and the response branches.
   - No default or shared admin credential exists: grep the seed scripts and config for credentials.
2. **Privilege escalation**
   - A request body can never set `role`, `isAdmin` or `permissions`: check that handlers copy an allow-list of fields, not the whole body.
   - An invite or import cannot grant more than the inviter holds: read the comparison in the invite code.
   - A demoted user loses access at once: check whether the role is read from the database per request or cached in the token.
3. **Object-level access (IDOR/BOLA)**
   - For every id in a path, query, body, header or token claim, the query is scoped to the caller (`WHERE id = ? AND tenant_id = ?` or an ownership check before the read): list the call sites and mark any without a scope.
   - The same holds for lists, search, export, reports, files, share links and audit logs.
4. **Function-level access (BFLA)**
   - Each admin or staff function checks the role on the server, not in the UI: read the route's middleware chain; a function with no role check is a finding.
   - The check does not depend on the HTTP verb: confirm the method router applies the same guard to every verb.
   - Feature flags are enforced server-side.
5. **Sessions and tokens**
   - Token verification pins the algorithm and key, and checks expiry and audience: read the verify call's options.
   - A token dies on logout and on password change: find the revocation list or the version counter.
   - Cookies set `HttpOnly`, `Secure`, `SameSite`; state-changing routes check a CSRF token or a same-site rule: read the cookie config and the middleware.
6. **Untrusted input reaches an interpreter only through safe APIs**
   - Database: every query uses bound parameters. Grep for string-built SQL (template strings or concatenation inside a query call) and for operator objects passed straight from a request into a NoSQL filter.
   - Shell and templates: no request value reaches a shell command or a template compiler; grep for `exec`, `spawn` with a shell, and `eval`-like calls.
   - Files: paths built from request values are resolved and checked to sit inside the allowed folder.
   - Redirects (`next`, `returnTo`) are matched against an allow-list of own paths.
7. **Business logic**
   - Quantities, prices and coupon values come from the server's catalogue, never from the client: find where the total is computed.
   - Each checkout step checks the previous step's server-side state.
   - A paid callback is idempotent: find the unique key or status check that stops a second credit.
   - Balance and stock changes are one atomic statement or one transaction with a lock: read the update code; a read followed by a separate write is a finding.
   - A refund is allowed only for a delivered, paid order: read the state check.
8. **Server-side requests and files**
   - URL fields and webhooks go through an allow-list or a resolver that rejects loopback, private and metadata addresses: read the fetch wrapper.
   - Uploads check size, extension and content type on the server, are stored outside the web root with generated names, and are served with a fixed content type: read the upload handler and the storage config.
   - Archives are extracted with a path check on each entry.
9. **Data exposure**
   - Responses return named fields, not whole records: read the serialiser.
   - Debug routes, stack traces, source maps, `.env` and backup files are absent from production builds and the web root: list the build output.
   - Storage buckets are private by default; API docs do not list admin routes in production.
10. **Dependencies and config**
    - No known-vulnerable package: `npm audit`, `pip-audit`, OSV scanner (all free, read-only).
    - CORS does not combine a wildcard with credentials; security headers are set (see `web-security`); no secret in git history (a secret scanner on the repo).

## Per-case record

Case id, lane, invariant ("only the owner may read order N"), the enforcing code line (file and line) or "none found", method (code reading, or a fixture request on loopback through `authz-matrix.mjs`), expected, observed, state: confirmed, ruled_out (with the named control) or needs_validation.

## Stop and escalate rules

- Any confirmed finding: run the auto-upgrade rule in SKILL.md (stop that area, fix, add a regression test, review the siblings, rotate secrets).
- Anything that would touch non-test data, another host or a paid service: stop and report it. Do not continue.
- If a lane finds nothing, say what it covered. "Found nothing" with no coverage list is not a result.

## Coverage ledger

Keep a table of units (route, mutation, job, webhook, file URL) against lanes. A unit no lane touched is "not covered", written plainly in the report. Re-run on every release; carry forward only evidence from the current source.
