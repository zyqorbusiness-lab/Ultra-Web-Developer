// C341: the four remote previews are the first thing in this repository whose existence lives outside the tree, and
// nothing checked it. Pointing a card at a deleted release tag left validate green, the 109 tests that touch that page
// green, and the gallery index showing a blank card. The sixteen local previews were not covered either: deleting
// components/marquee/preview.webp left 111 tests passing.
//
// So there are two halves, and they cover different failures. components/previews.json is the committed record - for a
// local file it is checked against the bytes on disk, for a remote one it is what the URL should serve, and the page must
// reference exactly the URLs in it. That catches a rename, a repoint or a deletion as a diff, without a network. The
// browser test then catches an asset that stopped resolving: it loads the one page that renders all twenty.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const COMPONENTS = join(ROOT, 'components');
const MANIFEST = join(COMPONENTS, 'previews.json');
const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8')).previews;
const page = readFileSync(join(COMPONENTS, 'index.html'), 'utf8');
const names = Object.keys(manifest).sort();

test('the manifest covers every component with a demo page, and nothing else', () => {
  const onDisk = readdirSync(COMPONENTS, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
    .map((d) => d.name)
    .filter((n) => existsSync(join(COMPONENTS, n, 'index.html')))
    .sort();
  assert.deepEqual(names, onDisk, 'components/previews.json and the component folders disagree');
  assert.equal(names.length, 20, `expected 20 previews, found ${names.length}`);
});

test('every local preview is the file the manifest records', () => {
  const local = names.filter((n) => !manifest[n].source.startsWith('http'));
  assert.equal(local.length, 16, `expected 16 local previews, found ${local.length}`);
  for (const n of local) {
    const p = join(ROOT, manifest[n].source);
    assert.ok(existsSync(p), `${n}: ${manifest[n].source} is missing`);
    const b = readFileSync(p);
    assert.equal(b.length, manifest[n].bytes, `${n}: ${manifest[n].source} is ${b.length} bytes, the manifest says ${manifest[n].bytes}`);
    assert.equal(createHash('sha256').update(b).digest('hex'), manifest[n].sha256, `${n}: ${manifest[n].source} is not the file the manifest records`);
  }
});

test('the landing page references exactly the previews in the manifest', () => {
  const remote = names.filter((n) => manifest[n].source.startsWith('http'));
  assert.equal(remote.length, 4, `expected 4 remote previews, found ${remote.length}`);
  // The page is components/index.html, so a local preview is referenced from its own folder while the manifest records the
  // repository path - both are the same file, and the test is about the page pointing at the recorded asset.
  const onPage = (n) => (manifest[n].source.startsWith('http') ? manifest[n].source : `${n}/preview.webp`);
  for (const n of names) {
    assert.ok(page.includes(`src="${onPage(n)}"`), `components/index.html does not use ${n}'s recorded source: ${manifest[n].source}`);
  }
  // Nothing outside the manifest: every preview-looking image on the page is one of the twenty.
  const referenced = [...page.matchAll(/<img[^>]+src="([^"]+)"/g)].map((m) => m[1]).filter((s) => /preview|releases\/download/.test(s));
  const known = new Set(names.map(onPage));
  assert.deepEqual(referenced.filter((s) => !known.has(s)), [], 'components/index.html points at a preview the manifest does not record');
});

// The half a manifest cannot do: an asset that stopped resolving. This is the only page that renders all twenty.
const PW_CORE = join(ROOT, 'skills', 'qa-harness', 'node_modules', 'playwright-core', 'index.mjs');
let chromium = null, browserError = null;
try {
  if (!existsSync(PW_CORE)) throw new Error('playwright-core not found (npm install in skills/qa-harness)');
  const pw = await import(pathToFileURL(PW_CORE).href);
  chromium = pw.chromium || pw.default?.chromium;
  if (!chromium) throw new Error('playwright-core exposes no chromium');
} catch (e) { browserError = String(e.message || e).split('\n')[0]; }
const SKIP = browserError && `browser not available: ${browserError}`;

// The four remote previews live on GitHub Releases, so a runner without egress reds a suite on something that is not the
// repository's fault - and a check that goes red for the wrong reason teaches people to ignore it. A URL that produces no
// response at all is the network's problem and skips with a message; any response, including a 404, is the repository's
// and still fails below. The probe runs before the browser so the skip is decided without depending on how a request
// failed inside it.
const remoteUrls = names.filter((n) => manifest[n].source.startsWith('http')).map((n) => manifest[n].source);
const unreachable = [];
for (const url of remoteUrls) {
  try {
    const r = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(8000) });
    // A server that is up but failing is the same problem as a server that cannot be reached: 5xx and 429 are the
    // network's, and only 4xx is the repository's - a 404 has to stay red, and it does.
    if (r.status === 429 || r.status >= 500) unreachable.push(`${url}: HTTP ${r.status}`);
  } catch (e) {
    unreachable.push(`${url}: ${String(e?.cause?.code || e?.name || e).split('\n')[0]}`);
  }
}
const NETWORK = unreachable.length ? `remote previews unreachable (${unreachable[0]}${unreachable.length > 1 ? `, and ${unreachable.length - 1} more` : ''})` : false;

test('every preview on the landing page loads at its real size', { skip: SKIP || NETWORK || false, timeout: 60000 }, async () => {
  const browser = await chromium.launch({ headless: true, args: ['--allow-file-access-from-files'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const failed = [];
    p.on('requestfailed', (r) => { if (/preview|releases\/download/.test(r.url())) failed.push(r.url()); });
    await p.goto(pathToFileURL(join(COMPONENTS, 'index.html')).href, { waitUntil: 'load', timeout: 45000 });
    // Every preview below the fold is loading="lazy", so the page is not asked to paint them on load. Switching them to
    // eager starts each fetch without moving the page, and then the wait below is about the network rather than a guess.
    await p.evaluate(() => { for (const i of document.images) i.loading = 'eager'; });
    await p.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 30000 }).catch(() => {});
    const rows = await p.evaluate(() => [...document.images]
      .filter((i) => /preview|releases\/download/.test(i.currentSrc || i.src))
      .map((i) => ({ src: i.currentSrc || i.src, complete: i.complete, w: i.naturalWidth })));
    assert.ok(rows.length >= 20, `expected at least 20 preview images on the page, found ${rows.length}`);
    const broken = rows.filter((r) => !r.complete || r.w !== 720).map((r) => `${r.src}: complete ${r.complete}, naturalWidth ${r.w}`);
    assert.deepEqual(broken, [], 'preview images that did not load at 720 wide');
    assert.deepEqual(failed, [], 'preview requests that failed');
  } finally { await browser.close(); }
});
