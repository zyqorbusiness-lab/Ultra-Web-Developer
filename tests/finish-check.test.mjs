// tools/finish-check.mjs lints the machine-checkable edge risks from docs/harden.md: all WARN, exit 0,
// one finding per rule on a dirty fixture, none on a clean one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const run = (dir) => spawnSync(process.execPath, ['tools/finish-check.mjs', dir, '--json'], { encoding: 'utf8' });

// A223: the two CSS rules read every block, so a page that overrides the declaration still reported the fault it removed.
// A declaration is judged at its last value per selector now; a later declaration inside an at-rule only applies at that
// condition, so it does not cancel the one before it.
test('clipped and truncated text are judged at the last declaration a selector makes', () => {
  const page = (css) => {
    const d = mkdtempSync(join(tmpdir(), 'finish-last-'));
    writeFileSync(join(d, 'index.html'), `<!doctype html><html><head><style>${css}</style></head><body><p>Text</p></body></html>`);
    return JSON.parse(run(d).stdout).results.map((x) => x.rule);
  };
  assert.ok(page('.card{height:120px;overflow:hidden;font-size:14px}').includes('finish-clipped-text'), 'a clipped block is still reported');
  assert.equal(page('.card{height:120px;overflow:hidden;font-size:14px}.card{height:auto}').includes('finish-clipped-text'), false, 'a height overridden to auto is clean');
  assert.ok(page('.name{overflow:hidden;text-overflow:ellipsis}').includes('finish-truncated-text'), 'an ellipsis is still reported');
  assert.equal(page('.name{overflow:hidden;text-overflow:ellipsis}.name{text-overflow:clip}').includes('finish-truncated-text'), false, 'an ellipsis overridden to clip is clean');
  assert.ok(page('.name{text-overflow:ellipsis}@media (max-width:640px){.name{text-overflow:clip}}').includes('finish-truncated-text'), 'a conditional override does not cancel the unconditional one');
});

test('finish-check flags one finding per rule on a dirty fixture and none on a clean one', () => {
  const bad = mkdtempSync(join(tmpdir(), 'finish-bad-'));
  writeFileSync(join(bad, 'index.html'), `<!doctype html><html><head><style>
.card{height:120px;overflow:hidden;font-size:14px}
.name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hero{height:100vh}
</style></head><body><img src="hero.jpg"><div class="hero">x</div></body></html>`);
  const r = run(bad);
  assert.equal(r.status, 0, r.stderr);
  const rules = JSON.parse(r.stdout).results.map((x) => x.rule).sort();
  assert.deepEqual(rules, ['finish-clipped-text', 'finish-img-dimensions', 'finish-truncated-text', 'finish-vh-fallback']);

  const clean = mkdtempSync(join(tmpdir(), 'finish-clean-'));
  writeFileSync(join(clean, 'index.html'), `<!doctype html><html><head><style>
.card{min-height:120px;font-size:14px}
.hero{height:100vh;height:100svh}
</style></head><body><img src="hero.jpg" width="1200" height="630" alt="hero"></body></html>`);
  const r2 = run(clean);
  assert.equal(r2.status, 0, r2.stderr);
  assert.deepEqual(JSON.parse(r2.stdout).results, []);
});

