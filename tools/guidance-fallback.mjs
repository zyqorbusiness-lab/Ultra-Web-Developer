// R-08: the search fallback, kept out of the wrapper so it can be read and tested without the CLI or a spawn.
// The upstream index (gen/guides.json) does not list every guide on disk - built-in-ai/prompt-api.md is the one it
// misses today, re-derived on every re-vendor by tools/update-guidance.mjs and recorded in guidance/VENDORED.json.
// The vendored files stay unmodified; the guides the index never listed are read from disk here instead.
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
export const GUIDES = join(HERE, '..', 'guidance', 'skills', 'modern-web-guidance');

// The guides on disk that the upstream index does not list, read from the files themselves: the id is the basename,
// the title is the first heading, the description is the first paragraph under it.
export function indexGaps(root = GUIDES) {
  const index = JSON.parse(readFileSync(join(root, 'gen', 'guides.json'), 'utf8'));
  const listed = new Set((Array.isArray(index) ? index : index.guides || []).map((g) => g.id));
  const dir = join(root, 'guides');
  const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
  return walk(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const id = f.slice(f.lastIndexOf('/') + 1, -3);
      if (listed.has(id)) return null;
      const text = readFileSync(f, 'utf8');
      const title = ((text.match(/^#\s+(.+)$/m) || [])[1] || id).trim();
      const body = text.replace(/^#\s+.+$/m, ' ').trim();
      const description = ((body.match(/^(?!\s*[-*#>|\d]).{40,}$/m) || [])[0] || title).replace(/\s+/g, ' ').trim();
      return { id, description, title, path: relative(root, f) };
    })
    .filter(Boolean);
}

// A query matches a gap guide when every word of the query appears in its id, title or description. Whole-word for
// words of three letters or more, so "api" does not match "capital" but still matches "API".
export function matchesGap(gap, query) {
  const words = String(query).toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1);
  if (!words.length) return false;
  const hay = `${gap.id} ${gap.title} ${gap.description}`.toLowerCase();
  return words.every((w) => (w.length < 3 ? hay.includes(w) : new RegExp(`(^|[^a-z0-9])${w}($|[^a-z0-9])`).test(hay)));
}

// Append the on-disk guides the index never listed, without repeating one the search already returned.
export function withFallback(results, gaps, query) {
  const seen = new Set(results.map((r) => r.id));
  const extra = gaps.filter((g) => !seen.has(g.id) && matchesGap(g, query))
    .map((g) => ({ id: g.id, description: g.description, source: `on-disk guide, not in the upstream index: ${g.path}` }));
  return [...results, ...extra];
}
