import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
const pkg = join(root, 'skills/qa-harness/node_modules/playwright-core/index.mjs');
const chromium = existsSync(pkg) ? (await import(pathToFileURL(pkg))).chromium : null;
const skip = !chromium || !existsSync(chromium.executablePath()) ? 'needs Playwright and Chromium in skills/qa-harness' : false;

test('parity names HTTP asset failures and transport failures without logging URL queries', { skip }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'parity-resources-'));
  const server = createServer((req, res) => {
    if (req.url.startsWith('/dropped.png')) return req.socket.destroy();
    if (req.url.startsWith('/missing.css') || req.url === '/favicon.ico') return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': 'text/html' }).end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="/favicon.ico"><link rel="stylesheet" href="/missing.css?fixture=value"><img src="/dropped.png?fixture=value" alt=""><p>Harbour information</p><script>fetch("/favicon.ico")</script>`);
  });
  await new Promise((ready, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', ready); });
  try {
    const report = join(dir, 'report.json');
    const args = [join(root, 'skills/responsive-phone-pc-parity/scripts/parity-check.mjs'), `http://127.0.0.1:${server.address().port}/`, '--out', dir, '--json', report, '--sizes', '390x844'];
    const { code, out } = await new Promise((done, reject) => {
      const child = spawn(process.execPath, args, { env: { ...process.env, PLAYWRIGHT: pathToFileURL(pkg).href } });
      let out = ''; child.stdout.on('data', d => out += d); child.stderr.on('data', d => out += d);
      child.once('error', reject); child.once('close', code => done({ code, out }));
    });
    assert.equal(code, 1, out);
    assert.match(out, /HTTP 404 [^\s]+\/missing\.css/);
    assert.match(out, /net::ERR_[A-Z_]+ [^\s]+\/dropped\.png/);
    assert.doesNotMatch(out, /fixture=value/);
    const [row] = JSON.parse(readFileSync(report, 'utf8'));
    assert.ok(row.fails.includes('resources'));
    // The mapping keeps kind and pathname only, so a failure here says which pair was wrong and nothing about why.
    // A tablet parity run once reported this assertion red; it did not reproduce in eight consecutive local runs, so
    // the message carries the whole payload and the next red run shows the exact kind, reason and url instead of a rerun.
    const seen = row.resourceErrors.map(({ kind, type, url }) => [kind, type, new URL(url).pathname]).sort();
    // The type is part of the assertion because it is what makes the next red run diagnosable: the tablet run that
    // reported this list once in the field left no way to tell a stylesheet from an image in the payload.
    assert.deepEqual(seen, [['http', 'stylesheet', '/missing.css'], ['network', 'image', '/dropped.png']], `resourceErrors was ${JSON.stringify(row.resourceErrors)}`);
    assert.ok(row.resourceErrors.every(({ url }) => !new URL(url).search));
    assert.ok(row.warns.some(w => w.includes('favicon.ico 404')));
  } finally { await new Promise(done => server.close(done)); rmSync(dir, { recursive: true, force: true }); }
});

// A client-side redirect cancels the document request it replaces, and Chromium reports that cancel on the document
// itself. The fixture streams a script that redirects while the document is still open, so the cancel is reliable
// rather than a race: three local runs of the old checker all failed this case, and the tablet phone-build fixture
// failed it in two of five runs. The second fixture drops the document connection outright, which must still fail.
test('a redirect that cancels its own document request warns, a dropped document still fails', { skip }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'parity-redirect-'));
  const head = '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,">';
  const server = createServer((req, res) => {
    if (req.url === '/dropped') return req.socket.destroy();
    if (req.url === '/redirect') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.write(head + '<script>location.replace("/landed")</script>');
      return setTimeout(() => res.end('<p>Harbour information</p>'), 700);
    }
    res.writeHead(200, { 'Content-Type': 'text/html' }).end(head + '<p>Harbour information</p>');
  });
  await new Promise((ready, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', ready); });
  const run = (path, out) => new Promise((done, reject) => {
    const args = [join(root, 'skills/responsive-phone-pc-parity/scripts/parity-check.mjs'), `http://127.0.0.1:${server.address().port}${path}`, '--sizes', '768x1024', '--json', out, '--out', join(dir, 'shots')];
    const child = spawn(process.execPath, args, { env: { ...process.env, PLAYWRIGHT: pathToFileURL(pkg).href } });
    let text = ''; child.stdout.on('data', d => text += d); child.stderr.on('data', d => text += d);
    child.once('error', reject); child.once('close', code => done({ code, text }));
  });
  try {
    const ok = join(dir, 'redirect.json');
    const redirect = await run('/redirect', ok);
    assert.equal(redirect.code, 0, redirect.text);
    const [row] = JSON.parse(readFileSync(ok, 'utf8'));
    assert.deepEqual(row.fails, [], redirect.text);
    assert.equal(row.finalUrl.endsWith('/landed'), true, redirect.text);
    assert.ok(row.warns.some(w => w.includes('document request canceled by a redirect') && w.includes('/redirect')), redirect.text);
    assert.deepEqual(row.resourceErrors, [], `resourceErrors was ${JSON.stringify(row.resourceErrors)}`);
    const bad = join(dir, 'dropped.json');
    const dropped = await run('/dropped', bad);
    assert.equal(dropped.code, 1, dropped.text);
    assert.ok(JSON.parse(readFileSync(bad, 'utf8'))[0].fails.length > 0, dropped.text);
    // parity-check defaults its screenshot folder to ./parity-shots, and this test used to leave one in the repo root,
    // where the next `git add -A` swept a 5KB JPEG into a commit. The run above is given a temp folder; this is the
    // check that it stays there.
    assert.equal(existsSync(join(root, 'parity-shots')), false, 'the run must not leave a parity-shots folder in the repo root');
  } finally { await new Promise(done => server.close(done)); rmSync(dir, { recursive: true, force: true }); }
});
