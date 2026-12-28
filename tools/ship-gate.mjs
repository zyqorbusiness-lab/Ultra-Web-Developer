#!/usr/bin/env node
// ship-gate.mjs: the one command that decides whether a site folder may be called done. It runs the repo's own checkers
// and fails on anything that did not pass, including a checker that crashed, was missing or was not run.
//   node tools/ship-gate.mjs <site-folder> --tier normal|advanced|premium [--type local-business] [--3d --video --configurator]
//                           [--static-only] [--deep] [--deep-timeout seconds] [--json out.json]
// Checks, in order: read-receipts (every skill on the route was printed by read-receipt.mjs, hash current), seo-check,
// copy-lint, tier-check, slop-check, gpu-check, web-security check, a11y-check, qa-harness, parity-check (browser),
// harden-check, spacing-check, budget-check (browser, served page), label-floor; --deep records the rendered-eye sweep without judging it.
// Verdict lines (the last line printed): GATE: PASS | GATE: FAIL <n> | GATE: INCOMPLETE <n> (checks not run).
// Exit 0 PASS, 1 FAIL, 3 INCOMPLETE. --static-only skips the browser checks and can therefore never PASS.
// A written report goes to <site>/.build/gate-report.json; that folder also holds the QA screenshots and the read receipts, and
// git ignores it (.build/ in .gitignore), so running the gate never dirties the working tree. MIT, Zyqor Studio (Sujon Hoque) 2026.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { skillCoverHash } from './skill-hash.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
{ // the pre-push hook is a local convenience only; CI (.github/workflows/ci.yml) is the real gate
  const inside = spawnSync('git', ['rev-parse', '--is-inside-work-tree'], { encoding: 'utf8', cwd: ROOT });
  if (inside.status === 0) {
    const hp = ((spawnSync('git', ['config', 'core.hooksPath'], { encoding: 'utf8', cwd: ROOT }).stdout) || '').trim();
    if (hp !== '.githooks') console.error(`ship-gate: WARN core.hooksPath is ${hp ? `'${hp}'` : 'unset'} (expected .githooks); the local pre-push hook is disabled. Fix: npm run hooks. CI is the real gate.`);
  }
}
const a = process.argv.slice(2);
const opt = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : null; };
const site = a.find((x, i) => !x.startsWith('--') && !['--tier', '--type', '--json'].includes(a[i - 1]));
const tier = opt('--tier');
if (!site || !['normal', 'advanced', 'premium'].includes(tier)) { console.error('usage: ship-gate.mjs <site-folder> --tier normal|advanced|premium [--type t] [--static-only] [--json out]'); process.exit(2); }
const dir = path.resolve(site); if (!fs.existsSync(dir)) { console.error('no such folder: ' + site); process.exit(2); }
const sk = (p) => path.join(ROOT, 'skills', p);
const routeArgs = ['--tier', tier, ...(opt('--type') ? ['--type', opt('--type')] : []), ...['--3d', '--video', '--configurator'].filter((f) => a.includes(f))];
const results = [];
const push = (name, status, detail) => { results.push({ name, status, detail }); console.log(`${status.padEnd(7)} ${name}${detail ? '  ' + detail : ''}`); };

