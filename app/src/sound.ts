import * as Tone from "tone";
import { BOUNDARIES } from "./proximity";

/** One object's audio output; the mixer talks to this, so the weighting is testable without a sound card. */
export interface Voice {
  setGain(g: number): void; // 0..1
  setPan(p: number): void; // -1 left .. 1 right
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

export class ProximityMixer {
  constructor(private objects: { id: string; x: number; voice: Voice }[], halfWidth: number) {
    for (const o of objects) o.voice.setPan(panFor(o.x, halfWidth));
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

/** A sine drone per object, each at its own pitch (pentatonic, so they sit together), through a panner. */
export class ToneVoice implements Voice {
  private gain = new Tone.Gain(0);
  private panner = new Tone.Panner(0);
  private osc: Tone.Oscillator;

  constructor(freq: number) {
    this.osc = new Tone.Oscillator(freq, "sine");
    this.osc.chain(this.gain, this.panner, Tone.getDestination());
    this.osc.start();
  }

  setGain(g: number): void {
    this.gain.gain.rampTo(g * 0.3, 0.1); // 0.3 headroom for three voices
  }

  setPan(p: number): void {
    this.panner.pan.value = p;
  }
}

export const PENTATONIC_HZ = [220, 261.63, 329.63, 392, 440];

/** Browsers block audio until a gesture: start the context on the first click or key press. */
export function startOnGesture(): void {
  const go = () => void Tone.start();
  addEventListener("pointerdown", go, { once: true });
  addEventListener("keydown", go, { once: true });
}
