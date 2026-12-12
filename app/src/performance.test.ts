import { expect, test } from "vitest";
import { PerformancePlayer, PerformanceRecorder, parsePerformance, type Performance } from "./performance";
import type { PuppetFrame } from "./puppet-bus";
import { PuppetSession, type Posable } from "./puppet-session";
import type { RoomConfig } from "./types";

const cfg = {
  size: [8, 6, 3],
  avatar: { puppet: { speed_mps: 1.2, turn_rate_rad_s: 8, arrive_m: 0.08, wall_margin_m: 0.3, blend_s: 0.25, clips: {}, actions: {} } },
} as unknown as RoomConfig;
const FPS = 10;
const NORTH = Math.PI / 2;

class FakeSim implements Posable {
  frames: unknown[] = [];
  actionSeconds(name: string) {
    return name === "wave" ? 1 : 0;
  }
  updatePuppet(p: unknown, dt: number, action: unknown, manual: unknown) {
    this.frames.push(JSON.stringify([p, dt, action, manual]));
  }
  clearPuppet() {}
}

/** A scripted "live" session: keys, a click, an action and a limb, recorded as it goes. */
function perform(rec: PerformanceRecorder | null, session: PuppetSession) {
  const out: (PuppetFrame | null)[] = [];
  const step = (i: number, keys: [number, number], cmd?: Parameters<PuppetSession["command"]>[0]) => {
    if (cmd) {
      rec?.command(i, cmd);
      session.command(cmd);
    }
    rec?.input(i, { forward: keys[0], right: keys[1] }, NORTH);
    out.push(session.tick({ forward: keys[0], right: keys[1] }, NORTH));
  };
  session.command({ type: "enable", on: true });
  for (let i = 0; i < 12; i++) step(i, [1, 0]);
  for (let i = 12; i < 20; i++) step(i, [0, 1], i === 12 ? { type: "limb", limb: "right_hand", goal: [0.2, 0.3, 0.5] } : undefined);
  for (let i = 20; i < 40; i++) step(i, [0, 0], i === 20 ? { type: "action", name: "wave" } : i === 32 ? { type: "walkTo", x: -1, y: -1 } : undefined);
  return out;
}

test("a replay gives exactly the frames of the live run it was recorded from", () => {
  const liveSim = new FakeSim();
  const live = new PuppetSession(liveSim, cfg, FPS);
  const rec = new PerformanceRecorder(FPS, [8, 6], [0, 0, NORTH]);
  const liveFrames = perform(rec, live);
  const perf = rec.finish(40);

  const replaySim = new FakeSim();
  const player = new PerformancePlayer(perf, new PuppetSession(replaySim, cfg, FPS, perf.start));
  const replayed = Array.from({ length: perf.frames }, (_, i) => player.step(i));

  expect(replayed).toEqual(liveFrames);
  expect(replaySim.frames).toEqual(liveSim.frames);
});

test("replaying twice gives identical frames", () => {
  const rec = new PerformanceRecorder(FPS, [8, 6], [0, 0, NORTH]);
  perform(rec, new PuppetSession(new FakeSim(), cfg, FPS));
  const perf = rec.finish(40);
  const run = () => {
    const sim = new FakeSim();
    const p = new PerformancePlayer(perf, new PuppetSession(sim, cfg, FPS, perf.start));
    for (let i = 0; i < perf.frames; i++) p.step(i);
    return sim.frames;
  };
  expect(run()).toEqual(run());
});

test("a performance survives JSON and is small: only changes are stored", () => {
  const rec = new PerformanceRecorder(FPS, [8, 6], [0, 0, NORTH]);
  perform(rec, new PuppetSession(new FakeSim(), cfg, FPS));
  const perf = rec.finish(40);
  expect(parsePerformance(JSON.parse(JSON.stringify(perf)))).toEqual(perf);
  expect(perf.events.length).toBeLessThan(12); // 40 frames, but only a handful of changes
});

test("a performance for a different frame rate or an unknown version is refused", () => {
  const rec = new PerformanceRecorder(FPS, [8, 6], [0, 0, NORTH]);
  const perf = rec.finish(1);
  expect(() => parsePerformance({ ...perf, version: 9 })).toThrow(/version/);
  expect(() => parsePerformance({ ...perf, events: "nope" })).toThrow(/events/);
  const sim = new FakeSim();
  expect(() => new PerformancePlayer(perf, new PuppetSession(sim, cfg, 20, perf.start))).toThrow(/fps/);
});

test("a player past the end holds still instead of throwing", () => {
  const perf: Performance = { version: 1, fps: FPS, room: [8, 6], start: [0, 0, NORTH], frames: 2, events: [] };
  const sim = new FakeSim();
  const p = new PerformancePlayer(perf, new PuppetSession(sim, cfg, FPS, perf.start));
  p.step(0);
  p.step(1);
  expect(() => p.step(5)).not.toThrow();
});

test("an action lasts exactly its length in frames, with no float drift", () => {
  const sim = new FakeSim();
  const s = new PuppetSession({ ...sim, actionSeconds: () => 5, updatePuppet: sim.updatePuppet.bind(sim), clearPuppet() {} }, cfg, FPS);
  s.command({ type: "enable", on: true });
  s.command({ type: "action", name: "dance" });
  let n = 0;
  for (let i = 0; i < 60; i++) if (s.tick({ forward: 0, right: 0 }, NORTH)?.action) n++;
  expect(n).toBe(50);
});