test('finish-vh-fallback skips full-viewport fixed layers and honours the m.html twin', () => {
  const fixed = mkdtempSync(join(tmpdir(), 'finish-vhfixed-'));
  writeFileSync(join(fixed, 'index.html'), `<!doctype html><html><head><style>
#gl{position:fixed;inset:0;height:100vh}
</style></head><body><canvas id="gl"></canvas></body></html>`);
  const r1 = run(fixed);
  assert.equal(r1.status, 0, r1.stderr);
  assert.deepEqual(JSON.parse(r1.stdout).results.filter((x) => x.rule === 'finish-vh-fallback'), []);

  // twin carries the modern unit: no warn
  const twinOk = mkdtempSync(join(tmpdir(), 'finish-twok-'));
  writeFileSync(join(twinOk, 'index.html'), `<!doctype html><html><head><link rel="stylesheet" href="d.css"></head><body></body></html>`);
  writeFileSync(join(twinOk, 'd.css'), `.hero{height:100vh}\n`);
  writeFileSync(join(twinOk, 'm.html'), `<!doctype html><html><head><link rel="stylesheet" href="m.css"></head><body></body></html>`);
  writeFileSync(join(twinOk, 'm.css'), `.hero{height:100lvh}\n`);
  const r2 = run(twinOk);
  assert.equal(r2.status, 0, r2.stderr);
  assert.deepEqual(JSON.parse(r2.stdout).results.filter((x) => x.rule === 'finish-vh-fallback'), []);

  // twin without a modern unit: still warns
  const twinBad = mkdtempSync(join(tmpdir(), 'finish-twbad-'));
  writeFileSync(join(twinBad, 'index.html'), `<!doctype html><html><head><link rel="stylesheet" href="d.css"></head><body></body></html>`);
  writeFileSync(join(twinBad, 'd.css'), `.hero{height:100vh}\n`);
  writeFileSync(join(twinBad, 'm.html'), `<!doctype html><html><head><link rel="stylesheet" href="m.css"></head><body></body></html>`);
  writeFileSync(join(twinBad, 'm.css'), `.hero{height:100vh}\n`);
  const r3 = run(twinBad);
  assert.equal(r3.status, 0, r3.stderr);
  const vh = JSON.parse(r3.stdout).results.filter((x) => x.rule === 'finish-vh-fallback');
  assert.equal(vh.length, 2); // the desktop page and its twin both lack a modern unit
  assert.match(vh[0].detail, /d\.css:\d+ \.hero/);
  assert.match(vh[1].detail, /m\.css:\d+ \.hero/);
});

test('finish-img-dimensions skips script-filled, placeholder and staged imgs; a real img warns with file:line and the tag', () => {
  const ok = mkdtempSync(join(tmpdir(), 'finish-imgok-'));
  writeFileSync(join(ok, 'index.html'), `<!doctype html><html><head><style>
.stage{aspect-ratio:16/9;overflow:hidden}
.holder{height:400px}
.pic{width:100%;aspect-ratio:4/3;height:auto}
</style></head><body>
<img alt="" data-k="a">
<img src="[photo or screen]">
<img src="\${url}" alt="">
<div class="stage"><img src="slate.jpg"></div>
<div class="holder"><img src="card.jpg"></div>
<img class="pic" src="hero.jpg" alt="Harbour at dusk">
</body></html>`);
  const r1 = run(ok);
  assert.equal(r1.status, 0, r1.stderr);
  assert.deepEqual(JSON.parse(r1.stdout).results.filter((x) => x.rule === 'finish-img-dimensions'), []);

  const bad = mkdtempSync(join(tmpdir(), 'finish-imgbad-'));
  writeFileSync(join(bad, 'index.html'), `<!doctype html><html><head></head><body>

<img src="real-photo.jpg">
</body></html>`);
  const r2 = run(bad);
  assert.equal(r2.status, 0, r2.stderr);
  const imgs = JSON.parse(r2.stdout).results.filter((x) => x.rule === 'finish-img-dimensions');
  assert.equal(imgs.length, 1);
  assert.match(imgs[0].detail, /^index\.html:3 <img src="real-photo\.jpg">/);
});

test('finish-clipped-text and finish-truncated-text print file:line and the selector', () => {
  const dir = mkdtempSync(join(tmpdir(), 'finish-sel-'));
  writeFileSync(join(dir, 'index.html'), `<!doctype html><html><head><style>

.card .title{height:40px;overflow:hidden;font-size:14px}
.serp .t{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* in a bar the title keeps one line */
.cx-feat__bar .cx-feat__name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
</style></head><body></body></html>`);
  const r = run(dir);
  assert.equal(r.status, 0, r.stderr);
  const results = JSON.parse(r.stdout).results;
  const clipped = results.find((x) => x.rule === 'finish-clipped-text');
  const trunc = results.find((x) => x.rule === 'finish-truncated-text');
  assert.match(clipped.detail, /^index\.html:3 \.card \.title/);
  assert.match(trunc.detail, /^index\.html:4 \.serp \.t/);
  // a comment before the selector is stripped; the printed line is the selector's own
  const commented = results.find((x) => x.detail.includes('cx-feat__name'));
  assert.match(commented.detail, /^index\.html:6 \.cx-feat__bar \.cx-feat__name/);
});

