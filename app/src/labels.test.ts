import { expect, test } from "vitest";
import { frameLabel, SCRIPTED_LABEL } from "./labels";
import type { PuppetFrame } from "./puppet-bus";

const frame = (over: Partial<PuppetFrame> = {}, speed = 0): PuppetFrame => ({
  enabled: true,
  state: { x: 1, y: 2, heading: 0.5, speed },
  dt: 0.1,
  action: null,
  target: null,
  limbs: {},
  ...over,
});

test("a standing puppet is idle and a walking one is walking", () => {
  expect(frameLabel(frame()).activity).toBe("idle");
  expect(frameLabel(frame({}, 1.2)).activity).toBe("walk");
});

test("an action in progress names the frame, even while the figure drifts", () => {
  const l = frameLabel(frame({ action: { name: "wave", age: 0.4 } }));
  expect(l.activity).toBe("wave");
  expect(l.action).toBe("wave");
});

test("hand-set limbs are listed with their goals, released ones are not", () => {
  const l = frameLabel(frame({ limbs: { left_hand: [0.3, -0.5, 0.5], right_foot: null } }));
  expect(l.limbs).toEqual({ left_hand: [0.3, -0.5, 0.5] });
});

test("the label carries where the figure is and which way it faces", () => {
  expect(frameLabel(frame())).toMatchObject({ x: 1, y: 2, heading: 0.5 });
});

test("a frame of the scripted walker is labelled walk, with no action", () => {
  expect(frameLabel(null)).toEqual(SCRIPTED_LABEL);
  expect(SCRIPTED_LABEL.activity).toBe("walk");
});
