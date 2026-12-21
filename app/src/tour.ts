/**
 * A waypoint tour (MP3D-44): walk up to an object, face it, stay a seeded while doing an action,
 * move on to the next. The plan is an ordinary Performance, so it replays exactly, runs headless
 * and is repeatable from its seed. It is built by running the real PuppetSession (with no
 * avatar), so arrival times are exactly what the sim will do.
 */
import { PerformancePlayer, type Performance, type PerformanceEvent } from "./performance";
import { rng } from "./objects";
import { distanceToPolygon, type Pt } from "./proximity";
import { PuppetSession, type Posable } from "./puppet-session";
import type { RoomConfig } from "./types";

export interface TourObject {
  id: string;
  footprint: Pt[];
}

export interface TourOptions {
  seed: number;
  objects: TourObject[];
  cfg: RoomConfig;
  fps: number;
  start: [number, number, number];
  actionSeconds: (name: string) => number;
  stops?: number;
}

/** Where on the object's outline `from` is nearest. */
function nearestOnOutline(from: Pt, poly: Pt[]): Pt {
  let best: Pt = poly[0];
  let bd = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, ay] = poly[j];
    const [bx, by] = poly[i];
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const u = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((from[0] - ax) * dx + (from[1] - ay) * dy) / len2));
    const q: Pt = [ax + u * dx, ay + u * dy];
    const d = Math.hypot(from[0] - q[0], from[1] - q[1]);
    if (d < bd) {
      bd = d;
      best = q;
    }
  }
  return best;
}

/** A point `distance` outside the outline, on the side `from` is on. */
export function standPoint(from: Pt, poly: Pt[], distance: number): Pt {
  const q = nearestOnOutline(from, poly);
  let dx = from[0] - q[0];
  let dy = from[1] - q[1];
  if (distanceToPolygon(from, poly) === 0 || Math.hypot(dx, dy) < 1e-6) {
    const c = poly.reduce((a, p) => [a[0] + p[0] / poly.length, a[1] + p[1] / poly.length] as Pt, [0, 0] as Pt);
    dx = q[0] - c[0];
    dy = q[1] - c[1];
  }
  const n = Math.hypot(dx, dy) || 1;
  return [q[0] + (dx / n) * distance, q[1] + (dy / n) * distance];
}

const NO_SIM: Posable = { actionSeconds: () => 0, updatePuppet() {}, clearPuppet() {} };

export function planTour(o: TourOptions): Performance {
  const { cfg, fps } = o;
  const tour = cfg.avatar.tour;
  const rand = rng(o.seed);
  const stops = o.stops ?? tour.stops;
  const session = new PuppetSession({ ...NO_SIM, actionSeconds: o.actionSeconds }, cfg, fps, o.start);
  session.setObjects(o.objects.map((x) => x.footprint));
  const events: PerformanceEvent[] = [{ frame: 0, azimuth: Math.PI / 2 }];
  const perf = (frames: number): Performance => ({ version: 1, fps, room: [cfg.size[0], cfg.size[1]], start: o.start, frames, events });
  if (o.objects.length === 0) return perf(Math.round((tour.tail_s + 1) * fps));

  // a seeded order that visits every object before repeating
  const order: TourObject[] = [];
  while (order.length < stops) {
    const round = [...o.objects];
    for (let i = round.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [round[i], round[j]] = [round[j], round[i]];
    }
    order.push(...round);
  }

  // Drive the session ourselves with the same player the sim will use, so the frames agree.
  session.command({ type: "enable", on: true });
  const player = new PerformancePlayer({ ...perf(0), events }, session);
  let frame = 0;
  const advance = (until: () => boolean, max: number) => {
    for (let n = 0; n < max && !until(); n++) player.step(frame++);
  };
  const at = (cmd: PerformanceEvent extends infer E ? (E extends { cmd: infer C } ? C : never) : never) => {
    events.push({ frame, cmd });
    // the player reads events lazily, so it sees this one on the next step
  };
  for (const obj of order.slice(0, stops)) {
    const here: Pt = [session.puppet.state.x, session.puppet.state.y];
    const [sx, sy] = standPoint(here, obj.footprint, tour.stand_distance_m);
    at({ type: "walkTo", x: sx, y: sy });
    advance(() => !session.puppet.target && frame > events[events.length - 1].frame, 2000);
    const look = nearestOnOutline([session.puppet.state.x, session.puppet.state.y], obj.footprint);
    at({ type: "face", x: look[0], y: look[1] });
    advance(() => !session.puppet.turning && frame > events[events.length - 1].frame, 200);
    const action = tour.actions[Math.floor(rand() * tour.actions.length)];
    const [lo, hi] = tour.dwell_s;
    const dwell = Math.max(lo + rand() * (hi - lo), o.actionSeconds(action) + 0.5);
    at({ type: "action", name: action });
    const end = frame + Math.round(dwell * fps);
    advance(() => frame >= end, end - frame);
  }
  advance(() => false, Math.round(tour.tail_s * fps));
  return perf(frame);
}
