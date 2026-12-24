// R-25: the probe that decides whether the remote preview check runs or reports NOT RUN. Both branches are tested here
// with a fake fetch, so the decision itself never depends on the network it is judging.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { unreachablePreviews } from '../tools/preview-probe.mjs';

const URL_A = 'https://example.invalid/a.webp';
const URL_B = 'https://example.invalid/b.webp';

test('R-25: a URL that produces no response is reported as unreachable, with the reason', async () => {
  const fetchImpl = async () => { const e = new Error('fetch failed'); e.cause = { code: 'UND_ERR_CONNECT_TIMEOUT' }; throw e; };
  const out = await unreachablePreviews([URL_A], { fetchImpl });
  assert.equal(out.length, 1);
  assert.match(out[0], /example\.invalid\/a\.webp: UND_ERR_CONNECT_TIMEOUT/);
});

test("R-25: 429 and 5xx are the network's, a 4xx is the repository's", async () => {
  assert.deepEqual(await unreachablePreviews([URL_A], { fetchImpl: async () => ({ status: 200 }) }), []);
  assert.deepEqual(await unreachablePreviews([URL_A], { fetchImpl: async () => ({ status: 404 }) }), [], 'a 404 must stay red, so it is not excused here');
  assert.match((await unreachablePreviews([URL_A], { fetchImpl: async () => ({ status: 503 }) }))[0], /HTTP 503/);
  assert.match((await unreachablePreviews([URL_A], { fetchImpl: async () => ({ status: 429 }) }))[0], /HTTP 429/);
});

test('R-25: every unreachable URL is listed, not only the first', async () => {
  let n = 0;
  const fetchImpl = async () => { n += 1; if (n === 1) return { status: 200 }; const e = new Error('boom'); e.cause = { code: 'ETIMEDOUT' }; throw e; };
  const out = await unreachablePreviews([URL_A, URL_B], { fetchImpl });
  assert.equal(out.length, 1);
  assert.match(out[0], /b\.webp: ETIMEDOUT/);
});
