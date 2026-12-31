// Every whole site or starter under showcase/ and examples/ must pass seo-check with 0 errors.
// Skill demos (skills/*/example*) and components/* are fragments, not sites: they have no robots.txt or sitemap by design.
import test from 'node:test'; import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs'; import { spawnSync } from 'node:child_process'; import { join } from 'node:path';
const dirs = ['showcase', 'examples'].flatMap((r) => { try { return readdirSync(r).map((n) => join(r, n)).filter((p) => statSync(p).isDirectory()); } catch { return []; } });
test('there is at least one showcase or example site to check', () => assert.ok(dirs.length >= 2, dirs.join(',')));
for (const d of dirs) test(`seo-check passes with 0 errors: ${d}`, () => {
  const r = spawnSync('node', ['skills/seo-and-meta/scripts/seo-check.mjs', d, '--quiet'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout.split('\n').filter((l) => /ERROR|VERDICT/.test(l)).join('\n'));
});

// C295: A224 stripped comments for the head and the body but the JSON-LD loop still matched the raw source, so a
// commented-out schema block reported a parse error for markup the page does not ship, and a commented block beside a
// real broken one reported two errors for one problem.
test('seo-check reads JSON-LD from the live page, not from a commented-out block', async () => {
  const { mkdtempSync, writeFileSync } = await import('node:fs'); const { tmpdir } = await import('node:os');
  const page = (body) => {
    const d = mkdtempSync(join(tmpdir(), 'seo-jsonld-'));
    writeFileSync(join(d, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>A page title for the jsonld fixture</title><meta name="description" content="A description long enough for the checker to read it as a real one."><link rel="canonical" href="https://example.com/"></head><body><h1>One</h1>${body}</body></html>`);
    return spawnSync('node', ['skills/seo-and-meta/scripts/seo-check.mjs', d], { encoding: 'utf8' }).stdout;
  };
  const broken = '<script type="application/ld+json">{"@context":"https://schema.org","@type":"Thing",}</script>';
  const commented = `<!-- ${broken} -->`;
  const count = (out) => out.split('\n').filter((l) => /JSON-LD/.test(l) && /\b(ERROR|WARN)\b/.test(l)).length;
  assert.equal(count(page(commented)), 0, 'a commented-out schema block is silent');
  assert.equal(count(page(broken)), 1, 'a real broken block still errors once');
  assert.equal(count(page(commented + broken)), 1, 'a commented block beside a real one is one error, not two');
});

// A224: a comment is not markup. `<!-- <h1>Old heading</h1> -->` counted as a second h1, and a commented-out viewport meta
// satisfied the check that asks for one - wrong in both directions. Comments are stripped before the head and body are
// read now, so a page is judged on what it ships.
test('seo-check ignores markup inside an HTML comment, in both directions', async () => {
  const { mkdtempSync, writeFileSync } = await import('node:fs'); const { tmpdir } = await import('node:os');
  const page = (headExtra, body) => {
    const d = mkdtempSync(join(tmpdir(), 'seo-comment-'));
    writeFileSync(join(d, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8">${headExtra}<title>A page title for the comment fixture</title><meta name="description" content="A description long enough for the checker to read it as a real one."><link rel="canonical" href="https://example.com/"></head><body>${body}</body></html>`);
    return spawnSync('node', ['skills/seo-and-meta/scripts/seo-check.mjs', d], { encoding: 'utf8' }).stdout;
  };
  const vp = '<meta name="viewport" content="width=device-width,initial-scale=1">';
  assert.doesNotMatch(page(vp, '<h1>One</h1><!-- <h1>Old heading</h1> -->'), /<h1> elements/, 'a commented-out heading is not a heading');
  assert.match(page(`<!-- ${vp} -->`, '<h1>One</h1>'), /no viewport meta/, 'a commented-out viewport does not satisfy the check');
  assert.doesNotMatch(page(vp, '<h1>One</h1>'), /<h1> elements|no viewport meta/, 'the same page without comments is clean');
});

// imageSize must survive corrupt og images: a file shorter than its header (or truncated mid-segment)
// returns null and the page gets a WARN, never a crash.
test('seo-check: a corrupt og image warns instead of crashing (png, jpeg, webp readers)', async () => {
  const { mkdtempSync, writeFileSync } = await import('node:fs'); const { tmpdir } = await import('node:os');
  const cases = {
    'og.png': Buffer.from([0x89, 0x50, 0x4e, 0x47]),
    'og.jpg': Buffer.from([0xff, 0xd8, 0xff]),
    'og.webp': Buffer.from('RIFF....WEBP', 'ascii'),
    'og2.jpg': Buffer.from([0xff, 0xd8, ...Array(18).fill(0x00), 0xff, 0xc0, 0x00, 0x11, 0x08, 0x00]),
  };
  for (const [name, bytes] of Object.entries(cases)) {
    const d = mkdtempSync(join(tmpdir(), 'seo-img-'));
    writeFileSync(join(d, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>T</title><meta name="description" content="x".repeat(0) + "a description that is long enough to pass the one hundred and twenty character minimum for the check here"><meta property="og:image" content="https://example.com/${name}"></head><body><main><h1>T</h1></main></body></html>`);
    writeFileSync(join(d, name), bytes);
    const r = spawnSync('node', ['skills/seo-and-meta/scripts/seo-check.mjs', d, '--quiet', '--base', 'https://example.com'], { encoding: 'utf8' });
    assert.ok(!/RangeError|ERR_OUT_OF_RANGE/.test(r.stderr + r.stdout), `${name}: reader crashed`);
    assert.match(r.stdout, /og:image unreadable/, `${name}: missing the unreadable warn`);
  }
});

// C296: the title reader matched the bare `<title>` tag, so a page whose title carries any attribute was reported as
// missing one. The tag is the same element with attributes, and the error is a false positive on a correct page.
test('seo-check reads a title that carries attributes', async () => {
  const { mkdtempSync, writeFileSync } = await import('node:fs'); const { tmpdir } = await import('node:os');
  const { join: j } = await import('node:path');
  const page = (head) => {
    const d = mkdtempSync(j(tmpdir(), 'seo-title-'));
    writeFileSync(j(d, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${head}<meta name="description" content="A page about harbours and tides for the local sailing club, long enough to count."></head><body><h1>Harbour</h1></body></html>`);
    return spawnSync('node', ['skills/seo-and-meta/scripts/seo-check.mjs', d], { encoding: 'utf8' }).stdout;
  };
  const T = 'Harbour tides and the sailing club of the north coast';
  assert.doesNotMatch(page(`<title>${T}</title>`), /missing <title>/, 'the bare tag is the baseline');
  assert.doesNotMatch(page(`<title id="page-title">${T}</title>`), /missing <title>/, 'an id on the title does not hide it');
  assert.doesNotMatch(page(`<title data-i18n="title">${T}</title>`), /missing <title>/, 'a data attribute does not hide it');
  assert.match(page(''), /missing <title>/, 'a page with no title still errors');
  assert.match(page('<title lang="en">Harbour</title>'), /title is 7 chars/, 'an attributed title is still measured');
});

// The same bare-tag read lived in the reference research tools, where a fetched page with `<title id="...">` would lose
// its title. Pinned at the source, because those paths fetch from the network rather than a fixture.
test('every place the repo reads a page title accepts attributes on the tag', async () => {
  const { readFileSync } = await import('node:fs');
  for (const f of ['skills/seo-and-meta/scripts/seo-check.mjs', 'skills/reference-research/scripts/award-refs.mjs', 'skills/reference-research/scripts/pin-log.mjs']) {
    const src = readFileSync(f, 'utf8');
    assert.doesNotMatch(src, /<title>\(\[/, `${f} still matches the bare title tag`);
    assert.match(src, /<title\\b\[\^>\]\*>/, `${f} does not read a title with attributes`);
  }
});

// C297: an attribute value may be bare as well as quoted, and `<meta name=viewport>` is valid HTML that declares the
// viewport. Matching only the quoted forms produced `no viewport meta` and a missing canonical on correct pages.
test('seo-check reads a head attribute value whether it is quoted or bare', async () => {
  const { mkdtempSync, writeFileSync } = await import('node:fs'); const { tmpdir } = await import('node:os');
  const { join: j } = await import('node:path');
  const page = (head) => {
    const d = mkdtempSync(j(tmpdir(), 'seo-attr-'));
    writeFileSync(j(d, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8">${head}<meta name="description" content="A page about harbours and tides for the local sailing club, long enough to count."><title>Harbour tides and the sailing club of the north coast</title></head><body><h1>Harbour</h1></body></html>`);
    return spawnSync('node', ['skills/seo-and-meta/scripts/seo-check.mjs', d], { encoding: 'utf8' }).stdout;
  };
  const V = 'content="width=device-width,initial-scale=1"';
  assert.doesNotMatch(page(`<meta name="viewport" ${V}>`), /no viewport meta/, 'the quoted form is the baseline');
  assert.doesNotMatch(page(`<meta name=viewport ${V}>`), /no viewport meta/, 'a bare value declares the viewport too');
  assert.doesNotMatch(page(`<meta name='viewport' ${V}>`), /no viewport meta/, 'a single-quoted value declares it too');
  assert.match(page(''), /no viewport meta/, 'a page with no viewport still errors');
  assert.doesNotMatch(page(`<meta name=viewport ${V}><link rel=canonical href="https://example.com/">`), /canonical/, 'a bare rel still names the canonical');
});

// C303: a sitemap index is the sitemaps.org 0.9 form for a site whose URLs are split across several sitemaps, and the
// protocol recommends it as a site grows. It lists sitemaps rather than pages, so it was reported as "not a urlset" and
// every canonical page then looked absent from the sitemap.
test('seo-check accepts a sitemap index and reads the sitemaps it lists', async () => {
  const { mkdtempSync, writeFileSync } = await import('node:fs'); const { tmpdir } = await import('node:os');
  const { join: j } = await import('node:path');
  const site = (sitemap, pages) => {
    const d = mkdtempSync(j(tmpdir(), 'seo-sitemap-'));
    writeFileSync(j(d, 'index.html'), '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Harbour tides and the sailing club of the north coast</title><meta name="description" content="Harbour tides, sailing club notes and the north coast weather for the weekend ahead."><link rel="canonical" href="https://example.com/"></head><body><h1>Harbour</h1></body></html>');
    writeFileSync(j(d, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: https://example.com/sitemap.xml\n');
    writeFileSync(j(d, 'sitemap.xml'), sitemap);
    for (const [name, body] of Object.entries(pages)) writeFileSync(j(d, name), body);
    return spawnSync('node', ['skills/seo-and-meta/scripts/seo-check.mjs', d, '--base', 'https://example.com'], { encoding: 'utf8' }).stdout;
  };
  const urlset = (u) => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${u}</loc></url></urlset>`;
  const index = (u) => `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${u}</loc></sitemap></sitemapindex>`;
  const idx = site(index('https://example.com/sitemap-pages.xml'), { 'sitemap-pages.xml': urlset('https://example.com/') });
  assert.doesNotMatch(idx, /not a sitemaps\.org/, 'a sitemap index is a valid sitemaps.org document');
  assert.doesNotMatch(idx, /canonical URL not in sitemap/, 'the canonical is in the sitemap the index lists');
  const missing = site(index('https://example.com/sitemap-gone.xml'), {});
  assert.match(missing, /<sitemap> has no file/, 'a referenced sitemap that is not there is an error');
  assert.doesNotMatch(site(urlset('https://example.com/'), {}), /sitemap/, 'a plain urlset is unchanged');
});

// C304: an origin with no path and the same origin with "/" are the same URL (RFC 3986), and sitemap generators write them
// both ways, so the canonical check warned about a page that was in the sitemap under the other spelling.
test('seo-check treats a bare origin and the same origin with a slash as the same URL', async () => {
  const { mkdtempSync, writeFileSync } = await import('node:fs'); const { tmpdir } = await import('node:os');
  const { join: j } = await import('node:path');
  const run = (canon, loc) => {
    const d = mkdtempSync(j(tmpdir(), 'seo-slash-'));
    writeFileSync(j(d, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Harbour tides and the sailing club of the north coast</title><meta name="description" content="Harbour tides, sailing club notes and the north coast weather for the weekend ahead."><link rel="canonical" href="${canon}"></head><body><h1>Harbour</h1></body></html>`);
    writeFileSync(j(d, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: https://example.com/sitemap.xml\n');
    writeFileSync(j(d, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${loc}</loc></url></urlset>`);
    return spawnSync('node', ['skills/seo-and-meta/scripts/seo-check.mjs', d, '--base', 'https://example.com'], { encoding: 'utf8' }).stdout;
  };
  assert.doesNotMatch(run('https://example.com/', 'https://example.com'), /canonical URL not in sitemap/, 'the bare origin is the same page');
  assert.doesNotMatch(run('https://example.com', 'https://example.com/'), /canonical URL not in sitemap/, 'and the other way round');
  assert.match(run('https://example.com/about', 'https://example.com/'), /canonical URL not in sitemap/, 'a different path is still a different page');
  assert.match(run('https://example.com/about/', 'https://example.com/about'), /canonical URL not in sitemap/, 'a path with a trailing slash is not normalised away');
});

// C305: A204 built the attribute matcher by interpolating the value into a regular expression without escaping it, so
// `application/ld+json` became `application/ld` + `d` + `json` and matched nothing: JSON-LD was not checked at all, and a
// page with broken JSON-LD passed in silence.
test('seo-check still validates JSON-LD, whose type carries a regex metacharacter', async () => {
  const { mkdtempSync, writeFileSync } = await import('node:fs'); const { tmpdir } = await import('node:os');
  const { join: j } = await import('node:path');
  const page = (ld) => {
    const d = mkdtempSync(j(tmpdir(), 'seo-ld-'));
    writeFileSync(j(d, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Harbour tides and the sailing club of the north coast</title><meta name="description" content="Harbour tides, sailing club notes and the north coast weather for the weekend ahead."><link rel="canonical" href="https://example.com/"><script type="application/ld+json">${ld}</script></head><body><h1>Harbour</h1></body></html>`);
    return spawnSync('node', ['skills/seo-and-meta/scripts/seo-check.mjs', d, '--base', 'https://example.com'], { encoding: 'utf8' }).stdout;
  };
  assert.match(page('{"@context":"https://schema.org",,}'), /JSON-LD does not parse/, 'broken JSON-LD is reported');
  assert.doesNotMatch(page('{"@context":"https://schema.org","@graph":[{"@type":"Organization","name":"Harbour Club"}]}'), /JSON-LD/, 'a valid @graph is clean');
  assert.match(page('{"@type":"Organization"}'), /JSON-LD without @context/, 'a missing @context is reported');
  assert.match(page('{"@context":"https://schema.org","@graph":[{"name":"no type"}]}'), /JSON-LD item without @type/, 'a node without @type is reported');
});

// R-394 (A892): the verdict line is the only line the ship gate shows, and seo-check was the one checker that printed
// it bare. A page with two H1s warned, then said `VERDICT: PASS`, and the gate reported `PASS seo-check VERDICT: PASS`
// with nothing to read. Every other checker already carries its counts in that line.
test('the verdict line carries the counts, so the gate cannot show a bare PASS over a warning', async () => {
  const { mkdtempSync, cpSync, readFileSync, writeFileSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const run = (dir) => spawnSync('node', ['skills/seo-and-meta/scripts/seo-check.mjs', dir], { encoding: 'utf8' });
  const clean = run('showcase/neel');
  assert.equal(clean.status, 0, clean.stdout);
  const cleanVerdict = clean.stdout.split('\n').filter((l) => l.startsWith('VERDICT:')).pop();
  assert.match(cleanVerdict, /^VERDICT: PASS \(0 errors, 0 warnings\)$/, `a clean page states both counts: ${cleanVerdict}`);

  const dir = mkdtempSync(join(tmpdir(), 'seo-verdict-'));
  try {
    cpSync('showcase/neel', dir, { recursive: true });
    const file = join(dir, 'index.html');
    const html = readFileSync(file, 'utf8').replace(/<\/h1>/i, '</h1><h1>Second heading</h1>');
    assert.notEqual(html, readFileSync(file, 'utf8'), 'the fixture must actually gain a second h1');
    writeFileSync(file, html);
    const warned = run(dir);
    assert.equal(warned.status, 0, 'two h1s is a warning, not an error');
    const line = warned.stdout.split('\n').filter((l) => l.startsWith('VERDICT:')).pop();
    assert.match(line, /^VERDICT: PASS \(0 errors, 1 warning\)$/, `the warning is in the line the gate shows: ${line}`);
    assert.doesNotMatch(line, /^VERDICT: PASS$/, 'a bare PASS over a warning is the defect');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
