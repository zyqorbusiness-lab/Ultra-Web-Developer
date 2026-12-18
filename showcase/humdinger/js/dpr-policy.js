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
  // A comfortable margin, not a hair under budget: at 0.8x a ratio that costs 17ms against a 17.6ms line counted as a
  // recovery, so the policy climbed back to a ratio it had just abandoned for being too slow and cycled forever (C317).
  const recoverMs = opts.recoverMs ?? budgetMs * 0.6;
  const goodNeeded = opts.goodNeeded ?? 90;  // ~2s of good frames at 45fps before stepping up
  const missNeeded = opts.missNeeded ?? 3;   // one slow frame is not a reason to lose resolution
  const dwellNeeded = opts.dwellNeeded ?? 120; // ~2s at 60fps before climbing: the up path sets any cycle's period
  // The down path gets its own, much shorter dwell: a device that clearly cannot cope should lose resolution in about
  // half a second rather than watch the page stutter for nineteen while the policy waits out the up path's window.
  // It cannot reintroduce a cycle, because the period of any oscillation is set by the up path's 360 good frames.
  const downDwellNeeded = opts.downDwellNeeded ?? 12;
  const floor = opts.floor ?? 1;
  const ceiling = opts.ceiling ?? 2;
  let { dpr = ceiling, good = 0, miss = 0, dwell = 0, abandoned = {} } = state || {};
  // abandoned[ratio] counts how many times this ratio has been left for being too slow. One means it may be tried
  // once more; two means it is excluded for the session. Without that bound a cost cliff between two adjacent notches
  // - 10ms at 1.25 and 34ms at 1.5, the device sitting on a fill-rate boundary that this sampler exists for - cycles
  // forever at gaps of 360 and 13 frames, because multiplying the climb requirement only lengthens the period (C318).
  const excluded = (r) => (abandoned[r] || 0) >= 2;
  const at = (v) => STEPS.reduce((best, s) => (Math.abs(s - v) < Math.abs(best - v) ? s : best), STEPS[0]);
  dpr = at(Math.min(ceiling, Math.max(floor, dpr)));
  // A move that does not move is not a change: scene.js pays for changed with setPixelRatio plus a full resize, so at the
  // floor a device that is always slow was resizing every third frame while sitting still (C316).
  const move = (to, mark) => {
    let target = at(Math.min(ceiling, Math.max(floor, to)));
    // Never offer a ratio that has already been abandoned twice.
    if (target > dpr) while (target > dpr && excluded(target)) target = at(target - 0.25);
    if (target === dpr) return { dpr, good: 0, miss: 0, dwell: dwell + 1, abandoned, changed: false };
    const nextAbandoned = mark ? { ...abandoned, [dpr]: (abandoned[dpr] || 0) + 1 } : abandoned;
    return { dpr: target, good: 0, miss: 0, dwell: 0, abandoned: nextAbandoned, changed: true };
  };
  // A device hovering at a threshold must not flap. Down needs consecutive misses; up needs a good run AND a dwell
  // since the last change, so the shortest possible flap period is the dwell plus the good run, not one frame.
  if (sampleMs > missMs) {
    miss += 1;
    // The down path respects dwell too: the comment said no change twice in quick succession and the condition was
    // `dwell >= 0`, which is always true.
    if (miss >= missNeeded && dwell >= downDwellNeeded) return move(dpr - 0.25, true);
    return { dpr, good: 0, miss, dwell: dwell + 1, abandoned, changed: false };
  }
  if (sampleMs < recoverMs) {
    good += 1;
    // Returning to a ratio this policy abandoned for being too slow costs far more evidence than a first climb.
    const need = abandoned[dpr + 0.25] ? goodNeeded * 4 : goodNeeded;
    if (good >= need && dwell >= dwellNeeded) return move(dpr + 0.25, false);
    return { dpr, good, miss: 0, dwell: dwell + 1, abandoned, changed: false };
  }
  return { dpr, good: 0, miss: 0, dwell: dwell + 1, abandoned, changed: false };
}
