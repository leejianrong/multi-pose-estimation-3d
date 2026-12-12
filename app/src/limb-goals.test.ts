import { expect, test } from "vitest";
import { limbGoals, LIMBS } from "./limb-goals";
import type { ActionSpec } from "./types";

const wave: ActionSpec = { seconds: 3, arms: { right: [0.05, 0.35, 0.8] }, wiggle: { right: [0, 0.25, 0] }, hz: 2.5 };

test("there are four limbs: two hands and two feet", () => {
  expect(Object.keys(LIMBS).sort()).toEqual(["left_foot", "left_hand", "right_foot", "right_hand"]);
});

test("an action's arm goals become hand goals, with the wiggle added over time", () => {
  const g0 = limbGoals(wave, 0, {});
  expect(g0.right_hand).toEqual([0.05, 0.35, 0.8]);
  expect(g0.left_hand).toBeUndefined();
  const g1 = limbGoals(wave, 0.1, {}); // a quarter period at 2.5 Hz: the wiggle is at its peak
  expect(g1.right_hand![1]).toBeCloseTo(0.6, 9);
});

test("a goal set by hand wins over the action's, limb by limb", () => {
  const g = limbGoals(wave, 0, { right_hand: [0, 0, 0.5], left_foot: [0.2, 0.1, -0.9] });
  expect(g.right_hand).toEqual([0, 0, 0.5]);
  expect(g.left_foot).toEqual([0.2, 0.1, -0.9]);
});

test("without an action only the hand-set limbs have goals", () => {
  expect(limbGoals(null, 0, { right_foot: [0, 0, -1] })).toEqual({ right_foot: [0, 0, -1] });
  expect(limbGoals(null, 0, {})).toEqual({});
});

test("releasing a limb hands it back to the action, or to the animation", () => {
  expect(limbGoals(null, 0, { right_foot: null })).toEqual({});
  expect(limbGoals(wave, 0, { right_hand: null }).right_hand).toEqual([0.05, 0.35, 0.8]);
});
