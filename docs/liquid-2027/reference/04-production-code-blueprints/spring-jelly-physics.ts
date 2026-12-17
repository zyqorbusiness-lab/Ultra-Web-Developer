/**
 * 60fps Soft-Body Spring + Squash-Stretch + Pull-to-Split/Merge Engine
 * Zero external dependencies. Designed for GPU transform-only updates.
 */

export interface SpringConfig {
  stiffness: number;
  damping: number;
  mass: number;
}

export class Spring2D {
  x: number;
  y: number;
  vx = 0;
  vy = 0;
  targetX: number;
  targetY: number;
  config: SpringConfig;

  constructor(x = 0, y = 0, config: SpringConfig = { stiffness: 320, damping: 20, mass: 0.9 }) {
    this.x = x;
    this.y = y;
    this.targetX = x;
    this.targetY = y;
    this.config = config;
  }

  step(dtSeconds: number): void {
    const dt = Math.min(dtSeconds, 0.032); // Clamp for tab-switch safety
    const { stiffness, damping, mass } = this.config;

    const fx = -stiffness * (this.x - this.targetX) - damping * this.vx;
    const fy = -stiffness * (this.y - this.targetY) - damping * this.vy;

    this.vx += (fx / mass) * dt;
    this.vy += (fy / mass) * dt;

    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }

  /**
   * Computes volume-preserving squash-and-stretch CSS transform from current velocity.
   */
  getSquashTransform(maxDeform = 0.16): string {
    const speed = Math.hypot(this.vx, this.vy);
    const deform = Math.min(speed * 0.00035, maxDeform);
    const angleRad = Math.atan2(this.vy, this.vx);
    const angleDeg = (angleRad * 180) / Math.PI;

    const scaleX = 1 + deform;
    const scaleY = 1 / scaleX; // Conserve visual volume

    if (deform < 0.004) {
      return `translate3d(${this.x.toFixed(2)}px, ${this.y.toFixed(2)}px, 0)`;
    }

    return (
      `translate3d(${this.x.toFixed(2)}px, ${this.y.toFixed(2)}px, 0) ` +
      `rotate(${angleDeg.toFixed(1)}deg) ` +
      `scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)}) ` +
      `rotate(${(-angleDeg).toFixed(1)}deg)`
    );
  }
}

export interface SplitDecision {
  shouldSplit: boolean;
  tensionRatio: number; // 0.0 -> 1.0 elastic neck stretch
  neckAngleRad: number;
}

/**
 * Evaluates whether a dragged jelly node has crossed the pull-to-split threshold.
 */
export function evaluatePullToSplit(
  originX: number,
  originY: number,
  pointerX: number,
  pointerY: number,
  splitThresholdPx = 115
): SplitDecision {
  const dx = pointerX - originX;
  const dy = pointerY - originY;
  const dist = Math.hypot(dx, dy);

  return {
    shouldSplit: dist >= splitThresholdPx,
    tensionRatio: Math.min(dist / splitThresholdPx, 1),
    neckAngleRad: Math.atan2(dy, dx),
  };
}

/**
 * Evaluates whether a detached sub-node dropped near the parent should merge back.
 */
export function shouldMergeBack(
  parentX: number,
  parentY: number,
  childX: number,
  childY: number,
  mergeRadiusPx = 78
): boolean {
  return Math.hypot(childX - parentX, childY - parentY) <= mergeRadiusPx;
}
