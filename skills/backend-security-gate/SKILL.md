---
name: backend-security-gate
description: Defensive security gate for apps and websites with a backend. Server-side authorisation first, then source and config review in phases, an expected-access regression test on fixtures (authz-matrix.mjs, loopback only), dependency and secret checks, manual triage of every finding, and remediation verification. No autonomous or agent-driven attack runs, on any host.
when_to_use: any app or site with logins, accounts, roles, an API, a database, payments or user data; before a production deploy; "make it hack-proof", "security audit", "try to hack my app", "check admin access", "account takeover", "can a user see another user's data"
license: MIT
version: 1.0.0
---

Boundary: this skill owns server-side authorisation for an app with logins or data. Site-level headers, secrets and CSP belong to web-security; the launch checklist belongs to pre-launch-checks.

# Backend security gate

**Applies only to an app with accounts, roles, an API, a database, payments or user data. A static site or a brochure site with no logins: skip this, `web-security` is enough.**

Rule zero, from the owner's own note on a tutorial video: **do not trust any tool 100 percent. Real security is server-side. On every request the server checks that this user may touch this data.** Hiding a button, a client-side check, a scanner that finds nothing: none of these is a control. Treat tool output as leads, not proof.

This skill sits after `web-security` (headers, secrets, CSP, forms; static-site level) and adds what an app with accounts needs. Run both before any production deploy.

## Scope, before anything else (hard limit)

This gate is defensive only. Allowed: source and config review, expected-access regression tests on fixtures, dependency and secret checks, manual triage, remediation verification.
Not allowed, on any host including the owner's own staging or production: autonomous or agent-driven attack runs, exploit attempts, fuzzing, automated pentest tools, load tests on a live process. A person decides case by case if any hands-on testing beyond this is ever done; it is never part of the launch gate.

- `authz-matrix.mjs` refuses every non-loopback host, in `base` and in every route path (an absolute or protocol-relative path cannot bypass the check), and has no override. Run it against a local copy with dummy data and test accounts.
- Never production user data, never a third party, never a shared service.
- Write the scope in the run file first: what is reviewed, which fixture environment, which test accounts.
- Free tools only.

## Order of work

1. **Scope and threat model** (10 lines): who the threat actors are (anonymous, normal user, user of another tenant, admin of another tenant, stolen-token holder), what they want (other people's data, admin rights, money), and every entry point.
2. **Map** every route, mutation, job, webhook, file URL and websocket message. One row each: who may call, which object it touches, which line of code checks that. Template: `references/server-side-authz-checklist.md`.
3. **Run the matrix**: `node skills/backend-security-gate/scripts/authz-matrix.mjs matrix.json`. Every route times every actor, expected status written down first. Any FAIL where a lower actor got 2xx is a confirmed hole.
4. **Review lanes**: the lanes in `references/review-lanes-own-app.md`, used as a code and config review checklist. One reviewer per lane reads the source and the config, and each case states an invariant and the line that enforces it. Nobody sends attacking traffic.
5. **Verifier pass**: every candidate goes to a second reviewer whose job is to disprove it from the code (see closure states below).
6. **Fix and retest**: `references/fix-and-retest-loop.md`. Fix at the narrowest place the invariant can be enforced, add a regression test, re-run every lane that touched the same state. A fixed finding is closed only when the expected-access test for that case passes and the legitimate flow still works.
7. **Ship gate**: no open confirmed finding, matrix green, regression tests committed, and the report states what was and was not covered.

## Closure states (every candidate ends in exactly one)

| State | Meaning | Needs |
|---|---|---|
| confirmed | The missing check is shown in the code, or the fixture test fails | the exact request, the actor, the observed result, the code line missing the check |
| ruled_out | It cannot work | the named control (file and line or observed behaviour) that runs on the attacker's path |
| needs_validation | Not settled | the one exact unresolved fact; no severity until settled |

"I moved on" is not a state. A scanner hit with no reproduction is needs_validation, not confirmed.

## Auto-upgrade rule

If any case is confirmed: stop the other lanes on that area, fix, add a test that fails before and passes after, then widen. Ask "what else shares this shape" (same router, same loader, same mount, same role check) and review all of those too. Rotate any secret that could have been exposed. Record the finding and the fix in the report. Do not downgrade a finding because the fix is annoying.

## What this gate does not prove

- A clean run means the listed routes, actors and cases passed on that date and commit. It is not "unhackable".
- AI agents miss things and invent things. Every confirmed item needs a reproduction; every ruled_out needs a named control.
- Tested in this repo: only `authz-matrix.mjs` against a toy local app (tests in `tests/authz-matrix.test.mjs`). The full gate has not been run on a real app. The Cloudflare and Alibaba tools were read, not installed or run here; Strix is not part of this gate. See `CREDITS.md`.
- Social engineering, phishing, physical access, hosting-account takeover, and third-party breaches are out of scope.

## Files

- `references/server-side-authz-checklist.md`: per-request checks, object and function level, with the code pattern.
- `references/review-lanes-own-app.md`: lanes, cases, how to split agents, stop rules.
- `references/fix-and-retest-loop.md`: gates a fix must pass, regression tests, coverage inventory.
- `scripts/authz-matrix.mjs`: free access-control matrix runner; `examples/matrix.example.json`.
