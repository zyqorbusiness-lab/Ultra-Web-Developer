#!/usr/bin/env node
/**
 * breakdown-fetch.mjs — polite single-visit static-HTML study of the 552
 * website references in website-references-500.csv.
 *
 * Node >= 22, no dependencies (global fetch only).
 *
 * Politeness contract (award-winning-reference-research honesty rules):
 * - Each homepage is fetched ONCE. No retries, ever.
 * - Concurrency <= 4, small delay between requests, 15s timeout.
 * - User-Agent identifies the study.
 * - On HTTP 403/429 the whole domain is marked blocked; later rows on that
 *   domain are recorded as skipped-domain-blocked without any request.
 * - Failures (timeout/DNS/403/429/5xx/dead) stay as rows with honest status.
 * - Privacy/terms/contact: only the existence + path of a link is recorded.
 *   Policy text is NEVER fetched or copied.
 * - Colour roles (canvas/ink/accent) and harmony are labelled INFERENCE;
 *   everything else is measured from static HTML/CSS bytes actually received.
 *
 * Usage:
 *   node breakdown-fetch.mjs [--in <csv>] [--out <csv>] [--raw <dir>]
 *                            [--limit N] [--concurrency 4] [--timeout 15000]
 * Resume: if <raw>/raw.jsonl already has rows, those URLs are skipped
 * (preserves the fetch-once rule across a restart).
 */
import { readFileSync, writeFileSync, appendFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : dflt;
};
const IN = opt("--in", join(process.env.HOME, "workspace/goals/website-reference-library-500/files/website-references-500.csv"));
const OUT = opt("--out", join(here, "..", "breakdowns.csv"));
const RAW = opt("--raw", join(process.env.HOME, "workspace/goals/beast-repo-upgrade-with-552-breakdowns/hidden_files/a1-raw"));
const LIMIT = Number(opt("--limit", "0")) || 0;
const CONC = Math.min(4, Math.max(1, Number(opt("--concurrency", "4")) || 4));
const TIMEOUT = Number(opt("--timeout", "15000")) || 15000;
const DELAY = 300;
const UA = "BeastWebsiteBuilder-ReferenceStudy/1.0 (static homepage structure study; one visit; contact: repo docs/website-references-500)";
const CHECKED = new Date().toISOString().slice(0, 10);

mkdirSync(RAW, { recursive: true });
mkdirSync(join(RAW, "html"), { recursive: true });
mkdirSync(dirname(OUT), { recursive: true });
const JSONL = join(RAW, "raw.jsonl");

// ---- tiny CSV parser (quoted fields) ----
function parseCsv(text) {
  const rows = []; let row = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n") { row.push(cur); rows.push(row); row = []; cur = ""; }
    else if (c !== "\r") cur += c;
  }
  if (cur.length || row.length) { row.push(cur); rows.push(row); }
  const head = rows[0];
  return rows.slice(1).filter(r => r.length > 1).map(r => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])));
}
const csvCell = v => {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s;
};

const COLS = ["rank_in_category","name","url","category","fetch_status","http_status","final_url","error_kind",
  "title","meta_description","h1_count","h2_count","h3_count","first_h1","fonts","font_face_families",
  "top_colours","canvas_colour","ink_colour","accent_colour","colour_harmony",
  "has_three","has_gsap","has_lenis","canvas_count","video_count","has_webgl_keyword",
  "button_count","has_search_input","has_nav","privacy_link_path","terms_link_path","contact_link_path",
  "has_reduced_motion_css","html_bytes","css_files_fetched","field_basis","checked_date"];
const BASIS = "measured:static-html-css; inference:canvas/ink/accent+harmony";

