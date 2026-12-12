/** Which limbs can be posed, and where each should reach this frame (actions plus hand-set goals). */
import type { V3 } from "./limb-ik";
import type { ActionSpec } from "./types";

export type LimbName = "left_hand" | "right_hand" | "left_foot" | "right_foot";
/** Goal per limb: [forward, right, up] of the figure, in limb lengths from the limb's root joint. */
export type LimbGoals = Partial<Record<LimbName, V3>>;
/** Hand-set goals; null (released) leaves the limb to the action, or to the animation. */
export type ManualGoals = Partial<Record<LimbName, V3 | null>>;

export const LIMBS: Record<LimbName, { side: "left" | "right"; leg: boolean }> = {
  left_hand: { side: "left", leg: false },
  right_hand: { side: "right", leg: false },
  left_foot: { side: "left", leg: true },
  right_foot: { side: "right", leg: true },
};

export function limbGoals(spec: ActionSpec | null, age: number, manual: ManualGoals): LimbGoals {
  const goals: LimbGoals = {};
  if (spec?.arms) {
    const osc = Math.sin(2 * Math.PI * (spec.hz ?? 1) * age);
    for (const side of ["left", "right"] as const) {
      const g = spec.arms[side];
      if (!g) continue;
      const w = spec.wiggle?.[side] ?? [0, 0, 0];
      goals[`${side}_hand`] = [g[0] + w[0] * osc, g[1] + w[1] * osc, g[2] + w[2] * osc];
    }
  }
  for (const [limb, g] of Object.entries(manual) as [LimbName, V3 | null | undefined][]) {
    if (g) goals[limb] = g;
  }
  return goals;
}
