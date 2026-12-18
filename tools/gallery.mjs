#!/usr/bin/env node
/* gallery.mjs: generates components/gallery.html from the component folders themselves, so the gallery cannot describe a
   component that no longer exists or miss one that does. Every preview is an iframe of the component's own demo page -
   the real implementation, never a screenshot dressed up as one - and every source panel is the file on disk, escaped and
   copied at generation time, so what a reader copies is what the component ships.
   Usage: node tools/gallery.mjs            writes components/gallery.html
          node tools/gallery.mjs --check    exits 1 if the committed page differs from what this would write
   No dependencies, no build step at runtime, and the page works from `npx serve components` or any static host. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const COMP = path.join(ROOT, 'components');
const OUT = path.join(COMP, 'gallery.html');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Decimal, the house convention for this repo (1 KB = 1000 B), the same unit budget-check and measure-bundle print.
const kb = (n) => (n < 1000 ? `${n} B` : `${(n / 1000).toFixed(1)} KB`);

// The component's own README is the source of its description and of every note: a note the README does not make is
// printed as "not stated in the README", because the gallery's job is to show what exists, not to write new claims.
const readme = (dir) => { try { return fs.readFileSync(path.join(dir, 'README.md'), 'utf8'); } catch { return ''; } };
const firstLine = (md) => (md.split('\n').find((l) => l.trim() && !l.startsWith('#')) || '').replace(/\*\*/g, '').trim();
// A note is a sentence from a bullet, and only that. The first version took the first line matching a loose keyword, so
// twelve of sixteen accessibility rows began with a markdown heading, an HTML tag or a table row, sixteen of sixteen
// reduced-motion rows were a heading, the fallback never fired once, and "aria" inside "variant" handed back the tagline
// as an accessibility note (C309). A bullet, no table pipe, no tag: the shape a README writes a fact in.
const isNote = (l) => l.startsWith('- ') && !l.includes('|') && !l.includes('<') && l.replace(/^-\s*/, '').trim().length > 12;
// The Behaviour section is where every component states keyboard, touch and reduced-motion behaviour, so its bullets are
// preferred; the rest of the README is the fallback for a component that has no such section.
const mdSection = (md, name) => {
  const m = md.match(new RegExp('^##\\s+' + name + '[^\\n]*\\n([\\s\\S]*?)(?=^##\\s|(?![\\s\\S]))', 'mi'));
  return m ? m[1].split('\n') : [];
};
// The last inch is presentation: a bullet that reads "Keyboard: :focus-visible shows..." arrives with a label and a value
// that starts with a CSS pseudo-class, and printing it as-is gives a doubled colon. Collapse it and drop a leading
// punctuation mark, so a note reads as one sentence whatever shape the README wrote it in.
const tidy = (t) => t.replace(/\*\*/g, '').replace(/:\s*:/g, ': ').replace(/^[:.;,\s]+/, '').replace(/\s+/g, ' ').trim();
const note = (md, re) => {
  for (const scope of [mdSection(md, 'Behaviour'), md.split('\n')]) {
    const hit = scope.find((l) => isNote(l) && re.test(l));
    if (hit) return tidy(hit.replace(/^-\s*/, ''));
  }
  return null;
};

const names = fs.readdirSync(COMP, { withFileTypes: true })
  .filter((e) => e.isDirectory() && e.name !== '_shared' && fs.existsSync(path.join(COMP, e.name, 'index.html')))
  .map((e) => e.name).sort();

