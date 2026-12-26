// R-384: the recovery path runs only when a browser stops answering, which is the one moment it has to be right - so it
// is tested against fakes rather than hoped at. Three attempts to provoke a real timeout failed for measured reasons
// (a lowered budget trips nothing at 120 ms and kills the run in setup at 10 ms; a stub that never answers stalls the run
// past two minutes; a 16 s page stall is absorbed by prescroll's 600 s budget). The fakes let the path run at all.
import test from 'node:test';
import assert from 'node:assert/strict';
import { discriminate, recover, recoverable } from '../tools/cdp-recover.mjs';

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
