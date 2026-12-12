/** Two-bone limb solver (arm or leg): where the middle joint goes so the end reaches a target. Pure maths. */
export type V3 = [number, number, number];

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const unit = (a: V3): V3 => mul(a, 1 / norm(a));

/**
 * Elbow (or knee) position for a limb whose root is at `root`, with bones `l1` (root to middle)
 * and `l2` (middle to end), reaching for `target`. The middle joint bends toward `pole`. If the
 * target is out of reach the limb is straight toward it; if too close to fold, it is as folded
 * as the bone lengths allow. Bone lengths are always kept.
 */
export function solveTwoBone(root: V3, target: V3, l1: number, l2: number, pole: V3): V3 {
  const to = sub(target, root);
  const dist = norm(to);
  const dir: V3 = dist > 1e-9 ? mul(to, 1 / dist) : [0, 0, 1];
  const d = Math.max(Math.abs(l1 - l2) + 1e-6, Math.min(l1 + l2 - 1e-9, dist));
  // distance along the reach to the foot of the elbow, and its height off the reach line
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const height = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  let side = sub(pole, mul(dir, dot(pole, dir))); // the pole's part perpendicular to the reach
  if (norm(side) < 1e-6) {
    // pole parallel to the reach: any perpendicular will do
    side = Math.abs(dir[2]) < 0.9 ? sub([0, 0, 1], mul(dir, dir[2])) : sub([1, 0, 0], mul(dir, dir[0]));
  }
  return add(add(root, mul(dir, along)), mul(unit(side), height));
}
