import * as Tone from "tone";
import type { Voice } from "./sound-mix";

export { ProximityMixer, panFor, proximityGain, pulseIntensity, type Voice } from "./sound-mix";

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
