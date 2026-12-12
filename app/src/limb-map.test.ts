import { describe, expect, it } from "vitest";
import room from "../../config/room.json";
import { LimbMixer, LimbTracker, limbTimbre, type LimbMapping } from "./limb-map";
import type { Voice } from "./sound-mix";
import type { Skeleton3D } from "./types";

const M = room.limb_mapping as LimbMapping;
const FPS = 10;

/** A person at (x, y) with both wrists at `z` and the right one displaced by `dx` along x. */
function joints(x: number, y: number, z: number, dx = 0): number[][] {
  const j: number[][] = Array.from({ length: 17 }, () => [x, y, 1, 0.9]);
  j[9] = [x - 0.2, y, z, 0.9];
  j[10] = [x + 0.2 + dx, y, z, 0.9];
  return j;
}

function run(tr: LimbTracker, frames: number[][][], start = 0) {
  return frames.map((j, i) => tr.update(0, j, start + i / FPS));
}

describe("limbTimbre", () => {
  it("maps hand height to a cutoff from the low to the high end, clamped", () => {
    const at = (z: number) => limbTimbre({ handZ: z, speed: 0 }, M).cutoffHz;
    expect(at(M.hand_z_low_m - 0.5)).toBeCloseTo(M.cutoff_min_hz);
    expect(at(M.hand_z_high_m + 0.5)).toBeCloseTo(M.cutoff_max_hz);
    const mid = at((M.hand_z_low_m + M.hand_z_high_m) / 2);
    expect(mid).toBeGreaterThan(M.cutoff_min_hz);
    expect(mid).toBeLessThan(M.cutoff_max_hz);
    expect(at(1.2)).toBeLessThan(at(1.5)); // higher hand, brighter
  });

  it("maps limb speed to loudness from the floor up to full, clamped", () => {
    const at = (v: number) => limbTimbre({ handZ: 1, speed: v }, M).loudness;
    expect(at(0)).toBeCloseTo(M.loudness_floor);
    expect(at(M.speed_full_mps * 3)).toBeCloseTo(1);
    expect(at(0.5)).toBeLessThan(at(1.5));
  });
});

describe("LimbTracker", () => {
  it("settles on the hand height and zero speed when the hands are still", () => {
    const tr = new LimbTracker(M);
    const out = run(tr, Array.from({ length: 30 }, () => joints(0, 0, 1.6)));
    expect(out.at(-1)!.handZ).toBeCloseTo(1.6, 2);
    expect(out.at(-1)!.speed).toBeCloseTo(0, 2);
  });

  it("follows a raised hand smoothly: no jump bigger than a fraction of the step, monotone", () => {
    const tr = new LimbTracker(M);
    const frames = [...Array.from({ length: 10 }, () => joints(0, 0, 0.9)), ...Array.from({ length: 20 }, () => joints(0, 0, 1.8))];
    const z = run(tr, frames).map((s) => s.handZ);
    const steps = z.slice(1).map((v, i) => v - z[i]);
    expect(Math.min(...steps)).toBeGreaterThanOrEqual(-1e-9); // never dips back
    expect(Math.max(...steps)).toBeLessThan(0.9 * 0.5); // the 0.9 m jump is spread over several frames
    expect(z.at(-1)!).toBeGreaterThan(1.7);
  });

  it("reads limb speed from how fast the wrists move", () => {
    const tr = new LimbTracker(M);
    const fast = run(tr, Array.from({ length: 20 }, (_, i) => joints(0, 0, 1.2, i * 0.1))); // the right wrist moves 0.1 m a frame: 1 m/s
    expect(fast.at(-1)!.speed).toBeGreaterThan(0.7);
    expect(fast.at(-1)!.speed).toBeLessThan(1.3);
  });

  it("uses the higher wrist for the height, and tolerates a missing one", () => {
    const tr = new LimbTracker(M);
    const j = joints(0, 0, 1.0);
    j[10] = [0.2, 0, 1.7, 0.9];
    expect(run(tr, [j, j, j, j, j, j, j, j, j, j, j, j, j, j, j, j, j, j, j, j]).at(-1)!.handZ).toBeGreaterThan(1.6);
    const half: (number[] | null)[] = joints(0, 0, 1.0);
    half[9] = null;
    half[10] = null;
    const s = tr.update(0, half as number[][], 3);
    expect(s.handZ).toBeGreaterThan(1.0); // unchanged: no wrist to read, keeps the last
  });

  it("forgets a person who has gone", () => {
    const tr = new LimbTracker(M);
    tr.update(7, joints(0, 0, 1.5), 0);
    tr.prune(0 + M.forget_s + 0.1);
    expect(tr.has(7)).toBe(false);
  });
});

function skeleton(people: { id: number; j: number[][] }[], t: number): Skeleton3D {
  return { frame_id: 1, t_capture: t, people: people.map((p) => ({ track_id: p.id, joints: p.j, partial: false, views: [] })), cameras_used: [], cameras_down: [], timings_ms: {} };
}

describe("LimbMixer", () => {
  const square = (cx: number, cy: number): [number, number][] => [[cx - 0.2, cy - 0.2], [cx + 0.2, cy - 0.2], [cx + 0.2, cy + 0.2], [cx - 0.2, cy + 0.2]];
  function setup() {
    const calls: Record<string, { cutoff: number; loud: number }[]> = { a: [], b: [] };
    const voice = (id: string): Voice => ({ setGain() {}, setPan() {}, setTimbre: (cutoff: number, loud: number) => calls[id].push({ cutoff, loud }) });
    const mixer = new LimbMixer(M, [
      { id: "a", footprint: square(-2, 0), voice: voice("a") },
      { id: "b", footprint: square(2, 0), voice: voice("b") },
    ]);
    return { calls, mixer };
  }

  it("lets the person nearest each sculpture shape that sculpture's sound", () => {
    const { calls, mixer } = setup();
    for (let i = 0; i < 25; i++) {
      mixer.update(skeleton([{ id: 1, j: joints(-1.6, 0, 1.8) }, { id: 2, j: joints(1.6, 0, 0.9) }], i / FPS));
    }
    expect(calls.a.at(-1)!.cutoff).toBeGreaterThan(calls.b.at(-1)!.cutoff); // person 1 holds a hand high by a
  });

  it("returns a sculpture to rest when nobody is near it", () => {
    const { calls, mixer } = setup();
    for (let i = 0; i < 25; i++) mixer.update(skeleton([{ id: 1, j: joints(-1.6, 0, 1.8) }], i / FPS));
    mixer.update(skeleton([], 3));
    expect(calls.a.at(-1)).toEqual({ cutoff: M.cutoff_min_hz, loud: M.loudness_floor });
  });
});