// 1. read receipts
{
  const r = spawnSync(process.execPath, [sk('premium-website-playbook/scripts/route.mjs'), ...routeArgs, '--json'], { encoding: 'utf8' });
  if (r.status !== 0) push('read-receipts', 'ERROR', 'route.mjs failed');
  else {
    const need = JSON.parse(r.stdout).mustRead;
    let rec = {}; try { rec = JSON.parse(fs.readFileSync(path.join(dir, '.build', 'receipts.json'), 'utf8')); } catch {}
    const bad = [];
    for (const s of need) {
      const p = sk(s + '/SKILL.md'); if (!fs.existsSync(p)) { bad.push(s + ' (skill missing)'); continue; }
      // R-14: the receipt covers SKILL.md plus scripts/ and references/, so a checker edit stales it too.
      const h = skillCoverHash(s).sha256;
      if (!rec[s]) bad.push(s + ' (not read)'); else if (rec[s].sha256 !== h) bad.push(s + ' (changed since read)'); else if (!rec[s].acked) bad.push(s + ' (no ACK code given back)');
    }
    bad.length ? push('read-receipts', 'FAIL', `${bad.length} of ${need.length}: ${bad.slice(0, 6).join(', ')}${bad.length > 6 ? ', ...' : ''}; run: node tools/read-receipt.mjs ${site} --route ${routeArgs.join(' ')}`) : push('read-receipts', 'PASS', `${need.length} skills read`);
  }
}
// 2. checkers
const run = (name, script, args, browser) => {
  if (browser && a.includes('--static-only')) return push(name, 'NOTRUN', '--static-only');
  const p = path.join(ROOT, script); if (!fs.existsSync(p)) return push(name, 'ERROR', 'checker missing: ' + script);
  const r = spawnSync(process.execPath, [p, ...args], { encoding: 'utf8', timeout: 600000, cwd: dir });
  const lines = ((r.stdout || '') + (r.stderr || '')).trim().split('\n').filter(Boolean);
  const flags = lines.filter((l) => /\b(fail|error|✗|✖|missing|violation)/i.test(l)).slice(0, 2).map((l) => l.trim().slice(0, 110));
  const tail = r.status === 0 ? (lines.slice(-1)[0] || '') : (flags.length ? flags.join(' | ') : (lines.slice(-1)[0] || ''));
  if (r.error) return push(name, 'ERROR', String(r.error.message));
  // R-388: a checker has to say what it read. This is the one place every checker passes through, so a checker added
  // tomorrow inherits the rule instead of being trusted to remember it. No line means no PASS, whatever the exit code.
  const inputs = lines.find((l) => /^inputs: \d+ /.test(l));
  if (!inputs) return push(name, 'ERROR', `did not say what it read: no "inputs: N ..." line in its output (R-388). Last line: ${tail.slice(0, 160)}`);
  const counted = /^inputs: 0 .* - none by design$/.test(inputs);
  if (/^inputs: 0 /.test(inputs) && !counted) return push(name, 'FAIL', `read nothing: ${inputs.slice(0, 200)}`);
  r.status === 0 ? push(name, 'PASS', tail.slice(0, 120)) : r.status === 1 ? push(name, 'FAIL', tail.slice(0, 260)) : push(name, 'ERROR', `exit ${r.status}: ${tail.slice(0, 240)}`);
};
run('seo-check', 'skills/seo-and-meta/scripts/seo-check.mjs', [dir, '--quiet']);
run('copy-lint', 'skills/taste-skill/scripts/copy-lint.mjs', [dir]);
// R-04: the reference classification is a rule with no artifact until now. It WARNs by name when a build has none, so
// the two showcases that shipped before the rule existed are not reddened, and FAILs on a row a reader can fix.
// R-04 grandfathers the showcases that shipped before the rule existed: naming them here is the only way a zero rows
// count is allowed to pass, so a new site cannot inherit the exception by having no file.
// A path, not a basename: a folder merely named humdinger or tidepool must not inherit the exception (A867).
const NO_CLASSIFICATION_BY_DESIGN = new Set([path.join(ROOT, 'showcase', 'humdinger'), path.join(ROOT, 'showcase', 'tidepool')]);
run('reference-classification', 'tools/reference-classification.mjs', [dir, ...(NO_CLASSIFICATION_BY_DESIGN.has(path.resolve(dir)) ? ['--no-classification-expected'] : [])]);

run('tier-check', 'skills/premium-tiers-normal-advanced-premium/scripts/tier-check.mjs', [dir, '--tier', tier]);
// slop-check: three rules are FAIL by severity (all-caps-body, blinking, autoplay-media), two more fail at their own
// hard thresholds (tiny-text under 9px, low-contrast under 3:1), and its no-input error blocks a folder with no HTML or
// CSS. A WARN never blocks a site. R-02 in docs/ISSUE-REGISTER.md: before this line existed, a page with <video autoplay>
// and transition: all reached GATE: PASS.
run('slop-check', 'skills/anti-ui-slop/scripts/slop-check.mjs', [dir]);

