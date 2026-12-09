#!/usr/bin/env node
/* Writes (or with --check verifies) the bad/clean fixture pair of every slop-check rule added after the first six.
   The first six pairs are hand-written files; these are generated from the table below so a rule and its proof stay in one place. */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const FX = path.join(path.dirname(fileURLToPath(import.meta.url)), '../fixtures');
const page = (id, kind, css, body, head = '') => `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><link rel="icon" href="data:,"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${id}-${kind}</title>${head}<style>${css}</style></head><body>${body}</body></html>\n`;
const T = 'Plain readable copy.';
export const FIX = {
  'purple-blue-gradient': [['.h{background:linear-gradient(135deg,#7c3aed,#4f46e5)}', '<div class="h">x</div>'], ['.h{background:linear-gradient(135deg,#f4efe6,#e9dcc3)}', '<div class="h">x</div>']],
  'gradient-text': [['h1{background:linear-gradient(90deg,#f00,#fa0);-webkit-background-clip:text;color:transparent}', '<h1>Hi</h1>'], ['h1{color:#1a1a1a}', '<h1>Hi</h1>']],
  'glass-overuse': [['.a,.b,.c,.d{backdrop-filter:blur(8px)}.a{backdrop-filter:blur(8px)}.b{backdrop-filter:blur(8px)}.c{backdrop-filter:blur(8px)}', '<p>x</p>'], ['nav{backdrop-filter:blur(8px)}', '<p>x</p>']],
  'emoji-icons': [['p{font-size:16px}', '<p>🚀 Fast</p><p>🔒 Safe</p><p>💡 Smart</p>'], ['p{font-size:16px}', '<p>Fast</p><p>Safe</p><p>Smart</p>']],
  'three-equal-cards': [['.feature-grid{display:grid;grid-template-columns:repeat(3,1fr)}', '<div class="feature-grid"><p>a</p><p>b</p><p>c</p></div>'], ['.feature-grid{display:grid;grid-template-columns:2fr 1fr}', '<div class="feature-grid"><p>a</p><p>b</p></div>']],
  'default-font': [['body{font-family:Inter,sans-serif}h1{font-family:Inter,sans-serif}', '<h1>Hi</h1>'], ['body{font-family:Inter,sans-serif}h1{font-family:Fraunces,serif}', '<h1>Hi</h1>']],
  'too-many-fonts': [['a{font-family:Fraunces}b{font-family:Syne}i{font-family:Manrope}u{font-family:Lora}', '<a>x</a>'], ['a{font-family:Fraunces}b{font-family:Manrope}i{font-family:"JetBrains Mono",monospace}', '<a>x</a>']],
  'centered-everything': [['a{text-align:center}b{text-align:center}c{text-align:center}d{text-align:center}e{text-align:center}f{text-align:center}', '<a>x</a>'], ['a{text-align:center}b{text-align:center}c{text-align:center}d{text-align:center}e{text-align:center}f{text-align:center}p{text-align:left}', '<a>x</a>']],
  'pure-black-on-white': [['body{color:#000;background:#fff}', `<p>${T}</p>`], ['body{color:#1b1a17;background:#faf8f3}.chip{color:var(--ink);background:color-mix(in oklab,#000 5%,#fff)}', `<p>${T}</p>`]],
  'low-contrast': [['p{color:#858585;background:#fff}', `<p>${T}</p>`], ['p{color:#222;background:#fff}.card{background:color-mix(in oklab,#fff 10%,#000);color:var(--ink)}.glass{background:rgba(255,255,255,.1);color:#fff}', `<p>${T}</p>`]],
  'uniform-radius': [['a{border-radius:12px}b{border-radius:12px}c{border-radius:12px}d{border-radius:12px}e{border-radius:12px}f{border-radius:12px}', '<a>x</a>'], ['a,b{border-radius:4px}c,d{border-radius:12px}e{border-radius:24px}f{border-radius:999px}', '<a>x</a>']],
  'uniform-shadow': [['a{box-shadow:0 4px 12px rgba(0,0,0,.2)}b{box-shadow:0 4px 12px rgba(0,0,0,.2)}c{box-shadow:0 4px 12px rgba(0,0,0,.2)}d{box-shadow:0 4px 12px rgba(0,0,0,.2)}e{box-shadow:0 4px 12px rgba(0,0,0,.2)}', '<a>x</a>'], ['a{box-shadow:0 1px 2px rgba(0,0,0,.2)}b{box-shadow:0 8px 24px rgba(0,0,0,.2)}.r1,.r2,.r3,.r4,.r5{box-shadow:inset 0 0 0 1px #ddd}.h1,.h2,.h3,.h4,.h5{box-shadow:inset 0 1px 0 #eee}', '<a>x</a>']],
  'glow-shadow': [['.g{box-shadow:0 0 60px #6d28d9}', '<div class="g">x</div>'], ['.g{box-shadow:0 2px 8px rgba(0,0,0,.25)}', '<div class="g">x</div>']],
  'placeholder-colors': [['.photo{aspect-ratio:16/9;background:#e5e7eb}', '<div class="photo"></div>'], ['.photo{aspect-ratio:16/9;background:#2f4a3c}.media{background:var(--wash)}.thumb{background:linear-gradient(#fff,#eee)}', '<div class="photo"></div>']],
  'gray-on-color': [['.banner{color:#9ca3af;background:#3b82f6}', '<div class="banner">x</div>'], ['.a{color:#F3EEE4;background:#22312C}.c{color:#22312C;background:#F3EEE4}.d{color:var(--ink);background:#3b82f6}', '<div class="a">x</div>']],
  'icon-tile': [['.feature-icon{width:44px;height:44px;border-radius:12px;background:#eef2ff;display:grid;place-items:center}', '<div class="feature-icon">*</div>'], ['.avatar{width:44px;height:44px;border-radius:50%;background:#eee;display:grid;place-items:center}.btn{width:44px;height:44px;border-radius:12px;background:#eee;display:grid;place-items:center}.logo{width:120px;height:44px;border-radius:8px;background:#eee}', '<div class="avatar">x</div>']],
  'pulsing-dot': [['@keyframes pulse{50%{opacity:.4}}.dot{width:8px;height:8px;border-radius:50%;background:#22c55e;animation:pulse 2s infinite}', '<span class="dot"></span>'], ['.dot{width:8px;height:8px;border-radius:50%;background:#22c55e}.bar{animation:pulse 2s infinite}@keyframes pulse{50%{opacity:.4}}', '<span class="dot"></span><span class="rounded-full"></span><div class="bar"></div>']],
  'grid-background': [['body{background-image:linear-gradient(#e5e7eb 1px,transparent 1px),linear-gradient(90deg,#e5e7eb 1px,transparent 1px);background-size:40px 40px}', '<p>x</p>'], ['.skel{background:linear-gradient(90deg,#eee 0 40%,#fff 50%,#eee 60%);background-size:300% 100%}.d{background:radial-gradient(circle,#000 1px,transparent 1px);background-size:24px 24px}.h{background:linear-gradient(160deg,#c9d6cc,#1D3A2F);background-size:cover}', '<p>x</p>']],
  'radial-halo': [['.hero{background:radial-gradient(60% 60% at 50% 0%,#6366f1,transparent 70%)}', '<div class="hero">x</div>'], ['.a{background:radial-gradient(60% 50% at 70% 30%,#f3c8a8 0,transparent 70%)}.b{background:radial-gradient(circle at 50% 50%,#3A2418 0 2px,#4a3024 2px 4px)}.c{background:radial-gradient(240px circle at var(--mx,50%) var(--my,50%),var(--c-accent),transparent 60%)}', '<div class="a">x</div>']],
  'numbered-section-labels': [['.label{font-size:12px;letter-spacing:.1em}', '<section><span class="label">01</span><h2>About</h2></section><section><span class="label">02</span><h2>Work</h2></section><section><span class="label">03</span><h2>Contact</h2></section>'], ['.label{font-size:12px;letter-spacing:.1em}', '<ol><li>First</li><li>Second</li><li>Third</li></ol><table><tr><td>01</td><td>02</td><td>03</td></tr></table><select><option>01</option><option>02</option><option>03</option></select>']],
  'hard-offset-shadow': [['.card{box-shadow:6px 6px 0 #1a1a1a}', '<div class="card">x</div>'], ['.card{box-shadow:0 6px 24px rgba(0,0,0,.18)}.ring{box-shadow:0 0 0 1px #ddd}.well{box-shadow:inset 4px 4px 0 #eee}.tone{box-shadow:#888 0 2px 12px}', '<div class="card">x</div>']],
  'side-stripe-border': [['.callout{border-left:4px solid #3b82f6}', '<div class="callout">x</div>'], ['.callout{border:1px solid #ccc}', '<div class="callout">x</div>']],
  'transition-all': [['a{transition:all .3s ease}', '<a>x</a>'], ['a{transition:opacity .3s ease-out,transform .3s ease-out}', '<a>x</a>']],
  'linear-easing': [['a{transition:opacity .3s linear}', '<a>x</a>'], ['a{transition:opacity .3s ease-out}.nav__menu{transition:opacity var(--dur) var(--ease),transform var(--dur) var(--ease),visibility 0s linear var(--dur)}', '<a>x</a>']],
  'justified-text': [['p{text-align:justify}', `<p>${T}</p>`], ['p{text-align:justify;hyphens:auto}', `<p>${T}</p>`]],
  'tight-line-height': [['p{line-height:1}', `<p>${T}</p>`], ['p{line-height:1.6}.copy h2{line-height:1.05}.mo-wh__text{line-height:1.16}', `<p>${T}</p>`]],
  'autoplay-media': [['p{font-size:16px}', '<video autoplay src="a.mp4"></video>'], ['p{font-size:16px}', '<video autoplay muted loop playsinline src="a.mp4"></video>']],
  'cursor-none': [['body{cursor:none}', `<p>${T}</p>`], ['@media (pointer:fine){.dot{cursor:none}}body{cursor:auto}', `<p>${T}</p>`]],
};
export const files = () => Object.entries(FIX).flatMap(([id, [bad, clean]]) => [[`${id}-bad.html`, page(id, 'bad', ...bad)], [`${id}-clean.html`, page(id, 'clean', ...clean)]]);
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check'); let diff = 0;
  for (const [n, c] of files()) { const p = path.join(FX, n); if (check) { if (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== c) { console.error('stale fixture: ' + n); diff++; } } else fs.writeFileSync(p, c); }
  if (check) process.exit(diff ? 1 : 0);
}
