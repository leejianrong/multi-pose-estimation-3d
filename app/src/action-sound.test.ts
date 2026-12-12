import { describe, expect, it } from "vitest";
import room from "../../config/room.json";
import { ActionSounder, type ActionPatch, type ActionVoice, type GestureEvent, type SoundObject } from "./action-sound";
import type { Skeleton3D } from "./types";

const square = (cx: number, cy: number): [number, number][] => [
  [cx - 0.2, cy - 0.2],
  [cx + 0.2, cy - 0.2],
  [cx + 0.2, cy + 0.2],
  [cx - 0.2, cy + 0.2],
];
const OBJECTS: SoundObject[] = [
  { id: "left", x: -2, footprint: square(-2, 1) },
  { id: "right", x: 2, footprint: square(2, 1) },
];
const PATCHES = room.action_sounds as Record<string, ActionPatch>;

function person(x: number, y: number, track = 0): Skeleton3D {
  const joints: number[][] = Array.from({ length: 17 }, () => [x, y, 1, 0.9]);
  return { frame_id: 1, t_capture: 0, people: [{ track_id: track, joints, partial: false, views: [] }], cameras_used: [], cameras_down: [], timings_ms: {} };
}
const ev = (gesture: string, phase: GestureEvent["phase"] = "trigger", p = 0): GestureEvent => ({ person: p, gesture, phase, frame_id: 1, t: 0 });

function setup() {
  const played: { patch: ActionPatch; pan: number; objectId: string }[] = [];
  const voice: ActionVoice = { play: (patch, at) => played.push({ patch, ...at }) };
  return { played, sounder: new ActionSounder(PATCHES, OBJECTS, 4, voice) };
}

describe("ActionSounder", () => {
  it("plays the action on the sculpture nearest the person", () => {
    const { played, sounder } = setup();
    sounder.onSkeleton(person(1.5, 1));
    expect(sounder.onGesture(ev("wave"))).toBe("right");
    sounder.onSkeleton(person(-1.5, 1));
    expect(sounder.onGesture(ev("wave"))).toBe("left");
    expect(played.map((p) => p.objectId)).toEqual(["right", "left"]);
    expect(played[0].pan).toBeGreaterThan(0);
    expect(played[1].pan).toBeLessThan(0);
  });

  it("gives each of the six actions its own patch", () => {
    const { played, sounder } = setup();
    sounder.onSkeleton(person(0, 1));
    for (const g of ["crouch", "sit", "arms_up", "wave", "punch", "jump"]) {
      sounder.onGesture(ev(g, ["crouch", "sit", "arms_up"].includes(g) ? "start" : "trigger"));
    }
    expect(played).toHaveLength(6);
    const prints = played.map((p) => JSON.stringify(p.patch));
    expect(new Set(prints).size).toBe(6);
  });

  it("is silent when a posture ends, for unknown gestures, and when nobody is known", () => {
    const { played, sounder } = setup();
    expect(sounder.onGesture(ev("wave"))).toBeUndefined(); // no skeleton yet
    sounder.onSkeleton(person(0, 1));
    expect(sounder.onGesture(ev("crouch", "end"))).toBeUndefined();
    expect(sounder.onGesture(ev("dance"))).toBeUndefined();
    expect(played).toEqual([]);
  });

  it("follows each person separately", () => {
    const { sounder } = setup();
    sounder.onSkeleton(person(1.8, 1, 1));
    sounder.onSkeleton(person(-1.8, 1, 2));
    expect(sounder.onGesture(ev("jump", "trigger", 2))).toBe("left");
    expect(sounder.onGesture(ev("jump", "trigger", 1))).toBe("right");
  });

  it("asks the voice to play in the same tick the event arrives, inside the stated latency", () => {
    let now = 1000;
    const voice: ActionVoice = { play: () => (now += 3) }; // the call itself takes 3 ms
    const sounder = new ActionSounder(PATCHES, OBJECTS, 4, voice, () => now);
    sounder.onSkeleton(person(0, 1));
    sounder.onGesture(ev("punch"));
    expect(sounder.lastLatencyMs).toBe(3);
    expect(sounder.lastLatencyMs).toBeLessThanOrEqual(room.action_sound_latency_ms);
  });
});

describe("config/room.json action_sounds", () => {
  it("has a patch for each of the six detected actions", () => {
    expect(Object.keys(PATCHES).sort()).toEqual(["arms_up", "crouch", "jump", "punch", "sit", "wave"]);
  });
});
