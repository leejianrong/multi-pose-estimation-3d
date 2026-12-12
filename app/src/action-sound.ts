import { distanceToPolygon, pelvisXY, type Pt } from "./proximity";
import { panFor } from "./sound-mix";
import type { Skeleton3D } from "./types";

/** One action's sound, from config/room.json `action_sounds`. */
export interface ActionPatch {
  synth: "membrane" | "fm" | "am" | "synth" | "noise";
  wave?: "sine" | "square" | "sawtooth" | "triangle";
  note?: string; // a pitch name; noise has none
  glide_to?: string; // a rising or falling sweep to this pitch
  duration_s: number;
  gain: number;
}

/** posesim.messages.GestureEvent */
export interface GestureEvent {
  person: number;
  gesture: string;
  phase: "start" | "end" | "trigger";
  frame_id: number;
  t: number;
}

/** Where an action sound is played; the Tone version is in action-voice.ts. */
export interface ActionVoice {
  play(patch: ActionPatch, at: { pan: number; objectId: string }): void;
}

export interface SoundObject {
  id: string;
  x: number;
  footprint: Pt[];
}

/** Held postures sound when they start and movements when they trigger; an `end` is silent. */
export const SOUNDING_PHASES = new Set(["start", "trigger"]);

/**
 * Turns gesture events into sounds on the sculpture nearest the person who made them: the latest
 * skeleton tells where each person is, the event says which gesture. No conductor: every action
 * has one fixed patch and plays as soon as the event arrives.
 */
export class ActionSounder {
  private pelvis = new Map<number, Pt>();
  /** Milliseconds from an event arriving to the voice being asked to play it (last one). */
  lastLatencyMs = 0;

  constructor(
    private patches: Record<string, ActionPatch>,
    private objects: SoundObject[],
    private halfWidth: number,
    private voice: ActionVoice,
    private clock: () => number = () => performance.now(),
  ) {}

  onSkeleton(m: Skeleton3D): void {
    for (const p of m.people) {
      const xy = pelvisXY(p.joints);
      if (xy) this.pelvis.set(p.track_id, xy);
    }
  }

  /** The object the person is closest to, or undefined if they or the objects are unknown. */
  nearest(person: number): SoundObject | undefined {
    const at = this.pelvis.get(person);
    if (!at) return undefined;
    let best: SoundObject | undefined;
    let bestD = Infinity;
    for (const o of this.objects) {
      const d = distanceToPolygon(at, o.footprint);
      if (d < bestD) [best, bestD] = [o, d];
    }
    return best;
  }

  /** Returns the object the sound went to, or undefined if nothing was played. */
  onGesture(e: GestureEvent): string | undefined {
    const arrived = this.clock();
    const patch = this.patches[e.gesture];
    if (!patch || !SOUNDING_PHASES.has(e.phase)) return undefined;
    const target = this.nearest(e.person);
    if (!target) return undefined;
    this.voice.play(patch, { pan: panFor(target.x, this.halfWidth), objectId: target.id });
    this.lastLatencyMs = this.clock() - arrived;
    return target.id;
  }
}
