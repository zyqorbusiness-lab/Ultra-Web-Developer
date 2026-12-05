---
name: backend-security-gate
description: Security gate for production apps and websites with a backend. Server-side authorisation first, then an audit in phases, a scoped multi-agent attack plan against the owner's own local or staging app, a verifier pass that tries to disprove each finding, and a fix-and-retest loop that does not stop until the attacks fail. Ships a free access-control test script (authz-matrix.mjs).
when_to_use: any app or site with logins, accounts, roles, an API, a database, payments or user data; before a production deploy; "make it hack-proof", "security audit", "try to hack my app", "check admin access", "account takeover", "can a user see another user's data"
license: MIT
version: 1.0.0
---

# Backend security gate

Rule zero, from the owner's own note on a tutorial video: **do not trust any tool 100 percent. Real security is server-side. On every request the server checks that this user may touch this data.** Hiding a button, a client-side check, a scanner that finds nothing: none of these is a control. Treat tool output as leads, not proof.

This skill sits after `web-security` (headers, secrets, CSP, forms; static-site level) and adds what an app with accounts needs. Run both before any production deploy.

## Scope, before anything else (hard limit)

- Attack testing runs only against the owner's own app: local machine, local containers, or the owner's own staging with the owner's test accounts and dummy data.
- Never production user data, never a third party, never a shared service, never a host the owner does not control. The script `authz-matrix.mjs` refuses non-loopback hosts unless the host is named with `--allow-host`; only do that for the owner's own staging.
- Write the scope in the run file first: base URL, environments in scope, accounts used (all test accounts), what is excluded.
- Free tools only. No paid scanners, no paid LLM-pentest services.
- No destructive load tests on a live process. Availability checks use small, local bursts.

## Order of work

1. **Scope and threat model** (10 lines): who the attackers are (anonymous, normal user, user of another tenant, admin of another tenant, stolen-token holder), what they want (other people's data, admin rights, money), and every entry point.
2. **Map** every route, mutation, job, webhook, file URL and websocket message. One row each: who may call, which object it touches, which line of code checks that. Template: `references/server-side-authz-checklist.md`.
3. **Run the matrix**: `node skills/backend-security-gate/scripts/authz-matrix.mjs matrix.json`. Every route times every actor, expected status written down first. Any FAIL where a lower actor got 2xx is a confirmed hole.
4. **Attack plan**: the lanes in `references/attack-plan-own-app.md`. Up to about 100 attack cases in parallel lanes, each lane its own fresh agent, each case with a stated invariant.
5. **Verifier pass**: every candidate goes to a fresh agent whose job is to disprove it (see closure states below).
6. **Fix and retest**: `references/fix-and-retest-loop.md`. Fix at the narrowest place the invariant can be enforced, add a regression test, re-run every lane that touched the same state. A fixed finding is closed only when the exact attack now fails and the legitimate flow still works.
7. **Ship gate**: no open confirmed finding, matrix green, regression tests committed, and the report states what was and was not covered.

## Closure states (every candidate ends in exactly one)

| State | Meaning | Needs |
|---|---|---|
| confirmed | The attack worked on the owner's own app | the exact request, the actor, the observed result, the code line missing the check |
| ruled_out | It cannot work | the named control (file and line or observed behaviour) that runs on the attacker's path |
| needs_validation | Not settled | the one exact unresolved fact; no severity until settled |

"I moved on" is not a state. A scanner hit with no reproduction is needs_validation, not confirmed.

## Auto-upgrade rule (the owner's instruction)

If any attack succeeds: stop the other lanes on that area, fix, add a test that fails before and passes after, then widen. Ask "what else shares this shape" (same router, same loader, same mount, same role check) and attack all of those too. Rotate any secret that could have been exposed. Record the finding and the fix in the report. Do not downgrade a finding because the fix is annoying.

## What this gate does not prove

- A clean run means the listed routes, actors and attack cases passed on that date and commit. It is not "unhackable".
- AI agents miss things and invent things. Every confirmed item needs a reproduction; every ruled_out needs a named control.
- Tested in this repo: only `authz-matrix.mjs` against a toy local app (3 tests in `tests/authz-matrix.test.mjs`). The Strix, Cloudflare and Alibaba tools were read, not installed or run here. See `references/source-study.md`.
- Social engineering, phishing, physical access, hosting-account takeover, and third-party breaches are out of scope.

## Files

- `references/server-side-authz-checklist.md`: per-request checks, object and function level, with the code pattern.
- `references/attack-plan-own-app.md`: lanes, cases, how to split agents, stop rules.
- `references/fix-and-retest-loop.md`: gates a fix must pass, regression tests, coverage inventory.
- `references/source-study.md`: what was taken from each of the three repos, licences, what was not verified.
- `scripts/authz-matrix.mjs`: free access-control matrix runner; `examples/matrix.example.json`.
