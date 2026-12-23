/** The live dashboard's numbers and wording (MP3D-71), apart from the DOM so they can be tested. */
import type { GestureEvent } from "./action-sound";

/** Frames per second over the last `window` frames. */
export class RateMeter {
  private times: number[] = [];
  constructor(private window: number) {}
  tick(ms: number): void {
    this.times.push(ms);
    if (this.times.length > this.window) this.times.shift();
  }
  fps(): number | null {
    const t = this.times;
    if (t.length < 2 || t[t.length - 1] === t[0]) return null;
    return ((t.length - 1) * 1000) / (t[t.length - 1] - t[0]);
  }
}

export function median(values: number[]): number | null {
  if (!values.length) return null;
  const v = [...values].sort((a, b) => a - b);
  const mid = v.length >> 1;
  return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
}

/** A plain name for a sculpture's colour, so a person can be told which one they are near. */
export function colourName(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((x) => x / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const sat = max === 0 ? 0 : (max - min) / max;
  if (sat < 0.15) return "grey";
  let h = 0;
  if (max === r) h = ((g - b) / (max - min)) % 6;
  else if (max === g) h = (b - r) / (max - min) + 2;
  else h = (r - g) / (max - min) + 4;
  h = (h * 60 + 360) % 360;
  if (h < 20 || h >= 340) return "rust";
  if (h < 36) return "orange";
  if (h < 70) return "gold";
  if (h < 170) return "green";
  if (h < 200) return "teal";
  if (h < 260) return "blue";
  if (h < 330) return "purple";
  return "pink";
}

export interface Zones {
  touch_m: number;
  close_m: number;
  near_m: number;
}

export function describeNearest(distance: number, nearest: { name: string } | null, z: Zones): string {
  if (!nearest || !Number.isFinite(distance)) return "No sculptures in the room";
  const d = distance.toFixed(1);
  const what = `the ${nearest.name} sculpture`;
  if (distance < z.touch_m) return `At ${what}`;
  if (distance < z.close_m) return `Close to ${what}, ${d} m`;
  if (distance < z.near_m) return `Near ${what}, ${d} m`;
  return `In the open, ${d} m from the nearest`;
}

/** What each person is doing, from fusion's gesture events: held gestures last, triggers fade. */
export class GestureBadges {
  private held = new Map<number, string>();
  private fading = new Map<number, { gesture: string; until: number }>();
  constructor(private showMs: number) {}
  on(e: GestureEvent, now: number): void {
    if (e.phase === "start") this.held.set(e.person, e.gesture);
    else if (e.phase === "end") this.held.delete(e.person);
    else this.fading.set(e.person, { gesture: e.gesture, until: now + this.showMs });
  }
  label(person: number, now: number): string | null {
    const f = this.fading.get(person);
    if (f && f.until > now) return f.gesture;
    return this.held.get(person) ?? null;
  }
}

/**
 * Which sim figure each fused track is, by position (track ids come and go, figures do not).
 * A track keeps the figure it had while that figure is still within reach; the rest take the
 * nearest figure no one else has. `reach` is in metres.
 */
export function assignTracks(
  prev: Map<number, number>,
  tracks: { id: number; x: number; y: number }[],
  figures: { x: number; y: number }[],
  reach: number,
): Map<number, number> {
  const out = new Map<number, number>();
  const taken = new Set<number>();
  const dist = (t: { x: number; y: number }, f: number) => Math.hypot(t.x - figures[f].x, t.y - figures[f].y);
  for (const t of tracks) {
    const f = prev.get(t.id);
    if (f !== undefined && f < figures.length && !taken.has(f) && dist(t, f) <= reach) {
      out.set(t.id, f);
      taken.add(f);
    }
  }
  const pairs: [number, number, number][] = [];
  for (const t of tracks) {
    if (out.has(t.id)) continue;
    figures.forEach((_, f) => !taken.has(f) && pairs.push([dist(t, f), t.id, f]));
  }
  pairs.sort((a, b) => a[0] - b[0]);
  for (const [d, id, f] of pairs) {
    if (d > reach) break;
    if (out.has(id) || taken.has(f)) continue;
    out.set(id, f);
    taken.add(f);
  }
  return out;
}
