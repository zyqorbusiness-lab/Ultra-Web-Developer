// Adaptive DPR policy, kept as a pure function so the decision can be tested without a GPU (phase 7, item 7).
// The scene's pixel ratio was a static cap: Math.min(devicePixelRatio, phone ? 1.75 : 2), never lowered when the
// device could not keep up. This decides one step at a time from measured frame time, so the caller only has to
// sample and apply. Rules, in order:
//   - slower than the miss threshold: step down now, and remember nothing about going up;
//   - faster than the recover threshold for `goodNeeded` samples in a row: step up by one notch;
//   - otherwise: hold.
// Hysteresis is the point: a single fast frame must not raise the ratio, or the page oscillates between two states
// and looks worse than a steady lower ratio.
export const STEPS = [1, 1.25, 1.5, 1.75, 2];

export function nextDpr(state, sampleMs, opts = {}) {
  const budgetMs = opts.budgetMs ?? 22;      // ~45fps: below this the page is not keeping up
  const missMs = opts.missMs ?? budgetMs * 1.5;
  const recoverMs = opts.recoverMs ?? budgetMs * 0.8;
  const goodNeeded = opts.goodNeeded ?? 90;  // ~2s of good frames at 45fps before stepping up
  const floor = opts.floor ?? 1;
  const ceiling = opts.ceiling ?? 2;
  let { dpr = ceiling, good = 0 } = state || {};
  const at = (v) => STEPS.reduce((best, s) => (Math.abs(s - v) < Math.abs(best - v) ? s : best), STEPS[0]);
  dpr = at(Math.min(ceiling, Math.max(floor, dpr)));
  if (sampleMs > missMs) return { dpr: at(Math.max(floor, dpr - 0.25)), good: 0, changed: true };
  if (sampleMs < recoverMs) {
    good += 1;
    if (good >= goodNeeded) return { dpr: at(Math.min(ceiling, dpr + 0.25)), good: 0, changed: true };
    return { dpr, good, changed: false };
  }
  return { dpr, good: 0, changed: false };
}
