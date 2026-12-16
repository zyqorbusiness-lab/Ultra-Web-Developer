#!/usr/bin/env node
// Run responsive parity against a site folder using the same loopback server as QA.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import { serveDir } from '../skills/qa-harness/lib/server.mjs';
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
  process.exitCode = await new Promise((resolve, reject) => {
    const args = [checker, server.url, '--out', out, '--json', path.join(out, 'report.json'),
      '--accepted-selectors', JSON.stringify([...acceptedSelectors(dir)])];
    // The same conventional sibling phone build recognized by the QA harness.
    if (fs.statSync(path.join(dir, 'm.html'), { throwIfNoEntry: false })?.isFile()) {
      args.push('--phone-url', new URL('m.html', server.url).href);
    }
    const child = spawn(process.execPath, args, { env, stdio: 'inherit' });
    child.once('error', reject);
    child.once('close', (code) => resolve(code ?? 2));
  });
} catch (error) {
  console.error(`parity-check: ERROR ${error.message}`);
  process.exitCode = 2;
} finally {
  await server?.close();
}
