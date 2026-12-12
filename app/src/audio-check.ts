/**
 * Dev-only page: renders the spatial mix through the real Tone.js audio graph offline and reports how
 * loud the left and right outputs are, so a test can check the speaker gains on actual audio (MP3D-36).
 * Driven by app/scripts/audio_check.mjs; not part of any build.
 */
import * as Tone from "tone";
import { SpeakerBus, ToneVoice } from "./sound";
import { ProximityMixer } from "./sound-mix";
import type { LayoutSpeaker } from "./types";

const law = { rolloff: 1.5, min_distance_m: 0.5, source_height_m: 0.5 };

async function measure(speakers: LayoutSpeaker[], source: [number, number]): Promise<{ left: number; right: number }> {
  const buf = await Tone.Offline(() => {
    const bus = new SpeakerBus();
    const voice = new ToneVoice(220, bus);
    const mixer = new ProximityMixer([{ id: "o", x: source[0], y: source[1], voice }], 4, { speakers, law });
    mixer.update({ o: 0.1 }); // someone touching it: full gain
  }, 0.8, 2);
  const rms = (ch: Float32Array) => {
    const from = Math.floor(ch.length * 0.5); // after the gain ramps have settled
    let sum = 0;
    for (let i = from; i < ch.length; i++) sum += ch[i] * ch[i];
    return Math.sqrt(sum / (ch.length - from));
  };
  return { left: rms(buf.getChannelData(0)), right: rms(buf.getChannelData(1)) };
}

(window as unknown as { __measure: typeof measure }).__measure = measure;
document.title = "ready";
