/** What the figure was doing in each simulated frame, from the sim itself (MP3D-43, used by MP3D-46). */
import type { V3 } from "./limb-ik";
import type { LimbName } from "./limb-goals";
import type { PuppetFrame } from "./puppet-bus";

export interface FrameLabel {
  activity: string; // "idle", "walk", or the action's name
  action: string | null;
  limbs: Partial<Record<LimbName, V3>>; // limbs posed by hand, with their goals
  x: number | null;
  y: number | null;
  heading: number | null;
}

/** The scripted circle walker: always walking, nothing posed. */
export const SCRIPTED_LABEL: FrameLabel = { activity: "walk", action: null, limbs: {}, x: null, y: null, heading: null };

const WALKING = 0.05; // m/s above which the figure counts as walking

export function frameLabel(f: PuppetFrame | null): FrameLabel {
  if (!f || !f.enabled) return SCRIPTED_LABEL;
  const limbs: FrameLabel["limbs"] = {};
  for (const [k, g] of Object.entries(f.limbs)) if (g) limbs[k as LimbName] = g;
  return {
    activity: f.action ? f.action.name : f.state.speed > WALKING ? "walk" : "idle",
    action: f.action ? f.action.name : null,
    limbs,
    x: f.state.x,
    y: f.state.y,
    heading: f.state.heading,
  };
}
