---
name: pre-launch-checks
description: Run the checks that catch expensive launch mistakes before a site or app goes live. Load and speed test, leaked secrets in git history, files that Google can already see (open folders, .env, .sql), a legal-risk pass, and a code-structure pass. Each check has a command or a question, a pass line, and a fix.
when_to_use: "is my site ready to launch", "test before launch", "check for leaked keys", "will my site survive traffic", "legal checklist before launch", before handing a site to a client, right after web-security and before the final deploy
license: MIT
version: 1.0.0
---

Boundary: this skill is the final launch gate. It points at web-security and backend-security-gate for the fixes; it does not restate them.

# Pre-launch checks

Run these after the build is finished and before the final deploy. They sit after `web-security` (which builds security in) and `performance-desktop-max-and-mobile` (which builds speed in). This skill is the last gate: it tries to break the finished site the way a stranger, a traffic spike or a search engine would.

Only test sites and servers you own. Load testing someone else's server is an attack, not a test.

Source: reels the owner shared on 8 Dec 2026 (credits in `CREDITS.md`) gave the checklist. Sections 2 to 4 were run on 8 Dec 2026 on a repo demo; results are in each section.

## Launch gate: defensive checks only (house rule, corrected 8 Dec 2026)

Before ANY launch of the owner's website or app, the agent runs the defensive checks below and writes one line per check in the launch report: ran (with the result) or not run (with the reason). No check is skipped silently, and "not run" never counts as "passed".

Defensive only: source and config review, expected-access regression tests on fixtures, dependency and secret checks, manual triage, remediation verification. No autonomous offensive runs (no automated pentest agents, exploit attempts or fuzzing) on any app, including the owner's own staging. Strix and similar autonomous pentest tools are not part of the gate.

| # | Check | How | Status rule |
|---|---|---|---|
| 1 | `web-security` scanner (static source and config, headers in config files, secrets) | `node skills/web-security/check.mjs <folder>` | always run; any HIGH blocks launch. Pointing it at a live URL only reads response headers. |
| 2 | Secrets and dependencies | gitleaks on git history, `npm audit` (section 1 below) | always run |
| 3 | `backend-security-gate` (apps with logins, an API or user data) | source and config review per that skill, then `authz-matrix.mjs` on a local copy with dummy data (loopback only), manual triage of each finding, fix, regression test | always run for such apps |
| 4 | Exposed files, Lighthouse, local load test, legal pass (sections 2 to 5 below) | commands below | run; the load test (autocannon) runs only on a local build, never on a live site |
| 5 | Hardening (long text, form errors, empty states, right-to-left readiness, script-gated content), static | `node skills/pre-launch-checks/scripts/harden-check.mjs <folder>` | always run on sites with text or forms; any FAIL blocks launch, WARN is listed in the report. It reads code only: also resize to 320 px, zoom to 200%, paste a 200-character name and test one right-to-left language in the browser |

Rules for the gate
- Do not trust any tool fully. The server must check on every request that this user may access that data. A clean run means the listed checks passed on that date and commit, not "unhackable".
- If a check finds a problem: stop, fix, add a test that failed before and passes after, rerun that check.
- Status as of 8 Dec 2026: the gate has not been run on a real app; only `authz-matrix.mjs` was run against a toy local server. Do not report "gate passed" unless each line above has a recorded result.

## Order

The gate table above lists every check; this is the order to run them, cheapest and worst-if-missed first:

1. Gate checks 1 to 3: `web-security` scanner, secrets and dependencies (section 1), `backend-security-gate` where the site has logins or an API.
2. Exposed files (section 2).
3. Hardening (gate check 5).
4. Speed on a weak phone (section 3).
5. Local load test (section 4).
6. Legal pass (section 5).

Stop at the first failure, fix it, rerun that check, then continue. Every check still gets its line in the launch report.

## 1. Secrets in git history

A key deleted from the latest commit is still in history. Scan all of history, not just the working folder.

```
gitleaks git -v
```

`gitleaks git` scans the commit history of the current repo. For a folder that is not a repo use `gitleaks dir -v <path>`.

- Pass: no findings.
- Fail: any finding. First rotate the key at the provider (the old one is burned the moment it was pushed). Then remove it from the code, move it to an environment variable, and add the file to `.gitignore`. Rewriting history is optional once the key is dead, and never force-push a shared branch without telling everyone who uses it.
- Reel example: a live payment key committed in an early commit and "fixed" in a later one. Still found.

## 2. Exposed files (deterministic check first)

Run on the local or preview build, before deploy.