// R-371: the spacing scale. A declared scale that a value breaks is a FAIL naming the value, the property and the file; a page
// that declares no scale is a WARN, not a PASS, and the line carries the file and the count. That last part is the lesson of
// R-25 and R-373: a page nobody measured must not print the same thing as a page that passed. The flat-page judgement is not
// checked here and stays in the guidance - nothing yet fires on the flat case while staying quiet on a good page.
{
  const tool = path.join(ROOT, 'skills/taste-skill/scripts/spacing-check.mjs');
  const r = spawnSync(process.execPath, [tool, dir, '--json'], { encoding: 'utf8', timeout: 120000, cwd: dir });
  let out = null; try { out = JSON.parse(r.stdout); } catch { /* reported below as an error, never as a pass */ }
  if (r.error || !out) push('spacing-check', 'ERROR', r.error ? String(r.error.message) : `no JSON from spacing-check: ${((r.stdout || '') + (r.stderr || '')).trim().split('\n').slice(-1)[0] || 'no output'}`.slice(0, 200));
  else if (out.fail.length) push('spacing-check', 'FAIL', `${out.fail.length} value(s) off the declared ${out.declared}px scale: ${out.fail.slice(0, 2).join(' | ')}`.slice(0, 260));
  else if (out.declared) push('spacing-check', 'PASS', `declared ${out.declared}px scale, ${out.declarations} spacing declaration(s) on it`);
  else push('spacing-check', 'WARN', `no scale declared, so ${out.declarations} spacing declaration(s) across ${out.distinct} value(s) were not judged: add /* spacing-check: scale 4px */ to the stylesheet to have them checked`);
}
// gpu-check: the JavaScript half of a page - a WebGL entry point with no fallback, work allocated inside a render loop,
// and GPU resources with no disposal path. All three rules are WARN, so nothing here blocks a site: each is a reading of
// source text, and the limit of each reading is in its own threshold (node skills/anti-ui-slop/scripts/gpu-check.mjs
// --rules). A site with no script passes and the line says how many sources it read. R-24 in docs/ISSUE-REGISTER.md.
run('gpu-check', 'skills/anti-ui-slop/scripts/gpu-check.mjs', [dir]);
run('web-security', 'skills/web-security/check.mjs', [dir]);
run('a11y-check', 'skills/accessibility-and-reduced-motion/scripts/a11y-check.mjs', [dir], true);
run('qa-harness', 'skills/qa-harness/qa.mjs', [dir, '--out', path.join(dir, '.build', 'qa-report')], true);
run('parity-check', 'tools/parity-site.mjs', [dir], true);

// harden-check: the pre-launch skill says a FAIL here blocks a launch (skills/pre-launch-checks/SKILL.md:29) and the
// delivery route requires it on sites with text or forms; the gate never ran it, so GATE: PASS could be printed on a site
// with no long-text protection at all (R-13). It reads HTML and CSS text, so it runs for every tier and every mode.
run('harden-check', 'skills/pre-launch-checks/scripts/harden-check.mjs', [dir]);


