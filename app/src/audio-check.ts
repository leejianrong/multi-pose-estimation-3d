/**
 * Dev-only page: renders the spatial mix through the real Tone.js audio graph offline and reports how
 * loud the left and right outputs are, so a test can check the speaker gains on actual audio (MP3D-36).
 * Driven by app/scripts/audio_check.mjs; not part of any build.
 */
import * as Tone from "tone";
import { ToneActionVoice } from "./action-voice";
import type { ActionPatch } from "./action-sound";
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

/** Renders one action patch offline and reports what it sounds like: how long, how loud, how high. */
async function measureAction(patch: ActionPatch): Promise<{ peak: number; duration_s: number; zero_cross_hz: number; first_ms: number }> {
  const sr = 44100;
  const buf = await Tone.Offline(() => {
    new ToneActionVoice(Tone.getDestination()).play(patch, { pan: 0 });
  }, 2.5, 1, sr);
  const x = buf.getChannelData(0);
  let peak = 0;
  for (const v of x) peak = Math.max(peak, Math.abs(v));
  const floor = peak * 0.05;
  let first = -1;
  let last = 0;
  let crossings = 0;
  let prev = 0; // the sign of the last sample above the floor
  for (let i = 0; i < x.length; i++) {
    if (Math.abs(x[i]) <= floor) continue;
    if (first < 0) first = i;
    last = i;
    const sign = Math.sign(x[i]);
    if (prev !== 0 && sign !== prev) crossings++;
    prev = sign;
  }
  const dur = first < 0 ? 0 : (last - first) / sr;
  return { peak, duration_s: dur, zero_cross_hz: dur > 0 ? crossings / 2 / dur : 0, first_ms: first < 0 ? -1 : (first / sr) * 1000 };
}

/** A drone at full proximity gain with the given limb timbre: how loud, and how bright (the share of
 * high-frequency energy: the size of sample-to-sample changes against the size of the signal). */
async function measureTimbre(cutoffHz: number, loudness: number): Promise<{ rms: number; brightness: number }> {
  const sr = 44100;
  const buf = await Tone.Offline(() => {
    const voice = new ToneVoice(220);
    voice.setTimbre(cutoffHz, loudness);
    voice.setGain(1);
  }, 1.5, 1, sr);
  const x = buf.getChannelData(0).slice(Math.floor(sr * 0.8)); // after the ramps have settled
  let sum = 0;
  let diff = 0;
  for (let i = 0; i < x.length; i++) {
    sum += x[i] * x[i];
    if (i > 0) diff += (x[i] - x[i - 1]) ** 2;
  }
  return { rms: Math.sqrt(sum / x.length), brightness: Math.sqrt(diff / sum) };
}

const w = window as unknown as { __measure: typeof measure; __measureAction: typeof measureAction; __measureTimbre: typeof measureTimbre };
w.__measureTimbre = measureTimbre;
w.__measure = measure;
w.__measureAction = measureAction;
document.title = "ready";
