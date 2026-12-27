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
 * Which probes may be recovered at all, and why. A recycle gives a fresh target with a re-injected library, which is not
 * the page that was being measured: the library may have added nodes, started animations or changed layout. So a probe is
 * recoverable only when its answer is a fact about the page's own DOM, which re-injection does not change - and every
 * other probe stays lost, with the gate refusing the run, which is what the refusal rule is for.
 *
 * The set is written out rather than inferred from the shape of the call: an unnamed probe is not recoverable.
 */
export const RECOVERABLE = new Map([
  ['address', 'the address block is read from the page\'s own DOM; re-injecting the library does not change what it says'],
  ['hidden content', 'what stays hidden is a property of the page\'s own elements, not of the library'],
  ['audit', 'the page audit reads headings, contrast and structure from the DOM'],
  ['more', 'the page-wide reads take their facts from the DOM'],
]);

/**
 * The probes that measure what the library did or what is on screen. Re-issuing one of these after a recycle measures a
 * second injection, not the value that was lost, so they are refused with the reason rather than silently recovered.
 */
export const NOT_RECOVERABLE = new Map([
  ['visual-empty', 'the answer is a screenshot of what is on screen'],
  ['empty-visual', 'the answer is a screenshot of what is on screen'],
  ['motion-hooks', 'the answer is what the library did to the page'],
  ['effect-kind', 'the answer is what the library did to the page'],
  ['rhythm lib', 'the library itself is what was measured'],
  ['rhythm load', 'the library itself is what was measured'],
  ['rhythm shot', 'the answer is a screenshot of what is on screen'],
  ['rhythm scroll', 'the answer is what the library did as the page scrolled'],
  ['rhythm height', 'the answer is what the library did to the layout'],
  ['rhythm tab', 'the answer is what the library did to the page'],
  ['rhythm crop', 'the answer is a screenshot of what is on screen'],
  ['fades', 'the answer is read from the pixels of a screenshot'],
  ['pictures', 'the answer is what the page is showing at that moment'],
  ['timelines', 'the answer is what the library did to the page'],
  ['scene', 'the answer is what the library did to the page'],
  ['moments', 'the answer is what the library did to the page'],
]);

/**
 * May this probe be recovered? Answered from the two sets above and nothing else.
 * @param {string} name the name the call was lost under
 * @returns {{ ok: boolean, why: string }}
 */
export function recoverable(name) {
  if (RECOVERABLE.has(name)) return { ok: true, why: RECOVERABLE.get(name) };
  if (NOT_RECOVERABLE.has(name)) return { ok: false, why: `${name} is not recoverable: ${NOT_RECOVERABLE.get(name)}` };
  return { ok: false, why: `${name} is not in the recoverable set, and a probe is only recoverable when its answer is a fact about the page's own DOM` };
}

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
 * @param {string} [name] the name the call was lost under; only the names in RECOVERABLE may be recovered
 * @returns {Promise<{ ok: boolean, value?: any, verdict: Verdict | { verdict: 'not attempted', browserMs: null, targetListed: null }, recovered?: { restored: string, attempt: string }, why?: string }>}
 */
export async function recover(deps, expr, ms, name = '') {
  // the decision comes first: a probe outside the set is refused before anything is asked or recycled
  const may = recoverable(name);
  if (!may.ok) return { ok: false, verdict: { verdict: 'not attempted', browserMs: null, targetListed: null }, why: may.why };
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
    return { ok: true, value, verdict, recovered: { restored: put.restored || 'the page', attempt: 'a second attempt on a rebuilt page, not the answer that was lost' } };
  } catch (e) {
    return { ok: false, verdict, why: `the second attempt was silent too: ${String(e && e.message || e).slice(0, 80)}` };
  }
}

/**
 * The caller's job: read the position, ask `recover()`, and - when the value comes back - withdraw the loss from both
 * lists the checker keeps and hand back a note saying the value is a second attempt. Injected the same way, because this
 * is where the two defects lived: a withdrawal that compared objects against strings, and a position hint read on the
 * silent tab with the default budget, so a silent renderer cost a second minute and then refused to recover.
 *
 * The position is a convenience, never the value: a hint that cannot be read means "recover anyway, without the scroll
 * restore", and only a position that was read and did not come back keeps the probe lost.
 * @param {{ tab: any, errors?: any[] & { lost?: any[] }, openTab: () => Promise<any>, loadLib: (t: any) => Promise<any>, url: string, sleep: (ms: number) => Promise<any>, adopt?: (t: any) => void }} deps
 * @param {string} name
 * @param {string} expr
 * @param {number} ms
 * @param {{ hintMs?: number }} [opts]
 */
