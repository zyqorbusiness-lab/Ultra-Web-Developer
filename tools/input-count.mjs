// input-count.mjs: every checker the gate runs says what it read, on one line, in one shape.
//
// Why this exists: a check that runs and finds nothing looks exactly like a check that passed. The spacing check measured
// zero section-level declarations on all three showcase pages for weeks and printed PASS while doing it (R-371), and the
// same shape is available to any checker that reads a folder, a list of pages or a set of files. Absence must never read
// as pass, so a checker prints this line, and a zero is a failure unless the author states it expected none.
//
// The reason is a short vocabulary rather than free text, because "no html", "no HTML", "no markup found" and "empty page"
// are one fact spelled four ways, and the point of the line is that a reader can count how often a check ran on nothing.
// The distinction that matters is not "a reason exists" but which reason it is: `no html` means the checker was handed a
// folder with nothing to read, which is a failure with a stated cause, while `none by design` means the caller expected
// none - a fixture built to have no pages. Only the second may pass. A checker that cannot tell the difference fails, and
// the author decides which it is; that is the same rule as the register's: absence never reads as pass.
export const WHY = Object.freeze({
  'no html': 'nothing to read: no .html file was found, so this is a failure with a stated cause',
  'no files': 'nothing to read: no matching file was found, so this is a failure with a stated cause',
  'no playwright': 'the browser this check needs is not installed, so nothing was measured',
  'no url': 'no URL was given to check, so nothing was measured',
  'no pages': 'no page was reachable from the arguments, so nothing was measured',
  'none by design': 'the caller expects none here; this is the one reason a zero may pass',
});
export const PASSES_ON_ZERO = 'none by design';

/** The one line every checker prints. Throws when a zero has no vocabulary reason. */
export function inputsLine({ what, n, why }) {
  if (!what) throw new Error('inputsLine needs `what` (page, file, source ...)');
  const count = Number(n);
  if (!Number.isFinite(count) || count < 0) throw new Error(`inputsLine needs a count, got ${n}`);
  const noun = count === 1 ? what : `${what}s`;
  if (count > 0) return `inputs: ${count} ${noun}`;
  if (!why) throw new Error(`inputs: 0 ${noun} with no reason - say why nothing was read, from: ${Object.keys(WHY).join(', ')}`);
  if (!Object.hasOwn(WHY, why)) throw new Error(`inputs: 0 ${noun} - "${why}" is not one of the reasons: ${Object.keys(WHY).join(', ')}`);
  return `inputs: 0 ${noun} - ${why}`;
}

/**
 * Print the line. A zero exits non-zero unless the reason is `none by design`, so a checker cannot pass on an empty read
 * while saying why it was empty - the sentence is required and only one sentence is allowed to pass.
 * @returns {{ line: string, exits: boolean }}
 */
/**
 * @param {{ what: string, n: number, why?: string, log?: (line: string) => void, exit?: (code: number) => void }} args
 */
export function reportInputs({ what, n, why, log = console.log, exit = process.exit }) {
  const line = inputsLine({ what, n, why });
  log(line);
  const exits = Number(n) === 0 && why !== PASSES_ON_ZERO;
  if (exits) exit(2);
  return { line, exits };
}
