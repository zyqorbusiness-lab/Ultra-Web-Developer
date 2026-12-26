// R-384: the recovery path runs only when a browser stops answering, which is the one moment it has to be right - so it
// is tested against fakes rather than hoped at. Three attempts to provoke a real timeout failed for measured reasons
// (a lowered budget trips nothing at 120 ms and kills the run in setup at 10 ms; a stub that never answers stalls the run
// past two minutes; a 16 s page stall is absorbed by prescroll's 600 s budget). The fakes let the path run at all.
import test from 'node:test';
import assert from 'node:assert/strict';
import { discriminate, recover, recoverable, recoverProbe, probeOrRecover, rebuildPage, settleMs } from '../tools/cdp-recover.mjs';

const browser = (version = true, listed = true) => ({
  send: async (method) => {
    if (method === 'Browser.getVersion') { if (!version) throw new Error('CDP timeout: Browser.getVersion after 2000 ms'); return { product: 'Chrome/120' }; }
    if (method === 'Target.getTargets') return { targetInfos: listed ? [{ targetId: 't-1' }] : [{ targetId: 't-2' }] };
    throw new Error('unexpected ' + method);
  },
});

test('a browser that answers with the target listed means the renderer was blocked', async () => {
  const v = await discriminate(browser(true, true), 't-1');
  assert.equal(v.verdict, 'renderer blocked');
  assert.equal(v.targetListed, true);
  assert.ok(typeof v.browserMs === 'number' && v.browserMs >= 0, 'the browser timing is recorded');
});

test('a browser that answers with the target gone means the target died', async () => {
  const v = await discriminate(browser(true, false), 't-1');
  assert.equal(v.verdict, 'target gone');
  assert.equal(v.targetListed, false);
});

test('a browser that does not answer is reported as starved rather than waited on', async () => {
  const v = await discriminate(browser(false, true), 't-1');
  assert.equal(v.verdict, 'browser unresponsive');
  assert.equal(v.browserMs, null);
});

// the case that will actually happen: a browser under pressure answers one call and fails the next. The target's state
// is then unknown, and unknown is its own verdict rather than a guess at "blocked" (A819).
const browserWithTargetsDown = {
  send: async (method) => {
    if (method === 'Browser.getVersion') return { product: 'Chrome/120' };
    if (method === 'Target.getTargets') throw new Error('CDP timeout: Target.getTargets after 2000 ms');
    throw new Error('unexpected ' + method);
  },
};

test('a browser that answers but will not say whether the target is there reports the state as unknown', async () => {
  const v = await discriminate(browserWithTargetsDown, 't-1');
  assert.equal(v.verdict, 'target state unknown');
  assert.equal(v.targetListed, null);
  assert.ok(typeof v.browserMs === 'number', 'the browser did answer, and that is recorded');
});

test('an unknown target state refuses before any recycle, rather than picking the interesting verdict', async () => {
  let recycles = 0;
  const r = await recover({
    cdp: browserWithTargetsDown,
    targetId: 't-1',
    recycle: async () => { recycles++; return { id: 'fresh' }; },
    restore: async () => ({ ok: true, restored: 'scroll 0' }),
    evalOn: async () => 42,
  }, 'window.__cc.address()', 60000, 'address');
  assert.equal(r.ok, false);
  assert.equal(recycles, 0, 'nothing is recycled when the target state was not found out');
  assert.equal(r.verdict.verdict, 'target state unknown');
  assert.match(r.why, /would not say whether the target/);
});

const deps = (over = {}) => ({
  cdp: browser(true, true),
  targetId: 't-1',
  recycle: async () => ({ id: 'fresh' }),
  restore: async () => ({ ok: true, restored: 'scroll 1200, after 3 screens walked' }),
  evalOn: async () => 42,
  ...over,
});

test('a lost call is re-issued once on a fresh target and marked as recovered, with what was restored', async () => {
  const r = await recover(deps(), 'window.__cc.measure(3)', 120000, 'address');
  assert.equal(r.ok, true);
  assert.equal(r.value, 42);
  assert.equal(r.verdict.verdict, 'renderer blocked');
  assert.equal(r.recovered.restored, 'scroll 1200, after 3 screens walked');
});

test('the recycle happens once, and a second silence is not tried again', async () => {
  let recycles = 0, tries = 0;
  const r = await recover(deps({
    recycle: async () => { recycles++; return { id: 'fresh' }; },
    evalOn: async () => { tries++; throw new Error('CDP timeout: Runtime.evaluate after 60000 ms'); },
  }), 'window.__cc.measure(3)', 120000, 'address');
  assert.equal(r.ok, false);
  assert.equal(recycles, 1, 'one recycle');
  assert.equal(tries, 1, 'one re-issue, no loop');
  assert.match(r.why, /second attempt was silent/);
});