// budget-check: the route's step 14 requires a measured budget run (LCP <= 2.5 s, CLS <= 0.1 inside the tier budget)
// and the gate used to print GATE: PASS without one (R-13). It measures a served page, so the gate serves the folder
// and spawns the checker as a child it does NOT wait on synchronously: a blocking wait starves the server the child is
// loading from, which reads as a 30 s navigation timeout and would be reported as a budget failure that never happened.
// Exit 0 within budget (PASS), 1 over budget or the page failed to load (FAIL), 2 Playwright missing (NOTRUN, never PASS).
{
  const rel = 'skills/performance-desktop-max-and-mobile/scripts/budget-check.mjs';
  const script = path.join(ROOT, rel);
  const pwLocal = sk('qa-harness/node_modules/playwright-core/index.mjs');
  const pw = process.env.PLAYWRIGHT || (fs.existsSync(pwLocal) ? pathToFileURL(pwLocal).href : '');
  const cmd = `node tools/ship-gate.mjs ${site} --tier ${tier}` + (pw ? '' : ' with Playwright installed (npm i -D playwright)') +
    ` - or standalone: PLAYWRIGHT=${pw || '<playwright-core/index.mjs>'} node ${rel} <served url> --tier ${tier}`;
  if (a.includes('--static-only')) push('budget-check', 'NOTRUN', `--static-only, so no page was measured; run: ${cmd}`);
  else if (!fs.existsSync(script)) push('budget-check', 'ERROR', 'checker missing: ' + rel);
  else {
    let srv = null;
    try { const { serveDir } = await import(path.join(ROOT, 'skills/qa-harness/lib/server.mjs')); srv = await serveDir(dir, { fallbackRoot: ROOT }); }
    catch (e) { push('budget-check', 'NOTRUN', `could not serve ${site} (${String(e.message).split('\n')[0].slice(0, 90)}); run: ${cmd}`); }
    if (srv) {
      const { spawn } = await import('node:child_process');
      const out = await new Promise((done) => {
        const env = { ...process.env }; if (pw) env.PLAYWRIGHT = pw;
        const c = spawn(process.execPath, [script, srv.url, '--tier', tier], { env });
        let so = '', se = '';
        c.stdout.on('data', (d) => (so += d)); c.stderr.on('data', (d) => (se += d));
        c.on('close', (code) => done({ code, so, se }));
        c.on('error', (e) => done({ code: -1, so: '', se: String(e.message) }));
      });
      await srv.close();
      const lines = (out.so || '').split('\n').map((l) => l.trim()).filter(Boolean);
      const overs = lines.filter((l) => /^OVER /.test(l));
      const kept = lines.filter((l) => /own files|LCP ms|content ms/.test(l)).map((l) => l.replace(/^ok\s+/, ''));
      const errLine = (out.se || '').split('\n').map((l) => l.trim()).filter(Boolean).pop() || lines.slice(-1)[0] || '';
      if (out.code === 0) push('budget-check', 'PASS', (kept.join(' | ') || 'within the tier budget').slice(0, 200));
      else if (out.code === 2) push('budget-check', 'NOTRUN', `nothing was measured: Playwright is not available (${errLine.slice(0, 70)}); run: ${cmd}`);
      else if (out.code === 1 && overs.length) push('budget-check', 'FAIL', `${overs.length} over the ${tier} budget: ${overs.slice(0, 3).join(' | ')}`.slice(0, 260));
      else push('budget-check', 'FAIL', `the measurement did not complete (exit ${out.code}): ${errLine.slice(0, 150)}; run: ${cmd}`);
    }
  }
}

