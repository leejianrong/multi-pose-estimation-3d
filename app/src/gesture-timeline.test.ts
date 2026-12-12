import { describe as suite, expect, it } from "vitest";
import gestures from "../../config/gestures.json";
import type { GestureEvent } from "./action-sound";
import { describe, GestureTimeline } from "./gesture-timeline";

const ev = (gesture: string, t: number, phase: GestureEvent["phase"] = "trigger"): GestureEvent => ({ person: 0, gesture, phase, frame_id: 0, t });

/** A timeline fed one label per 0.1 s: `acts` is [activity, from, to] spans. */
function build(acts: [string, number, number][], events: GestureEvent[], until: number) {
  const tl = new GestureTimeline(gestures.match);
  for (let i = 0; i <= until * 10; i++) {
    const t = i / 10;
    tl.onLabel(t, acts.find(([, a, b]) => t >= a && t < b)?.[0] ?? "idle");
    for (const e of events.filter((e) => Math.abs(e.t - t) < 0.05)) tl.onEvent(e);
  }
  return tl;
}

suite("GestureTimeline", () => {
  it("joins consecutive labels into windows", () => {
    const tl = build([["wave", 2, 5]], [], 8);
    expect(tl.windows.map((w) => [w.activity, w.t0, w.t1])).toEqual([
      ["idle", 0, 1.9],
      ["wave", 2, 4.9],
      ["idle", 5, 8],
    ]);
  });

  it("marks a detection inside its window as a hit with its lag", () => {
    const v = build([["wave", 2, 5]], [ev("wave", 3)], 8).verdicts();
    expect(v).toHaveLength(1);
    expect(v[0]).toMatchObject({ kind: "hit", gesture: "wave" });
    expect((v[0] as { lag: number }).lag).toBeCloseTo(1, 5);
  });

  it("shows a labelled gesture nobody detected as a miss, but only once the allowed lag has passed", () => {
    const early = build([["jump", 2, 3]], [], 3.5); // still within the lag
    expect(early.verdicts()).toEqual([]);
    const late = build([["jump", 2, 3]], [], 8);
    expect(late.verdicts()).toEqual([{ kind: "miss", gesture: "jump", t: 2 }]);
  });

  it("shows a detection with no label as a false detection", () => {
    const v = build([], [ev("punch", 4)], 8).verdicts();
    expect(v).toEqual([{ kind: "false", gesture: "punch", t: 4 }]);
  });

  it("counts a second detection in one window as false", () => {
    const v = build([["wave", 2, 5]], [ev("wave", 3), ev("wave", 4)], 9).verdicts();
    expect(v.map((x) => x.kind)).toEqual(["hit", "false"]);
  });

  it("scores held postures on start and ignores their end, and ignores gestures it does not know", () => {
    const tl = build([["crouch", 2, 6]], [ev("crouch", 2.8, "start"), ev("crouch", 6.9, "end"), ev("dance", 3)], 9);
    expect(tl.verdicts().map((x) => x.kind)).toEqual(["hit"]);
  });

  it("ignores activities that are not gestures when looking for misses", () => {
    expect(build([["dance", 2, 7], ["walk", 8, 10]], [], 14).verdicts()).toEqual([]);
  });

  it("forgets what is older than the horizon", () => {
    const tl = new GestureTimeline(gestures.match, 10);
    tl.onLabel(0, "wave");
    tl.onEvent(ev("wave", 1));
    tl.onLabel(30, "idle");
    expect(tl.windows.map((w) => w.activity)).toEqual(["idle"]);
    expect(tl.events).toEqual([]);
  });

  it("describes each verdict for the log", () => {
    expect(describe({ kind: "hit", gesture: "wave", t: 3, lag: 1 })).toContain("detected after 1.0 s");
    expect(describe({ kind: "miss", gesture: "jump", t: 2 })).toContain("MISSED");
    expect(describe({ kind: "false", gesture: "punch", t: 4 })).toContain("FALSE");
  });
});
