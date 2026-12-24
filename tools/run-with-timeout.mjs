// run-with-timeout.mjs: run a command and kill it if it overruns, so a wedged child cannot hang the caller with no output.
// A rendered-eye sweep is the case this exists for: it launches a browser, walks widths and can wedge on a page it cannot
// settle, and a gate that waits forever is worse than a gate that records that it waited and stopped (R-12, A738).
// Returns { code, stdout, stderr, timedOut }. The child is killed with SIGKILL, which cannot be trapped; `code` is the
// child's exit code, or -1 when it could not start or was killed.
import { spawn } from 'node:child_process';

/** @param {{ timeoutMs?: number, env?: Record<string, string | undefined>, cwd?: string }} [options] */
export function runWithTimeout(cmd, args, options = {}) {
  const { timeoutMs = 180000, env = process.env, cwd } = options;
  return new Promise((done) => {
    let child;
    try { child = spawn(cmd, args, { env, cwd }); } catch (e) { done({ code: -1, stdout: '', stderr: String(e.message), timedOut: false }); return; }
    let stdout = '', stderr = '', timedOut = false, settled = false;
    // A killed child closes with a null code (it died on a signal); report -1 rather than null so a caller can print it.
    const finish = (code) => { if (settled) return; settled = true; clearTimeout(timer); done({ code: code === null || code === undefined ? -1 : code, stdout, stderr, timedOut }); };
    const timer = setTimeout(() => {
      timedOut = true;
      try { child.kill('SIGKILL'); } catch { /* already gone */ }
      // A child that ignores SIGKILL cannot, but the promise must not wait on it: the record says it timed out.
      setTimeout(() => finish(-1), 2000).unref?.();
    }, timeoutMs);
    child.stdout?.on('data', (d) => (stdout += d));
    child.stderr?.on('data', (d) => (stderr += d));
    child.on('close', (code) => finish(code));
    child.on('error', (e) => { stderr += String(e.message); finish(-1); });
  });
}
