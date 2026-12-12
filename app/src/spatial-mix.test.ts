import { expect, test } from "vitest";
import { speakerGains, stereoOf, panFromStereo } from "./spatial-mix";
import { ProximityMixer, type Voice } from "./sound-mix";
import type { LayoutSpeaker } from "./types";

const law = { rolloff: 1.5, min_distance_m: 0.5, source_height_m: 0.5 };
const spk = (id: string, x: number, y: number, channel: "left" | "right"): LayoutSpeaker => ({ id, position: [x, y, 1], channel });
const pair = [spk("L", -3.5, 2.7, "left"), spk("R", 3.5, 2.7, "right")];
const power = (g: number[]) => g.reduce((s, v) => s + v * v, 0);

test("gains keep constant total power wherever the source is", () => {
  for (const x of [-3, -1, 0, 2, 3.4]) expect(power(speakerGains([x, 0], pair, law))).toBeCloseTo(1, 9);
});

test("the nearer speaker is louder, and a source midway feeds both equally", () => {
  const [l, r] = speakerGains([-2.7, 1.2], pair, law);
  expect(l).toBeGreaterThan(r * 3);
  const [ml, mr] = speakerGains([0, 1], pair, law);
  expect(ml).toBeCloseTo(mr, 9);
});

test("moving a speaker changes its gain", () => {
  const before = speakerGains([2, 0], pair, law)[1];
  const moved = [pair[0], { ...pair[1], position: [1.0, 0.5, 1] as [number, number, number] }];
  expect(speakerGains([2, 0], moved, law)[1]).toBeGreaterThan(before);
});

test("a source right on a speaker does not blow up (the minimum distance caps it)", () => {
  const g = speakerGains([-3.5, 2.7], pair, law);
  expect(g.every(Number.isFinite)).toBe(true);
  expect(g[0]).toBeGreaterThan(0.9);
});

test("one speaker takes everything; none gives silence", () => {
  expect(speakerGains([0, 0], [pair[0]], law)).toEqual([1]);
  expect(speakerGains([0, 0], [], law)).toEqual([]);
});

test("speakers fold into a stereo pair by their channel", () => {
  const four = [spk("a", -3, 2, "left"), spk("b", -1, 2, "left"), spk("c", 1, 2, "right"), spk("d", 3, 2, "right")];
  const g = speakerGains([-3, 1], four, law);
  const { left, right } = stereoOf(g, four);
  expect(left * left + right * right).toBeCloseTo(1, 9);
  expect(left).toBeGreaterThan(right);
});

test("a stereo pair converts to the pan value of an equal-power panner", () => {
  expect(panFromStereo(1, 0)).toBeCloseTo(-1, 9);
  expect(panFromStereo(0, 1)).toBeCloseTo(1, 9);
  const c = Math.SQRT1_2;
  expect(panFromStereo(c, c)).toBeCloseTo(0, 9);
});

class FakeVoice implements Voice {
  gain = -1;
  pan = 9;
  speakerGains: number[] = [];
  setGain(g: number) {
    this.gain = g;
  }
  setPan(p: number) {
    this.pan = p;
  }
  setSpeakerGains(g: number[]) {
    this.speakerGains = g;
  }
}

test("the mixer sends each voice its per-speaker gains and the matching pan", () => {
  const v = new FakeVoice();
  const mixer = new ProximityMixer([{ id: "o", x: -2.7, y: 1.2, voice: v }], 4, { speakers: pair, law });
  expect(v.speakerGains).toHaveLength(2);
  expect(v.speakerGains[0]).toBeGreaterThan(v.speakerGains[1]);
  expect(v.pan).toBeLessThan(-0.5);
  mixer.update({ o: 0.1 });
  expect(v.gain).toBe(1);
});

test("moving a speaker changes the mix of a voice that has not moved", () => {
  const v = new FakeVoice();
  const mixer = new ProximityMixer([{ id: "o", x: 2.6, y: 0.6, voice: v }], 4, { speakers: pair, law });
  const before = [...v.speakerGains];
  mixer.setSpeakers([pair[0], { ...pair[1], position: [3.8, -2.5, 1] }]);
  expect(v.speakerGains).not.toEqual(before);
  expect(v.speakerGains[1]).toBeLessThan(before[1]); // the right speaker moved away from the object
});

test("without speakers the old x-based pan is kept", () => {
  const v = new FakeVoice();
  new ProximityMixer([{ id: "o", x: 2, voice: v }], 4);
  expect(v.pan).toBe(0.5);
});
