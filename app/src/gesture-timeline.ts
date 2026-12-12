import type { GestureEvent } from "./action-sound";

/** The six gestures the detectors name, in display order. Held postures sound on `start`, movements on `trigger`. */
export const GESTURES = ["crouch", "sit", "arms_up", "wave", "punch", "jump"] as const;
const HELD = new Set(["crouch", "sit", "arms_up"]);

export interface LabelWindow {
  activity: string;
  t0: number;
  t1: number; // the latest time the activity was seen, so an open window grows
}

export interface Match {
  limits: { early_s: number; late_s: number }; // config/gestures.json `match`
}

export type Verdict =
  | { kind: "hit"; gesture: string; t: number; lag: number } // detected inside its label window
  | { kind: "miss"; gesture: string; t: number } // labelled, never detected
  | { kind: "false"; gesture: string; t: number }; // detected with no label for it

/**
 * Per person: the label windows (what the sim says was happening) against the detections (what
 * fusion said). The matching is the same as posesim.gesture_scoring: a detection is a hit inside
 * a window from `early_s` before it starts to `late_s` after it ends, each window is hit once.
 */
export class GestureTimeline {
  windows: LabelWindow[] = [];
  events: GestureEvent[] = [];
  now = 0;

  constructor(
    private match: Match["limits"],
    private horizonS = 90, // forget anything older than this
  ) {}

  onLabel(t: number, activity: string): void {
    this.now = Math.max(this.now, t);
    const last = this.windows.at(-1);
    if (last && last.activity === activity && t - last.t1 < 0.5) last.t1 = t;
    else this.windows.push({ activity, t0: t, t1: t });
    this.trim();
  }

  onEvent(e: GestureEvent): void {
    if (!(GESTURES as readonly string[]).includes(e.gesture)) return;
    if (e.phase === (HELD.has(e.gesture) ? "end" : "start")) return; // only the sounding phase is scored
    this.events.push(e);
    this.trim();
  }

  private trim(): void {
    const from = this.now - this.horizonS;
    this.windows = this.windows.filter((w) => w.t1 >= from);
    this.events = this.events.filter((e) => e.t >= from);
  }

  /** A miss is only declared once the allowed lag has passed, so a movement still in progress is not "missed" yet. */
  verdicts(): Verdict[] {
    const out: Verdict[] = [];
    const hit = new Set<LabelWindow>();
    const gestureWindows = this.windows.filter((w) => (GESTURES as readonly string[]).includes(w.activity));
    for (const e of [...this.events].sort((a, b) => a.t - b.t)) {
      const w = gestureWindows.find(
        (w) => w.activity === e.gesture && !hit.has(w) && e.t >= w.t0 - this.match.early_s && e.t <= w.t1 + this.match.late_s,
      );
      if (w) {
        hit.add(w);
        out.push({ kind: "hit", gesture: e.gesture, t: e.t, lag: e.t - w.t0 });
      } else out.push({ kind: "false", gesture: e.gesture, t: e.t });
    }
    for (const w of gestureWindows) {
      if (!hit.has(w) && this.now > w.t1 + this.match.late_s) out.push({ kind: "miss", gesture: w.activity, t: w.t0 });
    }
    return out.sort((a, b) => a.t - b.t);
  }
}

export function describe(v: Verdict): string {
  const at = `${v.t.toFixed(1)} s`;
  if (v.kind === "hit") return `${at}  ${v.gesture}  detected after ${v.lag.toFixed(1)} s`;
  if (v.kind === "miss") return `${at}  ${v.gesture}  MISSED`;
  return `${at}  ${v.gesture}  FALSE detection`;
}
