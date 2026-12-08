import { expect, test } from "vitest";
import { ProximityMixer, panFor, proximityGain, pulseIntensity, type Voice } from "./sound-mix";

class FakeVoice implements Voice {
  gain = -1;
  pan = 9;
  setGain(g: number) {
    this.gain = g;
  }
  setPan(p: number) {
    this.pan = p;
  }
}

test("gain rises monotonically as a person approaches, silent when far, full when touching", () => {
  const ds = [3, 2, 1.5, 1, 0.6, 0.3, 0.1];
  const gains = ds.map(proximityGain);
  expect(gains[0]).toBe(0);
  expect(gains[1]).toBe(0);
  for (let i = 1; i < gains.length; i++) expect(gains[i]).toBeGreaterThanOrEqual(gains[i - 1]);
  expect(gains[2]).toBeGreaterThan(0);
  expect(gains[5]).toBe(1);
  expect(gains[6]).toBe(1);
});

test("pan follows object x across the room and is clamped to [-1, 1]", () => {
  expect(panFor(-4, 4)).toBe(-1);
  expect(panFor(0, 4)).toBe(0);
  expect(panFor(2, 4)).toBe(0.5);
  expect(panFor(9, 4)).toBe(1);
});

test("mixer pans each voice by its object x and sets gain from that object's distance", () => {
  const left = new FakeVoice();
  const right = new FakeVoice();
  const mixer = new ProximityMixer(
    [
      { id: "L", x: -2.7, voice: left },
      { id: "R", x: 2.6, voice: right },
    ],
    4,
  );
  mixer.update({ L: 0.3, R: 5 });
  expect(left.pan).toBeLessThan(0);
  expect(right.pan).toBeGreaterThan(0);
  expect(left.gain).toBe(1);
  expect(right.gain).toBe(0);
  // walking from the left object to the right one swaps the weighting
  mixer.update({ L: 5, R: 0.3 });
  expect(left.gain).toBe(0);
  expect(right.gain).toBe(1);
});

test("an object with no person in view goes silent", () => {
  const v = new FakeVoice();
  const mixer = new ProximityMixer([{ id: "A", x: 0, voice: v }], 4);
  mixer.update({ A: 0.3 });
  mixer.update({});
  expect(v.gain).toBe(0);
});

test("pulse is dark when nobody is close and brightens with proximity", () => {
  expect(pulseIntensity(0, 0.1)).toBe(0);
  const peak = Math.max(...[0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6].map((t) => pulseIntensity(1, t)));
  expect(peak).toBeGreaterThan(0.5);
  expect(pulseIntensity(0.3, 0.17)).toBeLessThan(pulseIntensity(1, 0.17));
});
