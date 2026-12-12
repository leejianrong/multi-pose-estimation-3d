import { BOUNDARIES } from "./proximity";
import { panFromStereo, speakerGains, stereoOf, type SpeakerLaw } from "./spatial-mix";
import type { LayoutSpeaker } from "./types";

/** One object's audio output; the mixer talks to this, so the weighting is testable without a sound card. */
export interface Voice {
  setGain(g: number): void; // 0..1
  setPan(p: number): void; // -1 left .. 1 right
  /** Limb mapping (MP3D-51): a lowpass cutoff in Hz and a loudness factor 0..1 on top of the proximity gain. */
  setTimbre?(cutoffHz: number, loudness: number): void;
  /** Gain per speaker, for voices that feed each speaker separately (called when speakers or positions change). */
  setSpeakerGains?(gains: number[]): void;
  /** The speaker set changed: rewire to one output per speaker. */
  setSpeakers?(speakers: LayoutSpeaker[]): void;
}

const SILENT_AT = BOUNDARIES.find((b) => b.zone === "near")!.max; // beyond "near" an object is quiet
const FULL_AT = BOUNDARIES.find((b) => b.zone === "touch")!.max;

/** 0 beyond the near zone, 1 when touching, quadratic in between so it swells as you close in. */
export function proximityGain(distance: number): number {
  const u = (SILENT_AT - distance) / (SILENT_AT - FULL_AT);
  const c = Math.max(0, Math.min(1, u));
  return c * c;
}

export function panFor(x: number, halfWidth: number): number {
  return Math.max(-1, Math.min(1, x / halfWidth));
}

/** Emissive strength: a 1.5 Hz throb whose depth follows the gain. */
export function pulseIntensity(gain: number, tSec: number): number {
  return gain * (0.5 + 0.5 * Math.sin(2 * Math.PI * 1.5 * tSec)) * 0.9;
}

export interface SpatialSetup {
  speakers: LayoutSpeaker[];
  law: SpeakerLaw;
}

export class ProximityMixer {
  private spatial?: SpatialSetup;

  /** `x`/`y` place each object; with `spatial` the pan comes from the speakers, otherwise from x alone. */
  constructor(
    private objects: { id: string; x: number; y?: number; voice: Voice }[],
    private halfWidth: number,
    spatial?: SpatialSetup,
  ) {
    this.spatial = spatial;
    this.route();
    this.place();
  }

  /** Speakers were added, moved or removed: recompute every voice's mix. */
  setSpeakers(speakers: LayoutSpeaker[]): void {
    if (this.spatial) this.spatial = { ...this.spatial, speakers };
    this.route();
    this.place();
  }

  private route(): void {
    if (this.spatial) for (const o of this.objects) o.voice.setSpeakers?.(this.spatial.speakers);
  }

  private place(): void {
    for (const o of this.objects) {
      const sp = this.spatial;
      if (!sp || sp.speakers.length === 0) {
        o.voice.setPan(panFor(o.x, this.halfWidth));
        continue;
      }
      const gains = speakerGains([o.x, o.y ?? 0], sp.speakers, sp.law);
      o.voice.setSpeakerGains?.(gains);
      const { left, right } = stereoOf(gains, sp.speakers);
      o.voice.setPan(panFromStereo(left, right));
    }
  }

  /** `distances`: closest person to each object in metres; a missing object has nobody near. Returns gains. */
  update(distances: Record<string, number>): Record<string, number> {
    const gains: Record<string, number> = {};
    for (const o of this.objects) {
      const d = distances[o.id];
      gains[o.id] = d === undefined ? 0 : proximityGain(d);
      o.voice.setGain(gains[o.id]);
    }
    return gains;
  }
}

