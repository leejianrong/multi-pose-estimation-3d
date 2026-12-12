/** When each part of an action plays: its clip segments and the lift of a jump. Pure, so it is testable. */
import type { ActionSpec } from "./types";

export interface SegmentAt {
  index: number;
  clip: string;
  u: number; // 0..1 through the segment
  lift_m: number;
}

/** Seconds an action lasts: its segments added up, its own `seconds`, or the clip's length. */
export function actionSeconds(spec: ActionSpec, clipLength: () => number): number {
  if (spec.segments) return spec.segments.reduce((s, g) => s + g.seconds, 0);
  return spec.seconds ?? clipLength();
}

/** The segment playing at `age`, or null for an action with no clip (the arm poses). */
export function segmentAt(spec: ActionSpec, age: number): SegmentAt | null {
  if (spec.segments) {
    let start = 0;
    for (const [index, g] of spec.segments.entries()) {
      const end = start + g.seconds;
      if (age < end || index === spec.segments.length - 1) {
        return { index, clip: g.clip, u: Math.max(0, Math.min(1, (age - start) / g.seconds)), lift_m: g.lift_m ?? 0 };
      }
      start = end;
    }
  }
  if (spec.clip) return { index: 0, clip: spec.clip, u: 0, lift_m: 0 };
  return null;
}

/** How high the figure is off the floor at `age`: a parabola over the segment that has `lift_m`. */
export function liftAt(spec: ActionSpec, age: number): number {
  if (!spec.segments) return 0;
  let start = 0;
  for (const g of spec.segments) {
    const end = start + g.seconds;
    if (g.lift_m && age >= start && age <= end) {
      const u = (age - start) / g.seconds;
      return g.lift_m * 4 * u * (1 - u);
    }
    start = end;
  }
  return 0;
}
