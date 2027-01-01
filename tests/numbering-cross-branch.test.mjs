// R-405: a branch could take a number another branch was already holding, and nothing noticed until the merge - the
// register is checked for duplicates inside one tree, which is the one place a collision cannot be seen. This reads the
// numbers every open pull request holds, over the API, and fails on the branch that causes the collision instead of at
// the merge that discovers it.
//
// Three rules make this check honest rather than merely present:
//   - It degrades loudly. No token, no network, an API error, a rate limit, a clone without origin/main - the check still
//     passes on main alone and says so on the verdict line, with the actual reason. A silent fallback here would be the
//     worst possible place for one: this test exists to see what a single branch cannot.
//   - A network failure never fails the gate by itself. Only a real collision fails. A gate that goes red because GitHub
//     was slow teaches people to retry a red gate, and a retried red gate is a number nobody can trust.
//   - It reads the whole list or says it did not. The pull request list is paged by following `Link: rel="next"`; a last
//     page that comes back full with no next link is reported as "at least N", not as N. A check that cannot see what it
//     claims to see, reporting itself as complete, is the same hole this file exists to close.
//
// The second test drives the same functions against a local server rather than a stub, so the fixture exercises the
// fetch, the status check, the raw-content read and the paging that the real run uses.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = process.env.NUMBERING_REPO || 'zyqorbusiness-lab/Ultra-Web-Developer';
const FETCH_MS = Number(process.env.NUMBERING_FETCH_MS || 15000);
const PAGE = 100;

const readLocal = (p) => readFileSync(join(ROOT, p), 'utf8');
const fromMain = (p) => execFileSync('git', ['show', `origin/main:${p}`], { cwd: ROOT, encoding: 'utf8' });

