// Cross-platform tools regression tests (P3): the same code paths must work on
// Windows, macOS and Linux. Windows-only shapes (drive letters, UNC, .cmd) are
// exercised through path.win32 / fileURLToPath's windows option so they run on
// every CI OS, and the R-231 owner patch adds the windows-latest CI job that runs this file for real.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { walkFiles, isPathInside, runSync, npmInvocation, pythonCommand, moduleDir, isMainModule } from '../tools/cross-platform.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');

function fixture() {
  const base = mkdtempSync(path.join(tmpdir(), 'xplat-'));
  const root = path.join(base, 'repo root'); // a space in the path, on purpose
  mkdirSync(path.join(root, 'nested', 'deep'), { recursive: true });
  mkdirSync(path.join(root, '.hidden-dir'), { recursive: true });
  mkdirSync(path.join(root, 'node_modules', 'dep'), { recursive: true });
  writeFileSync(path.join(root, 'a file.md'), 'a');
  writeFileSync(path.join(root, 'nested', 'deep', 'हिंदी guide.md'), 'b'); // encoded in any file URL
  writeFileSync(path.join(root, '.hidden.md'), 'c');
  writeFileSync(path.join(root, '.hidden-dir', 'inside.md'), 'd');
  writeFileSync(path.join(root, 'node_modules', 'dep', 'index.md'), 'e');
  const outside = path.join(base, 'outside.md');
  writeFileSync(outside, 'outside');
  return { base, root, outside };
}

test('walkFiles: nested, hidden and spaced/encoded names, deterministic order', () => {
  const { root } = fixture();
  const rel = walkFiles(root, { skipDirs: ['node_modules'] }).map((p) => path.relative(root, p).split(path.sep).join('/'));
  assert.deepEqual(rel, ['.hidden-dir/inside.md', '.hidden.md', 'a file.md', 'nested/deep/हिंदी guide.md']);
  // same tree, same order, every run
  assert.deepEqual(walkFiles(root, { skipDirs: ['node_modules'] }), walkFiles(root, { skipDirs: ['node_modules'] }));
  // hidden excluded only when the caller says so
  const noHidden = walkFiles(root, { skipDirs: ['node_modules'], includeHidden: false })
    .map((p) => path.relative(root, p).split(path.sep).join('/'));
  assert.deepEqual(noHidden, ['a file.md', 'nested/deep/हिंदी guide.md']);
});

test('walkFiles: symlinks are never followed or yielded, a symlinked root is refused', (t) => {
  const { base, root, outside } = fixture();
  try {
    symlinkSync(outside, path.join(root, 'linked-file.md'));
    symlinkSync(base, path.join(root, 'linked-dir'), 'junction');
  } catch { t.skip('symlinks not permitted on this machine'); return; }
  const found = walkFiles(root, { skipDirs: ['node_modules'] });
  assert.ok(!found.some((p) => p.includes('linked')), `symlink leaked into walk: ${found}`);
  assert.ok(!found.some((p) => p === outside), 'outside file reached through the tree');
  assert.throws(() => walkFiles(path.join(root, 'linked-dir')), /symlinked root/);
});

test('walkFiles: a missing root throws instead of returning an empty pass', () => {
  assert.throws(() => walkFiles(path.join(tmpdir(), 'xplat-does-not-exist-zzz')), /ENOENT/);
  const { root } = fixture();
  assert.throws(() => walkFiles(path.join(root, 'a file.md')), /not a directory/);
});

test('isPathInside: sibling-prefix, parent escape and Windows drive letters', () => {
  assert.equal(isPathInside('/repo', '/repo/a/b.md'), true);
  assert.equal(isPathInside('/repo', '/repo'), true);
  assert.equal(isPathInside('/repo', '/repo-evil/a.md'), false, 'sibling sharing a prefix is outside');
  assert.equal(isPathInside('/repo', '/repo/../etc/passwd'), false);
  const w = path.win32;
  assert.equal(isPathInside('C:\\Users\\A B\\repo', 'C:\\Users\\A B\\repo\\tools\\x.mjs', w), true);
  assert.equal(isPathInside('C:\\repo', 'C:\\repo-evil\\x.mjs', w), false);
  assert.equal(isPathInside('C:\\repo', 'D:\\evil\\x.mjs', w), false, 'another drive is outside');
  assert.equal(isPathInside('\\\\server\\share\\repo', '\\\\server\\share\\repo\\x.mjs', w), true);
});