// ---- colour helpers ----
function hexNorm(h) {
  h = h.toLowerCase();
  if (h.length === 4) return "#" + [...h.slice(1)].map(c => c + c).join("");
  if (h.length === 9) return h.slice(0, 7);
  return h;
}
function rgb(hex) { return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255); }
function lum(hex) { const [r, g, b] = rgb(hex); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
function hsl(hex) {
  const [r, g, b] = rgb(hex); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d) { if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
  const s = mx === 0 ? 0 : d / mx;
  return { h, s, l: (mx + mn) / 2 };
}
function colourRoles(freq) {
  // freq: [[hex,count]...] sorted desc. All roles are INFERENCE.
  const top = freq.slice(0, 12);
  const canvas = (top.find(([h]) => lum(h) > 0.75) || top[0] || [""])[0];
  const ink = ([...top].sort((a, b) => lum(a[0]) - lum(b[0]))[0] || [""])[0];
  const accent = ([...top].sort((a, b) => hsl(b[0]).s - hsl(a[0]).s)[0] || [""])[0];
  const hues = top.filter(([h]) => hsl(h).s > 0.25 && hsl(h).l > 0.08 && hsl(h).l < 0.92).map(([h]) => hsl(h).h);
  let harmony = "neutral-or-insufficient-data";
  if (hues.length >= 2) {
    const spread = Math.max(...hues) - Math.min(...hues);
    const opp = hues.some(a => hues.some(b => Math.abs(Math.abs(a - b) - 180) < 30));
    harmony = opp ? "complementary-ish" : spread <= 40 ? "analogous-or-mono" : spread <= 120 ? "split/analogous-wide" : "varied";
  } else if (hues.length === 1) harmony = "single-hue+neutrals";
  return { canvas, ink, accent, harmony };
}

const stripTags = s => s.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 200);
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function fetchOnce(url, timeout) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeout);
  try {
    const res = await fetch(url, { signal: ctl.signal, redirect: "follow", headers: { "User-Agent": UA, Accept: "text/html,*/*" } });
    const buf = Buffer.from(await res.arrayBuffer());
    return { status: res.status, finalUrl: res.url, body: buf.toString("utf8"), bytes: buf.length };
  } finally { clearTimeout(t); }
}

