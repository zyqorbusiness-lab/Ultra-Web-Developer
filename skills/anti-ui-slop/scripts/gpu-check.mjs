#!/usr/bin/env node
/* gpu-check.mjs (Zyqor Studio, MIT). Node 22, no dependencies. Static check of the JavaScript a page ships, for three
   failures a visitor cannot recover from: a shader effect with no path for a browser without WebGL, work allocated
   inside a render loop, and GPU resources created with no disposal path.
   Usage: node gpu-check.mjs <folder-or-file> [--json] [--rules]
   Reads .js, .mjs, .cjs, .jsx, .ts, .tsx and the inline <script> blocks of .html files, skipping the folders slop-check
   skips (node_modules, .git, vendor, .build). Exit 1 on any FAIL, 0 otherwise (WARN never blocks), 2 on bad input.
   Every rule is WARN: each is a reading of source text, not a proof about a running page, and the limit of each reading
   is in its threshold below and printed by --rules.
   A folder with no JavaScript in it passes with `0 sources` printed, because a page that ships no script has nothing
   for these rules to read. That is a deliberate difference from slop-check, whose no-input FAIL catches a folder the
   caller expected to hold pages: the last line here always carries the source count, so a run that read nothing says so.
   The JSON output is slop-check's contract - {files, sources, results: [{sev, rule, detail}], fails} - so
   tools/measure-table.mjs generates a register's measured-scope line from either checker. MIT, Zyqor Studio (Sujon Hoque) 2026. */
import fs from 'node:fs'; import path from 'node:path';
import { reportInputs } from '../../../tools/input-count.mjs';

const lineOf = (code, idx) => code.slice(0, idx).split('\n').length;
const clip = (s, n = 100) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

// Comments go before any rule reads the source: a commented-out null check is not a fallback and a commented-out
// `new Vector3()` is not a per-frame allocation. Strings stay, because a class name or a selector in a string is what
// the page actually uses.
const stripJs = (s) => {
  let out = '', q = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i], n = s[i + 1];
    if (q) { out += c; if (c === '\\') { out += n ?? ''; i++; } else if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') { q = c; out += c; continue; }
    if (c === '/' && n === '/') { while (i < s.length && s[i] !== '\n') i++; out += '\n'; continue; }
    if (c === '/' && n === '*') { i += 2; while (i < s.length && !(s[i] === '*' && s[i + 1] === '/')) i++; i++; continue; }
    out += c;
  }
  return out;
};