test('a position that cannot be restored leaves the probe lost rather than answering it somewhere else', async () => {
  let tries = 0;
  const r = await recover(deps({
    restore: async () => ({ ok: false, why: 'the page is 200px shorter than it was' }),
    evalOn: async () => { tries++; return 42; },
  }), 'window.__cc.measure(3)', 120000, 'address');
  assert.equal(r.ok, false);
  assert.equal(tries, 0, 'the probe is not re-issued at the wrong position');
  assert.match(r.why, /could not be restored/);
});

test('a browser that does not answer is not recycled at all', async () => {
  let recycles = 0;
  const r = await recover(deps({
    cdp: browser(false, true),
    recycle: async () => { recycles++; return { id: 'fresh' }; },
  }), 'window.__cc.measure(3)', 120000, 'address');
  assert.equal(r.ok, false);
  assert.equal(recycles, 0, 'nothing to recycle in a browser that is not there');
  assert.equal(r.verdict.verdict, 'browser unresponsive');
});

// The recoverable set is the decision, so it is tested on both sides: what may be recovered, and what is refused before
// anything is asked or recycled (A820).
test('a probe whose answer is a fact about the DOM may be recovered', () => {
  assert.equal(recoverable('address').ok, true);
  assert.equal(recoverable('hidden content').ok, true);
  assert.match(recoverable('address').why, /DOM/);
});

test('a probe that measures the library or the screen is refused with its reason', () => {
  for (const name of ['visual-empty', 'rhythm lib', 'motion-hooks', 'effect-kind', 'rhythm shot']) {
    const r = recoverable(name);
    assert.equal(r.ok, false, name + ' must not be recoverable');
    assert.match(r.why, /not recoverable/);
  }
});

test('a probe with no name, or a name nobody recorded, is not recoverable', () => {
  assert.equal(recoverable('').ok, false);
  assert.equal(recoverable('some new probe').ok, false);
});

test('a refused probe is refused before any browser call or recycle', async () => {
  let asked = 0, recycles = 0;
  const r = await recover({
    cdp: { send: async () => { asked++; return {}; } },
    targetId: 't-1',
    recycle: async () => { recycles++; return { id: 'fresh' }; },
    restore: async () => ({ ok: true, restored: 'scroll 0' }),
    evalOn: async () => 42,
  }, 'window.__h.diffH()', 45000, 'visual-empty');
  assert.equal(r.ok, false);
  assert.equal(asked, 0, 'the browser is not asked about a probe that cannot be recovered');
  assert.equal(recycles, 0, 'nothing is recycled');
  assert.equal(r.verdict.verdict, 'not attempted');
  assert.match(r.why, /screenshot/);
});

test('a recovered value says it is a second attempt on a rebuilt page', async () => {
  const r = await recover(deps(), 'window.__cc.address()', 60000, 'address');
  assert.equal(r.ok, true);
  assert.match(r.recovered.attempt, /second attempt on a rebuilt page/);
});

// The caller is where both defects Court found actually lived, so it is tested at the caller's own level: the printed
// list (`errors`, which holds strings like "CDP timeout: Runtime.evaluate after 60000 ms") as well as `lost` (objects),
// the hint's own budget, and what a hint that cannot be read or does not come back means for the probe (A822).
const ptab = (scroll, over = {}) => ({
  cdp: browser(true, true),
  targetId: 't-1',
  goto: async () => undefined,
  close: async () => undefined,
  eval: async (expr, ms) => {
    if (expr === 'Math.round(scrollY)') return scroll;
    if (/scrollTo/.test(expr)) return undefined;
    return 42;
  },
  ...over,
});

const pdeps = (over = {}) => {
  const seen = { evals: [], opened: 0, adopted: null, slept: [] };
  // the shapes the checker itself keeps (lose()): the printed list holds "check: message" strings, and `lost` holds
  // objects. A withdrawal that knows only the object shape leaves the printed line standing (A822).
  const errors = ['address: CDP timeout: Runtime.evaluate after 60000 ms', 'rhythm shot: CDP timeout: Page.captureScreenshot after 45000 ms'];
  errors.lost = [{ name: 'address', why: 'CDP timeout: Runtime.evaluate after 60000 ms' }, { name: 'rhythm shot', why: 'CDP timeout: Page.captureScreenshot after 45000 ms' }];
  return {
    seen,
    deps: {
      tab: ptab(1200),
      errors,
      openTab: async () => { seen.opened++; return ptab(1200, { eval: async (expr, ms) => { seen.evals.push([expr, ms]); if (expr === 'Math.round(scrollY)') return 1200; if (/scrollTo/.test(expr)) return undefined; return 42; } }); },
      loadLib: async () => {},
      url: 'https://example.test/showcase/humdinger',
      sleep: async (ms) => { seen.slept.push(ms); },
      adopt: (t) => { seen.adopted = t; },
      ...over,
    },
  };
};

