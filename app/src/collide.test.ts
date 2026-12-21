import { describe, expect, it } from "vitest";
import { distanceToPolygon } from "./proximity";
import { pushOutOfPolygon, resolveWalkers } from "./collide";
import type { Pt } from "./proximity";

const box: Pt[] = [
  [-1, -0.5],
  [1, -0.5],
  [1, 0.5],
  [-1, 0.5],
];
const rules = { personGap: 0.4, objectMargin: 0.2, halfX: 4, halfY: 3 };

describe("pushOutOfPolygon", () => {
  it("leaves a point that is clear of the footprint alone", () => {
    expect(pushOutOfPolygon([2, 0], box, 0.3)).toEqual([2, 0]);
  });
  it("moves a point inside the footprint to the margin outside it", () => {
    const p = pushOutOfPolygon([0.9, 0.1], box, 0.3);
    expect(distanceToPolygon(p, box)).toBeGreaterThanOrEqual(0.3 - 1e-6);
    expect(p[0]).toBeGreaterThan(1); // nearest edge is the right one
  });
  it("moves a point that is too close to the margin, keeping its side", () => {
    const p = pushOutOfPolygon([0, -0.6], box, 0.3);
    expect(p[1]).toBeCloseTo(-0.8, 6);
  });
});

describe("resolveWalkers", () => {
  it("keeps every walker out of every footprint and inside the walls", () => {
    const pts: Pt[] = [[0, 0], [0.5, 0.2], [3.9, 2.9], [-5, 0]];
    const out = resolveWalkers(pts, [false, false, false, false], [box], rules);
    for (const p of out) {
      expect(distanceToPolygon(p, box)).toBeGreaterThanOrEqual(rules.objectMargin - 1e-6);
      expect(Math.abs(p[0])).toBeLessThanOrEqual(rules.halfX);
      expect(Math.abs(p[1])).toBeLessThanOrEqual(rules.halfY);
    }
  });
  it("pushes two walkers who overlap apart, but never moves a fixed one", () => {
    const out = resolveWalkers([[2, 2], [2.1, 2]], [true, false], [], rules);
    expect(out[0]).toEqual([2, 2]);
    expect(Math.hypot(out[1][0] - 2, out[1][1] - 2)).toBeGreaterThanOrEqual(rules.personGap - 1e-6);
  });
  it("splits the push evenly between two free walkers", () => {
    const out = resolveWalkers([[0, 2], [0.1, 2]], [false, false], [], rules);
    expect(Math.hypot(out[1][0] - out[0][0], out[1][1] - out[0][1])).toBeGreaterThanOrEqual(rules.personGap - 1e-6);
    expect((out[0][0] + out[1][0]) / 2).toBeCloseTo(0.05, 6);
  });
  it("separates walkers standing on exactly the same spot", () => {
    const out = resolveWalkers([[2, 2], [2, 2]], [false, false], [], rules);
    expect(Math.hypot(out[1][0] - out[0][0], out[1][1] - out[0][1])).toBeGreaterThanOrEqual(rules.personGap - 1e-6);
  });
  it("is the same result every time", () => {
    const pts: Pt[] = [[0, 0], [0.2, 0.1], [1.1, 0]];
    const a = resolveWalkers(pts, [false, false, false], [box], rules);
    expect(resolveWalkers(pts, [false, false, false], [box], rules)).toEqual(a);
  });
});
