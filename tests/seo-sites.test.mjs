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
