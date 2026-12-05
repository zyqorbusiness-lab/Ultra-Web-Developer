#!/usr/bin/env node
// authz-matrix: run every route as every actor against YOUR OWN local or staging app and compare
// the status codes with what you expect. Zero dependencies. Free. Sequential, with a small delay.
// Safety: refuses any host that is not loopback unless you list it with --allow-host.
// Usage: node authz-matrix.mjs matrix.json [--allow-host staging.example.com] [--delay 50]
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--allow-host' && args[args.indexOf(a) - 1] !== '--delay');
const allow = [];
let delay = 50;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--allow-host') allow.push(args[++i]);
  if (args[i] === '--delay') delay = Number(args[++i]);
}
if (!file) { console.error('usage: authz-matrix.mjs matrix.json [--allow-host HOST] [--delay MS]'); process.exit(2); }

const cfg = JSON.parse(readFileSync(file, 'utf8'));
const base = new URL(cfg.base);
const loopback = ['localhost', '127.0.0.1', '[::1]', '::1'];
if (!loopback.includes(base.hostname) && !allow.includes(base.hostname)) {
  console.error(`refused: ${base.hostname} is not loopback. Only test apps you own. If it is your own staging host, pass --allow-host ${base.hostname}`);
  process.exit(2);
}

const vars = cfg.vars || {};
const fill = (s) => String(s).replace(/\{\{(\w+)\}\}/g, (_, k) => (k in vars ? vars[k] : `{{${k}}}`));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const matches = (want, got) => (Array.isArray(want) ? want : [want]).includes(got);

let bad = 0, total = 0;
const rows = [];
for (const route of cfg.routes) {
  for (const [actor, def] of Object.entries(cfg.actors)) {
    if (!(actor in route.expect)) continue;
    total++;
    const headers = { ...(def.headers || {}) };
    let body;
    if (route.body !== undefined) { body = JSON.stringify(route.body, (k, v) => (typeof v === 'string' ? fill(v) : v)); headers['content-type'] = 'application/json'; }
    let got;
    try {
      const res = await fetch(new URL(fill(route.path), base), { method: route.method || 'GET', headers, body, redirect: 'manual' });
      got = res.status;
    } catch (e) { got = `error:${e.cause?.code || e.message}`; }
    const ok = matches(route.expect[actor], got);
    if (!ok) bad++;
    rows.push({ route: `${route.method || 'GET'} ${route.path}`, actor, want: route.expect[actor], got, ok });
    await sleep(delay);
  }
}
for (const r of rows) console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.route.padEnd(34)} as ${r.actor.padEnd(8)} want ${JSON.stringify(r.want)} got ${r.got}`);
console.log(`\nauthz-matrix: ${total - bad}/${total} as expected, ${bad} mismatch${bad === 1 ? '' : 'es'}`);
console.log('A FAIL where an unauthorised actor got 2xx is a confirmed access-control hole. A pass only covers the routes and actors listed.');
process.exit(bad ? 1 : 0);