test('file URLs decode spaces and encoded names; Windows drive and UNC shapes', () => {
  const { root } = fixture();
  const file = path.join(root, 'nested', 'deep', 'हिंदी guide.md');
  assert.equal(fileURLToPath(pathToFileURL(file).href), file);
  assert.equal(moduleDir(pathToFileURL(path.join(root, 'tools', 'x.mjs')).href), path.join(root, 'tools'));
  // The exact shapes URL.pathname gets wrong: a leading slash before the drive
  // letter and percent-encoding left in place.
  assert.equal(
    fileURLToPath('file:///C:/Users/A%20B/repo/tools/x.mjs', { windows: true }),
    'C:\\Users\\A B\\repo\\tools\\x.mjs',
  );
  assert.equal(
    fileURLToPath('file://server/share/a%20b/x.mjs', { windows: true }),
    '\\\\server\\share\\a b\\x.mjs',
  );
});

test('runSync: argument arrays keep spaces/metacharacters literal, failure is reported', () => {
  const echo = runSync(process.execPath, ['-e', 'process.stdout.write(JSON.stringify(process.argv.slice(1)))', 'a b', '$(rm -rf ~); echo pwned']);
  assert.equal(echo.status, 0, echo.stderr);
  assert.deepEqual(JSON.parse(echo.stdout), ['a b', '$(rm -rf ~); echo pwned'], 'arguments were re-parsed by a shell');
  const fail = runSync(process.execPath, ['-e', 'process.exit(3)']);
  assert.equal(fail.status, 3, 'nonzero exit must surface, not read as success');
  const missing = runSync('xplat-no-such-command-zzz', ['--version']);
  assert.ok(missing.error, 'a missing command must surface as an error');
  assert.notEqual(missing.status, 0);
});

test('npmInvocation: node + npm-cli.js, never a shell, Windows refuses to fall back', () => {
  const win = npmInvocation(['pack', 'x@1.0.0'], {
    platform: 'win32', execPath: 'C:\\Program Files\\nodejs\\node.exe', exists: () => true,
  });
  assert.equal(win.command, 'C:\\Program Files\\nodejs\\node.exe');
  assert.deepEqual(win.args, ['C:\\Program Files\\nodejs\\node_modules\\npm\\bin\\npm-cli.js', 'pack', 'x@1.0.0']);
  assert.throws(
    () => npmInvocation(['pack'], { platform: 'win32', execPath: 'C:\\node\\node.exe', exists: () => false }),
    /refusing to fall back to a shell/,
  );
  const posix = npmInvocation(['run', 'validate'], {
    platform: 'linux', execPath: '/usr/bin/node', exists: () => true,
  });
  assert.deepEqual(posix, { command: '/usr/bin/node', args: ['/usr/lib/node_modules/npm/bin/npm-cli.js', 'run', 'validate'] });
  assert.equal(pythonCommand({ platform: 'win32', env: {} }), 'python');
  assert.equal(pythonCommand({ platform: 'linux', env: {} }), 'python3');
  assert.equal(pythonCommand({ platform: 'win32', env: { PYTHON: 'py' } }), 'py');
});

