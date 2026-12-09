// Playwright check for examples/index.html: the magnetic button (.mag) must move under a fine pointer
// and must NOT move under prefers-reduced-motion. Run from the repo root after `npm install playwright`:
//   node skills/micro-interactions-and-cursor/scripts/magnetic-check.mjs
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
const url = new URL('../examples/index.html', import.meta.url).href;
const b = await chromium.launch();
const out = {};
for (const rm of ['no-preference', 'reduce']) {
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: rm })).newPage();
  await p.goto(url); await p.waitForTimeout(800);
  const el = await p.$('.mag'); await el.scrollIntoViewIfNeeded(); const bb = await el.boundingBox();
  await p.mouse.move(bb.x - 60, bb.y + bb.height / 2);
  await p.mouse.move(bb.x + bb.width * 0.8, bb.y + bb.height * 0.3, { steps: 8 }); await p.waitForTimeout(600);
  out[rm] = (await el.evaluate((e) => e.style.transform)) !== '';
}
await b.close();
console.log(JSON.stringify(out));
const ok = out['no-preference'] === true && out.reduce === false;
console.log(ok ? 'PASS' : 'FAIL'); process.exit(ok ? 0 : 1);
