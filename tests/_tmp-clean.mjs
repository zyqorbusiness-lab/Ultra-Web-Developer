// tests/_tmp-clean.mjs: remove every temp directory this process created when it exits, including when an assertion
// throws. Loaded with --import, so the whole suite is covered without a call site changing, and children inherit it
// through NODE_OPTIONS. Patching the default export alone is not enough: a named ESM import of node:fs keeps the
// original function until syncBuiltinESMExports() publishes the patch, so that call is the load-bearing line here.
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';

const made = [];
const cleanup = () => {
  for (const d of made.splice(0)) {
    try { fs.rmSync(d, { recursive: true, force: true }); } catch { /* best effort: a directory already gone is the goal */ }
  }
};
process.on('exit', cleanup);
for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => { cleanup(); process.exit(130); });
}

const syncMkdtemp = fs.mkdtempSync;
const asyncMkdtemp = fs.promises.mkdtemp;
fs.mkdtempSync = (...args) => { const d = syncMkdtemp(...args); made.push(d); return d; };
fs.promises.mkdtemp = async (...args) => { const d = await asyncMkdtemp(...args); made.push(d); return d; };
syncBuiltinESMExports();