test('no tool or skill script derives a path from URL.pathname or a file:// string', () => {
  const offenders = [];
  for (const dir of ['tools', 'bin', 'skills']) {
    for (const p of walkFiles(path.join(ROOT, dir), { skipDirs: ['node_modules', 'taste-skill'] })) {
      if (!p.endsWith('.mjs')) continue;
      const text = readFileSync(p, 'utf8');
      if (/(?<!decodeURIComponent\()new URL\(import\.meta\.url\)\.pathname/.test(text)) offenders.push(`${path.relative(ROOT, p)}: undecoded URL.pathname`);
      if (/`file:\/\/\$\{process\.argv/.test(text)) offenders.push(`${path.relative(ROOT, p)}: file:// argv compare`);
      if (/\bexecSync\s*\(/.test(text)) offenders.push(`${path.relative(ROOT, p)}: execSync shell string`);
      if (/shell:\s*true/.test(text)) offenders.push(`${path.relative(ROOT, p)}: shell:true`);
    }
  }
  assert.deepEqual(offenders, []);
});

test('validate traverses natively: no external find anywhere in tools', () => {
  for (const p of walkFiles(path.join(ROOT, 'tools'))) {
    if (!p.endsWith('.mjs')) continue;
    assert.ok(!/['"]find['"]/.test(readFileSync(p, 'utf8')), `${path.relative(ROOT, p)} still shells out to find`);
  }
  assert.match(read('tools/validate.mjs'), /walkFiles\(guidesDir\)/);
});

test('qa-harness engine truth: package, lockfile, root, CI and README agree on Node 22', () => {
  const qa = JSON.parse(read('skills/qa-harness/package.json'));
  const lock = JSON.parse(read('skills/qa-harness/package-lock.json'));
  const rootPkg = JSON.parse(read('package.json'));
  assert.equal(qa.engines.node, '>=22.0.0');
  assert.equal(lock.packages[''].engines.node, qa.engines.node, 'lockfile root engines drifted from package.json');
  assert.equal(rootPkg.engines.node, qa.engines.node, 'qa-harness and repo root disagree');
  // The locked Playwright must actually run on the declared floor.
  const pw = lock.packages['node_modules/playwright'];
  const pwCore = lock.packages['node_modules/playwright-core'];
  assert.ok(pw && pwCore, 'playwright/playwright-core missing from the lockfile');
  for (const dep of [pw, pwCore]) {
    const floor = Number((dep.engines.node.match(/>=\s*(\d+)/) || [])[1]);
    assert.ok(floor <= 22, `locked playwright needs Node ${dep.engines.node}, above the declared 22 floor`);
  }
  assert.match(read('.github/workflows/ci.yml'), /node-version: 22/);
  assert.match(read('skills/qa-harness/README.md'), /Node 22 or newer/);
  assert.ok(!/Node 18/.test(read('skills/qa-harness/README.md')), 'README still promises Node 18');
});

test('the cross-platform CI smoke is in the workflow, not in a register entry', () => {
  // R-231 used to be recorded as owner action because the connected integration could not write .github/workflows (403).
  // The owner approved the hardening and it landed, so the record is the workflow itself now: this asserts the job is
  // there and that the entry no longer claims it is waiting on someone.
  const wf = read('.github/workflows/cross-platform.yml');
  assert.match(wf, /cross-platform:/);
  assert.match(wf, /os: \[windows-latest, macos-latest\]/);
  const register = read('docs/ISSUE-REGISTER.md');
  assert.match(register, /R-231/);
  assert.match(register, /Status: FIXED \(24 Dec 2026\)/);
  assert.ok(!/R-231[\s\S]{0,2000}Status: REQUIRES OWNER ACTION/.test(register), 'the entry no longer says the hardening is waiting on the owner');
});

test('isMainModule: spaces, encoded names and Windows drive letters match', () => {
  assert.equal(isMainModule('file:///C:/Users/A%20B/repo/route.mjs', 'C:\\Users\\A B\\repo\\route.mjs', { windows: true }), true);
  assert.equal(isMainModule('file:///C:/Users/A%20B/repo/route.mjs', 'c:\\users\\a b\\repo\\route.mjs', { windows: true }), true, 'Windows paths are case-insensitive');
  assert.equal(isMainModule('file:///C:/repo/route.mjs', 'C:\\repo\\other.mjs', { windows: true }), false);
  const { root } = fixture();
  const self = path.join(root, 'nested', 'deep', 'हिंदी guide.md');
  assert.equal(isMainModule(pathToFileURL(self).href, self, { windows: false }), true);
  assert.equal(isMainModule(pathToFileURL(self).href, undefined, { windows: false }), false);
});