function analyse(html, cssText, baseUrl) {
  const all = html + "\n" + cssText;
  const low = all.toLowerCase();
  const title = stripTags((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "");
  const meta = (html.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["']/i) ||
                html.match(/<meta[^>]+content=["']([^"']*)["'][^>]*name=["']description["']/i) || [])[1] || "";
  const count = re => (html.match(re) || []).length;
  const firstH1 = stripTags((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || "");
  // fonts
  const fonts = new Set(), faces = new Set();
  for (const m of all.matchAll(/font-family\s*:\s*([^;}{]+)/gi))
    m[1].split(",").map(f => f.trim().replace(/["']/g, "")).filter(Boolean).forEach(f => fonts.add(f));
  for (const m of all.matchAll(/@font-face\s*{[^}]*font-family\s*:\s*["']?([^;"'}]+)/gi)) faces.add(m[1].trim());
  // colours
  const freqMap = new Map();
  for (const m of all.matchAll(/#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g)) {
    const h = hexNorm(m[0]); freqMap.set(h, (freqMap.get(h) || 0) + 1);
  }
  const freq = [...freqMap.entries()].sort((a, b) => b[1] - a[1]);
  const roles = freq.length ? colourRoles(freq) : { canvas: "", ink: "", accent: "", harmony: "" };
  // links: pattern only (existence + path), never fetched
  const hrefs = [...html.matchAll(/href=["']([^"']+)["']/gi)].map(m => m[1]);
  const findPath = re => {
    const h = hrefs.find(x => re.test(x));
    if (!h) return "";
    try { return new URL(h, baseUrl).pathname; } catch { return h.slice(0, 120); }
  };
  return {
    title, meta_description: meta.slice(0, 300),
    h1_count: count(/<h1[\s>]/gi), h2_count: count(/<h2[\s>]/gi), h3_count: count(/<h3[\s>]/gi), first_h1: firstH1,
    fonts: [...fonts].slice(0, 12).join("; "), font_face_families: [...faces].slice(0, 12).join("; "),
    top_colours: freq.slice(0, 8).map(([h, c]) => `${h}(${c})`).join(" "),
    canvas_colour: roles.canvas, ink_colour: roles.ink, accent_colour: roles.accent, colour_harmony: roles.harmony,
    has_three: /three(\.min)?\.js|three@|three\/|["']three["']/.test(low) ? 1 : 0,
    has_gsap: low.includes("gsap") ? 1 : 0,
    has_lenis: low.includes("lenis") ? 1 : 0,
    canvas_count: count(/<canvas[\s>]/gi), video_count: count(/<video[\s>]/gi),
    has_webgl_keyword: low.includes("webgl") ? 1 : 0,
    button_count: count(/<button[\s>]/gi) + count(/<input[^>]+type=["'](?:button|submit)["']/gi),
    has_search_input: /<input[^>]+type=["']search["']/i.test(html) || /<input[^>]+(?:name|id|placeholder)=["'][^"']*search/i.test(html) ? 1 : 0,
    has_nav: /<nav[\s>]/i.test(html) ? 1 : 0,
    privacy_link_path: findPath(/privacy/i), terms_link_path: findPath(/terms|conditions/i), contact_link_path: findPath(/contact/i),
    has_reduced_motion_css: low.includes("prefers-reduced-motion") ? 1 : 0,
  };
}

// ---- main ----
const src = parseCsv(readFileSync(IN, "utf8"));
const rowsIn = LIMIT ? src.slice(0, LIMIT) : src;
const done = new Map();
if (existsSync(JSONL)) for (const line of readFileSync(JSONL, "utf8").split("\n")) {
  if (!line.trim()) continue;
  try { const r = JSON.parse(line); done.set(r.url, r); } catch {}
}
console.log(`[start] ${new Date().toISOString()} rows=${rowsIn.length} already-done=${done.size} concurrency=${CONC} timeout=${TIMEOUT}ms`);
const blockedDomains = new Set();
let idx = 0, finished = 0;
const t0 = Date.now();

async function processRow(r) {
  const base = { rank_in_category: r.rank_in_category, name: r.name, url: r.url, category: r.category,
    fetch_status: "", http_status: "", final_url: "", error_kind: "", title: "", meta_description: "",
    h1_count: "", h2_count: "", h3_count: "", first_h1: "", fonts: "", font_face_families: "", top_colours: "",
    canvas_colour: "", ink_colour: "", accent_colour: "", colour_harmony: "", has_three: "", has_gsap: "",
    has_lenis: "", canvas_count: "", video_count: "", has_webgl_keyword: "", button_count: "",
    has_search_input: "", has_nav: "", privacy_link_path: "", terms_link_path: "", contact_link_path: "",
    has_reduced_motion_css: "", html_bytes: "", css_files_fetched: 0, field_basis: BASIS, checked_date: CHECKED };
  let host = ""; try { host = new URL(r.url).hostname; } catch { base.fetch_status = "invalid-url"; return base; }
  if (blockedDomains.has(host)) { base.fetch_status = "skipped-domain-blocked"; return base; }
  let res;
  try { res = await fetchOnce(r.url, TIMEOUT); }
  catch (e) {
    base.fetch_status = "fetch-error";
    base.error_kind = e.name === "AbortError" ? "timeout" : (e.cause?.code || e.message || "network").toString().slice(0, 80);
    return base;
  }
  base.http_status = res.status; base.final_url = res.finalUrl; base.html_bytes = res.bytes;
  if (res.status === 403 || res.status === 429) {
    blockedDomains.add(host);
    base.fetch_status = res.status === 429 ? "blocked-429" : "blocked-403";
    return base;
  }
  if (res.status >= 400) { base.fetch_status = "http-error"; return base; }
  base.fetch_status = "ok";
  // capped same-visit CSS fetch (max 3 stylesheets, 8s each, no retry)
  let cssText = "";
  const cssHrefs = [...res.body.matchAll(/<link[^>]+rel=["']stylesheet["'][^>]*href=["']([^"']+)["']/gi),
                    ...res.body.matchAll(/<link[^>]+href=["']([^"']+)["'][^>]*rel=["']stylesheet["']/gi)]
    .map(m => m[1]).slice(0, 3);
  for (const h of cssHrefs) {
    try {
      const u = new URL(h, res.finalUrl).href;
      const c = await fetchOnce(u, 8000);
      if (c.status < 400) { cssText += "\n" + c.body.slice(0, 300000); base.css_files_fetched++; }
    } catch { /* recorded implicitly: css_files_fetched stays lower */ }
  }
  Object.assign(base, analyse(res.body, cssText, res.finalUrl));
  const safe = `${r.rank_in_category}-${r.category.replace(/\s+/g, "")}`.replace(/[^\w-]/g, "");
  try { writeFileSync(join(RAW, "html", safe + ".html"), res.body.slice(0, 262144)); } catch {}
  return base;
}

async function worker() {
  while (idx < rowsIn.length) {
    const r = rowsIn[idx++];
    if (done.has(r.url)) { finished++; continue; }
    await sleep(DELAY);
    const out = await processRow(r);
    appendFileSync(JSONL, JSON.stringify(out) + "\n");
    done.set(r.url, out);
    finished++;
    if (finished % 25 === 0 || finished === rowsIn.length)
      console.log(`[progress] ${finished}/${rowsIn.length} elapsed=${Math.round((Date.now() - t0) / 1000)}s last=${out.fetch_status} ${r.url}`);
  }
}
await Promise.all(Array.from({ length: CONC }, worker));

// write CSV in original source order
const all = src.map(r => done.get(r.url)).filter(Boolean);
const csv = [COLS.join(","), ...all.map(r => COLS.map(c => csvCell(r[c])).join(","))].join("\n") + "\n";
writeFileSync(OUT, csv);
const byStatus = {};
for (const r of all) byStatus[r.fetch_status] = (byStatus[r.fetch_status] || 0) + 1;
console.log(`[done] ${new Date().toISOString()} csv=${OUT} rows=${all.length} elapsed=${Math.round((Date.now() - t0) / 1000)}s`);
console.log(`[status-counts] ${JSON.stringify(byStatus)}`);
