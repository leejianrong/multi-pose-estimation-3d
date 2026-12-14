import { describe, expect, it } from "vitest";
import room from "../../config/room.json";
import { CROSSING_GAP_M, CROSSING_HORIZON_S, RING_GAP_M, crossingPaths, crowdPaths, lineAt, pathAt, ringRadii } from "./crowd";

const BASE = { radius: room.avatar.path_radius, speed: room.avatar.speed_mps };
const MAX_R = Math.min(room.size[0], room.size[1]) / 2 - 0.5;

describe("crowdPaths", () => {
  it("leaves one figure on the original circle", () => {
    expect(crowdPaths(1, 5, BASE, MAX_R)).toEqual([{ radius: BASE.radius, phase: 0, dir: 1, speed: BASE.speed, clipOffset: 0 }]);
  });

  it("is the same every time for a seed, and different for another", () => {
    expect(crowdPaths(5, 3, BASE, MAX_R)).toEqual(crowdPaths(5, 3, BASE, MAX_R));
    expect(crowdPaths(5, 3, BASE, MAX_R)).not.toEqual(crowdPaths(5, 4, BASE, MAX_R));
  });

  it("puts up to five figures on rings a body-width apart inside the room", () => {
    for (const n of [3, 5]) {
      const r = ringRadii(n, BASE.radius, MAX_R).sort((a, b) => a - b);
      expect(r).toHaveLength(n);
      for (let i = 1; i < r.length; i++) expect(r[i] - r[i - 1]).toBeGreaterThanOrEqual(RING_GAP_M - 1e-9);
      expect(r.at(-1)!).toBeLessThanOrEqual(MAX_R);
    }
  });

  it("never brings two figures closer than a body width over a minute", () => {
    const paths = crowdPaths(5, 7, BASE, MAX_R);
    let closest = Infinity;
    for (let t = 0; t < 120; t += 0.1) {
      const at = paths.map((p) => pathAt(p, t));
      for (let i = 0; i < at.length; i++)
        for (let j = i + 1; j < at.length; j++) closest = Math.min(closest, Math.hypot(at[i].x - at[j].x, at[i].y - at[j].y));
    }
    expect(closest).toBeGreaterThanOrEqual(RING_GAP_M - 1e-6);
  });

  it("faces along the direction of travel", () => {
    const p = { radius: 1, phase: 0, dir: -1 as const, speed: 1, clipOffset: 0 };
    const a = pathAt(p, 0);
    const b = pathAt(p, 0.01);
    expect(Math.cos(a.heading)).toBeCloseTo((b.x - a.x) / Math.hypot(b.x - a.x, b.y - a.y), 1);
    expect(Math.sin(a.heading)).toBeCloseTo((b.y - a.y) / Math.hypot(b.x - a.x, b.y - a.y), 1);
  });

  it("says so when the room cannot hold that many", () => {
    expect(() => ringRadii(12, 1.3, 2.5)).toThrow(/no room/);
  });
});

describe("crossingPaths", () => {
  const room = { halfX: 3.2, halfY: 2.2 };

  it("is deterministic per seed", () => {
    expect(crossingPaths(5, 2, room)).toEqual(crossingPaths(5, 2, room));
    expect(crossingPaths(5, 2, room)).not.toEqual(crossingPaths(5, 3, room));
  });

  it("walks every figure along a line through the middle of the room, inside it", () => {
    for (const p of crossingPaths(5, 1, room)) {
      for (let t = 0; t < 120; t += 0.5) {
        const a = lineAt(p, t);
        expect(Math.abs(a.x)).toBeLessThanOrEqual(room.halfX + 1e-6);
        expect(Math.abs(a.y)).toBeLessThanOrEqual(room.halfY + 1e-6);
      }
    }
  });

  it("makes the walkers actually cross each other's lines", () => {
    const ps = crossingPaths(3, 1, room);
    const side = (p: (typeof ps)[number], x: number, y: number) => (p.bx - p.ax) * (y - p.ay) - (p.by - p.ay) * (x - p.ax);
    for (let i = 0; i < ps.length; i++)
      for (let j = i + 1; j < ps.length; j++) {
        const s1 = Math.sign(side(ps[i], ps[j].ax, ps[j].ay));
        const s2 = Math.sign(side(ps[i], ps[j].bx, ps[j].by));
        expect(s1 * s2).toBeLessThan(0); // j's ends are on opposite sides of i's line
      }
  });

  it("keeps people a body width apart for the whole horizon, even where the lines cross", () => {
    for (const n of [3, 5]) {
      const ps = crossingPaths(n, 7, room);
      let closest = Infinity;
      for (let t = 0; t < CROSSING_HORIZON_S; t += 0.1) {
        const at = ps.map((p) => lineAt(p, t));
        for (let i = 0; i < n; i++)
          for (let j = i + 1; j < n; j++) closest = Math.min(closest, Math.hypot(at[i].x - at[j].x, at[i].y - at[j].y));
      }
      expect(closest).toBeGreaterThanOrEqual(CROSSING_GAP_M);
    }
  });

  it("faces the way it is walking, and turns round at the ends", () => {
    const p = { ...crossingPaths(1, 1, room)[0], phase: 0 };
    const len = Math.hypot(p.bx - p.ax, p.by - p.ay);
    const t0 = lineAt(p, 0);
    const later = lineAt(p, (len / p.speed) * 1.5);
    expect(Math.abs(Math.atan2(Math.sin(t0.heading - later.heading), Math.cos(t0.heading - later.heading)))).toBeCloseTo(Math.PI, 1);
  });
});
