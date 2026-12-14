import { describe, expect, it, test } from "vitest";
import { ProximityMixer } from "./sound-mix";
import { ZoneTracker, distanceToPolygon, nearestDistances, nextZone, pelvisXY, type Pt } from "./proximity";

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

describe("nearestDistances", () => {
  const box = (cx: number, cy: number): Pt[] => [[cx - 0.2, cy - 0.2], [cx + 0.2, cy - 0.2], [cx + 0.2, cy + 0.2], [cx - 0.2, cy + 0.2]];
  const objects = [{ id: "a", footprint: box(-2, 0) }, { id: "b", footprint: box(2, 0) }];
  const person = (x: number, y: number, id = 0) => ({ track_id: id, joints: Array.from({ length: 17 }, () => [x, y, 1, 0.9]), partial: false, views: [] });

  it("is the distance of the closest person to each object", () => {
    const d = nearestDistances([person(-1.5, 0, 0), person(0, 0, 1)], objects);
    expect(d.a).toBeCloseTo(0.3, 5); // person 0, 0.5 from the centre minus the 0.2 half-width
    expect(d.b).toBeCloseTo(1.8, 5); // person 1 is the closer one to b
  });

  it("two people at different objects make both objects near", () => {
    const d = nearestDistances([person(-1.7, 0, 0), person(1.7, 0, 1)], objects);
    expect(d.a).toBeLessThan(0.2);
    expect(d.b).toBeLessThan(0.2);
  });

  it("an object nobody is near to still gets a (large) distance, and an empty room gives none", () => {
    expect(nearestDistances([person(-1.7, 0)], objects).b).toBeGreaterThan(3);
    expect(nearestDistances([], objects)).toEqual({});
  });

  it("ignores a person with no hips", () => {
    const ghost = { track_id: 9, joints: Array(17).fill(null), partial: true, views: [] };
    expect(nearestDistances([ghost], objects)).toEqual({});
  });
});

describe("ZoneTracker with several people", () => {
  it("keeps a state per person and object", () => {
    const z = new ZoneTracker();
    const a = z.update(0, "o", 0.2, 0);
    const b = z.update(1, "o", 3.0, 0);
    expect(a.at(-1)!.to).toBe("touch");
    expect(b).toEqual([]); // person 1 is still far
    expect(z.update(1, "o", 0.9, 1).at(-1)).toMatchObject({ person_id: 1, to: "close" });
    expect(z.update(0, "o", 0.2, 1)).toEqual([]); // person 0 has not moved
  });
});

describe("two people and the mixer", () => {
  it("two people at different objects make both objects sound, one person only theirs", () => {
    const box = (cx: number, cy: number): Pt[] => [[cx - 0.2, cy - 0.2], [cx + 0.2, cy - 0.2], [cx + 0.2, cy + 0.2], [cx - 0.2, cy + 0.2]];
    const objects = [{ id: "a", footprint: box(-2, 0) }, { id: "b", footprint: box(2, 0) }];
    const person = (x: number, id: number) => ({ track_id: id, joints: Array.from({ length: 17 }, () => [x, 0, 1, 0.9]), partial: false, views: [] });
    const voices: Record<string, number> = {};
    const mixer = new ProximityMixer(
      objects.map((o, i) => ({ id: o.id, x: i ? 2 : -2, voice: { setGain: (g: number) => (voices[o.id] = g), setPan() {} } })),
      4,
    );
    const both = mixer.update(nearestDistances([person(-1.8, 0), person(1.8, 1)], objects));
    expect(both.a).toBeGreaterThan(0.5);
    expect(both.b).toBeGreaterThan(0.5);
    const one = mixer.update(nearestDistances([person(-1.8, 0)], objects));
    expect(one.a).toBeGreaterThan(0.5);
    expect(one.b).toBe(0);
  });
});