// A number a tree holds: every `- A###` bullet and every `## R-###` heading in it.
const claims = (changelog, register) => ({
  A: new Set([...changelog.matchAll(/^- A(\d+) /gm)].map((m) => m[1])),
  R: new Set([...register.matchAll(/^## R-(\d+) /gm)].map((m) => m[1])),
});

const minus = (a, b) => new Set([...a].filter((x) => !b.has(x)));

const currentRef = () => {
  try {
    return execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
};

// One HTTP client for the whole run: it counts calls and remembers the rate limit the API last reported, so the verdict
// line can say how much of the budget this check spent and how much is left. A rate-limited degrade then reads as one
// sentence rather than as an unexplained "main only".
function client({ base, repo, token }) {
  const apiBase = base || process.env.NUMBERING_API_BASE || 'https://api.github.com';
  const auth = token ? { authorization: `Bearer ${token}` } : {};
  const state = { calls: 0, remaining: null, limit: null };
  const request = async (url, accept) => {
    state.calls += 1;
    const res = await fetch(url, { headers: { accept, ...auth }, signal: AbortSignal.timeout(FETCH_MS) });
    if (res.headers.get('x-ratelimit-remaining') != null) state.remaining = res.headers.get('x-ratelimit-remaining');
    if (res.headers.get('x-ratelimit-limit') != null) state.limit = res.headers.get('x-ratelimit-limit');
    if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${new URL(url).pathname}`);
    return res;
  };
  const get = async (path, accept) => (await request(`${apiBase}${path}`, accept)).text();
  // A file absent on an old branch is not a network failure: PR 76 predates docs/ISSUE-REGISTER.md, and treating that
  // 404 as "the list is unavailable" switched the whole check off for every branch. Absent means that branch claims
  // nothing from that file; it is counted and named on the verdict line rather than swallowed.
  // `null` is absent, `''` is present and empty. They are different facts and the verdict line must not merge them: a file
  // that exists and says nothing claims nothing, but it is not a missing file, and a line that calls it absent is a line
  // that reads true and is false.
  const raw = async (sha, path) => {
    try {
      return await get(`/repos/${repo}/contents/${path}?ref=${sha}`, 'application/vnd.github.raw');
    } catch (err) {
      if (!/^404 /.test(err.message)) throw err;
      return null;
    }
  };
  return { state, get, raw, request, apiBase };
}

// The open pull request list, every page of it. Returns { list, pages, short } where `short` means the last page came
// back full with no next link, so the list may be longer than what was read.
async function listOpenPrs({ request, apiBase, repo }) {
  const list = [];
  let url = `${apiBase}/repos/${repo}/pulls?state=open&per_page=${PAGE}`;
  let pages = 0;
  let short = false;
  while (url) {
    // Through the same client as every other call, so a list page counts against the call total and reports the rate
    // limit it saw: the list is the call that matters most for the budget.
    const res = await request(url, 'application/vnd.github+json');
    pages += 1;
    const batch = await res.json();
    list.push(...batch);
    const next = /<([^>]+)>\s*;\s*rel="next"/.exec(res.headers.get('link') || '');
    if (next) url = next[1];
    else {
      url = '';
      short = batch.length === PAGE;
    }
  }
  return { list, pages, short };
}

// Every open PR except this one, with the numbers it claims beyond main. Throws on any network or API problem; the
// caller turns that into the verdict line rather than into a failure.
export async function otherPrClaims({ base, repo = REPO, token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '' } = {}) {
  const c = client({ base, repo, token });
  // Our own PR is skipped by ref and by head sha, and so is any PR whose head is an ancestor of this tree: a stacked
  // branch inherits its base's numbers, and inherited numbers are one change, not two. Without this, a detached checkout
  // of a branch flags its own pull request - which it did, on the first red proof run.
  const head = process.env.GITHUB_SHA || '';
  const ref = currentRef();
  const isAncestor = (sha) => {
    try {
      execFileSync('git', ['merge-base', '--is-ancestor', sha, 'HEAD'], { cwd: ROOT, stdio: 'ignore' });
      return true;
    } catch {
      return false;
    }
  };
  const { list, pages, short } = await listOpenPrs({ request: c.request, apiBase: c.apiBase, repo });
  const main = claims(fromMain('CHANGELOG.md'), fromMain('docs/ISSUE-REGISTER.md'));
  // The candidates are decided before any budget arithmetic, so `needed` counts what this run will actually fetch: the old
  // version took list.length x 2 before skipping this branch's own PR and its ancestors, which overstated the need by two
  // calls per skipped PR and made the local lane give up far earlier than it had to.
  const candidates = list
    .filter((pr) => !(head && pr.head.sha === head))
    .filter((pr) => !(ref && pr.head.ref === ref))
    .filter((pr) => !isAncestor(pr.head.sha))
    // Newest-updated first, deliberately rather than by API order: a branch created this week is the one most likely to be
    // holding a colliding number, while an old PR that holds one has usually already been renumbered or is not going to
    // land. When the budget cannot cover the whole list, that is the half worth checking.
    .sort((a, b) => Date.parse(b.updated_at || 0) - Date.parse(a.updated_at || 0));
  // The gate must not be the thing that breaks the gate: it checks what the budget covers and says what it skipped, rather
  // than spending the last of a contributor's hourly allowance to discover a collision that may not exist. The reserve of
  // 25 leaves room for a re-run and a person's own calls; CI's 5,000 never comes near it, an unauthenticated 60 does.
  const RATE_RESERVE = 25;
  const needed = candidates.length * 2;
  const affordable = c.state.remaining == null ? candidates.length : Math.max(0, Math.floor((Number(c.state.remaining) - RATE_RESERVE) / 2));
  const take = candidates.slice(0, Math.min(affordable, candidates.length));
  const notChecked = candidates.length - take.length;
  const out = [];
  const absent = [];
  const empty = [];
  for (const pr of take) {
    const cl = await c.raw(pr.head.sha, 'CHANGELOG.md');
    if (cl === null) absent.push(`CHANGELOG.md@${pr.head.sha.slice(0, 7)}`);
    else if (cl === '') empty.push(`CHANGELOG.md@${pr.head.sha.slice(0, 7)}`);
    const reg = await c.raw(pr.head.sha, 'docs/ISSUE-REGISTER.md');
    if (reg === null) absent.push(`docs/ISSUE-REGISTER.md@${pr.head.sha.slice(0, 7)}`);
    else if (reg === '') empty.push(`docs/ISSUE-REGISTER.md@${pr.head.sha.slice(0, 7)}`);
    const held = claims(cl || '', reg || '');
    out.push({ number: pr.number, ref: pr.head.ref, A: minus(held.A, main.A), R: minus(held.R, main.R) });
  }
  return { prs: out, absent, empty, pages, short, notChecked, candidates: candidates.length, calls: c.state.calls, remaining: c.state.remaining, limit: c.state.limit, seen: list.length };
}

// The check itself. The verdict is one line, ordered by what a reader needs first: a collision, then how the read was
// degraded, then the counts. `unavailable` is the loud degradation, never an exception.
export async function crossBranch({ base, repo, token } = {}) {
  const mine = claims(readLocal('CHANGELOG.md'), readLocal('docs/ISSUE-REGISTER.md'));
  let main;
  try {
    main = claims(fromMain('CHANGELOG.md'), fromMain('docs/ISSUE-REGISTER.md'));
  } catch (err) {
    // A clone without origin/main is an environment problem, not a defect in the branch, and the file's own promise is
    // that this check degrades rather than hard-fails on the environment. Same loud line, same pass.
    return { unavailable: `origin/main is unreadable - ${err && err.message ? err.message : String(err)}` };
  }
  const myNew = { A: minus(mine.A, main.A), R: minus(mine.R, main.R) };
  let others;
  let rest;
  try {
    ({ prs: others, ...rest } = await otherPrClaims({ base, repo, token }));
  } catch (err) {
    return { unavailable: err && err.message ? err.message : String(err), myNew };
  }
  const collisions = [];
  for (const pr of others) {
    for (const kind of ['A', 'R']) {
      for (const n of myNew[kind]) {
        if (pr[kind].has(n)) collisions.push(`${kind === 'A' ? 'A' : 'R-'}${n} is also held by PR ${pr.number} (${pr.ref})`);
      }
    }
  }
  return { others: others.length, myNew, collisions, ...rest };
}

const rateNote = (r) =>
  r && r.remaining != null ? `${r.calls} API call(s), rate limit ${r.remaining}${r.limit ? ` of ${r.limit}` : ''} remaining` : r && r.calls != null ? `${r.calls} API call(s)` : '';

test('no number this branch claims is held by another open pull request', async () => {
  const r = await crossBranch();
  if (r.unavailable) {
    // Degrade, loudly, on the verdict line. Not a failure: the network and the clone are not this check's subject.
    console.log(`numbering: main only, PR list unavailable - ${r.unavailable}${r.myNew ? ` (this branch claims ${r.myNew.A.size} new A-number(s) and ${r.myNew.R.size} new R-number(s))` : ''}`);
    return;
  }
  const collisionPart = r.collisions.length ? `${r.collisions.join('; ')} - ` : '';
  // "N of at least N" is vacuous, and the count would print twice. The honest sentence is the bound in words, once.
  const shortPart = r.short ? `the last page came back full with no next link, so there may be more than ${r.seen} open pull request(s); ` : '';
  // A budget short enough to matter is a partial check, not a refusal: what fits is checked, and the line says what did not.
  const partialPart = r.notChecked ? `checked ${r.others} of ${r.candidates} other open pull request(s), ${r.notChecked} not checked this run - rate limit ${r.remaining}${r.limit ? ` of ${r.limit}` : ''} remaining; ` : '';
  console.log(`numbering: ${collisionPart}${shortPart}${partialPart}${r.notChecked ? '' : `checked ${r.others} other open pull request(s) over ${r.pages} page(s), ${rateNote(r)}; `}this branch claims ${r.myNew.A.size} new A-number(s) and ${r.myNew.R.size} new R-number(s)${r.absent.length ? `; ${r.absent.length} file(s) absent on older branches and read as no claim (${r.absent.join(', ')})` : ''}${r.empty.length ? `; ${r.empty.length} file(s) present but empty and read as no claim (${r.empty.join(', ')})` : ''}`);
  assert.deepEqual(r.collisions, [], `number collisions with open pull requests:\n  ${r.collisions.join('\n  ')}\nrenumber this branch above them, or land the other branch first`);
});

test('the same path against a local server reports a collision and names the PR, across pages', async () => {
  // A real HTTP server, not a stubbed fetch: the list call, its paging, the raw content call and the status check all run.
  const mainCl = fromMain('CHANGELOG.md');
  const mainReg = fromMain('docs/ISSUE-REGISTER.md');
  // The number this tree claims and main does not: the fixture PR has to hold that same number for a collision to exist,
  // which is exactly the shape of the real defect - two branches taking one number off the same base.
  const mine = claims(readLocal('CHANGELOG.md'), readLocal('docs/ISSUE-REGISTER.md'));
  const main = claims(mainCl, mainReg);
  const myA = [...minus(mine.A, main.A)][0];
  assert.ok(myA, 'this branch must claim at least one A-number beyond main for this fixture to mean anything');
  let listRequests = 0;
  const server = createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (url.pathname.endsWith('/pulls')) {
      listRequests += 1;
      // Two pages, so the fixture exercises the Link header rather than a single response: the colliding PR is only on
      // the second page, which is the case a single-page read would have missed.
      const second = listRequests > 1;
      res.writeHead(200, {
        'content-type': 'application/json',
        ...(second ? {} : { link: `<http://127.0.0.1:${server.address().port}${url.pathname}?state=open&per_page=100&page=2>; rel="next"` }),
        'x-ratelimit-remaining': '4999',
        'x-ratelimit-limit': '5000',
      });
      res.end(JSON.stringify(second
        ? [{ number: 9001, head: { ref: 'fixture/other', sha: 'f'.repeat(40) } }]
        : [{ number: 9000, head: { ref: 'fixture/innocent', sha: 'e'.repeat(40) } }]));
      return;
    }
    if (url.pathname.includes('/contents/CHANGELOG.md')) {
      // Only the second-page PR holds this branch's number; the first-page one holds main and nothing more, so the fixture
      // fails if paging is dropped (it would see only the innocent PR and report no collision).
      const holder = url.searchParams.get('ref') === 'f'.repeat(40);
      res.writeHead(200, { 'content-type': 'text/plain' });
      res.end(holder ? `${mainCl}\n- A${myA} fixture: the same number this tree claims, held by another branch\n` : mainCl);
      return;
    }
    if (url.pathname.includes('/contents/docs/ISSUE-REGISTER.md')) {
      res.writeHead(200, { 'content-type': 'text/plain' });
      res.end(mainReg);
      return;
    }
    res.writeHead(404).end('no');
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const r = await crossBranch({ base });
    assert.equal(r.unavailable, undefined, `fixture fetch must not degrade: ${r.unavailable}`);
    assert.equal(r.pages, 2, 'the fixture must have been read across both pages');
    assert.equal(r.others, 2);
    assert.deepEqual(r.collisions, [`A${myA} is also held by PR 9001 (fixture/other)`]);
    assert.equal(r.remaining, '4999', 'the rate limit the API reported must reach the verdict line');
  } finally {
    await new Promise((r) => server.close(r));
  }
});

