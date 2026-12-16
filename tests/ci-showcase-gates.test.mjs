import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const workflow = readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
const step = workflow.split('- name: Ship gate on the showcases\n')[1];
const script = step?.match(/\n        run: \|\n((?: {10}[^\n]+\n)+)/)?.[1];
assert.ok(script, 'showcase run block missing');
const mock = `node() {
  [ "$1" = tools/ship-gate.mjs ] || return 2
  printf '%s\\n' "$2"
  [ "$2" != "$FAIL_SITE" ] || return 1
}`;
const sites = ['showcase/tidepool', 'showcase/humdinger', 'showcase/neel'];

for (const fail of ['', ...sites]) test(`showcase CI runs all gates ${fail ? `even if ${fail} fails` : 'when clean'}`, () => {
  const r = spawnSync('bash', ['--noprofile', '--norc', '-eo', 'pipefail', '-c', `${mock}\n${script}`], {
    encoding: 'utf8', env: { ...process.env, FAIL_SITE: fail },
  });
  assert.equal(r.status, fail ? 1 : 0, r.stderr);
  assert.deepEqual(r.stdout.trim().split('\n'), sites, 'CI must retain every showcase verdict');
});
