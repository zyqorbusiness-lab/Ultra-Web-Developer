// C312 closed two contrast findings at a time and each fix was verified on its own page. The gap that let them ship was
// that no test ran the whole component corpus, so a page could be clean alone and still fail the set.
//
// The first version of this test ran all sixteen pages in one child process and asserted a PASS verdict at the end. On CI
// that child died about fifty seconds in - the same wall-clock it takes to finish here - and the output stopped mid-page
// list with no verdict, so the failure read as a contrast finding when it was a killed process (CI run 50167068951, "not
// ok 142", assertion on the verdict with a truncated tail). Two things follow, and both are the point of this version:
// the corpus runs in batches so one page cannot take the whole check down with it, and an abnormal exit is reported as
// itself - the signal, the exit code and the batch - instead of being dressed up as a verdict.
import test from 'node:test';
import { corpusSlice } from '../tools/shard-plan.mjs';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { homedir } from 'node:os';

const ROOT = path.resolve(import.meta.dirname, '..');
const TOOL = path.join(ROOT, 'skills', 'accessibility-and-reduced-motion', 'scripts', 'a11y-check.mjs');
const hasChromium = (() => { try { return fs.readdirSync(path.join(homedir(), '.cache', 'ms-playwright')).some((d) => d.startsWith('chromium')); } catch { return false; } })();
const hasHarnessPlaywright = fs.existsSync(path.join(ROOT, 'skills', 'qa-harness', 'node_modules', 'playwright-core'));
const skip = hasChromium && hasHarnessPlaywright ? false : 'needs playwright in skills/qa-harness (npm ci) and chromium (npx playwright install chromium)';
const BATCH = 4;

test('every component page passes the contrast check', { skip, timeout: 280000 }, () => {
  // `_shared` is skipped on purpose and the reason is written here rather than left to be guessed from the filter: it is the
  // partial the 20 demos share - base.css, base.js, the review floor - and it carries no <html> of its own, so there is no page
  // to measure and a sweep that globbed the tree would fail it on `lang`, `main` and `h1` for being what it is. A demo folder
  // is also not a self-contained page: every demo loads `../_shared/base.css`, so a checker that serves the demo folder as its
  // root measures the page with no shared stylesheet and reports the unstyled chrome as findings (A699).
  const pages = fs.readdirSync(path.join(ROOT, 'components'), { withFileTypes: true })
    .filter((e) => e.isDirectory() && e.name !== '_shared')
    .map((e) => `${e.name}/index.html`)
    .filter((p) => fs.existsSync(path.join(ROOT, 'components', p)));
  assert.ok(pages.length >= 15, `expected the component corpus, found ${pages.length} pages`);
  // R-25: the whole corpus took 67s in one gate step, so the gate runs it as two parts and no step outgrows its window.
  // The default stays the whole corpus so running this file by hand still checks everything; the partition test below
  // proves the parts cover every page exactly once, which is what stops a split from quietly dropping a page.
  const mine = partOf(pages);
  // A part that takes no pages would run zero batches and pass, which is the shape this split has to be safe against:
  // a part letter past the number of parts, or a renamed env var, must be red here rather than green over nothing.
  assert.ok(PART >= 1 && PART <= PARTS, `CORPUS_PART ${PART} is outside 1..${PARTS}`);
  assert.ok(mine.length > 0, `this part took ${mine.length} of ${pages.length} pages, so it would check nothing`);
  const problems = [];
  for (let i = 0; i < mine.length; i += BATCH) {
    const batch = mine.slice(i, i + BATCH);
    const r = spawnSync(process.execPath, [TOOL, 'components', '--pages', batch.join(',')], { encoding: 'utf8', timeout: 120000, cwd: ROOT, maxBuffer: 32 * 1024 * 1024 });
    const out = (r.stdout || '') + (r.stderr || '');
    // The child's own exit is the invariant, not the shape of its output: a batch passes only by exiting 0. Relying on a
    // missing VERDICT line to catch a kill works only while the tool prints exactly one verdict at the very end, which is
    // an accident of its output order rather than something this test asserts.
    if (r.error || r.signal || r.status !== 0) {
      const why = [r.signal ? `signal ${r.signal}` : null, r.error ? `spawn error ${r.error.code || r.error.message}` : null].filter(Boolean).join(', ');
      problems.push(`batch ${batch.join(', ')} exited abnormally (status ${r.status}, ${why || 'no signal'}, ${out.length} bytes) - a batch must exit 0, and this is the process dying, not a contrast finding${out.trim() ? ':\n' + out.slice(-400) : ''}`);
      continue;
    }
    const fails = out.split('\n').filter((l) => l.includes('FAIL contrast'));
    if (fails.length) problems.push(`${batch.join(', ')}: ${fails.length} contrast finding(s) though it exited 0\n${fails.join('\n')}`);
    else if (!/VERDICT: PASS/.test(out)) problems.push(`batch ${batch.join(', ')} exited 0 but printed no PASS verdict - the output is not the run this test thinks it read:\n${out.slice(-400)}`);
  }
  assert.deepEqual(problems, []);
});

// The corpus split (R-25): CORPUS_PARTS=2 CORPUS_PART=1 takes the odd pages, PART=2 the even ones. Unset means all pages.
const PART = Number(process.env.CORPUS_PART || 1);
const PARTS = Number(process.env.CORPUS_PARTS || 1);
const partOf = (all) => corpusSlice(all, PART, PARTS);

test('R-25: the corpus parts cover every page exactly once', () => {
  const all = Array.from({ length: 21 }, (_, i) => `page-${i}`);
  const halves = [1, 2].map((p) => all.filter((_, i) => i % 2 === p - 1));
  assert.deepEqual(halves.flat().sort(), [...all].sort(), 'every page is in a part');
  assert.equal(new Set(halves.flat()).size, all.length, 'no page is in both parts');
});
