import { expect, test } from "vitest";
import { solveTwoBone, type V3 } from "./limb-ik";

const len = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const S: V3 = [0, 0, 1.4];
const down: V3 = [0, 0, -1]; // the elbow prefers to hang down

test("a reachable target is hit exactly and both bones keep their length", () => {
  const T: V3 = [0.3, 0.2, 1.8];
  const E = solveTwoBone(S, T, 0.3, 0.28, down);
  expect(len(S, E)).toBeCloseTo(0.3, 9);
  expect(len(E, T)).toBeCloseTo(0.28, 9);
});

test("the elbow bends toward the pole", () => {
  const T: V3 = [0.4, 0, 1.4]; // hand straight out to the side
  const E = solveTwoBone(S, T, 0.3, 0.3, down);
  expect(E[2]).toBeLessThan(1.4 - 0.05); // elbow drops below the shoulder-hand line
  const up = solveTwoBone(S, T, 0.3, 0.3, [0, 0, 1]);
  expect(up[2]).toBeGreaterThan(1.4 + 0.05);
});

test("an out-of-reach target gives a straight arm pointing at it", () => {
  const T: V3 = [2, 0, 1.4];
  const E = solveTwoBone(S, T, 0.3, 0.3, down);
  expect(len(S, E)).toBeCloseTo(0.3, 9);
  expect(E[0]).toBeCloseTo(0.3, 6);
  expect(E[2]).toBeCloseTo(1.4, 3);
});

test("a target too close to fold the arm still gives bones of the right length", () => {
  const E = solveTwoBone(S, [0.01, 0, 1.4], 0.3, 0.3, down);
  expect(len(S, E)).toBeCloseTo(0.3, 9);
});

test("a pole parallel to the reach does not produce NaN", () => {
  const E = solveTwoBone(S, [0, 0, 1.8], 0.3, 0.3, [0, 0, 1]);
  expect(E.every(Number.isFinite)).toBe(true);
  expect(len(S, E)).toBeCloseTo(0.3, 9);
});
