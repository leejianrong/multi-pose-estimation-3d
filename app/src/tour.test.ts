import { expect, test } from "vitest";
import { planTour, type TourObject } from "./tour";
import { PuppetSession, type Posable } from "./puppet-session";
import { PerformancePlayer } from "./performance";
import { ZoneTracker, distanceToPolygon, type Pt } from "./proximity";
import type { RoomConfig } from "./types";

const cfg = {
  size: [8, 6, 3],
  collision: { person_gap_m: 0.4, object_margin_m: 0.2, wall_margin_m: 0.5 },
  avatar: {
    puppet: { speed_mps: 1.2, turn_rate_rad_s: 8, arrive_m: 0.08, wall_margin_m: 0.3, blend_s: 0.25, clips: {}, actions: {} },
    tour: { stops: 3, stand_distance_m: 0.21, dwell_s: [3, 6], actions: ["wave", "arms_up", "dance"], tail_s: 1 },
  },
} as unknown as RoomConfig;
const FPS = 10;
const rect = (cx: number, cy: number, hw: number, hh: number): Pt[] => [
  [cx - hw, cy - hh],
  [cx + hw, cy - hh],
  [cx + hw, cy + hh],
  [cx - hw, cy + hh],
];
const objects: TourObject[] = [
  { id: "a", footprint: rect(-2.5, 1.2, 0.9, 0.45) },
  { id: "b", footprint: rect(2.5, 1.0, 0.8, 0.5) },
  { id: "c", footprint: rect(0.3, -1.8, 0.75, 0.5) },
];
const secondsOf: Record<string, number> = { wave: 3, arms_up: 3, dance: 5 };

class Stub implements Posable {
  actionSeconds(n: string) {
    return secondsOf[n] ?? 0;
  }
  updatePuppet() {}
  clearPuppet() {}
}

const plan = (seed: number, over: Partial<Parameters<typeof planTour>[0]> = {}) =>
  planTour({ seed, objects, cfg, fps: FPS, start: [0, 0, Math.PI / 2], actionSeconds: (n) => secondsOf[n] ?? 0, ...over });

/** Run the plan through the real session, returning each frame's figure state and action. */
function run(seed: number) {
  const perf = plan(seed);
  const session = new PuppetSession(new Stub(), cfg, FPS, perf.start);
  const player = new PerformancePlayer(perf, session);
  const frames = Array.from({ length: perf.frames }, (_, i) => player.step(i)!);
  return { perf, frames };
}

test("the same seed gives the same tour, a different seed a different one", () => {
  expect(plan(7)).toEqual(plan(7));
  expect(plan(7)).not.toEqual(plan(8));
});

test("it visits the asked number of objects, each at most once before repeating", () => {
  const { frames } = run(3);
  const visited = new Set<string>();
  for (const f of frames) {
    for (const o of objects) if (distanceToPolygon([f.state.x, f.state.y], o.footprint) < 0.4 && f.state.speed === 0) visited.add(o.id);
  }
  expect(visited.size).toBe(3);
});

test("at each stop the figure stands the set distance from the object and faces it", () => {
  const { frames } = run(5);
  const acting = frames.filter((f) => f.action);
  expect(acting.length).toBeGreaterThan(0);
  for (const f of acting) {
    const p: Pt = [f.state.x, f.state.y];
    const nearest = objects.map((o) => ({ o, d: distanceToPolygon(p, o.footprint) })).sort((a, b) => a.d - b.d)[0];
    expect(Math.abs(nearest.d - 0.21)).toBeLessThan(0.1);
    // heading points at the object: the point 0.5 m ahead is closer to it than where it stands
    const ahead: Pt = [p[0] + Math.cos(f.state.heading) * 0.5, p[1] + Math.sin(f.state.heading) * 0.5];
    expect(distanceToPolygon(ahead, nearest.o.footprint)).toBeLessThan(nearest.d);
  }
});

test("it dwells for a seeded time inside the configured range, long enough for the action", () => {
  const { perf, frames } = run(9);
  // dwell = consecutive frames standing still after arriving; split on walking
  const stills: number[] = [];
  let n = 0;
  for (const f of frames) {
    if (f.state.speed === 0) n++;
    else {
      if (n > 15) stills.push(n);
      n = 0;
    }
  }
  if (n > 15) stills.push(n);
  expect(stills.length).toBe(3);
  for (const s of stills) {
    expect(s / FPS).toBeGreaterThanOrEqual(3 - 0.5);
    expect(s / FPS).toBeLessThanOrEqual(6 + 1.5); // plus the turn to face the object
  }
  expect(perf.events.filter((e) => "cmd" in e && e.cmd.type === "action")).toHaveLength(3);
});

test("zone events show close then touch for each object visited, during the dwell", () => {
  const { frames } = run(11);
  const zones = new ZoneTracker();
  const seen: string[] = [];
  frames.forEach((f, i) => {
    for (const o of objects) {
      for (const e of zones.update(1, o.id, distanceToPolygon([f.state.x, f.state.y], o.footprint), i / FPS)) seen.push(`${o.id}:${e.to}`);
    }
  });
  for (const id of ["a", "b", "c"]) {
    expect(seen).toContain(`${id}:close`);
    expect(seen).toContain(`${id}:touch`);
    expect(seen.indexOf(`${id}:close`)).toBeLessThan(seen.indexOf(`${id}:touch`));
  }
});

test("the figure stays inside the room", () => {
  for (const seed of [1, 2, 3, 4]) for (const f of run(seed).frames) expect(Math.abs(f.state.x)).toBeLessThanOrEqual(3.7 + 1e-6);
});

test("with fewer objects than stops it goes round again, and with none it only stands", () => {
  expect(plan(1, { objects: [objects[0]] }).events.filter((e) => "cmd" in e && e.cmd.type === "action")).toHaveLength(3);
  const empty = plan(1, { objects: [] });
  expect(empty.events.filter((e) => "cmd" in e)).toHaveLength(0);
  expect(empty.frames).toBeGreaterThan(0);
});