test('a recovery withdraws the loss from the printed list as well as from lost', async () => {
  const { deps, seen } = pdeps();
  const rec = await recoverProbe(deps, 'address', 'window.__cc.address()', 60000);
  assert.equal(rec.ok, true);
  assert.equal(rec.value, 42);
  assert.equal(seen.opened, 1, 'one fresh tab');
  assert.deepEqual([...deps.errors], ['rhythm shot: CDP timeout: Page.captureScreenshot after 45000 ms'], 'the printed list no longer says the address probe failed');
  assert.deepEqual(deps.errors.lost.map((l) => l.name), ['rhythm shot'], 'and the object list lost only its own entry');
  assert.equal(seen.adopted && seen.adopted.targetId, 't-1', 'the probes after this one run on the rebuilt page');
});

test('the position hint is read with its own short budget, not the probe\'s 60 s', async () => {
  const { deps, seen } = pdeps();
  const calls = [];
  deps.tab = ptab(1200, { eval: async (expr, ms) => { calls.push([expr, ms]); return expr === 'Math.round(scrollY)' ? 1200 : 42; } });
  const rec = await recoverProbe(deps, 'address', 'window.__cc.address()', 60000);
  assert.equal(rec.ok, true);
  const hint = calls.find(([e]) => e === 'Math.round(scrollY)');
  assert.deepEqual(hint, ['Math.round(scrollY)', 2000], 'a silent renderer costs two seconds here, not a second minute');
  const hints = seen.evals.filter(([e]) => e === 'Math.round(scrollY)');
  assert.ok(hints.length > 0 && hints.every(([, ms]) => ms === 2000), 'every scroll read on the rebuilt page uses the hint budget');
  assert.deepEqual(seen.evals.filter(([, ms]) => ms === 60000).map(([e]) => e), ['window.__cc.address()'], 'the probe itself keeps its own budget, and only the probe');
});

test('a position that cannot be read recovers anyway, and says nothing was restored', async () => {
  const { deps, seen } = pdeps();
  deps.tab = ptab(0, { eval: async () => { throw new Error('CDP timeout: Runtime.evaluate after 2000 ms'); } });
  const rec = await recoverProbe(deps, 'address', 'window.__cc.address()', 60000);
  assert.equal(rec.ok, true, 'the hint is a convenience, not the measurement');
  assert.match(rec.restored, /could not be read/);
  assert.match(rec.note.msg, /nothing was restored/);
  assert.equal(seen.opened, 1);
  assert.equal(deps.errors.length, 1, 'the address loss is still withdrawn');
});

test('a position that was read and does not come back refuses the value but keeps the live page', async () => {
  const { deps, seen } = pdeps();
  deps.tab = ptab(1200);
  let closed = 0;
  deps.openTab = async () => { seen.opened++; return ptab(900, { close: async () => { closed++; } }); };
  const rec = await recoverProbe(deps, 'address', 'window.__cc.address()', 60000);
  assert.equal(rec.ok, false, 'the value stays refused: it was not read at the position that was lost');
  assert.match(rec.why, /sits at 900 instead of 1200/);
  assert.equal(deps.errors.length, 2, 'the printed loss stays');
  assert.equal(deps.errors.lost.length, 2, 'and so does the object one');
  assert.equal(rec.adopted, true);
  assert.ok(seen.adopted, 'the rebuilt page is adopted: the probes after this one must not run on the silent target');
  assert.equal(closed, 0, 'a live page is not closed to keep a tab pointer tidy');
});

test('a page that could not be rebuilt is closed, and the reason says that rather than a wrong position', async () => {
  const { deps, seen } = pdeps();
  let closed = 0;
  deps.openTab = async () => { seen.opened++; return ptab(1200, { goto: async () => { throw new Error('CDP timeout: Page.navigate after 30000 ms'); }, close: async () => { closed++; } }); };
  const rec = await recoverProbe(deps, 'address', 'window.__cc.address()', 60000);
  assert.equal(rec.ok, false);
  assert.equal(rec.closed, true);
  assert.match(rec.why, /could not be recycled/);
  assert.match(rec.why, /could not be rebuilt/);
  assert.equal(closed, 1, 'the stray tab is closed');
  assert.equal(seen.adopted, null, 'and the run keeps the tab it had, which is the one that went silent');
});

