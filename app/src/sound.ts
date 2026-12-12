import * as Tone from "tone";
import type { Voice } from "./sound-mix";
import type { LayoutSpeaker } from "./types";

export { ProximityMixer, panFor, proximityGain, pulseIntensity, type Voice } from "./sound-mix";

/** The stereo output the speakers are folded into: left-channel speakers feed one side, right the other. */
export class SpeakerBus {
  readonly merge = new Tone.Merge();
  constructor() {
    this.merge.toDestination();
  }
}

/**
 * A sine drone per object, each at its own pitch (pentatonic, so they sit together). With a bus it
 * feeds every speaker through its own gain node (the spatial mix); without one it uses a plain panner.
 */
export class ToneVoice implements Voice {
  private gain = new Tone.Gain(0);
  private limb = new Tone.Gain(1); // loudness from limb speed (MP3D-51), on top of the proximity gain
  private filter = new Tone.Filter(5000, "lowpass"); // brightness from hand height
  private panner = new Tone.Panner(0);
  private feeds: Tone.Gain[] = [];
  private osc: Tone.Oscillator;

  constructor(
    freq: number,
    private bus?: SpeakerBus,
  ) {
    this.osc = new Tone.Oscillator(freq, "sawtooth"); // rich enough that the filter is audible
    this.osc.chain(this.filter, this.limb, this.gain);
    if (!bus) this.gain.chain(this.panner, Tone.getDestination());
    this.osc.start();
  }

  setGain(g: number): void {
    this.gain.gain.rampTo(g * 0.4, 0.1); // headroom for three voices
  }

  setTimbre(cutoffHz: number, loudness: number): void {
    this.filter.frequency.rampTo(cutoffHz, 0.1);
    this.limb.gain.rampTo(loudness, 0.1);
  }

  dispose(): void {
    this.osc.stop();
    this.osc.dispose();
    this.filter.dispose();
    this.limb.dispose();
    for (const f of this.feeds) f.dispose();
    this.gain.dispose();
    this.panner.dispose();
  }

  setPan(p: number): void {
    this.panner.pan.value = p;
  }

  /** One gain node per speaker, wired to that speaker's side of the stereo output. */
  setSpeakers(speakers: LayoutSpeaker[]): void {
    if (!this.bus) return;
    for (const f of this.feeds) f.dispose();
    this.gain.disconnect();
    this.feeds = speakers.map((s) => {
      const feed = new Tone.Gain(0);
      this.gain.connect(feed);
      feed.connect(this.bus!.merge, 0, s.channel === "left" ? 0 : 1); // merge input 0 is left, 1 is right
      return feed;
    });
  }

  setSpeakerGains(gains: number[]): void {
    this.feeds.forEach((f, i) => f.gain.rampTo(gains[i] ?? 0, 0.1));
  }
}

export const PENTATONIC_HZ = [220, 261.63, 329.63, 392, 440];

/** Browsers block audio until a gesture: start the context on the first click or key press. */
export function startOnGesture(): void {
  const go = () => void Tone.start();
  addEventListener("pointerdown", go, { once: true });
  addEventListener("keydown", go, { once: true });
}
