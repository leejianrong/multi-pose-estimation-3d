import { distanceToPolygon, pelvisXY, type Pt } from "./proximity";
import type { Voice } from "./sound-mix";
import type { Skeleton3D } from "./types";

/** config/room.json `limb_mapping`. */
export interface LimbMapping {
  hand_z_low_m: number; // a hand at or below this height gives the darkest sound
  hand_z_high_m: number; // at or above this, the brightest
  cutoff_min_hz: number;
  cutoff_max_hz: number;
  speed_full_mps: number; // limb speed that gives full loudness
  loudness_floor: number; // loudness of a still limb, 0..1
  smooth_s: number; // time constant of the smoothing, so the sound glides rather than steps
  forget_s: number; // a person not seen for this long loses their state
}

export interface LimbState {
  handZ: number; // smoothed height of the higher wrist, metres
  speed: number; // smoothed speed of the faster wrist, m/s
}

const L_WRIST = 9;
const R_WRIST = 10;

/** Hand height to a filter cutoff (log between the ends: pitch is heard in ratios), speed to loudness. */
export function limbTimbre(s: LimbState, m: LimbMapping): { cutoffHz: number; loudness: number } {
  const u = Math.max(0, Math.min(1, (s.handZ - m.hand_z_low_m) / (m.hand_z_high_m - m.hand_z_low_m)));
  const cutoffHz = m.cutoff_min_hz * (m.cutoff_max_hz / m.cutoff_min_hz) ** u;
  const v = Math.max(0, Math.min(1, s.speed / m.speed_full_mps));
  return { cutoffHz, loudness: m.loudness_floor + (1 - m.loudness_floor) * v };
}

interface Track {
  state: LimbState;
  wrists: (number[] | null)[];
  t: number;
}

/** Per person: how high the hands are and how fast they move, smoothed with a one-pole filter. */
export class LimbTracker {
  private tracks = new Map<number, Track>();

  constructor(private m: LimbMapping) {}

  has(person: number): boolean {
    return this.tracks.has(person);
  }

  update(person: number, joints: (number[] | null)[], t: number): LimbState {
    const wrists = [joints[L_WRIST], joints[R_WRIST]];
    const heights = wrists.filter((w): w is number[] => !!w).map((w) => w[2]);
    const prev = this.tracks.get(person);
    if (!prev) {
      const state = { handZ: heights.length ? Math.max(...heights) : 0, speed: 0 };
      this.tracks.set(person, { state, wrists, t });
      return state;
    }
    const dt = t - prev.t;
    if (dt <= 0) return prev.state;
    const a = 1 - Math.exp(-dt / this.m.smooth_s);
    const speeds = wrists.map((w, i) => {
      const p = prev.wrists[i];
      return w && p ? Math.hypot(w[0] - p[0], w[1] - p[1], w[2] - p[2]) / dt : null;
    }).filter((v): v is number => v !== null);
    const state = { ...prev.state };
    if (heights.length) state.handZ += a * (Math.max(...heights) - state.handZ);
    state.speed += a * ((speeds.length ? Math.max(...speeds) : 0) - state.speed);
    this.tracks.set(person, { state, wrists: wrists.map((w, i) => w ?? prev.wrists[i]), t });
    return state;
  }

  /** Drop people not updated for `forget_s`. */
  prune(now: number): void {
    for (const [id, tr] of this.tracks) if (now - tr.t > this.m.forget_s) this.tracks.delete(id);
  }
}

export interface LimbObject {
  id: string;
  footprint: Pt[];
  voice: Voice;
}

/**
 * For each sculpture, the person nearest it shapes its sound: hand height sets the brightness,
 * limb speed the loudness. With nobody around it goes back to the dark, quiet rest values.
 */
export class LimbMixer {
  private tracker: LimbTracker;

  constructor(
    private m: LimbMapping,
    private objects: LimbObject[],
  ) {
    this.tracker = new LimbTracker(m);
  }

  update(skel: Skeleton3D): void {
    const states = new Map<number, { state: LimbState; at: Pt }>();
    for (const p of skel.people) {
      const at = pelvisXY(p.joints);
      if (at) states.set(p.track_id, { state: this.tracker.update(p.track_id, p.joints, skel.t_capture), at });
    }
    this.tracker.prune(skel.t_capture);
    for (const o of this.objects) {
      let best: LimbState | undefined;
      let bestD = Infinity;
      for (const { state, at } of states.values()) {
        const d = distanceToPolygon(at, o.footprint);
        if (d < bestD) [best, bestD] = [state, d];
      }
      if (best) {
        const { cutoffHz, loudness } = limbTimbre(best, this.m);
        o.voice.setTimbre?.(cutoffHz, loudness);
      } else o.voice.setTimbre?.(this.m.cutoff_min_hz, this.m.loudness_floor);
    }
  }
}
