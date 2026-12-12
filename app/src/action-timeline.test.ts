import { expect, test } from "vitest";
import { actionSeconds, segmentAt, liftAt } from "./action-timeline";
import type { ActionSpec } from "./types";

const jump: ActionSpec = {
  segments: [
    { clip: "Jump_Start", seconds: 1.0 },
    { clip: "Jump_Loop", seconds: 0.6, lift_m: 0.4 },
    { clip: "Jump_Land", seconds: 1.2 },
  ],
};
const single: ActionSpec = { clip: "Punch_Jab", seconds: 0.9 };

test("an action's length is its segments added up, or its own seconds", () => {
  expect(actionSeconds(jump, () => 9)).toBeCloseTo(2.8, 9);
  expect(actionSeconds(single, () => 9)).toBe(0.9);
  expect(actionSeconds({ clip: "x" }, () => 1.5)).toBe(1.5); // a clip's own length
});

test("segmentAt picks the segment the age falls in and how far through it is", () => {
  expect(segmentAt(jump, 0)).toMatchObject({ index: 0, clip: "Jump_Start", u: 0 });
  expect(segmentAt(jump, 1.3)).toMatchObject({ index: 1, clip: "Jump_Loop" });
  expect(segmentAt(jump, 1.3)!.u).toBeCloseTo(0.5, 9);
  expect(segmentAt(jump, 2.5)).toMatchObject({ index: 2, clip: "Jump_Land" });
  expect(segmentAt(jump, 99)).toMatchObject({ index: 2, u: 1 }); // past the end stays on the last
});

test("a single-clip action has one segment covering it", () => {
  expect(segmentAt(single, 0.3)).toMatchObject({ index: 0, clip: "Punch_Jab" });
  expect(segmentAt({ arms: {} }, 0.3)).toBeNull(); // arm-only actions have no clip
});

test("the lift is a hop: zero outside the lifted segment, peak in its middle", () => {
  expect(liftAt(jump, 0.5)).toBe(0);
  expect(liftAt(jump, 1.0)).toBeCloseTo(0, 9); // start of the lifted segment
  expect(liftAt(jump, 1.3)).toBeCloseTo(0.4, 9); // middle
  expect(liftAt(jump, 1.6)).toBeCloseTo(0, 9); // end
  expect(liftAt(jump, 2.5)).toBe(0);
  expect(liftAt(single, 0.3)).toBe(0);
});
