#!/usr/bin/env node
// Re-vendor the latest Modern Web Guidance npm release into guidance/.
// Keeps Apache-2.0 LICENSE / THIRD_PARTY_NOTICES, rewrites VENDORED.json.
// Usage: npm run update-guidance            (latest)
//        npm run update-guidance -- 1.0.0   (pinned version)
// indexGap and buildVendored are exported for tests (tests/update-guidance.test.mjs);
// the network flow runs only when this file is executed directly.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, writeFileSync, rmSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { npmInvocation } from './cross-platform.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// On-disk guide files under <dest>/skills/modern-web-guidance/guides that the
// upstream search index (gen/guides.json) does not list, as relative paths.
// Re-derived on every re-vendor so the known_upstream_index_gap record is
// never silently dropped by the template in buildVendored.
export function indexGap(dest) {
  const base = join(dest, 'skills/modern-web-guidance');
  const idx = JSON.parse(readFileSync(join(base, 'gen/guides.json'), 'utf8'));
  const indexed = new Set(idx.map((g) => g.id));
  const onDisk = [];
  const walk = (dir, rel) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isSymbolicLink()) continue; // a vendored guide reached through a link is not on disk here
      if (e.isDirectory()) walk(join(dir, e.name), r);
      else if (e.name.endsWith('.md')) onDisk.push({ id: e.name.slice(0, -3), rel: r });
    }
  };
  walk(join(base, 'guides'), '');
  return onDisk.filter((g) => !indexed.has(g.id)).map((g) => g.rel).sort();
}

export function buildVendored({ npmVersion, build, tgz, gap }) {
  const vendored = {
    upstream: 'https://github.com/GoogleChrome/modern-web-guidance',
    upstream_source_repo: 'https://github.com/GoogleChrome/modern-web-guidance-src',
    npm_package: 'modern-web-guidance',
    npm_version: npmVersion,
    skill_content_build: build,
    vendored_on: new Date().toISOString().slice(0, 10),
    vendored_from: `npm tarball ${tgz} (unmodified, includes Apache-2.0 LICENSE and THIRD_PARTY_NOTICES)`,
    licence: 'Apache-2.0',
    stewards: 'Google Chrome, Microsoft Edge, Mozilla Firefox and MDN teams (per upstream README)',
    telemetry_note: 'The CLI collects anonymous usage data unless DISABLE_TELEMETRY=1. This repo\'s wrapper (tools/guidance.mjs, `npm run guidance`) sets DISABLE_TELEMETRY=1 by default.',
    update: 'Run `npm run update-guidance` to re-vendor the latest npm release and rewrite this file.'
  };
  if (gap.length) vendored.known_upstream_index_gap = `On-disk guide(s) missing from the upstream search index (gen/guides.json), so search cannot find them (files vendored unmodified): ${gap.join(', ')}`;
  return vendored;
}

// The npm version argument reaches a child process, so it is validated rather
// than interpolated into a command line. Two defects lived here (R-44): both
// child processes were built as shell strings, so a version like
// `1.0.0; rm -rf ~` was a shell command, and the tarball name read back from
// the temp directory was interpolated the same way.
const SEMVER = /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const TARBALL = /^[A-Za-z0-9][A-Za-z0-9._-]*\.tgz$/;

export function resolveVersion(raw) {
  const value = raw === undefined || raw === null || raw === '' ? 'latest' : String(raw);
  if (value === 'latest') return value;
  if (!SEMVER.test(value)) {
    throw new Error(
      `refusing version ${JSON.stringify(value)}: expected "latest" or a plain semver such as 1.2.3`
    );
  }
  return value;
}

// Argument arrays, never a command string: nothing in them is re-parsed by a shell.
export function packArgs(version) {
  return ['pack', `modern-web-guidance@${resolveVersion(version)}`];
}

export function extractArgs(files) {
  const tgz = files.find((f) => typeof f === 'string' && f.endsWith('.tgz'));
  if (!tgz) throw new Error('npm pack produced no tarball');
  if (!TARBALL.test(tgz)) {
    throw new Error(`refusing tarball name ${JSON.stringify(tgz)}: expected a bare <name>.tgz`);
  }
  return ['xzf', tgz];
}

function main() {
  const version = resolveVersion(process.argv[2]);
  const tmp = mkdtempSync(join(tmpdir(), 'mwg-'));
  try {
    // node + npm-cli.js, never npm.cmd: a .cmd cannot be spawned shell-free on modern
    // Node, and the version argument must stay one array element (see packArgs above).
    const inv = npmInvocation(packArgs(version));
    const pack = spawnSync(inv.command, inv.args, { cwd: tmp, stdio: 'inherit', shell: false });
    if (pack.error) throw pack.error;
    if (pack.status !== 0) throw new Error(`npm pack exited ${pack.status}${pack.signal ? ` (${pack.signal})` : ''}`);
    const args = extractArgs(readdirSync(tmp));
    const untar = spawnSync('tar', args, { cwd: tmp, stdio: 'inherit', shell: false });
    if (untar.error) throw untar.error;
    if (untar.status !== 0) throw new Error(`tar ${args.join(' ')} exited ${untar.status}${untar.signal ? ` (${untar.signal})` : ''}`);
    const tgz = args[1];
    const pkg = join(tmp, 'package');
    const meta = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));
    const build = readFileSync(join(pkg, 'skills/modern-web-guidance/skill-version.txt'), 'utf8').trim();
    const dest = join(ROOT, 'guidance');
    rmSync(dest, { recursive: true, force: true });
    cpSync(pkg, dest, { recursive: true });
    const gap = indexGap(dest);
    const vendored = buildVendored({ npmVersion: meta.version, build, tgz, gap });
    writeFileSync(join(dest, 'VENDORED.json'), JSON.stringify(vendored, null, 2) + '\n');
    console.log(`Vendored modern-web-guidance ${meta.version} (content ${build})`);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    main();
  } catch (err) {
    console.error(err && err.message ? err.message : String(err));
    process.exitCode = 1;
  }
}
