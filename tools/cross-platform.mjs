// cross-platform.mjs: the small set of filesystem, path and subprocess rules every
// repo tool shares, so Windows, macOS and Linux take the same code path instead of
// each tool inventing its own. MIT, Zyqor Studio (Sujon Hoque) 2026.
//
// The rules, and why each one exists:
//   - Traversal is native fs, never an external `find`: Windows has no GNU find, and
//     a filename with a newline broke the old split-on-\n parsing. Entries are sorted
//     by code point so the order is deterministic on every filesystem.
//   - Symlinks are never followed and never yielded: a link inside the tree pointing
//     outside it must not pull outside files into a repo check (or let a check read
//     them as repo content). A symlinked root is refused outright for the same reason.
//   - Hidden files are included unless the caller says otherwise: the old `find`
//     included them, so dropping them silently would narrow every check built on it.
//     Callers that skip .git/node_modules say so explicitly via skipDirs.
//   - Containment is path.relative-based, not a string prefix: a sibling folder whose
//     name extends the root's (repo-evil beside repo) passes a prefix test, and on
//     Windows a different drive letter makes relative() return an absolute path,
//     which is also outside.
//   - Subprocesses are argument arrays with shell:false, always. A path with spaces
//     or shell metacharacters is then one argument, never re-parsed. npm is invoked
//     through node + npm-cli.js because npm.cmd cannot be spawned without a shell on
//     modern Node (EINVAL), and a shell is exactly what this file refuses.
import { spawnSync } from 'node:child_process';
import { existsSync, lstatSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** True when `child` is `parent` itself or inside it, under the given path rules. */
export function isPathInside(parent, child, pathImpl = path) {
  const rel = pathImpl.relative(pathImpl.resolve(parent), pathImpl.resolve(child));
  return rel === '' || (!rel.startsWith('..' + pathImpl.sep) && rel !== '..' && !pathImpl.isAbsolute(rel));
}

/**
 * Every regular file under `root`, as absolute paths, sorted deterministically.
 * Symlinks (to files or folders) are skipped, never followed. Hidden entries are
 * included unless includeHidden is false. skipDirs names folders not to descend
 * into, at any depth. Throws when root is missing, not a directory, or a symlink:
 * a check that cannot see its tree must fail loudly, not pass on an empty list.
 */
export function walkFiles(root, { skipDirs = [], includeHidden = true } = {}) {
  const absRoot = path.resolve(root);
  const rootStat = lstatSync(absRoot); // throws ENOENT for a missing root: intended
  if (rootStat.isSymbolicLink()) throw new Error(`refusing to walk a symlinked root: ${absRoot}`);
  if (!rootStat.isDirectory()) throw new Error(`not a directory: ${absRoot}`);
  const skip = new Set(skipDirs);
  const out = [];
  const walk = (dir) => {
    const entries = readdirSync(dir, { withFileTypes: true })
      .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    for (const entry of entries) {
      if (!includeHidden && entry.name.startsWith('.')) continue;
      if (entry.isSymbolicLink()) continue; // never follow, never yield
      const p = path.join(dir, entry.name);
      if (!isPathInside(absRoot, p)) continue; // cannot happen via readdir names; belt and braces
      if (entry.isDirectory()) {
        if (!skip.has(entry.name)) walk(p);
      } else if (entry.isFile()) {
        out.push(p);
      }
      // sockets, fifos and devices are not repo content: skipped, not read
    }
  };
  walk(absRoot);
  return out;
}

/** The directory holding the module at `importMetaUrl`, decoded correctly on every OS. */
export function moduleDir(importMetaUrl) {
  return path.dirname(fileURLToPath(importMetaUrl));
}

/**
 * Run a command as an argument array, never through a shell. Returns the spawnSync
 * result untouched: callers decide what a nonzero status or a spawn error means,
 * but neither is ever hidden here.
 */
export function runSync(command, args, options = {}) {
  return spawnSync(command, args, { encoding: 'utf8', shell: false, ...options });
}

/**
 * How to invoke npm without a shell: node running npm's own CLI entry, located
 * relative to the node binary (beside it on Windows, ../lib on POSIX). Falls back
 * to the bare `npm` name only on POSIX, where it is a real executable; on Windows
 * a missing npm-cli.js is an error rather than a silent shell fallback.
 */
export function npmInvocation(args, { platform = process.platform, execPath = process.execPath, exists = existsSync } = {}) {
  const pathImpl = platform === 'win32' ? path.win32 : path.posix;
  const cli = platform === 'win32'
    ? pathImpl.join(pathImpl.dirname(execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js')
    : pathImpl.join(pathImpl.dirname(execPath), '..', 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js');
  if (exists(cli)) return { command: execPath, args: [cli, ...args] };
  if (platform === 'win32') throw new Error(`npm-cli.js not found beside node (${cli}); refusing to fall back to a shell`);
  return { command: 'npm', args: [...args] };
}

/** The Python interpreter name for this platform; PYTHON env wins when set. */
export function pythonCommand({ platform = process.platform, env = process.env } = {}) {
  if (env.PYTHON) return env.PYTHON;
  return platform === 'win32' ? 'python' : 'python3';
}

/**
 * True when the module at `importMetaUrl` is the process entry point. Compares
 * decoded filesystem paths, so spaces, encoded names and Windows drive letters
 * all match; the old `import.meta.url === 'file://' + process.argv[1]` failed on
 * every one of those. Skill scripts that also load in a browser carry a small
 * pure-JS copy of this check, since they cannot import node:url there.
 */
export function isMainModule(importMetaUrl, argv1 = process.argv[1], { windows = process.platform === 'win32' } = {}) {
  if (!argv1) return false;
  try {
    const self = fileURLToPath(importMetaUrl, { windows });
    const pathImpl = windows ? path.win32 : path.posix;
    const invoked = pathImpl.resolve(argv1);
    return windows ? self.toLowerCase() === invoked.toLowerCase() : self === invoked;
  } catch { return false; }
}