// The region between the bracket at openIdx and its partner, skipping quoted text so a brace inside a string or a
// template literal does not end a function body early.
const balanced = (code, openIdx) => {
  const open = code[openIdx], close = open === '{' ? '}' : ')';
  let d = 0, q = null;
  for (let i = openIdx; i < code.length; i++) {
    const c = code[i];
    if (q) { if (c === '\\') { i++; continue; } if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') { q = c; continue; }
    if (c === open) d++;
    else if (c === close) { d--; if (d === 0) return { text: code.slice(openIdx + 1, i), end: i + 1 }; }
  }
  return null;
};

// A named callback's body, resolved in the same file: `function tick() {...}`, `const tick = () => {...}`,
// `const tick = function () {...}`. A callback imported from elsewhere is not resolved, and the rule says so.
const namedBody = (code, name) => {
  const fn = new RegExp('function\\s+' + name + '\\s*\\([^)]*\\)\\s*\\{', 'g').exec(code);
  if (fn) { const open = fn.index + fn[0].length - 1; const b = balanced(code, open); if (b) return { body: b.text, at: open + 1 }; }
  const asg = new RegExp('(?:const|let|var)?\\s*' + name + '\\s*=\\s*(?:function\\s*)?\\([^)]*\\)\\s*=>\\s*\\{', 'g').exec(code);
  if (asg) { const open = asg.index + asg[0].length - 1; const b = balanced(code, open); if (b) return { body: b.text, at: open + 1 }; }
  return null;
};

// Every render loop the file registers, with the body of the callback that runs each frame. One body is one loop: the
// same named callback registered from two places (a start call and a resume call) is the same per-frame work, not two.
const loops = (code) => {
  const out = [], seen = new Set();
  const add = (b) => { if (b && !seen.has(b.at)) { seen.add(b.at); out.push(b); } };
  for (const m of code.matchAll(/(?:requestAnimationFrame|setAnimationLoop)\s*\(/g)) {
    const parenIdx = m.index + m[0].length - 1, argStart = parenIdx + 1;
    const call = balanced(code, parenIdx); if (!call) continue;
    const arg = call.text, arrow = arg.indexOf('=>');
    if (arrow >= 0) {
      const after = arg.slice(arrow + 2), lead = after.length - after.trimStart().length, bodyAt = argStart + arrow + 2 + lead;
      if (after.trimStart().startsWith('{')) { const b = balanced(code, bodyAt); add(b && { body: b.text, at: bodyAt + 1 }); }
      else add({ body: after.trim(), at: bodyAt });        // an expression body: `() => render()`
      continue;
    }
    if (/^\s*function\b/.test(arg)) { const open = arg.indexOf('{'); if (open >= 0) { const b = balanced(code, argStart + open); add(b && { body: b.text, at: argStart + open + 1 }); } continue; }
    const ref = arg.trim().match(/^[A-Za-z_$][\w$]*$/);
    if (ref) add(namedBody(code, ref[0]));
  }
  return out;
};

// Per-frame work. An allocation is reported wherever it sits in the loop. A layout read is reported only after a style
// write in the same body: that order forces a synchronous layout, while the read-first-then-write order a scroll loop is
// supposed to use costs nothing extra, and flagging it would teach people to route around the rule.
const WRITE = /\.style\.[A-Za-z]+|\bclassList\.(?:add|remove|toggle|replace)\s*\(|\bsetAttribute\s*\(|\.innerHTML\s*=|\.textContent\s*=|insertAdjacentHTML\s*\(/;
const FRAME = [
  { kind: 'alloc', re: /\bnew\s+((?:[A-Z][\w$]*\.)*[A-Z][\w$]*)\s*\(/g, what: (m) => `new ${m[1]}(` },
  { kind: 'alloc', re: /(?:const|let|var)\s+([\w$]+)\s*=\s*([[{])/g, what: (m) => `${m[1]} = ${m[2] === '{' ? 'an object literal' : 'an array literal'}` },
  { kind: 'alloc', re: /\.(map|filter|slice|concat|sort|split|flat|flatMap)\s*\(/g, what: (m) => `.${m[1]}()`, note: 'returns a new array' },
  { kind: 'alloc', re: /\bObject\.(keys|values|entries)\s*\(/g, what: (m) => `Object.${m[1]}()` },
  { kind: 'alloc', re: /\bArray\.from\s*\(/g, what: () => 'Array.from()' },
  { kind: 'alloc', re: /\bJSON\.(parse|stringify)\s*\(/g, what: (m) => `JSON.${m[1]}()` },
  { kind: 'layout', re: /\b(getBoundingClientRect|getComputedStyle)\s*\(/g, what: (m) => `${m[1]}()`, note: 'a layout read after a style write forces a synchronous layout' },
  { kind: 'layout', re: /\.(offsetWidth|offsetHeight|offsetTop|offsetLeft|clientWidth|clientHeight|scrollTop|scrollLeft)\b/g, what: (m) => `.${m[1]}`, note: 'a layout read after a style write forces a synchronous layout' },
];

// The Three.js lifecycle: what makes a GPU resource, and what gives it back. A loader's .load() hands back a texture,
// which is why it counts as a creation and not as a read.
const CREATES = [
  /\bnew\s+(?:THREE\.)?(WebGLRenderer|Scene|PMREMGenerator|TextureLoader|GLTFLoader)\s*\(/g,
  /\bnew\s+(?:THREE\.)?([A-Z][\w$]*Geometry)\s*\(/g,
  /\bnew\s+(?:THREE\.)?([A-Z][\w$]*Material)\s*\(/g,
  /\bnew\s+(?:THREE\.)?([A-Z][\w$]*Texture)\s*\(/g,
  /\bnew\s+(?:THREE\.)?(?:TextureLoader|GLTFLoader)\s*\(\s*\)\s*\.load\s*\(/g,
];

const RULES = [
  {
    id: 'shader-quality-fallback', sev: 'WARN',
    threshold: "a getContext('webgl'|'webgl2'|'experimental-webgl') result assigned to a name the file never tests (no !name, if (name), while (name), name == null, name === null, name ? , name ||, name &&, name = null, and no webglcontextcreationerror or webglcontextlost listener anywhere in the file), or used straight through as getContext(...).method(). A capability probe - !!getContext(...), a return, an if or while condition - is not an assignment and is not read. Limit: one file read as text, not the running page; a guard in the module that imports this one is not seen, and the rule cannot tell whether the fallback shows anything worth seeing",
    check(ctx) {
      const out = [];
      for (const s of ctx.sources) for (const m of s.code.matchAll(/\.getContext\s*\(\s*['"](webgl2?|experimental-webgl)['"]/g)) {
        const line = lineOf(s.code, m.index);
        if (/^\s*\)\s*\./.test(s.code.slice(m.index + m[0].length))) {          // getContext('webgl').drawArrays(...)
          out.push({ label: s.label, detail: `${s.label}:${line}: a WebGL context used straight through, with no check that the browser gave one` });
          continue;
        }
        const before = s.code.slice(Math.max(0, m.index - 400), m.index);
        const asg = /(?:^|[;{}\n])\s*(?:const|let|var)?\s*([A-Za-z_$][\w$]*)\s*=\s*[^;{}\n]*$/.exec(before);
        if (!asg) continue;                                                     // a probe, a return, an argument: nothing to guard
        if (/(?:if|while)\s*\(\s*$/.test(before.slice(0, asg.index))) continue;  // the condition tests it itself
        // `!!(...)` and `Boolean(...)` turn the context into an answer about the browser, not into a context to draw with.
        if (/^\s*(?:!!|Boolean\s*\()/.test(before.slice(asg.index + asg[0].indexOf('=') + 1))) continue;
        const id = asg[1];
        const guard = new RegExp(
          '!\\s*' + id + '\\b' +                                        // !gl
          '|\\b' + id + '\\s*(?:===?|!==?)\\s*(?:null|undefined)' +     // gl === null
          '|(?:null|undefined)\\s*(?:===?|!==?)\\s*' + id + '\\b' +     // null === gl
          '|\\b' + id + '\\s*(?:\\?|\\|\\||&&)' +                       // gl ? : / gl || / gl &&
          '|\\b' + id + '\\s*=\\s*null\\b' +                             // the catch that records absence
          '|(?:if|while)\\s*\\(\\s*' + id + '\\s*\\)',                       // if (gl) { ... }
        );
        if (guard.test(s.code) || /webglcontext(?:creationerror|lost)/.test(s.code)) continue;
        out.push({ label: s.label, detail: `${s.label}:${line}: a WebGL context assigned to \`${id}\` and never tested for null, with no context-loss handler in the file` });
      }
      return out;
    },
  },
  {
    id: 'gpu-frame-allocation', sev: 'WARN',
    threshold: 'inside a requestAnimationFrame or setAnimationLoop callback body: new X(, an object or array literal assigned in the body, .map/.filter/.slice/.concat/.sort/.split/.flat/.flatMap, Object.keys/values/entries, Array.from, JSON.parse/stringify; and a layout read (getBoundingClientRect, getComputedStyle, offsetWidth/Height/Top/Left, clientWidth/Height, scrollTop/Left) that comes after a style write in the same body. Limit: the callback body is read as text - work inside a function the body calls is not seen, a value the engine scalar-replaces is still reported, and the rule reports that the pattern is there, not that a frame drops',
    check(ctx) {
      const out = [];
      for (const s of ctx.sources) for (const loop of loops(s.code)) {
        const writeAt = loop.body.search(WRITE);
        const hits = [];
        for (const p of FRAME) for (const m of loop.body.matchAll(p.re)) {
          if (p.kind === 'layout' && (writeAt < 0 || m.index < writeAt)) continue;   // read before any write is the good order
          hits.push({ at: loop.at + m.index, what: p.what(m), note: p.note });
        }
        if (!hits.length) continue;
        hits.sort((a, b) => a.at - b.at);
        const kinds = [...new Set(hits.map((h) => h.what))];
        const notes = [...new Set(hits.map((h) => h.note).filter(Boolean))];
        out.push({ label: s.label, detail: `${s.label}:${lineOf(s.code, hits[0].at)}: ${hits.length} per-frame ${hits.length === 1 ? 'pattern' : 'patterns'} in the loop body (${clip(kinds.slice(0, 3).join(', '), 130)}${kinds.length > 3 ? ', …' : ''})${notes.length ? ' - ' + notes.join('; ') : ''}` });
      }
      return out;
    },
  },
  {
    id: 'gpu-resource-disposal', sev: 'WARN',
    threshold: 'a file that creates a Three.js GPU resource (WebGLRenderer, Scene, PMREMGenerator, a *Geometry, a *Material, a *Texture, or a loader .load()) and calls no .dispose() and no .forceContextLoss() anywhere in it. Limit: file scope - a disposal in the module that imports this one is not seen, and a resource that lives as long as the document is the accepted case, marked in the file with `gpu-check: allow gpu-resource-disposal - <reason>`',
    check(ctx) {
      const out = [];
      for (const s of ctx.sources) {
        const made = [];
        for (const re of CREATES) for (const m of s.code.matchAll(re)) made.push({ at: m.index, type: m[1] || 'loader.load()' });
        if (!made.length || /\.(?:dispose|forceContextLoss)\s*\(/.test(s.code)) continue;
        made.sort((a, b) => a.at - b.at);
        const kinds = [...new Set(made.map((x) => x.type))];
        out.push({ label: s.label, detail: `${s.label}:${lineOf(s.code, made[0].at)}: ${made.length} GPU ${made.length === 1 ? 'resource' : 'resources'} created (${clip(kinds.slice(0, 3).join(', '), 110)}${kinds.length > 3 ? ', …' : ''}) and no dispose() or forceContextLoss() in the file` });
      }
      return out;
    },
  },
];

const args = process.argv.slice(2), JSON_OUT = args.includes('--json');
if (args.includes('--rules')) {
  const rows = RULES.map((r) => ({ id: r.id, sev: r.sev, threshold: r.threshold }));
  if (JSON_OUT) console.log(JSON.stringify(rows, null, 1)); else for (const r of rows) console.log(`${r.sev.padEnd(4)} ${r.id.padEnd(24)} ${r.threshold}`);
  process.exit(0);
}
const target = args.find((a) => !a.startsWith('--'));
if (!target || !fs.existsSync(target)) { console.error('usage: node gpu-check.mjs <folder-or-file> [--json] [--rules]'); process.exit(2); }

const SKIP = new Set(['node_modules', '.git', 'vendor', '.build']);
const JS = /\.(m?js|cjs|jsx|tsx?)$/i;
const walk = (d, o = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (SKIP.has(e.name)) continue; const p = path.join(d, e.name); if (e.isDirectory()) walk(p, o); else if (JS.test(e.name) || /\.html?$/i.test(e.name)) o.push(p); } return o; };
const files = fs.statSync(target).isDirectory() ? walk(target) : [target];
const sources = [];
for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8');
  const label = path.relative(process.cwd(), f) || f;
  if (/\.html?$/i.test(f)) {
    let n = 0;
    for (const m of raw.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      const attrs = m[1] || '';
      if (/\bsrc\s*=/i.test(attrs)) continue;                                   // an external file is read on its own
      if (/type\s*=\s*["']?(?:application\/(?:json|ld\+json)|importmap|text\/template)/i.test(attrs)) continue;  // not JavaScript
      n++;
      sources.push({ label: `${label} <script ${n}>`, code: stripJs(m[2]), raw: m[2] });
    }
  } else sources.push({ label, code: stripJs(raw), raw });
}

// A documented exception per file: `// gpu-check: allow <rule-id> - <reason>`, or the same inside a block comment. The
// reason is required - a bare allow is ignored - and it covers that file only, because one page's accepted case is not
// another's. It is read from the source as written, not from the comment-stripped copy the rules read.
const allowed = new Map();
for (const s of sources) for (const m of s.raw.matchAll(/gpu-check:\s*allow\s+([\w-]+)\s*-\s*([^\n*]+)/g)) {
  if (!allowed.has(s.label)) allowed.set(s.label, new Set());
  allowed.get(s.label).add(m[1]);
}
const res = [];
for (const r of RULES) for (const hit of r.check({ sources, files })) {
  if (allowed.get(hit.label)?.has(r.id)) continue;
  res.push({ sev: /** @type {{ sev?: string }} */ (hit).sev || r.sev, rule: r.id, detail: hit.detail });
}
const fails = res.filter((r) => r.sev === 'FAIL').length;
if (JSON_OUT) console.log(JSON.stringify({ files: files.length, sources: sources.length, results: res, fails }, null, 1));
else { for (const r of res) console.log(`${r.sev} ${r.rule}: ${r.detail}`); // The subject of these rules is JavaScript, so a page that ships none is an answer rather than an absence: it is reported
  // as `inputs: 0 sources - none by design`, and the checkers that fail on a folder with no HTML (slop-check, seo-check)
  // are the ones that notice a page folder with nothing in it.
  reportInputs({ what: 'source', n: sources.length, why: 'none by design', log: JSON_OUT ? console.error : console.log }); console.log(`gpu-check: ${fails ? 'FAIL' : 'PASS'} (${fails} fail, ${res.length - fails} warn, ${sources.length} sources in ${files.length} files, ${RULES.length} rules)`); }
process.exit(fails ? 1 : 0);
