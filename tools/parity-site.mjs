#!/usr/bin/env node
// Run responsive parity against a site folder using the same loopback server as QA.
import fs from 'node:fs';
import { reportInputs } from './input-count.mjs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import { serveDir } from '../skills/qa-harness/lib/server.mjs';
import { toPages, walkHtml } from '../skills/qa-harness/lib/pages.mjs';
import { acceptedSelectors } from './label-floor.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const site = process.argv[2];
if (!site || !fs.statSync(path.resolve(site, 'index.html'), { throwIfNoEntry: false })?.isFile()) {
  console.error('parity-check: ERROR site folder must contain index.html');
  process.exit(2);
}
const dir = path.resolve(site);
const rel = path.relative(root, dir);
const out = path.join(dir, '.build', 'parity');
const checker = path.join(root, 'skills', 'responsive-phone-pc-parity', 'scripts', 'parity-check.mjs');
const pw = path.join(root, 'skills', 'qa-harness', 'node_modules', 'playwright', 'index.mjs');
const env = { ...process.env };
if (!env.PLAYWRIGHT && fs.existsSync(pw)) env.PLAYWRIGHT = pathToFileURL(pw).href;
let server;
try {
  server = await serveDir(dir, { fallbackRoot: rel && !rel.startsWith('..' + path.sep) && rel !== '..' && !path.isAbsolute(rel) ? root : null });
  const configPath = path.join(dir, 'qa.config.json');
  const config = fs.existsSync(configPath) ? JSON.parse(fs.readFileSync(configPath, 'utf8')) : {};
  const pages = toPages(walkHtml(dir), config.phoneFile ?? 'm.html');
  if (!pages.length) throw new Error('no HTML pages found');
  const toUrl = (rel) => new URL(rel.split('/').map(encodeURIComponent).join('/'), server.url).href;
  const accepted = JSON.stringify([...acceptedSelectors(dir)]);
  const results = [];
  fs.mkdirSync(out, { recursive: true });
  for (const [i, page] of pages.entries()) {
    const name = page.path === '/' ? '/' : '/' + page.path;
    const folder = i === 0 ? out : path.join(out, 'pages', String(i));
    const report = path.join(folder, 'report.json');
    fs.rmSync(report, { force: true }); // An old run is not evidence if the checker crashes this time.
    const args = [checker, toUrl(page.desktop), '--out', folder, '--json', report, '--accepted-selectors', accepted];
    if (page.phone !== page.desktop) args.push('--phone-url', toUrl(page.phone));
    console.log(`parity-check page: ${name}`);
    const code = await new Promise((resolve, reject) => {
      const child = spawn(process.execPath, args, { env, stdio: 'inherit' });
      child.once('error', reject);
      child.once('close', (code) => resolve(code ?? 2));
    });
    const rows = fs.existsSync(report) ? JSON.parse(fs.readFileSync(report, 'utf8')) : [];
    const status = rows.length === 0 || (code !== 0 && code !== 1) ? 'ERROR' : code === 1 ? 'FAIL' : 'PASS';
    const firstFailure = rows.find((row) => row.fails.length);
    const resource = firstFailure?.resourceErrors?.[0];
    const resourceDetail = resource ? `; ${resource.kind === 'http' ? 'HTTP ' : ''}${resource.reason} ${new URL(resource.url).pathname}` : '';
    const detail = firstFailure ? `: ${firstFailure.size} ${firstFailure.fails.join(', ')}${resourceDetail}` : '';
    results.push({ page: name, status, sizes: rows.length, report: rows.length ? path.relative(out, report).split(path.sep).join('/') : null });
    console.log(`PARITY ${status} ${name}${detail}`);
  }
  fs.writeFileSync(path.join(out, 'pages.json'), JSON.stringify(results, null, 2));
  const bad = results.filter((p) => p.status !== 'PASS');
  if (bad.length) console.error(`PARITY ${bad.some((p) => p.status === 'ERROR') ? 'ERROR' : 'FAIL'}: ${bad.map((p) => p.page).join(', ')}; see .build/parity/pages.json`);
  else console.log(`PARITY OK at ${results[0].sizes} sizes on each of ${results.length} page(s); UA variants and undisclosed phone URLs not verified`);
  reportInputs({ what: 'page', n: results.length, why: 'no html' });
  process.exitCode = bad.some((p) => p.status === 'ERROR') ? 2 : bad.length ? 1 : 0;
} catch (error) {
  console.error(`parity-check: ERROR ${error.message}`);
  process.exitCode = 2;
} finally {
  await server?.close();
}
