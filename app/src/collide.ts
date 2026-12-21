import { distanceToPolygon } from "./proximity";
import type { Pt } from "./proximity";

/** Collision rules, from `collision` in config/room.json. Distances in metres, between pelvis points. */
export interface CollisionRules {
  personGap: number; // nearest two people may stand
  objectMargin: number; // nearest a person may stand to a sculpture's footprint
  halfX: number; // walls, as the largest |x| and |y| a person can reach
  halfY: number;
}

function nearestOnEdge(p: Pt, a: Pt, b: Pt): { q: Pt; edge: Pt } {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len2 = dx * dx + dy * dy;
  const u = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / len2));
  return { q: [a[0] + u * dx, a[1] + u * dy], edge: [dx, dy] };
}

/** `p`, or the nearest point at least `margin` from the footprint (convex hull) and outside it. */
export function pushOutOfPolygon(p: Pt, poly: Pt[], margin: number): Pt {
  const d = distanceToPolygon(p, poly);
  if (d >= margin) return p;
  let best = Infinity;
  let q: Pt = poly[0];
  let edge: Pt = [1, 0];
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const hit = nearestOnEdge(p, poly[j], poly[i]);
    const dist = Math.hypot(p[0] - hit.q[0], p[1] - hit.q[1]);
    if (dist < best) {
      best = dist;
      q = hit.q;
      edge = hit.edge;
    }
  }
  let nx: number;
  let ny: number;
  if (d > 0) {
    nx = (p[0] - q[0]) / best;
    ny = (p[1] - q[1]) / best;
  } else {
    // inside: leave through the nearest edge, on the side away from the middle
    const len = Math.hypot(edge[0], edge[1]) || 1;
    nx = -edge[1] / len;
    ny = edge[0] / len;
    const cx = poly.reduce((s, v) => s + v[0], 0) / poly.length;
    const cy = poly.reduce((s, v) => s + v[1], 0) / poly.length;
    if ((q[0] - cx) * nx + (q[1] - cy) * ny < 0) {
      nx = -nx;
      ny = -ny;
    }
  }
  return [q[0] + nx * margin, q[1] + ny * margin];
}

const PASSES = 6;

/**
 * Where the walkers really stand: each wanted spot pushed out of sculpture footprints, kept inside the
 * walls, and pairs pushed apart until `personGap`. A `fixed` walker (the one you drive) is never moved
 * by another person. Stateless, so the same inputs always give the same spots.
 */
export function resolveWalkers(wanted: Pt[], fixed: boolean[], footprints: Pt[][], rules: CollisionRules): Pt[] {
  const pts = wanted.map((p): Pt => [p[0], p[1]]);
  const wall = (p: Pt): Pt => [Math.max(-rules.halfX, Math.min(rules.halfX, p[0])), Math.max(-rules.halfY, Math.min(rules.halfY, p[1]))];
  for (let pass = 0; pass < PASSES; pass++) {
    for (let i = 0; i < pts.length; i++) {
      if (fixed[i]) continue;
      let p = pts[i];
      for (const fp of footprints) p = pushOutOfPolygon(p, fp, rules.objectMargin);
      pts[i] = wall(p);
    }
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        if (fixed[i] && fixed[j]) continue;
        let dx = pts[j][0] - pts[i][0];
        let dy = pts[j][1] - pts[i][1];
        let d = Math.hypot(dx, dy);
        if (d >= rules.personGap) continue;
        if (d < 1e-9) {
          dx = 1; // exactly on top of each other: split along x, the same way every time
          dy = 0;
          d = 1;
        }
        const push = rules.personGap - Math.hypot(pts[j][0] - pts[i][0], pts[j][1] - pts[i][1]);
        const share = fixed[i] || fixed[j] ? 1 : 0.5;
        const ux = dx / d;
        const uy = dy / d;
        if (!fixed[j]) pts[j] = [pts[j][0] + ux * push * share, pts[j][1] + uy * push * share];
        if (!fixed[i]) pts[i] = [pts[i][0] - ux * push * share, pts[i][1] - uy * push * share];
      }
    }
  }
  // objects and walls win over people: a final pass, so nobody ends inside a sculpture
  for (let i = 0; i < pts.length; i++) {
    if (fixed[i]) continue;
    let p = pts[i];
    for (const fp of footprints) p = pushOutOfPolygon(p, fp, rules.objectMargin);
    pts[i] = wall(p);
  }
  return pts;
}
