// markdown-links.mjs: the relative inline links a markdown file really makes.
//
// The syntax a document shows is not a link it makes. A fenced code block or an inline code span that demonstrates
// `[text](path)` was reported by tools/validate.mjs as a broken link on a page that has none (A631), which is a false
// positive in a check that can fail a push. The two are separated here so the reading is one function with tests rather
// than a regex inside a script nobody can drive from the outside.
//
// The reading is deliberately shallow and says so: only the inline `](...)` form is covered, as it was in validate.mjs
// before this file existed - reference-style links, raw HTML anchors and autolinks are not read, a fence inside a
// blockquote is not read as a fence (two files carry one today and neither holds a link, so the gap is latent rather
// than red), and a fence that is never closed swallows the rest of the file rather than guessing where it ends.
// MIT, Zyqor Studio (Sujon Hoque) 2026.

/** The text of a markdown document with fenced code blocks and inline code spans removed. */
export const stripCode = (text) => String(text)
  // a fenced block: an opening ``` or ~~~ line, everything up to a closing fence of the same marker
  .replace(/^[ \t]*(`{3,}|~{3,})[^\n]*\n[\s\S]*?^[ \t]*\1[^\n]*$/gm, '')
  // an unclosed fence runs to the end of the document, the way CommonMark reads it, so nothing after it is a link
  .replace(/^[ \t]*(`{3,}|~{3,})[^\n]*\n[\s\S]*$/m, '')
  // an inline code span, which cannot contain a line break in CommonMark
  .replace(/`[^`\n]*`/g, '');

/** Every relative inline link target in a markdown document, in source order, code excluded. */
export const relativeLinks = (text) => {
  const out = [];
  for (const m of stripCode(text).matchAll(/\]\(([^)\s]+)\)/g)) {
    const target = m[1];
    if (/^(https?:|mailto:|tel:|#)/.test(target)) continue;
    out.push(target);
  }
  return out;
};