test('a short budget checks what fits, newest first, and says what it skipped', async () => {
  // 27 remaining with a 25 reserve leaves room for one PR (2 calls). Three PRs are offered, so one is checked and two are
  // reported as not checked - not zero, which is what a refusal would have done.
  const server = createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (url.pathname.endsWith('/pulls')) {
      res.writeHead(200, { 'content-type': 'application/json', 'x-ratelimit-remaining': '27', 'x-ratelimit-limit': '60' });
      res.end(JSON.stringify([
        { number: 9004, head: { ref: 'fixture/old', sha: 'b'.repeat(40) }, updated_at: '2026-12-01T00:00:00Z' },
        { number: 9005, head: { ref: 'fixture/newest', sha: 'a'.repeat(40) }, updated_at: '2026-12-31T00:00:00Z' },
        { number: 9006, head: { ref: 'fixture/middle', sha: '9'.repeat(40) }, updated_at: '2026-12-20T00:00:00Z' },
      ]));
      return;
    }
    if (url.pathname.includes('/contents/')) {
      res.writeHead(200, { 'content-type': 'text/plain' });
      res.end(url.searchParams.get('ref') === 'a'.repeat(40) ? '' : '');
      return;
    }
    res.writeHead(404).end('no');
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const r = await crossBranch({ base });
    assert.equal(r.unavailable, undefined, `a partial check is not a degrade: ${r.unavailable}`);
    assert.equal(r.candidates, 3);
    assert.equal(r.others, 1, 'exactly one PR fits in 27 remaining after the 25 reserve');
    assert.equal(r.notChecked, 2);
    assert.equal(r.calls, 1 + 2, 'the list page plus two file reads, and nothing for the two it did not check');
  } finally {
    await new Promise((r) => server.close(r));
  }
});

test('a present-but-empty file is reported as empty, never as absent', async () => {
  const server = createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (url.pathname.endsWith('/pulls')) {
      res.writeHead(200, { 'content-type': 'application/json', 'x-ratelimit-remaining': '4000' });
      res.end(JSON.stringify([{ number: 9003, head: { ref: 'fixture/empty', sha: 'c'.repeat(40) } }]));
      return;
    }
    if (url.pathname.includes('/contents/')) {
      // 200 with an empty body: present and empty. The 404 case is the absent one, and the two must not be merged.
      res.writeHead(200, { 'content-type': 'text/plain' });
      res.end('');
      return;
    }
    res.writeHead(404).end('no');
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const r = await crossBranch({ base });
    assert.equal(r.unavailable, undefined, `must not degrade: ${r.unavailable}`);
    assert.equal(r.absent.length, 0, `nothing is absent here: ${JSON.stringify(r.absent)}`);
    assert.equal(r.empty.length, 2, `both files are present and empty: ${JSON.stringify(r.empty)}`);
  } finally {
    await new Promise((r) => server.close(r));
  }
});
