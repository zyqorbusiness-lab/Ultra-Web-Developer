import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// EXEMPT BY NAME (critic C193): components/preloader/preloader.js. It is a one-shot promise. Its only timer (showTimer) is cleared with clearTimeout
// right after the assets load, its requestAnimationFrame loop stops at 100, and it adds no event listeners or observers, so after it resolves
// nothing is live and there is nothing for a destroy() to remove. Adding any listener or observer to it means it must leave this list.
const ONE_SHOT = new Set(['preloader']);
const comps = readdirSync(join(ROOT, 'components'), { withFileTypes: true }).filter((e) => e.isDirectory() && existsSync(join(ROOT, 'components', e.name, e.name + '.js'))).map((e) => e.name);

test('every component with live listeners, observers or timers has destroy() that removes them', () => {
  const bad = [];
  for (const c of comps) {
    if (ONE_SHOT.has(c)) continue;
    const src = readFileSync(join(ROOT, 'components', c, c + '.js'), 'utf8');
    if (!/destroy\s*\(/.test(src)) { bad.push(`${c}: no destroy()`); continue; }
    const body = src.slice(src.search(/destroy\s*\(/));
    const cleans = /removeEventListener|abort\(\)|disconnect\(|cancelAnimationFrame|clearInterval|clearTimeout|\.kill\(|stop\(|cleanups\.forEach/.test(body);
    if (!cleans) bad.push(`${c}: destroy() cleans nothing`);
    const wins = (src.split('\n').filter((l) => !/DOMContentLoaded/.test(l)).join('\n').match(/(?<![.\w])addEventListener\(|document\.addEventListener\(|window\.addEventListener\(/g) || []).length;
    const removes = (src.match(/removeEventListener\(|signal:|sig\)|, sig\b|abort\(\)/g) || []).length;
    if (wins && !removes) bad.push(`${c}: adds ${wins} window/document listener(s) and never removes any`);
  }
  assert.deepEqual(bad, []);
});
test('the one-shot exemption list only names components that exist', () => {
  for (const c of ONE_SHOT) assert.ok(existsSync(join(ROOT, 'components', c, c + '.js')), c);
});
test('the exempt preloader really holds no listener or observer', () => {
  const src = readFileSync(join(ROOT, 'components/preloader/preloader.js'), 'utf8');
  assert.doesNotMatch(src, /addEventListener|IntersectionObserver|ResizeObserver|MutationObserver|setInterval/);
  assert.match(src, /clearTimeout\(showTimer\)/);
});
