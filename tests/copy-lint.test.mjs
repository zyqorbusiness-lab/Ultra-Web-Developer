import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LINT = join(ROOT, 'skills/taste-skill/scripts/copy-lint.mjs');
const run = (body) => { const d = mkdtempSync(join(tmpdir(), 'copy-')); writeFileSync(join(d, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>t</title></head><body>${body}</body></html>`); return spawnSync(process.execPath, [LINT, d], { encoding: 'utf8' }); };
const steps = (n) => Array.from({ length: n }, (_, i) => `<p>0${i + 1}</p>`).join('');

test('copy-numbered: a numeral inside a list row is list numbering, not a numbered step', () => {
  const inRows = run('<ul>' + [1, 2, 3, 4, 5, 6].map((n) => `<li><span>0${n}</span> Project row</li>`).join('') + '</ul>');
  assert.doesNotMatch(inRows.stdout, /copy-numbered/, inRows.stdout);
  // the rule still fires on real numbered steps, which are not list rows
  const standalone = run(steps(6));
  assert.match(standalone.stdout, /copy-numbered/, standalone.stdout);
  // and on a run of five rows plus a real step, the step alone is under the threshold of six
  assert.doesNotMatch(run('<ul>' + [1, 2, 3, 4, 5].map((n) => `<li>0${n} row</li>`).join('') + '</ul>' + steps(1)).stdout, /copy-numbered/);
});

test('copy-stat-strip: a list row\'s own number is not a figure in a strip', () => {
  // the humdinger beat build: an ordered list of steps whose numbers are set in their own element
  const stepsList = '<ol class="steps">' + ['Kick', 'Snare + hat', 'Bass', 'Lead'].map((t, i) => `<li><b>${i + 1}</b> ${t}.</li>`).join('') + '</ol>';
  assert.doesNotMatch(run(stepsList).stdout, /copy-stat-strip/, run(stepsList).stdout);
  // a real strip of figures still fires: bare figures outside a list row
  const strip = '<div><p>98%</p><p>4.9/5</p><p>12k</p></div>';
  assert.match(run(strip).stdout, /copy-stat-strip/, run(strip).stdout);
});

test('copy-numbered: a numbered section wearing list markup is still counted (N24)', () => {
  // a row that holds a heading is a section, not list numbering
  const headed = run('<ol>' + [1, 2, 3, 4, 5, 6].map((n) => `<li><h2>Chapter ${n}</h2><span>0${n}</span></li>`).join('') + '</ol>');
  assert.match(headed.stdout, /copy-numbered/, headed.stdout);
  // a row that runs long is not plain numbering either
  const long = 'A project row with a long description that runs well past the short-row limit the rule allows for plain list numbering, so this row is not simple numbering any more.';
  assert.match(run('<ul>' + [1, 2, 3, 4, 5, 6].map((n) => `<li><span>0${n}</span> ${long}</li>`).join('') + '</ul>').stdout, /copy-numbered/);
});

test('R-09: the em dash rule has one owner, and it reads headings too', () => {
  // tier-check used to flag an em dash as well, so whichever checker ran first decided what the page got. It defers now, and
  // this reads every block rather than the >=5-word prose window, so a short heading cannot slip past the only owner.
  const heading = run('<h2>Fast — quiet</h2>');
  assert.match(heading.stdout, /copy-em-dash/, heading.stdout);
  const body = run('<p>We built it — then rebuilt it, because the first version was slow on a phone with a warm battery.</p>');
  assert.match(body.stdout, /copy-em-dash/, body.stdout);
  const clean = run('<h2>Fast, quiet</h2>');
  assert.doesNotMatch(clean.stdout, /copy-em-dash/, clean.stdout);
});

test('R-370: the tab title and the meta description are read, not only described in the header', () => {
  // The header has always said the <title> and the meta description are copy a visitor reads. The punctuation rule read only
  // the page blocks, so an em dash in a tab title or a description shipped unflagged.
  const title = run('<title>Fast — quiet</title>');
  assert.match(title.stdout, /copy-em-dash/, title.stdout);
  const meta = run('<meta name="description" content="Fast — quiet, built to last">');
  assert.match(meta.stdout, /copy-em-dash/, meta.stdout);
  const clean = run('<title>Fast, quiet</title><meta name="description" content="Built to last.">');
  assert.doesNotMatch(clean.stdout, /copy-em-dash/, clean.stdout);
});
