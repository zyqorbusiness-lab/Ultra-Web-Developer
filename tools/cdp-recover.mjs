// R-384: what a run should do when a CDP call goes silent, instead of only saying that it did.
//
// The evidence that shaped this: across every checker run on disk, all 30 lost calls read `CDP timeout` - not one read
// `CDP socket closed` or a target-closed error - so the session stayed open and the same tab answered again afterwards.
// A dead target is therefore not what we have been seeing; something stops answering for tens of seconds and then comes
// back. Three things can do that and they need different answers, so the first job is to tell them apart at the moment
// it happens, with calls that never touch the renderer:
//
//   browser answers, target listed     -> the renderer is blocked (a long task, or a compositor/GPU stall)
//   browser answers, target not listed -> the target is gone
//   browser does not answer            -> the browser itself is starved or gone
//
// Then the call is re-issued once on a fresh target, and the result is marked as recovered rather than passed off as the
// original answer: it comes from a new target at a restored position, which is a second attempt at the same question.
// If the position cannot be restored exactly the probe stays lost - a wrong-but-answered probe is worse than a gap.

/**
 * The three outcomes of asking the browser process about a silence, plus the timings that produced them.
 * @typedef {{ verdict: 'renderer blocked' | 'target gone' | 'target state unknown' | 'browser unresponsive', browserMs: number | null, targetListed: boolean | null }} Verdict
 */

/**
 * Ask the browser process two questions that never touch the renderer: does it answer at all, and does it still know the
 * target. Both have a short budget of their own, so a starved browser is reported as starved rather than waited on.
 * @param {{ send: (method: string, params?: any, sessionId?: any, ms?: number) => Promise<any> }} cdp
 * @param {string} targetId
 * @param {number} [ms]
 * @returns {Promise<Verdict>}
 */
export async function discriminate(cdp, targetId, ms = 2000) {
  const t0 = Date.now();
  let version = null;
  try { version = await cdp.send('Browser.getVersion', {}, undefined, ms); } catch { version = null; }
  if (!version) return { verdict: 'browser unresponsive', browserMs: null, targetListed: null };
  const browserMs = Date.now() - t0;
  let listed = null;
  try {
    const { targetInfos } = await cdp.send('Target.getTargets', {}, undefined, ms);
    listed = Array.isArray(targetInfos) ? targetInfos.some((t) => t.targetId === targetId) : null;
  } catch { listed = null; }
  // the browser answered, so the silence belongs to the target: either it is still there and blocked, or it is gone -
  // but only when the target list was actually read. A `Target.getTargets` that threw leaves the target's state unknown,
  // and that is its own verdict rather than a guess at the more interesting of the two: a browser under pressure is
  // exactly when an unrelated call fails, so this is the case that will happen (A819).
  if (listed === null) return { verdict: 'target state unknown', browserMs, targetListed: null };
  if (listed === false) return { verdict: 'target gone', browserMs, targetListed: false };
  return { verdict: 'renderer blocked', browserMs, targetListed: listed };
}

/**
 * Recover one lost call: discriminate, recycle the target, restore the position, re-issue once. Never twice - a second
 * silence means the renderer is gone, and that is the refusal rule's business rather than a third try's.
 *
 * The dependencies are injected so the whole path can be tested without a browser that stops answering, which is the
 * only way it ever gets run before it matters.
 * @param {{
 *   cdp: { send: (method: string, params?: any, sessionId?: any, ms?: number) => Promise<any> },
 *   targetId: string,
 *   recycle: () => Promise<any>,
 *   restore: (tab: any) => Promise<{ ok: boolean, restored?: string, why?: string }>,
 *   evalOn: (tab: any, expr: string, ms: number) => Promise<any>,
 *   discriminate?: (cdp: any, targetId: string, ms?: number) => Promise<Verdict>,
 * }} deps
 * @param {string} expr
 * @param {number} ms
 * @returns {Promise<{ ok: boolean, value?: any, verdict: Verdict, recovered?: { restored: string }, why?: string }>}
 */
export async function recover(deps, expr, ms) {
  const ask = deps.discriminate || discriminate;
  const verdict = await ask(deps.cdp, deps.targetId);
  // nothing can be recycled when the state is not known: an unresponsive browser, or one that answered but would not
  // say whether the target is still there. Both refuse rather than guess, and the probe stays lost.
  if (verdict.verdict === 'browser unresponsive') return { ok: false, verdict, why: 'the browser did not answer, so there was nothing to recycle' };
  if (verdict.verdict === 'target state unknown') return { ok: false, verdict, why: 'the browser answered but would not say whether the target is still there, so nothing was recycled' };
  let tab;
  try { tab = await deps.recycle(); } catch (e) { return { ok: false, verdict, why: `the target could not be recycled: ${String(e && e.message || e).slice(0, 80)}` }; }
  const put = await deps.restore(tab);
  // a probe answered at the wrong position is not the measurement that was lost
  if (!put || !put.ok) return { ok: false, verdict, why: `the position could not be restored${put && put.why ? `: ${put.why}` : ''}` };
  try {
    const value = await deps.evalOn(tab, expr, ms);
    return { ok: true, value, verdict, recovered: { restored: put.restored || 'the page' } };
  } catch (e) {
    return { ok: false, verdict, why: `the second attempt was silent too: ${String(e && e.message || e).slice(0, 80)}` };
  }
}
