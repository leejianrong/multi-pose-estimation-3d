/** Spatial mix: how loud each speaker is for a sound at a position (MP3D-36). Pure, so it is testable. */
import type { LayoutSpeaker } from "./types";

export interface SpeakerLaw {
  rolloff: number; // weight is 1 / distance^rolloff
  min_distance_m: number; // a source on top of a speaker is treated as this far away
  source_height_m: number; // where a sculpture "sounds" from, above the floor
}

/** Gain per speaker (same order) for a source at (x, y): nearer speakers louder, total power 1. */
export function speakerGains(source: [number, number], speakers: LayoutSpeaker[], law: SpeakerLaw): number[] {
  if (speakers.length === 0) return [];
  const w = speakers.map((s) => {
    const d = Math.hypot(s.position[0] - source[0], s.position[1] - source[1], s.position[2] - law.source_height_m);
    return 1 / Math.max(d, law.min_distance_m) ** law.rolloff;
  });
  const norm = Math.sqrt(w.reduce((sum, v) => sum + v * v, 0));
  return w.map((v) => v / norm);
}

/** Fold per-speaker gains into the plain stereo pair by each speaker's channel (power adds). */
export function stereoOf(gains: number[], speakers: LayoutSpeaker[]): { left: number; right: number } {
  let l = 0;
  let r = 0;
  speakers.forEach((s, i) => {
    const p = gains[i] * gains[i];
    if (s.channel === "left") l += p;
    else r += p;
  });
  return { left: Math.sqrt(l), right: Math.sqrt(r) };
}

/** The value of an equal-power panner (-1 left .. 1 right) that gives this left/right split. */
export function panFromStereo(left: number, right: number): number {
  return (4 / Math.PI) * Math.atan2(right, left) - 1;
}
