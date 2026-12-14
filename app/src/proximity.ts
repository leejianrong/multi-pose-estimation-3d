import type { Person3D } from "./types";

export type Zone = "far" | "near" | "close" | "touch";
export type Pt = [number, number];

/** Zone boundaries in metres (PLAN: far >2.0, near 1.0-2.0, close 0.3-1.0, touch <0.3). */
export const BOUNDARIES: { zone: Zone; max: number }[] = [
  { zone: "touch", max: 0.3 },
  { zone: "close", max: 1.0 },
  { zone: "near", max: 2.0 },
  { zone: "far", max: Infinity },
];
export const HYSTERESIS_M = 0.15;
const ORDER: Zone[] = ["far", "near", "close", "touch"]; // increasing closeness

export interface ZoneEvent {
  person_id: number;
  object_id: string;
  from: Zone;
  to: Zone;
  distance: number;
  t: number;
}

/** Distance from a point to a convex or concave polygon outline; 0 if the point is inside. */
export function distanceToPolygon(p: Pt, poly: Pt[]): number {
  let inside = false;
  let best = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, ay] = poly[j];
    const [bx, by] = poly[i];
    if (ay > p[1] !== by > p[1] && p[0] < ((bx - ax) * (p[1] - ay)) / (by - ay) + ax) inside = !inside;
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const u = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / len2));
    best = Math.min(best, Math.hypot(p[0] - (ax + u * dx), p[1] - (ay + u * dy)));
  }
  return inside ? 0 : best;
}

/** Pelvis = mean of the hip joints (COCO 11, 12), projected to the floor. */
export function pelvisXY(joints: Person3D["joints"]): Pt | null {
  const l = joints[11];
  const r = joints[12];
  if (l && r) return [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2];
  const one = l ?? r;
  return one ? [one[0], one[1]] : null;
}

function zoneAt(d: number): Zone {
  return BOUNDARIES.find((b) => d < b.max)!.zone;
}

/** Zone with hysteresis: entering a closer zone needs the plain boundary, leaving needs boundary + margin. */
export function nextZone(current: Zone, d: number): Zone {
  const raw = zoneAt(d);
  const ci = ORDER.indexOf(current);
  const ri = ORDER.indexOf(raw);
  if (ri > ci) return raw; // moved closer: immediate
  if (ri === ci) return current;
  // moved away: only leave if beyond the outer boundary of the current zone plus the margin
  const outer = BOUNDARIES.find((b) => b.zone === current)!.max;
  return d >= outer + HYSTERESIS_M ? raw : current;
}

interface Last {
  zone: Zone;
  distance: number;
  t: number;
}

export class ZoneTracker {
  private state = new Map<string, Last>();

  /**
   * Events for this sample. Zones are entered and left one step at a time: if frames were dropped and the
   * person jumped over a zone, the missed steps are still reported, in order, with crossing times
   * interpolated between the previous and the new sample.
   */
  update(personId: number, objectId: string, distance: number, t: number): ZoneEvent[] {
    const key = `${personId}|${objectId}`;
    const last = this.state.get(key) ?? { zone: "far" as Zone, distance: Infinity, t };
    const target = nextZone(last.zone, distance);
    const dir = Math.sign(ORDER.indexOf(target) - ORDER.indexOf(last.zone));
    const events: ZoneEvent[] = [];
    let zone = last.zone;
    while (zone !== target) {
      const to = ORDER[ORDER.indexOf(zone) + dir];
      const boundary = BOUNDARIES.find((b) => b.zone === (dir > 0 ? to : zone))!.max;
      const frac = Number.isFinite(last.distance) && last.distance !== distance ? (last.distance - boundary) / (last.distance - distance) : 1;
      const tc = last.t + (t - last.t) * Math.max(0, Math.min(1, frac));
      events.push({ person_id: personId, object_id: objectId, from: zone, to, distance: boundary, t: tc });
      zone = to;
    }
    if (events.length) events[events.length - 1].distance = distance;
    this.state.set(key, { zone, distance, t });
    return events;
  }
}

/**
 * For each object, the distance in metres from the closest person to it (people without hips are
 * skipped; with nobody, the result is empty). This is what the mixer turns into gains, so two people
 * at two different objects make both of them sound.
 */
export function nearestDistances(people: Person3D[], objects: { id: string; footprint: Pt[] }[]): Record<string, number> {
  const nearest: Record<string, number> = {};
  for (const person of people) {
    const pelvis = pelvisXY(person.joints);
    if (!pelvis) continue;
    for (const o of objects) nearest[o.id] = Math.min(nearest[o.id] ?? Infinity, distanceToPolygon(pelvis, o.footprint));
  }
  return nearest;
}
