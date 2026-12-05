# Source study: three repositories (read 5 Dec 2026)

Cloned shallow and read; none was installed or run. All three were checked to exist and carry the licences shown. Nothing is copied: ideas only, own wording. The owner's pasted links had stray 3 to 4 character suffixes; they are not part of the URLs.

| Repo | Exists | Licence | Commit read | What it is |
|---|---|---|---|---|
| https://github.com/cloudflare/security-audit-skill | yes | MIT (Cloudflare, Inc.) | c1c8a8c | A coding-agent skill for security audits in six phases with JSON schemas and two zero-dependency validators |
| https://github.com/usestrix/strix | yes | Apache 2.0 | 8215c77 | Open-source autonomous AI pentesting agents (multi-agent, runs code, validates with proofs of concept); needs Docker and an LLM key; has paid cloud and enterprise offers too |
| https://github.com/alibaba/open-code-review | yes | Apache 2.0 | 22cfc24 | A CLI (`ocr`) that reviews Git diffs with an LLM agent plus deterministic constraints; npm package `@alibaba-group/open-code-review`; uses a configurable model provider |

## What we took (own wording)

From the Cloudflare skill (read: README, SKILL.md head):
- Six phases: reconnaissance, coverage-led hunting, candidate validation, structured output, independent record verification, reporting.
- Three verdicts with different evidence bars: confirmed, needs_validation, rejected. Our states: confirmed, ruled_out, needs_validation.
- Fresh verifier per candidate whose job is to disprove it; coverage ledger so "not covered" is visible; runs are additive.
- Safety rule: run target code only in a sandbox, dummy principals, never probe live shared systems. We narrowed our scope the same way.
- Not read in full: the lane files (HUNTING, ATTACK-CLASSES, WEB-PROTOCOL-AND-AUTH and others), the validators and schema.

From Strix (read: README, idor.md and broken_function_level_authorization.md heads, fix_verification.md head, counterevidence.md head, root_agent.md head, directory listings):
- Object-level and function-level access classes, identifier forms, hidden parameters, transport drift (REST vs GraphQL vs websocket), gateway header trust.
- Orchestrator that does not attack itself but splits scope into parallel agents and keeps one shared threat model that sub-agents amend.
- Closure discipline: "ruled out" needs a named control that runs on the attacker's path.
- Fix verification: state the invariant, coverage inventory of siblings, quote the enforcing line, keep the legitimate flow passing.
- Not read in full: the other vulnerability files (JWT, SSRF, race conditions and more), framework and cloud skills, the Python runtime and tools. Not run.
- Caution: Strix is built to attack targets. Point it only at the owner's own app. It needs Docker and a paid or key-based LLM; that conflicts with the "free tools only" rule unless the owner has a free model route. Not adopted as a dependency.

From Open Code Review (read: README sections on what it is, benchmark claims and commands):
- Idea to take: pair the agent with hard, deterministic constraints so review does not skip files. We apply it as a rule: the coverage ledger and the matrix script are deterministic; the agent fills in judgement.
- Usable as an extra review of the diff on each pull request (`ocr review --from main`), if the owner has a model provider configured. Not installed or run here. Its benchmark numbers are the project's own claims, not verified by us.
- It is general code review, not a security-specific tool. Treat its output as leads.

## Unverified

- No run of any of the three tools. The matrix script is our own and was tested only on a toy local app.
- Licence texts were read from the LICENSE files at those commits; third-party notices inside each repo were not audited.
- Version and benchmark claims come from each project's README.
