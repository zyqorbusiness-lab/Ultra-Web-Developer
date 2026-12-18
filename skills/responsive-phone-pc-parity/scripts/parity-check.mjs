#!/usr/bin/env node
// parity-check.mjs: load a URL at the desktop + phone viewport matrix and report what breaks parity.
// Usage: node parity-check.mjs <url> [--phone-url url] [--out dir] [--sizes 1440x900,390x844,...] [--cta "selector"] [--json report.json]
// Needs Playwright: `npm i -D playwright` (or set PLAYWRIGHT=/path/to/playwright-core/index.mjs and CHROME=/path/to/chrome).
// Exit code 1 when any size has: horizontal overflow, console or resource errors, text < 12px, tap targets < 44px, inputs < 16px,
// or (with --cta) the CTA outside the first screen. MIT, Zyqor Studio.
import fs from 'node:fs';
const args = process.argv.slice(2); const url = args.find((a) => !a.startsWith('--') && !args[args.indexOf(a) - 1]?.startsWith('--'));
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
if (!url) { console.error('usage: node parity-check.mjs <url> [--phone-url url] [--out dir] [--sizes WxH,...] [--cta selector] [--json file]'); process.exit(2); }
const SIZES = opt('sizes', '1920x1080,1440x900,1280x800,1024x768,768x1024,430x932,390x844,375x667,360x740,844x390').split(',').map((s) => s.split('x').map(Number));
const out = opt('out', 'parity-shots'); fs.mkdirSync(out, { recursive: true });
const phoneUrl = opt('phone-url', null);
const knownPhone = phoneUrl ? new URL(phoneUrl, url) : null;
const landedOnPhone = (finalUrl) => {
  if (!knownPhone) return false;
  const landed = new URL(finalUrl);
  return landed.origin === knownPhone.origin && landed.pathname === knownPhone.pathname &&
    [...knownPhone.searchParams].every(([key, value]) => landed.searchParams.getAll(key).includes(value));
};
const cta = opt('cta', null); const jsonOut = opt('json', null);
const accepted = JSON.parse(opt('accepted-selectors', '[]'));
let pw; try { pw = await import(process.env.PLAYWRIGHT || 'playwright'); } catch { console.error('Playwright not found: npm i -D playwright (or set PLAYWRIGHT)'); process.exit(2); }
const chromium = pw.chromium || pw.default?.chromium;
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const report = []; let bad = 0;
for (const [w, h] of SIZES) {
  const phone = w < 768 || (h < 500 && w < 1000);
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: phone ? 2 : 1, isMobile: phone, hasTouch: phone });
  const page = await ctx.newPage(); const errors = []; const warns = [];
  const resources = new Map(); const documentAborts = [];
  const note = (kind, reason, raw, type) => {
    const u = new URL(raw);
    if (!/^https?:$/.test(u.protocol)) return;
    const url = u.origin + u.pathname;
    if (kind === 'http' && reason === '404' && type !== 'document' && u.pathname === '/favicon.ico') {
      warns.push('favicon.ico 404 (add <link rel="icon" href="data:,">)'); return;
    }
    if (kind === 'network' && reason === 'net::ERR_ABORTED' && type !== 'document') {
      warns.push(`request canceled: ${url}`); return;
    }
    // A client-side redirect cancels the document request it replaces, and Chromium reports that cancel on the document
    // itself. Decide once the navigation settles: landed elsewhere means the cancel was the redirect working.
    if (kind === 'network' && reason === 'net::ERR_ABORTED' && type === 'document') { documentAborts.push({ kind, reason, url, type }); return; }
    // The resource type is kept with the error: a tablet parity run reported this list red once in the field and did not
    // reproduce, and a failure that says only kind/reason/url cannot tell a stylesheet 404 from a cancelled image.
    resources.set(`${kind} ${reason} ${url}`, { kind, reason, url, type: type || 'unknown' });
  };
  page.on('response', r => { if (r.status() >= 400) note('http', String(r.status()), r.url(), r.request().resourceType()); });
  page.on('requestfailed', r => note('network', r.failure()?.errorText || 'request failed', r.url(), r.resourceType()));
  page.on('console', m => {
    if (m.type() !== 'error') return;
    const loc = m.location().url || '';
    if (/\/favicon\.ico(?:[?#]|$)/.test(loc) && /404/.test(m.text())) {
      warns.push('favicon.ico 404 (add <link rel="icon" href="data:,">)'); return;
    }
    errors.push(m.text());
  });
  page.on('pageerror', e => errors.push(String(e)));
  const requestedUrl = phone && knownPhone ? knownPhone.href : url;
  await page.goto(requestedUrl, { waitUntil: 'networkidle' }).catch(e => errors.push('goto: ' + e.message));
  await page.waitForTimeout(800);
  const landedUrl = page.url();
  for (const d of documentAborts) {
    if (/^https?:/.test(landedUrl) && landedUrl !== requestedUrl) warns.push(`document request canceled by a redirect: ${d.url}`);
    else resources.set(`network ${d.reason} ${d.url}`, d);
  }
  const r = await page.evaluate(({ cta, accepted }) => {
    const vw = document.documentElement.clientWidth, vh = innerHeight; const vis = (el) => { const s = getComputedStyle(el); const b = el.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && b.width > 0 && b.height > 0 && !el.closest('[aria-hidden="true"]'); };
    const name = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.classList.length ? '.' + el.classList[0] : '');
    const overflow = document.documentElement.scrollWidth > vw + 1;
    const culprits = overflow ? [...document.querySelectorAll('body *')].filter((el) => { const b = el.getBoundingClientRect(); return b.right > vw + 1 && getComputedStyle(el).position !== 'fixed' && !el.closest('[data-overflow-ok]'); }).slice(0, 8).map((el) => name(el) + ' right=' + Math.round(el.getBoundingClientRect().right)) : [];
    const small = []; const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const t = walker.currentNode, el = t.parentElement;
      if (!t.textContent.trim() || !vis(el) || el.closest('script, style, title, desc')) continue;
      let size = parseFloat(getComputedStyle(el).fontSize);
      // SVG font-size is in user units. The local vertical axis gives screen CSS pixels even when the text rotates.
      if (el instanceof SVGTextContentElement) {
        const matrix = el.getScreenCTM();
        if (!matrix) continue;
        size *= Math.hypot(matrix.c, matrix.d);
      }
      if (size < 12 && !accepted.some((s) => { try { return el.matches(s); } catch { return false; } })) {
        small.push(name(el) + ' ' + Number(size.toFixed(2)) + 'px');
      }
    }
    const targets = [...document.querySelectorAll('a[href],button,input,select,textarea,[role=button],summary')].filter(vis).filter((el) => {
      const b = el.getBoundingClientRect(); const inline = el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.closest('p,li'); return !inline && (b.width < 44 || b.height < 44); }).map((el) => name(el) + ' ' + Math.round(el.getBoundingClientRect().width) + 'x' + Math.round(el.getBoundingClientRect().height));
    const inputs = [...document.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=range]),select,textarea')].filter(vis).filter((el) => parseFloat(getComputedStyle(el).fontSize) < 16).map(name);
    let ctaOk = null; if (cta) { const el = document.querySelector(cta); if (!el) ctaOk = false; else { scrollTo(0, 0); const b = el.getBoundingClientRect(); ctaOk = b.top >= 0 && b.bottom <= vh && b.left >= 0 && b.right <= vw; } }
    return { overflow, culprits, small: [...new Set(small)].slice(0, 10), targets: targets.slice(0, 10), inputs, ctaOk };
  }, { cta, accepted });
  await page.screenshot({ path: `${out}/${w}x${h}.jpg`, type: 'jpeg', quality: 70 });
  const finalUrl = page.url();
  const phoneChecks = phone || landedOnPhone(finalUrl);
  const resourceErrors = [...resources.values()];
  const fails = []; if (resourceErrors.length) fails.push('resources'); if (r.overflow) fails.push('overflow'); if (errors.length) fails.push('console'); if (r.small.length) fails.push('small-text');
  if (phoneChecks && r.targets.length) fails.push('small-targets'); if (phoneChecks && r.inputs.length) fails.push('input<16px'); if (r.ctaOk === false) fails.push('cta-below-fold');
  if (fails.length) bad++;
  report.push({ size: `${w}x${h}`, phone, phoneChecks, requestedUrl, finalUrl, fails, ...r, errors, resourceErrors, warns });
  if (warns.length) console.log('  warning: ' + [...new Set(warns)].join('; '));
  console.log(`${String(w + 'x' + h).padEnd(10)} ${fails.length ? 'FAIL ' + fails.join(',') : 'ok'}${r.culprits.length ? '  overflow: ' + r.culprits.join('; ') : ''}${r.small.length ? '  small text: ' + r.small.slice(0, 3).join('; ') : ''}${phoneChecks && r.targets.length ? '  targets: ' + r.targets.slice(0, 3).join('; ') : ''}${resourceErrors.length ? '  resources: ' + resourceErrors.slice(0, 3).map(({ kind, reason, url }) => `${kind === 'http' ? 'HTTP ' : ''}${reason} ${url}`).join(' | ') : ''}${errors.length ? '  errors: ' + errors.slice(0, 2).join(' | ') : ''}`);
  await ctx.close();
}
await browser.close();
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(report, null, 2));
console.log('Not verified: server-selected UA variants and undisclosed phone URLs. This uses the default Chromium user agent. Supply --phone-url (folder gate: sibling phoneFile in qa.config.json) for an alternate build.');
console.log(bad ? `PARITY FAIL at ${bad} size(s); screenshots in ${out}/` : `PARITY OK at ${SIZES.length} sizes; screenshots in ${out}/`);
process.exit(bad ? 1 : 0);