// The label floor: slop-check reports tiny-text as a WARN for its other callers, and a page we ship does not carry a
// label under the floor quietly. Every tiny-text finding on a showcase is a FAIL here unless a recorded acceptance in
// the folder's own SPEC.md (or its critique card) names that selector.
{
  const { labelFloor } = await import('./label-floor.mjs');
  const out = labelFloor(dir);
  if (out.error) push('label-floor', 'ERROR', out.error.slice(0, 200));
  else if (out.open.length) push('label-floor', 'FAIL', `${out.open.length} label(s) under the floor: ${out.open.slice(0, 3).map((o) => o.detail).join(' | ').slice(0, 200)}; raise it to 12px or record "tiny-text accepted: <selector> - <reason>" in SPEC.md`);
  else push('label-floor', 'PASS', `${out.findings.length} finding(s), ${out.accepted.length} accepted`);
}
// The gradient floor: docs/quality-gate.md asks for gradient-text = 0 and slop-check reports it as a WARN, so the gate
// was the weaker of the two - a showcase could fill its text with a gradient and still pass (A642). Every gradient-text
// finding on a showcase is a FAIL here unless a recorded acceptance in the folder's own SPEC.md (or its critique card)
// names that selector, the same shape as the label floor's escape.
{
  const { gradientFloor } = await import('./label-floor.mjs');
  const out = gradientFloor(dir);
  if (out.error) push('gradient-floor', 'ERROR', out.error.slice(0, 200));
  else if (out.open.length) push('gradient-floor', 'FAIL', `${out.open.length} gradient-filled text block(s): ${out.open.slice(0, 3).map((o) => o.detail).join(' | ').slice(0, 200)}; set the text in ink or record "gradient-text accepted: <selector> - <reason>" in SPEC.md`);
  else push('gradient-floor', 'PASS', `${out.findings.length} finding(s), ${out.accepted.length} accepted`);
}
// The contrast floor: docs/quality-gate.md asks every ink and background pair to pass WCAG, and slop-check only fails a
// pair under 3:1 - so a 3.45:1 body pair warned and shipped (A681). The gate fails the band unless SPEC.md records an
// acceptance. An acceptance cannot waive a pair under 3:1: that is a FAIL at slop-check itself, so the run fails before
// this block is reached.
{
  const { contrastFloor } = await import('./label-floor.mjs');
  const out = contrastFloor(dir);
  if (out.error) push('contrast-floor', 'ERROR', out.error.slice(0, 200));
  else if (out.open.length) push('contrast-floor', 'FAIL', `${out.open.length} pair(s) under the threshold WCAG sets for their size (4.5:1, or 3:1 for large text): ${out.open.slice(0, 3).map((o) => o.detail).join(' | ').slice(0, 200)}; raise the pair or record "contrast accepted: <selector> - <reason>" in SPEC.md`);
  else {
    const sizeAware = /** @type {any} */ (out).sizeAware || 0;
    push('contrast-floor', 'PASS', `${out.findings.length} finding(s), ${out.accepted.length} accepted${sizeAware ? `, ${sizeAware} large-text pair(s) meeting the 3:1 threshold` : ''}`);
  }
}

// The three taste floors: docs/quality-gate.md bans a violet-to-blue gradient, a linear default on a state change and a
// bounce curve on a shipped page, and slop-check only warns about each, so the gate passed them (A694, A696). Same
// mechanism as the label and gradient floors above, so an exception is written down rather than silently allowed.
{
  const { purpleGradientFloor, linearEasingFloor, bounceEasingFloor } = await import('./label-floor.mjs');
  /** @type {[string, (d: string) => any, string, string][]} */
  const floors = [
    ['purple-gradient-floor', purpleGradientFloor, 'purple-blue-gradient', "set the surface in the palette's own inks"],
    ['linear-easing-floor', linearEasingFloor, 'linear-easing', 'use an ease-out curve on the state change'],
    ['bounce-easing-floor', bounceEasingFloor, 'bounce-easing', 'use a curve that does not overshoot'],
  ];
  for (const [name, fn, rule, fix] of floors) {
    const out = fn(dir);
    if (out.error) push(name, 'ERROR', out.error.slice(0, 200));
    else if (out.open.length) push(name, 'FAIL', `${out.open.length} ${rule} finding(s): ${out.open.slice(0, 3).map((o) => o.detail).join(' | ').slice(0, 200)}; ${fix} or record "${rule} accepted: <key> - <reason>" in SPEC.md`);
    else push(name, 'PASS', `${out.findings.length} finding(s), ${out.accepted.length} accepted`);
  }
}