test('tool-internal files are excluded on tree walks, never in a site folder or as a single file', () => {
  const tree = mkdtempSync(join(tmpdir(), 'finish-tree-'));
  mkdirSync(join(tree, 'skills', 'tool'), { recursive: true });
  writeFileSync(join(tree, 'skills', 'tool', 'report.html'), `<!doctype html><html><head><style>.hero{height:100vh}</style></head><body></body></html>`);
  writeFileSync(join(tree, 'skills', 'tool', 'fragment.html'), `<img src="x.jpg">`);
  writeFileSync(join(tree, 'page.html'), `<!doctype html><html><head><style>.hero{height:100vh;height:100svh}</style></head><body></body></html>`);
  const r1 = run(tree);
  assert.equal(r1.status, 0, r1.stderr);
  const j1 = JSON.parse(r1.stdout);
  assert.deepEqual(j1.results, []);
  assert.equal(j1.skipped.count, 2);
  assert.match(r1.stderr, /skipped 2 tool-internal files \(/);

  // a site folder passed on the command line keeps its own report.html checked
  const site = mkdtempSync(join(tmpdir(), 'finish-site-'));
  writeFileSync(join(site, 'index.html'), `<!doctype html><html><head><style>.hero{height:100vh;height:100svh}</style></head><body></body></html>`);
  writeFileSync(join(site, 'report.html'), `<!doctype html><html><head><style>.hero{height:100vh}</style></head><body></body></html>`);
  const r2 = run(site);
  assert.equal(r2.status, 0, r2.stderr);
  assert.equal(JSON.parse(r2.stdout).results.filter((x) => x.rule === 'finish-vh-fallback').length, 1);

  // a single file is always checked
  const r3 = run(join(tree, 'skills', 'tool', 'report.html'));
  assert.equal(r3.status, 0, r3.stderr);
  assert.equal(JSON.parse(r3.stdout).results.filter((x) => x.rule === 'finish-vh-fallback').length, 1);
});

test('docs/harden.md and docs/polish.md state their real [lint] versus person-read counts', () => {
  for (const doc of ['docs/harden.md', 'docs/polish.md']) {
    const text = readFileSync(doc, 'utf8');
    const items = (text.match(/^- /gm) || []).length;
    const lint = (text.match(/\[lint:/g) || []).length;
    assert.ok(text.includes(`${items} items: ${lint} machine-checked [lint], ${items - lint} read by a person`),
      `${doc}: stated counts do not match the computed ${items} items / ${lint} lint`);
  }
});

// CSS units are case-insensitive, so `100VH` is the same sizing as `100vh` and used to pass the rule untouched.
test('finish-vh-fallback reads the unit case-insensitively', () => {
  const dir = (css) => { const d = mkdtempSync(join(tmpdir(), 'finish-vh-')); writeFileSync(join(d, 'index.html'), `<!doctype html><html><head><style>${css}</style></head><body><main><h1>Harbour</h1></main></body></html>`); return d; };
  const rules = (d) => JSON.parse(run(d).stdout).results.map((r) => r.rule);
  assert.ok(rules(dir('.hero{min-height:100vh}')).includes('finish-vh-fallback'), 'lowercase still fires');
  assert.ok(rules(dir('.hero{min-height:100VH}')).includes('finish-vh-fallback'), 'uppercase is the same unit and fires');
  assert.ok(!rules(dir('.hero{min-height:100VH}.x{height:100SVH}')).includes('finish-vh-fallback'), 'an uppercase fallback counts as the fallback');
  assert.ok(!rules(dir('.hero{height:100VH;position:fixed;inset:0}')).includes('finish-vh-fallback'), 'a fixed inset:0 layer is honoured in either case');
});

// C302: an image sized by its own class reserves its box, so it does not jump. Only the ancestors' classes were read, so
// `<img class="pic">` with `.pic{aspect-ratio:16/9}` was reported as having no dimensions.
test('finish-img-dimensions reads the class on the image itself, not only its ancestors', () => {
  const d = mkdtempSync(join(tmpdir(), 'finish-imgown-'));
  writeFileSync(join(d, 'index.html'), `<!doctype html><html><head><style>
.pic{width:100%;aspect-ratio:16/9;height:auto}
.tall{height:240px;object-fit:cover}
</style></head><body>
<img class="pic" src="hero.jpg" alt="Harbour at dusk">
<img class="tall" src="card.jpg" alt="Card">
<img src="loose.jpg" alt="No sizing anywhere">
</body></html>`);
  const found = JSON.parse(run(d).stdout).results.filter((x) => x.rule === 'finish-img-dimensions');
  assert.equal(found.length, 1, JSON.stringify(found));
  assert.match(found[0].detail, /loose\.jpg/, 'only the unsized image is reported');
});