const parts = names.map((name, i) => {
  const dir = path.join(COMP, name);
  const md = readme(dir);
  const files = fs.readdirSync(dir).filter((f) => /\.(html|css|js)$/i.test(f)).sort();
  const sources = files.map((f) => {
    const body = fs.readFileSync(path.join(dir, f), 'utf8');
    return { f, body, size: Buffer.byteLength(body) };
  });
  const credit = (() => { try { return JSON.parse(fs.readFileSync(path.join(dir, 'preview.webp.credit.json'), 'utf8')); } catch { return null; } })();
  const title = (md.match(/^#\s+(.+)$/m) || [, name])[1].trim();
  const desc = firstLine(md);
  // Word boundaries: "aria" inside "variant" is not an accessibility note.
  const a11y = note(md, /\bkeyboard\b|\baria-[a-z]+\b|\bfocus\b|screen[- ]reader|\btab\b|\bbutton\b/i);
  const motion = note(md, /reduced[- ]motion|prefers-reduced/i);
  const total = sources.reduce((n, s) => n + s.size, 0);
  return { name, n: String(i + 1).padStart(2, '0'), title, desc, sources, credit, a11y, motion, total };
});

const section = (c) => `
<section class="c" id="${c.name}">
  <header class="c-head">
    <span class="c-n">${c.n}</span>
    <h2><a href="${c.name}/index.html">${esc(c.title)}</a></h2>
    <p class="c-d">${esc(c.desc)}</p>
  </header>
  <div class="c-live">
    <div class="c-bar">
      <span class="c-label">Live preview &middot; the component's own page in an iframe</span>
      <span class="c-sizes">
        <button type="button" class="c-btn" data-size="desktop" aria-pressed="true">Desktop</button>
        <button type="button" class="c-btn" data-size="phone" aria-pressed="false">Phone</button>
        <a class="c-btn" href="${c.name}/index.html" target="_blank" rel="noopener">Open on its own</a>
      </span>
    </div>
    <div class="c-frame" data-size="desktop"><iframe src="${c.name}/index.html" title="${esc(c.title)} live preview" loading="lazy"></iframe></div>
  </div>
  <dl class="c-notes">
    <dt>Accessibility</dt><dd>${c.a11y ? esc(c.a11y) : 'not stated in the README'}</dd>
    <dt>Reduced motion</dt><dd>${c.motion ? esc(c.motion) : 'not stated in the README'}</dd>
    <dt>Weight</dt><dd>${c.sources.length} file${c.sources.length === 1 ? '' : 's'}, ${kb(c.total)} of source, no framework and no build step</dd>
    <dt>Licence</dt><dd>${c.credit ? `${esc(c.credit.title || c.name)} &middot; ${esc(c.credit.author || 'Zyqor Studio')} &middot; <a href="${esc(c.credit.licence_url || '#')}">${esc(c.credit.licence || 'MIT')}</a>` : 'MIT, Zyqor Studio'}</dd>
    <dt>Install</dt><dd><code>cp ${c.sources.map((s) => `components/${c.name}/${s.f}`).join(' ')} your-project/</code></dd>
  </dl>
  <details class="c-src">
    <summary>Source &middot; ${c.sources.map((s) => s.f).join(', ')}</summary>
    ${c.sources.map((s) => `<div class="c-file"><div class="c-fhead"><span>${s.f}</span><button type="button" class="c-btn c-copy" data-target="src-${c.name}-${s.f.replace(/\W/g, '')}">Copy</button></div><pre><code id="src-${c.name}-${s.f.replace(/\W/g, '')}">${esc(s.body)}</code></pre></div>`).join('\n    ')}
  </details>
</section>`;

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Component gallery &middot; ${names.length} components, live</title>
<meta name="description" content="Every Zyqor Studio component in one page: the component's own page in an iframe, its source, its weight, its licence and the one line that installs it.">
<meta name="theme-color" content="#ECE6DA">
<link rel="icon" href="_shared/favicon.svg" type="image/svg+xml">
<style>
/* slop-check: allow numbered-section-labels - this page is the catalogue the rule exempts: the numerals are the index a
   visitor scans and they match the order of components/README.md, not decoration on ordinary sections. */
:root{--bg:#ECE6DA;--ink:#1F2B2A;--soft:#5C6663;--line:#CFC6B6;--acc:#B4462A;--mono:ui-monospace,SFMono-Regular,Menlo,monospace}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:400 17px/1.55 ui-sans-serif,system-ui,"Segoe UI",sans-serif}
a{color:inherit}
.wrap{max-width:1180px;margin:0 auto;padding:0 clamp(18px,4vw,40px)}
header.top{padding:clamp(44px,7vw,92px) 0 clamp(22px,3vw,34px);border-bottom:1px solid var(--line)}
h1{font:700 clamp(34px,6vw,68px)/0.94 ui-sans-serif,system-ui;letter-spacing:-0.03em;margin:0.1em 0 0.3em}
.lede{max-width:64ch;color:var(--soft);margin:0}
.toc{display:flex;flex-wrap:wrap;gap:6px;margin:22px 0 0;padding:0;list-style:none}
.toc a{font:400 12px/1 var(--mono);letter-spacing:0.04em;text-decoration:none;border:1px solid var(--line);padding:7px 9px}
.toc a:hover,.toc a:focus-visible{border-color:var(--ink)}
.c{padding:clamp(30px,5vw,54px) 0;border-bottom:1px solid var(--line)}
.c-head{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;align-items:baseline}
.c-n{font:400 12px/1 var(--mono);color:var(--acc)}
.c-head h2{font:600 clamp(22px,3vw,32px)/1.1 ui-sans-serif,system-ui;margin:0}
.c-head h2 a{text-decoration:none}
.c-head h2 a:hover,.c-head h2 a:focus-visible{text-decoration:underline}
.c-d{grid-column:2;margin:2px 0 0;color:var(--soft);max-width:62ch}
.c-live{margin-top:18px;border:1px solid var(--line);background:#fff}
.c-bar{display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center;padding:8px 10px;border-bottom:1px solid var(--line)}
.c-label{font:400 12px/1.3 var(--mono);color:var(--soft)}
.c-sizes{display:flex;gap:6px}
.c-btn{font:400 12px/1 var(--mono);padding:7px 10px;border:1px solid var(--line);background:transparent;color:var(--ink);cursor:pointer;text-decoration:none}
.c-btn[aria-pressed="true"]{border-color:var(--ink);background:var(--ink);color:var(--bg)}
.c-btn:hover,.c-btn:focus-visible{border-color:var(--ink)}
.c-frame{display:flex;justify-content:center;background:#F7F3EA;overflow:auto}
.c-frame iframe{border:0;width:100%;height:560px;display:block;background:#fff}
.c-frame[data-size="phone"] iframe{width:390px;height:680px;border-left:1px solid var(--line);border-right:1px solid var(--line)}
.c-notes{display:grid;grid-template-columns:minmax(120px,170px) 1fr;gap:6px 16px;margin:16px 0 0;font-size:15px}
.c-notes dt{font:400 12px/1.6 var(--mono);color:var(--soft);text-transform:uppercase;letter-spacing:0.05em}
.c-notes dd{margin:0;color:var(--ink)}
.c-notes code{font:400 13px/1.5 var(--mono);background:#E4DDCE;padding:2px 5px;overflow-wrap:anywhere}
.c-src{margin-top:14px}
.c-src summary{cursor:pointer;font:400 13px/1.4 var(--mono);color:var(--acc)}
.c-file{margin:10px 0 0}
.c-fhead{display:flex;justify-content:space-between;align-items:center;font:400 12px/1 var(--mono);color:var(--soft);padding-bottom:6px}
pre{margin:0;background:#202A28;color:#E9E3D6;padding:12px 14px;overflow:auto;max-height:340px;font:400 12.5px/1.5 var(--mono)}
footer{padding:clamp(30px,5vw,60px) 0;color:var(--soft);font-size:15px}
@media (max-width:720px){.c-notes{grid-template-columns:1fr}.c-frame iframe{height:420px}.c-frame[data-size="phone"] iframe{width:100%;height:560px}}
</style>
</head>
<body>
<div class="wrap">
<header class="top">
  <h1>Sixteen components, running.</h1>
  <p class="lede">Every panel below is the component's own demo page in an iframe, at the width you choose, with the files it ships underneath. Nothing here is a screenshot: if a preview is blank, the component is broken, and that is the point. Open any one on its own, copy its source, or copy the install line.</p>
  <ul class="toc">${parts.map((c) => `<li><a href="#${c.name}">${c.n} ${esc(c.title)}</a></li>`).join('')}</ul>
</header>
${parts.map(section).join('\n')}
<footer>
  <p>Plain HTML, CSS and JavaScript: no framework, no build step, no third-party code in any component. Each component carries its own README, its own credits and its own licence note; the previews above are the demos those READMEs describe.</p>
  <p>Testing reduced motion for real: set the operating system's reduce-motion preference (macOS: Accessibility &rarr; Display &rarr; Reduce motion; Windows: Settings &rarr; Accessibility &rarr; Visual effects &rarr; Animation effects off; Android: Developer options &rarr; Animator duration scale off), reload this page, and the previews change with the setting. A toggle on this page could only pretend to do it, because a media query is answered by the browser, not by the page.</p>
</footer>
</div>
<script>
for (const btn of document.querySelectorAll('.c-btn[data-size]')) {
  btn.addEventListener('click', () => {
    const bar = btn.closest('.c-bar'), frame = bar.nextElementSibling;
    frame.dataset.size = btn.dataset.size;
    for (const b of bar.querySelectorAll('.c-btn[data-size]')) b.setAttribute('aria-pressed', String(b === btn));
  });
}
for (const btn of document.querySelectorAll('.c-copy')) {
  btn.addEventListener('click', async () => {
    const code = document.getElementById(btn.dataset.target);
    try { await navigator.clipboard.writeText(code.textContent); btn.textContent = 'Copied'; }
    catch { btn.textContent = 'Select and copy'; code.focus(); }
    setTimeout(() => { btn.textContent = 'Copy'; }, 1600);
  });
}
</script>
</body>
</html>
`;

if (process.argv.includes('--check')) {
  const now = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (now !== page) { console.error('gallery: components/gallery.html is out of date; run node tools/gallery.mjs'); process.exit(1); }
  console.log(`gallery: PASS (${parts.length} components, ${page.length} bytes)`);
  process.exit(0);
}
fs.writeFileSync(OUT, page);
console.log(`gallery: wrote components/gallery.html (${parts.length} components, ${page.length} bytes)`);
