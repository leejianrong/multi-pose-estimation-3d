import { expect, test } from "vitest";
import { ZoneTracker, distanceToPolygon, nextZone, pelvisXY } from "./proximity";

const square: [number, number][] = [[0, 0], [1, 0], [1, 1], [0, 1]];

test("distance to a polygon: inside, outside, and on an edge", () => {
  expect(distanceToPolygon([0.5, 0.5], square)).toBe(0);
  expect(distanceToPolygon([2, 0.5], square)).toBeCloseTo(1, 9);
  expect(distanceToPolygon([1, 0.5], square)).toBeCloseTo(0, 9);
  expect(distanceToPolygon([2, 2], square)).toBeCloseTo(Math.SQRT2, 9);
});

test("approaching passes through every zone in order", () => {
  const tr = new ZoneTracker();
  const seq: string[] = [];
  for (const d of [3, 1.9, 0.9, 0.2]) {
    for (const e of tr.update(1, "a", d, 0)) seq.push(`${e.from}>${e.to}`);
  }
  expect(seq).toEqual(["far>near", "near>close", "close>touch"]);
});

test("hysteresis suppresses flicker for a signal jittering +-0.1 m around a boundary", () => {
  const tr = new ZoneTracker();
  tr.update(1, "a", 1.5, 0); // near
  let events = 0;
  for (let i = 0; i < 20; i++) events += tr.update(1, "a", i % 2 ? 1.1 : 0.9, i).length;
  expect(events).toBe(1); // a single near>close, no flicker back
});

test("leaving needs the boundary plus the margin", () => {
  expect(nextZone("close", 1.05)).toBe("close");
  expect(nextZone("close", 1.2)).toBe("near");
  expect(nextZone("touch", 0.4)).toBe("touch");
  expect(nextZone("touch", 0.5)).toBe("close");
});

test("each person and object pair has its own state", () => {
  const tr = new ZoneTracker();
  expect(tr.update(1, "a", 0.5, 0).map((e) => e.to)).toEqual(["near", "close"]);
  expect(tr.update(2, "a", 3, 0)).toEqual([]);
  expect(tr.update(1, "b", 0.5, 0).map((e) => e.to)).toEqual(["near", "close"]);
});

test("pelvis falls back to one hip and is null with none", () => {
  const j: (number[] | null)[] = Array(17).fill(null);
  expect(pelvisXY(j)).toBeNull();
  j[11] = [1, 2, 0.9, 1];
  expect(pelvisXY(j)).toEqual([1, 2]);
  j[12] = [3, 4, 0.9, 1];
  expect(pelvisXY(j)).toEqual([2, 3]);
});

test("a gap in frames never skips a zone: the missed zones are reported in order", () => {
  const tr = new ZoneTracker();
  tr.update(1, "a", 2.5, 0.0); // far
  // 3 frames at 10 FPS drop; the person reappears much closer
  const events = tr.update(1, "a", 0.9, 0.4);
  expect(events.map((e) => `${e.from}>${e.to}`)).toEqual(["far>near", "near>close"]);
  // crossing times fall between the last and the new sample, in order
  expect(events[0].t).toBeGreaterThan(0);
  expect(events[0].t).toBeLessThanOrEqual(events[1].t);
  expect(events[1].t).toBeLessThanOrEqual(0.4);
});

test("a gap while leaving also steps through each zone", () => {
  const tr = new ZoneTracker();
  tr.update(1, "a", 0.2, 0); // touch
  const events = tr.update(1, "a", 2.5, 0.4);
  expect(events.map((e) => `${e.from}>${e.to}`)).toEqual(["touch>close", "close>near", "near>far"]);
});