// --deep: the rendered-eye sweep (skills/taste-skill/scripts/consistency.mjs, 11,560 lines) is the repo's largest checker
// and it stays out of the verdict on purpose (R-12, docs/ENFORCEMENT.md). Its findings are a reviewer's judgement calls -
// "this reads wrong at 390px", "this link goes nowhere" - and every rule this gate fails on has an acceptance route as
// principled as the rule: a recorded acceptance in SPEC.md, a path exclusion, a declared exemption. A rendered-eye call has
// none, and a gate that fails work nobody can appeal is worse than a documented step a builder is expected to take. So the
// tool is a required per-page step in docs/ENFORCEMENT.md, and `--deep` runs it here, records what it found in the gate
// report under `deep`, and prints one INFO line. The verdict does not change in either direction.
let deep = null;
{
  const rel = 'skills/taste-skill/scripts/consistency.mjs';
  // SHIP_GATE_DEEP_SCRIPT points the sweep at another script: it is how the test proves a wedged sweep is killed and
  // recorded, without waiting on a real browser sweep.
  const script = process.env.SHIP_GATE_DEEP_SCRIPT || path.join(ROOT, rel);
  const outDir = path.join(dir, '.build', 'deep-consistency');
  const cmd = `node ${rel} <served url> --quick --json --out .build/deep-consistency --profile .build/chrome-consistency`;
  const deepTimeout = Number(opt('--deep-timeout') || 180) * 1000;
  if (!a.includes('--deep')) deep = { status: 'NOTRUN', reason: 'not asked for; pass --deep to record the sweep', command: cmd };
  else if (a.includes('--static-only')) deep = { status: 'NOTRUN', reason: '--static-only, and this checker needs a browser', command: cmd };
  else if (!fs.existsSync(script)) deep = { status: 'ERROR', reason: 'checker missing: ' + rel, command: cmd };
  else {
    let srv = null;
    try { const { serveDir } = await import(path.join(ROOT, 'skills/qa-harness/lib/server.mjs')); srv = await serveDir(dir, { fallbackRoot: ROOT }); }
    catch (e) { deep = { status: 'NOTRUN', reason: `could not serve ${site}: ${String(e.message).split('\n')[0].slice(0, 90)}`, command: cmd }; }
    if (srv) {
      const { runWithTimeout } = await import('./run-with-timeout.mjs');
      const out = await runWithTimeout(process.execPath, [script, srv.url, '--quick', '--json', '--out', outDir, '--profile', path.join(dir, '.build', 'chrome-consistency')], { timeoutMs: deepTimeout });
      await srv.close();
      const lines = ((out.stdout || '') + '\n' + (out.stderr || '')).split('\n').map((l) => l.trim()).filter(Boolean);
      const findings = lines.filter((l) => /^(FAIL|WARN)\b/.test(l)).slice(0, 50);
      if (out.timedOut) {
        // A wedged sweep is recorded, not waited on: the gate would otherwise hang with no output at all, which is the
        // state a reviewer cannot read (A738).
        deep = { status: 'RECORDED-TIMEOUT', timeoutSeconds: deepTimeout / 1000, findings, tail: lines.slice(-5), out: path.relative(ROOT, outDir), command: cmd, note: 'killed at the timeout, recorded, never part of the verdict' };
        console.log(`INFO    deep-consistency  killed after ${deepTimeout / 1000}s with no verdict; recorded as RECORDED-TIMEOUT in .build/gate-report.json (never part of the verdict)`);
      } else {
        deep = { status: out.code === 0 ? 'RECORDED' : 'RECORDED-WITH-FINDINGS', exit: out.code, findings, tail: lines.slice(-5), out: path.relative(ROOT, outDir), command: cmd, note: 'recorded, never part of the verdict' };
        console.log(`INFO    deep-consistency  ${findings.length} FAIL/WARN line(s) recorded in .build/gate-report.json (exit ${out.code}; never part of the verdict)`);
      }
    }
  }
}

const fail = results.filter((r) => r.status === 'FAIL' || r.status === 'ERROR').length, notrun = results.filter((r) => r.status === 'NOTRUN').length;
const verdict = fail ? `GATE: FAIL ${fail}` : notrun ? `GATE: INCOMPLETE ${notrun} (checks not run: a site is not done until they run and pass)` : 'GATE: PASS';
fs.mkdirSync(path.join(dir, '.build'), { recursive: true });
const rep = { site: dir, tier, at: new Date().toISOString(), results, verdict, deep };
fs.writeFileSync(path.join(dir, '.build', 'gate-report.json'), JSON.stringify(rep, null, 1)); if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify(rep, null, 1));
if (fail) console.log(`ranked findings: node tools/audit.mjs ${site} --tier ${tier}`);
console.log(verdict); process.exit(fail ? 1 : notrun ? 3 : 0);