export async function recoverProbe(deps, name, expr, ms, opts = {}) {
  const hintMs = opts.hintMs || 2000;
  const before = deps.tab && deps.tab.eval ? await deps.tab.eval('Math.round(scrollY)', hintMs).catch(() => null) : null;
  /** @type {any} */ let fresh = null;
  let rebuilt = false;
  const rec = await recover({
    cdp: deps.tab.cdp,
    targetId: deps.tab.targetId,
    recycle: async () => {
      fresh = await deps.openTab();
      await fresh.goto(deps.url);
      await deps.loadLib(fresh);
      rebuilt = true;
      return fresh;
    },
    restore: async (t) => {
      if (before == null) return { ok: true, restored: 'the page was reloaded and the library re-injected; the scroll position could not be read, so nothing was restored' };
      await t.eval(`window.__cc && window.__cc.scrollTo(${before})`).catch(() => {});
      await deps.sleep(250);
      const now = await t.eval('Math.round(scrollY)', hintMs).catch(() => null);
      return now === before
        ? { ok: true, restored: `scroll ${before}, library re-injected` }
        : { ok: false, why: `the rebuilt page sits at ${now} instead of ${before}` };
    },
    evalOn: (t, e, m) => t.eval(e, m),
  }, expr, ms, name);
  // The value stays refused when the position did not come back - that is the measurement being honest. But the renderer
  // we recovered is alive, and `ctx.tab` would still point at the target that went silent, so every probe after this one
  // in the same module - the crops, the screenshots - would run on a dead tab and be lost too, while a live one sat open
  // until the browser closed. So a page that was rebuilt is adopted even though its value was refused (A823). Only a page
  // that could not be rebuilt at all is closed, and the reason says which of the two happened.
  if (!rec.ok) {
    if (rebuilt) {
      if (fresh && deps.adopt) deps.adopt(fresh);
      return { ok: false, why: rec.why, adopted: true };
    }
    if (fresh && typeof fresh.close === 'function') await fresh.close().catch(() => {});
    return { ok: false, why: `${rec.why} (the page could not be rebuilt, so the run keeps the tab it had)`, closed: true };
  }
  // `errors` holds strings and `lost` holds objects: a withdrawal that knows only one shape leaves the printed report
  // saying the probe failed while the note beside it says it recovered (A822)
  const nameOf = (v) => (v && typeof v === 'object' ? v.name : String(v).split(':')[0]);
  for (const arr of [deps.errors, deps.errors && deps.errors.lost]) {
    if (!Array.isArray(arr)) continue;
    for (let i = arr.length - 1; i >= 0; i--) if (nameOf(arr[i]) === name) arr.splice(i, 1);
  }
  if (fresh && deps.adopt) deps.adopt(fresh);
  return {
    ok: true, value: rec.value, verdict: rec.verdict.verdict, restored: rec.recovered.restored,
    note: { check: name, sev: 'WARN', id: 0, sel: '(the page)', text: '', msg: `recovered: the ${name} probe was read again on a rebuilt page after the renderer went silent (${rec.verdict.verdict}; ${rec.recovered.restored}). The value is a second attempt at the same question, not the answer that was lost.` },
  };
}

/**
 * Bring a rebuilt page up the way the walk that lost its probe brought the first one up. The order is the walk's own:
 * fonts, the ready wait, the settle sleep, the library, then prescroll. A rebuild that skipped the font wait would measure
 * a page in fallback metrics and move exactly the rect-based reads - a short section, a hero button under the fold - so
 * the two paths are the same steps in the same order rather than "probably covered by prescroll's duration" (A825).
 * @param {{ fonts: (t: any) => Promise<any>, waitReady: (t: any) => Promise<any>, sleep: (ms: number) => Promise<any>, inject: (t: any) => Promise<any>, prescroll: (t: any) => Promise<any>, settle: (t: any) => Promise<any> }} steps
 * @param {any} tab
 */
/**
 * How long the walk settles for after prescroll, in one place so the first walk and a rebuilt page cannot drift apart:
 * a recovered read taken before it would judge mid-fade elements as not shown, which is a false clean.
 * @param {boolean} quick
 */
export const settleMs = (quick) => (quick ? 1200 : 400);

export async function rebuildPage(steps, tab) {
  await steps.fonts(tab);
  await steps.waitReady(tab);
  await steps.sleep(1800);
  await steps.inject(tab);
  await steps.prescroll(tab);
  // the walk sleeps after prescroll before it reads anything, and a rebuild that stopped at prescroll would read while
  // elements are still mid-fade: `shown()` would call them not shown and the recovered probe would come back with fewer
  // findings than the first walk - a false clean produced by the recovery path itself (A826)
  await steps.settle(tab);
  return tab;
}

/**
 * One probe with the recovery path around it, in the shape a walk uses: read once through `deps.safe`, and on a loss ask
 * `recoverProbe()` for a second attempt on a rebuilt page, keep the new tab, and record the note. This is the wiring the
 * deep pass uses for `audit` and `more`, kept here rather than inline so a test can pin it - the module tests covered the
 * names, not the wiring, and "goes through the recovery path" was only readable in the diff (A825).
 * @param {{ tab: any, errors: any, safe: (name: string, fn: () => Promise<any>) => Promise<any>, openTab: () => Promise<any>, loadLib: (t: any) => Promise<any>, url: string, sleep: (ms: number) => Promise<any>, adopt: (t: any) => void, recovered: any[], rebuild?: (t: any) => Promise<any> }} deps
 * @param {string} name
 * @param {string} expr
 * @param {number} ms
 */
export async function probeOrRecover(deps, name, expr, ms) {
  const v = await deps.safe(name, () => deps.tab.eval(expr, ms));
  if (v != null) return v;
  const rec = await recoverProbe({
    tab: deps.tab, errors: deps.errors, openTab: deps.openTab,
    loadLib: deps.loadLib || ((t) => t.eval('1')),
    url: deps.url, sleep: deps.sleep, adopt: deps.adopt,
  }, name, expr, ms);
  if (!rec.ok) return null;
  if (deps.recovered) deps.recovered.push(rec.note);
  return rec.value;
}
