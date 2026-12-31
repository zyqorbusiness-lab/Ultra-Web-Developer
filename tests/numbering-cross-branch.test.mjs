// R-405: a branch could take a number another branch was already holding, and nothing noticed until the merge - the
// register is checked for duplicates inside one tree, which is the one place a collision cannot be seen. This reads the
// numbers every open pull request holds, over the API, and fails on the branch that causes the collision instead of at
// the merge that discovers it.
//
// Two rules make this check honest rather than merely present:
//   - It degrades loudly. No token, no network, an API error, a rate limit - the check still passes on main alone and
//     says so on the verdict line, with the actual reason. A silent fallback here would be the worst possible place for
//     one: this test exists to see what a single branch cannot.
//   - A network failure never fails the gate by itself. Only a real collision fails. A gate that goes red because GitHub
//     was slow teaches people to retry a red gate, and a retried red gate is a number nobody can trust.
//
// The second test drives the same functions against a local server rather than a stub, so the fixture exercises the
// fetch, the status check and the raw-content read that the real run uses.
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

// Every open PR except this one, with the numbers it claims beyond main. Throws on any network or API problem; the
// caller turns that into the verdict line rather than into a failure.
export async function otherPrClaims({ base, repo = REPO, token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '' } = {}) {
  const apiBase = base || process.env.NUMBERING_API_BASE || 'https://api.github.com';
  const auth = token ? { authorization: `Bearer ${token}` } : {};
  const get = async (path, accept) => {
    const res = await fetch(`${apiBase}${path}`, { headers: { accept, ...auth }, signal: AbortSignal.timeout(FETCH_MS) });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${path}`);
    return res.text();
  };
  // A file absent on an old branch is not a network failure: PR 76 predates docs/ISSUE-REGISTER.md, and treating that
  // 404 as "the list is unavailable" switched the whole check off for every branch. Absent means that branch claims
  // nothing from that file; it is counted and named on the verdict line rather than swallowed.
  const absent = [];
  const raw = async (sha, path) => {
    try {
      return await get(`/repos/${repo}/contents/${path}?ref=${sha}`, 'application/vnd.github.raw');
    } catch (err) {
      if (!/^404 /.test(err.message)) throw err;
      absent.push(`${path}@${sha.slice(0, 7)}`);
      return '';
    }
  };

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
  const list = JSON.parse(await get(`/repos/${repo}/pulls?state=open&per_page=100`, 'application/vnd.github+json'));
  const main = claims(fromMain('CHANGELOG.md'), fromMain('docs/ISSUE-REGISTER.md'));
  const out = [];
  for (const pr of list) {
    if (head && pr.head.sha === head) continue;
    if (ref && pr.head.ref === ref) continue;
    if (isAncestor(pr.head.sha)) continue;
    const held = claims(await raw(pr.head.sha, 'CHANGELOG.md'), await raw(pr.head.sha, 'docs/ISSUE-REGISTER.md'));
    out.push({ number: pr.number, ref: pr.head.ref, A: minus(held.A, main.A), R: minus(held.R, main.R) });
  }
  return { prs: out, absent };
}

// The check itself: returns the collisions as sentences, plus how many PRs it could see. `unavailable` is the loud
// degradation, never an exception.
export async function crossBranch({ base, repo, token } = {}) {
  const mine = claims(readLocal('CHANGELOG.md'), readLocal('docs/ISSUE-REGISTER.md'));
  const main = claims(fromMain('CHANGELOG.md'), fromMain('docs/ISSUE-REGISTER.md'));
  const myNew = { A: minus(mine.A, main.A), R: minus(mine.R, main.R) };
  let others;
  let absent = [];
  try {
    ({ prs: others, absent } = await otherPrClaims({ base, repo, token }));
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
  return { others: others.length, myNew, collisions, absent };
}

test('no number this branch claims is held by another open pull request', async () => {
  const r = await crossBranch();
  if (r.unavailable) {
    // Degrade, loudly, on the verdict line. Not a failure: the network is not this check's subject.
    console.log(`numbering: main only, PR list unavailable - ${r.unavailable}`);
    return;
  }
  console.log(`numbering: checked ${r.others} other open pull request(s) against main; this branch claims ${r.myNew.A.size} new A-number(s) and ${r.myNew.R.size} new R-number(s)${r.absent.length ? `; ${r.absent.length} file(s) absent on older branches and read as no claim (${r.absent.join(', ')})` : ''}`);
  assert.deepEqual(r.collisions, [], `number collisions with open pull requests:\n  ${r.collisions.join('\n  ')}\nrenumber this branch above them, or land the other branch first`);
});

test('the same path against a local server reports a collision and names the PR', async () => {
  // A real HTTP server, not a stubbed fetch: the list call, the raw content call and the status check all run.
  const mainCl = fromMain('CHANGELOG.md');
  const mainReg = fromMain('docs/ISSUE-REGISTER.md');
  // The number this tree claims and main does not: the fixture PR has to hold that same number for a collision to exist,
  // which is exactly the shape of the real defect - two branches taking one number off the same base.
  const mine = claims(readLocal('CHANGELOG.md'), readLocal('docs/ISSUE-REGISTER.md'));
  const main = claims(mainCl, mainReg);
  const myA = [...minus(mine.A, main.A)][0];
  assert.ok(myA, 'this branch must claim at least one A-number beyond main for this fixture to mean anything');
  const server = createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (url.pathname.endsWith('/pulls')) {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify([{ number: 9001, head: { ref: 'fixture/other', sha: 'f'.repeat(40) } }]));
      return;
    }
    if (url.pathname.includes('/contents/CHANGELOG.md')) {
      res.writeHead(200, { 'content-type': 'text/plain' });
      res.end(`${mainCl}\n- A${myA} fixture: the same number this tree claims, held by another branch\n`);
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
    assert.equal(r.others, 1);
    assert.deepEqual(r.collisions, [`A${myA} is also held by PR 9001 (fixture/other)`]);
  } finally {
    await new Promise((r) => server.close(r));
  }
});
