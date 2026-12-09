import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(ROOT, 'skills/model-optimisation-phone');
const skill = readFileSync(join(DIR, 'SKILL.md'), 'utf8');
const report = JSON.parse(readFileSync(join(DIR, 'example/report.json'), 'utf8'));
const verifyOct = JSON.parse(readFileSync(join(DIR, 'example/verify.json'), 'utf8'));
const verifyDec = JSON.parse(readFileSync(join(DIR, 'example/verify-2026-12-08.json'), 'utf8'));

const mib = (b) => b / 1048576;

test('the recorded report agrees with the sizes the skill quotes (13.76 MB from 46 MB, budget 14MB, validator 0 errors)', () => {
  assert.equal(report.after.file_bytes, 14426752);
  assert.equal(mib(report.after.file_bytes).toFixed(2), '13.76');
  assert.equal(Math.round(mib(report.before.file_bytes)), 46);
  assert.equal(report.budget, 14680064); // 14 MiB, the --budget 14MB in the docs
  assert.equal(report.budget_ok, true);
  assert.equal(report.validation.errors, 0);
  assert.ok(skill.includes('13.76 MB'), 'skill quotes 13.76 MB');
  assert.ok(skill.includes('--budget 14MB'));
});

test('the GPU estimate in the report is the sum of its texture rows and matches the 272 MB the skill quotes', () => {
  const sum = report.after.textures.reduce((a, t) => a + t.gpu_bytes_est, 0);
  assert.equal(report.after.gpu_texture_bytes_est, sum);
  assert.equal(Math.round(mib(sum)), 272);
  assert.ok(skill.includes('272 MB'), 'skill quotes 272 MB');
  const at2048 = report.after.textures.filter((t) => t.width === 2048).length;
  assert.equal(at2048, 12); // the skill text must not say all 15 are 2048 px
  assert.ok(!/15 maps at 2048/.test(skill), 'stale "15 maps at 2048 px" wording');
});

test('the 8 Dec 2026 re-run verdict matches the skill quotes (IDENTICAL, worst 43.6 dB, 0.235%)', () => {
  assert.equal(verifyDec.verdict, 'IDENTICAL');
  assert.equal(verifyDec.worst.psnr, 43.6);
  assert.equal(verifyDec.worst.changed_pct, 0.235);
  assert.ok(skill.includes('43.6 dB') && skill.includes('0.235%'));
  assert.equal(verifyDec.bytes.optimised, report.after.file_bytes);
  assert.equal(verifyOct.bytes.optimised, report.after.file_bytes);
  for (const v of Object.values(verifyDec.per_view)) {
    assert.ok(v.psnr >= verifyDec.thresholds.psnr_min && v.changed_pct <= verifyDec.thresholds.changed_max_pct);
  }
});

test('verify.mjs and optimise.mjs exit codes match the skill text', () => {
  const vf = readFileSync(join(DIR, 'starter/verify.mjs'), 'utf8');
  assert.match(vf, /process\.exit\(result\.verdict === 'IDENTICAL' \? 0 : 5\)/);
  const op = readFileSync(join(DIR, 'starter/optimise.mjs'), 'utf8');
  assert.match(op, /process\.exit\(3\)/); // refused settings
  assert.match(op, /process\.exit\(2\)/); // over budget
  assert.match(op, /if \(validation\.errors\) process\.exit\(4\)/); // validator errors
});
