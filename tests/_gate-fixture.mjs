// _gate-fixture.mjs: the fixture and helpers the ship-gate tests share, so the browser-heavy ones can live in a file of
// their own and still use the same site (A738: a shard that cannot finish in its window is the R-25 class).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const GATE = join(ROOT, 'tools', 'ship-gate.mjs'), RECEIPT = join(ROOT, 'tools', 'read-receipt.mjs');
export const node = (args) => spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 120000, maxBuffer: 64 * 1024 * 1024 });
// budget-check needs a real browser: it measures a served page. Same guard the budget-check test uses.
const pwPkg = join(ROOT, 'skills', 'qa-harness', 'node_modules', 'playwright-core', 'index.mjs');
export const budgetSkip = existsSync(pwPkg) ? false : 'needs Playwright in skills/qa-harness';

function crc32(buf) { let c, crc = ~0; for (const b of buf) { c = (crc ^ b) & 0xff; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crc = (crc >>> 8) ^ c; } return ~crc >>> 0; }
function png(w, h) {
  const chunk = (t, d) => { const len = Buffer.alloc(4); len.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  const row = Buffer.concat([Buffer.from([0]), Buffer.alloc(w * 3, 60)]);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(Buffer.concat(Array(h).fill(row)))), chunk('IEND', Buffer.alloc(0))]);
}
// a small site that passes the four static checkers at the NORMAL tier
export function goodSite() {
  const d = mkdtempSync(join(tmpdir(), 'gate-'));
  writeFileSync(join(d, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Harbour Bakery - fresh bread in Leith, Edinburgh</title><meta name="description" content="Harbour Bakery bakes sourdough and rye every morning in Leith. Order ahead or walk in before nine for the first loaves."><link rel="canonical" href="https://example.com/"><link rel="icon" href="favicon.svg"><meta property="og:title" content="Harbour Bakery"><meta property="og:description" content="Sourdough and rye, baked every morning in Leith."><meta property="og:image" content="https://example.com/og.png"><meta property="og:url" content="https://example.com/"><meta name="twitter:card" content="summary_large_image"><style>body{overflow-wrap:anywhere}a:focus-visible{outline:3px solid #123}@media (prefers-reduced-motion:reduce){*{animation:none}}</style></head><body><main><h1>Bread from the harbour</h1><p>We bake in small batches and open at seven.</p></main></body></html>`);
  writeFileSync(join(d, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: https://example.com/sitemap.xml\n');
  writeFileSync(join(d, 'sitemap.xml'), '<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://example.com/</loc></url></urlset>\n');
  writeFileSync(join(d, 'og.png'), png(1200, 630));
  // A new site is expected to carry its reference classification (R-04). Without it, reference-classification now reports
  // `no files` and the gate fails the step, which is the point of A865: only the two grandfathered showcases pass a zero.
  writeFileSync(join(d, 'REFERENCE-CLASSIFICATION.md'), '## Reference classification\n\n### Harbour Bakery\n\n| Element | Call | Reason |\n| --- | --- | --- |\n| Hero | taken | the client\'s own page, cited for the headline and the first image |\n');
  return d;
}
// read the route, then say back every ACK code printed at the end of each skill
export function readAndAck(d, tier = 'normal') {
  const rc = node([RECEIPT, d, '--route', '--tier', tier]); assert.equal(rc.status, 0, rc.stderr);
  const toks = [...rc.stdout.matchAll(/^ACK ([\w-]+): ([0-9a-f]{8})/gm)].map((m) => m[1] + ':' + m[2]);
  const ak = node([RECEIPT, d, '--ack', ...toks]); assert.equal(ak.status, 0, ak.stderr);
  return rc;
}

export const read = (d) => JSON.parse(readFileSync(join(d, '.build', 'gate-report.json'), 'utf8'));
export const status = (rep, name) => rep.results.find((r) => r.name === name).status;