```
for p in /.env /.git/config /backup/ /dump.sql; do printf '%s %s\n' $p $(curl -s -o /dev/null -w '%{http_code}' http://localhost:PORT$p); done
git ls-files | grep -E '\.(env|sql|bak|log)$'
```

- Pass: every path returns 404 or 403, and `git ls-files | grep` prints nothing.
- Run 8 Dec 2026 on the motion-and-scroll-storytelling demo served by `python3 -m http.server`: `/.env 404`, `/.git/config 404`, `/backup/ 404`, `/dump.sql 404`, `/index.html 200`; the repo's `git ls-files` grep printed nothing.
- Fix: turn off directory listing, keep backups out of the web root, block dotfiles at the server, rotate any key that was ever in a deployed file.
- Post-launch note: search engines only show what they have indexed, so a new site shows nothing yet. After launch, also try `site:your-domain intitle:"index of"`, `site:your-domain ext:env`, `ext:sql`, `ext:log`, `ext:bak`.

## 3. Speed on a weak phone

```
npx lighthouse <url> --form-factor=mobile --throttling-method=simulate --only-categories=performance --output=json --output-path=./lh.json
```

Mobile mode applies simulated slow network and CPU. Read the performance score, LCP and CLS.

- Where: run it on the preview deployment (for example the Vercel preview URL) before launch, then once on production. Localhost hides network cost.
- Pass line: the numbers in `performance-desktop-max-and-mobile` (LCP 2.5 s for NORMAL and ADVANCED, 3.0 s for PREMIUM; CLS 0.1; INP 200 ms), and report the real score, not a target.
- Run 8 Dec 2026 (Lighthouse 13.7.0, one run, localhost, headless Chromium, the motion-and-scroll-storytelling demo): performance 99, LCP 2.1 s, CLS 0. Localhost, so it proves the page is light, not that the host is fast.
- Any number you report to a client is the median of 3 runs; one run varies.
- Fix order: oversized images and video first, then render-blocking scripts, then fonts.

## 4. Load

```
npx autocannon -c 100 -d 10 <local build url>
```

100 connections for 10 seconds. Read requests per second, latency, and any non-2xx or timeout count.

- Local build only (or your own staging). Never a live site, and never someone else's server.
- Pass: zero errors and zero timeouts at your expected launch-day traffic.
- Run 8 Dec 2026 on the motion-and-scroll-storytelling demo, two servers. `python3 -m http.server` (single-threaded dev server): 51k requests, 42 timeouts, p99 6.4 s, so do not load-test with it. `npx serve` 14.2.8 on a 1-CPU sandbox: 34k requests in 10 s, no errors or timeouts, median 27 ms, p99 80 ms. This is a static page on the same machine; it says nothing about your host or any API route.
- Fail fix: cache pages, serve static files from a CDN, check any API route that hits a database on every request.

## 5. Legal pass

Four build-side habits. They are not legal advice; check with a lawyer before relying on them and put open questions in the handover notes.

| Area | What to do in the build | Source |
|---|---|---|
| India, DPDP Act 2023 | a "child" is under 18 (section 2(f)). Before processing a child's personal data, get verifiable consent of a parent or lawful guardian (section 9(1)); no tracking, behavioural monitoring or targeted ads aimed at children (section 9(3)); the Act lets the government exempt some uses (section 9(4)). If you collect personal data, ask age at sign-up and add a parental-consent path. The "prescribed manner" is set in rules, which were not read | Act text read 8 Dec 2026: https://www.meity.gov.in/static/uploads/2024/02/Digital-Personal-Data-Protection-Act-2023-1.pdf ; section numbers 2(f), 9(1), 9(3), 9(4) re-checked against the e-Gazette text 9 Dec 2026: https://egazette.gov.in/WriteReadData/2023/248045.pdf |
| EU, GDPR and fonts | self-host font files instead of loading them from Google's servers. Commonly advised after LG Muenchen I, 20 Jan 2022, 3 O 17493/20 (first instance): it held that passing a visitor's dynamic IP to Google via Google Fonts without consent infringed personality rights, and awarded EUR 100 and an injunction. It is one court's ruling, not a rule for every site | ruling read 8 Dec 2026, docket and date re-checked on the same page 9 Dec 2026: https://www.gesetze-bayern.de/Content/Document/Y-300-Z-BECKRS-B-2022-N-612 |
| California, session replay | no session-replay or form-capture tool without a consent banner, or leave it out. Unverified here, no source read | none |
| USA, CAN-SPAM | an unsubscribe link in every marketing email, honoured promptly. Unverified here, no source read | none |

## Report format

After running, write one line per check: pass or fail, the number measured, and the fix applied. Keep it in the handover notes so the next person can rerun the same commands.
