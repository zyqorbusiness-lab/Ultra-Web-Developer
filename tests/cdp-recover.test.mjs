// R-384: the recovery path runs only when a browser stops answering, which is the one moment it has to be right - so it
// is tested against fakes rather than hoped at. Three attempts to provoke a real timeout failed for measured reasons
// (a lowered budget trips nothing at 120 ms and kills the run in setup at 10 ms; a stub that never answers stalls the run
// past two minutes; a 16 s page stall is absorbed by prescroll's 600 s budget). The fakes let the path run at all.
import test from 'node:test';
import assert from 'node:assert/strict';
import { discriminate, recover } from '../tools/cdp-recover.mjs';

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

const deps = (over = {}) => ({
  cdp: browser(true, true),
  targetId: 't-1',
  recycle: async () => ({ id: 'fresh' }),
  restore: async () => ({ ok: true, restored: 'scroll 1200, after 3 screens walked' }),
  evalOn: async () => 42,
  ...over,
});

test('a lost call is re-issued once on a fresh target and marked as recovered, with what was restored', async () => {
  const r = await recover(deps(), 'window.__cc.measure(3)', 120000);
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
  }), 'window.__cc.measure(3)', 120000);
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
  }), 'window.__cc.measure(3)', 120000);
  assert.equal(r.ok, false);
  assert.equal(tries, 0, 'the probe is not re-issued at the wrong position');
  assert.match(r.why, /could not be restored/);
});

test('a browser that does not answer is not recycled at all', async () => {
  let recycles = 0;
  const r = await recover(deps({
    cdp: browser(false, true),
    recycle: async () => { recycles++; return { id: 'fresh' }; },
  }), 'window.__cc.measure(3)', 120000);
  assert.equal(r.ok, false);
  assert.equal(recycles, 0, 'nothing to recycle in a browser that is not there');
  assert.equal(r.verdict.verdict, 'browser unresponsive');
});