test('the recovered probe is handed back as a WARN that says it is a second attempt', async () => {
  const { deps } = pdeps();
  const rec = await recoverProbe(deps, 'address', 'window.__cc.address()', 60000);
  assert.equal(rec.note.check, 'address');
  assert.equal(rec.note.sev, 'WARN');
  assert.match(rec.note.msg, /recovered/);
  assert.match(rec.note.msg, /second attempt at the same question/);
});

test('the page-wide probes recover and withdraw the same way, on the names the walk uses', async () => {
  for (const name of ['audit', 'more']) {
    const { deps, seen } = pdeps();
    deps.errors = [`${name}: CDP timeout: Runtime.evaluate after 120000 ms`, 'rhythm shot: CDP timeout: Page.captureScreenshot after 45000 ms'];
    deps.errors.lost = [{ name, why: 'CDP timeout: Runtime.evaluate after 120000 ms' }, { name: 'rhythm shot', why: 'CDP timeout: Page.captureScreenshot after 45000 ms' }];
    const rec = await recoverProbe(deps, name, 'window.__cc.' + name + '()', 120000);
    assert.equal(rec.ok, true, name + ' is in the recoverable set and its caller asks again');
    assert.deepEqual([...deps.errors], ['rhythm shot: CDP timeout: Page.captureScreenshot after 45000 ms'], name + ': the printed loss is withdrawn');
    assert.deepEqual(deps.errors.lost.map((l) => l.name), ['rhythm shot'], name + ': and the object one');
    assert.equal(rec.note.check, name);
    assert.match(rec.note.msg, /second attempt at the same question/);
    assert.ok(seen.adopted, name + ': the run continues on the rebuilt page');
  }
});

// Court's audit of A824: the rebuild skipped the font wait the first walk does, and `probe()` had no test at all - the
// module tests covered the names, not the wiring. Both are pinned here on the code the walk actually calls (A825).
test('a rebuilt page is brought up in the order the first one was: fonts, ready, settle, library, prescroll', async () => {
  const order = [];
  const step = (name) => async () => { order.push(name); };
  await rebuildPage({
    fonts: step('fonts'), waitReady: step('waitReady'), sleep: async (ms) => { order.push('sleep ' + ms); },
    inject: step('inject'), prescroll: step('prescroll'), settle: step('settle'),
  }, { id: 'rebuilt' });
  assert.deepEqual(order, ['fonts', 'waitReady', 'sleep 1800', 'inject', 'prescroll', 'settle'], 'the font wait is not optional: a page measured in fallback metrics moves the rect-based reads, and neither is the settle: a read taken before it judges mid-fade elements as not shown');
});

test('a lost audit or more is read again only after the rebuilt page is ready', async () => {
  const order = [];
  const { deps } = pdeps();
  const errors = []; // a walk's own list: the loss goes in, and a recovered probe takes it back out
  const safe = async (name, fn) => { try { return await fn(); } catch (e) { errors.push(`${name}: ${e.message}`); (errors.lost ||= []).push({ name, why: e.message }); return null; } };
  let live = ptab(0, { eval: async (expr) => { order.push(expr.startsWith('window.__cc') ? 'probe' : 'hint'); throw new Error('CDP timeout: Runtime.evaluate after 60000 ms'); } });
  const recovered = [];
  const got = await probeOrRecover({
    get tab() { return live; }, errors, safe, url: 'https://example.test/showcase/humdinger', sleep: async () => {},
    openTab: async () => { order.push('open'); return ptab(0, { eval: async (expr) => { order.push(expr.startsWith('window.__cc') ? 'probe' : 'hint'); return 7; } }); },
    loadLib: (t) => rebuildPage({
      fonts: async () => { order.push('fonts'); }, waitReady: async () => { order.push('waitReady'); }, sleep: async (ms) => { order.push('sleep ' + ms); },
      inject: async () => { order.push('inject'); }, prescroll: async () => { order.push('prescroll'); }, settle: async () => { order.push('settle'); },
    }, t),
    adopt: (t) => { live = t; },
    recovered,
  }, 'audit', 'window.__cc.audit([])', 120000);
  assert.equal(got, 7, 'the second attempt is the value the walk gets');
  assert.deepEqual(order, ['probe', 'hint', 'open', 'fonts', 'waitReady', 'sleep 1800', 'inject', 'prescroll', 'settle', 'probe'], 'the lost read, the position hint on the silent tab, then the whole rebuild including the settle, and only then the second read');
  assert.equal(recovered.length, 1);
  assert.equal(recovered[0].check, 'audit');
  assert.equal(errors.length, 0, 'the loss is withdrawn from the printed list');
  assert.equal(errors.lost.length, 0);
});

test('the settle after prescroll is one number, so the first walk and a rebuilt page cannot drift', () => {
  assert.equal(settleMs(true), 1200);
  assert.equal(settleMs(false), 400);
});
