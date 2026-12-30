// reads-agree.mjs: the comparison behind the address module's second read (R-384). Two reads of one page at one width
// agree when they found the same contacts in the same elements. They disagree when either found something the other did
// not - which means the page was still doing something while it was read, and a verdict from either read would be a coin
// flip. Kept as its own module so the guarantee can be tested directly: disagreement produces "not measured", never a
// verdict.
//
// @param {string[]} first  the keys of the first read, as `check|selector|what`
// @param {string[]} second the keys of the second read, same shape
// @returns {boolean} true when the two reads found the same set
export function readsAgree(first, second) {
  const a = new Set(first || []);
  const b = new Set(second || []);
  if (a.size !== b.size) return false;
  for (const k of a) if (!b.has(k)) return false;
  return true;
}
