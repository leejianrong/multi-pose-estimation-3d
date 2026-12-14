/**
 * Where each scripted figure walks when the scene has more than one (MP3D-53). Figure 0 keeps the
 * single-person circle exactly, so one-person runs do not change; the others walk concentric
 * rings around the room centre, 0.4 m apart so no two can touch, each with its own seeded start
 * angle, direction, speed and animation offset.
 */
export interface CrowdPath {
  radius: number;
  phase: number; // start angle on the ring, radians
  dir: 1 | -1; // counter-clockwise or clockwise
  speed: number; // m/s along the ring
  clipOffset: number; // seconds added to the animation time, so the gaits are out of step
}

export const RING_GAP_M = 0.4;
const MIN_RING_M = 0.5;

/** mulberry32: a small seeded generator, the same in every browser. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Ring radii for `n` figures: the base ring, then alternately outside and inside it, within [MIN_RING_M, maxRadius]. */
export function ringRadii(n: number, base: number, maxRadius: number): number[] {
  const out = [base];
  for (let k = 1; out.length < n; k++) {
    for (const sign of [1, -1]) {
      const r = base + sign * k * RING_GAP_M;
      if (r >= MIN_RING_M && r <= maxRadius && out.length < n) out.push(r);
    }
    if (k > 20) throw new Error(`no room for ${n} figures on rings within ${maxRadius} m`);
  }
  return out;
}

export function crowdPaths(n: number, seed: number, base: { radius: number; speed: number }, maxRadius: number): CrowdPath[] {
  const radii = ringRadii(n, base.radius, maxRadius);
  const rand = rng(seed);
  return radii.map((radius, i) => {
    if (i === 0) return { radius, phase: 0, dir: 1, speed: base.speed, clipOffset: 0 };
    return {
      radius,
      phase: rand() * 2 * Math.PI,
      dir: rand() < 0.5 ? 1 : -1,
      speed: base.speed * (0.8 + 0.4 * rand()),
      clipOffset: rand() * 1.0,
    };
  });
}

/** Position and heading on the ring at time `t`. */
export function pathAt(p: CrowdPath, t: number): { x: number; y: number; heading: number } {
  const th = p.phase + (p.dir * p.speed * t) / p.radius;
  return { x: p.radius * Math.cos(th), y: p.radius * Math.sin(th), heading: th + (p.dir * Math.PI) / 2 };
}

/** A walker who goes back and forth along a straight line (MP3D-58), so paths really cross. */
export interface LinePath {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  speed: number; // m/s
  phase: number; // seconds into the walk at t = 0
  clipOffset: number;
}

export const CROSSING_GAP_M = 0.4;
/** How long the walkers are guaranteed not to touch: past this the back-and-forth drifts into collisions. */
export const CROSSING_HORIZON_S = 15;
const LINE_SPACING_M = 0.8; // between neighbouring lines at the room centre

/** Where a ray from the origin along (dx, dy) leaves the box |x| <= halfX, |y| <= halfY. */
function exitPoint(dx: number, dy: number, ox: number, oy: number, halfX: number, halfY: number): [number, number] {
  const tx = dx > 0 ? (halfX - ox) / dx : dx < 0 ? (-halfX - ox) / dx : Infinity;
  const ty = dy > 0 ? (halfY - oy) / dy : dy < 0 ? (-halfY - oy) / dy : Infinity;
  const s = Math.min(tx, ty);
  return [ox + dx * s, oy + dy * s];
}

export function lineAt(p: LinePath, t: number): { x: number; y: number; heading: number } {
  const len = Math.hypot(p.bx - p.ax, p.by - p.ay);
  const s = (((p.speed * (t + p.phase)) % (2 * len)) + 2 * len) % (2 * len);
  const forward = s < len;
  const d = forward ? s : 2 * len - s;
  const ux = (p.bx - p.ax) / len;
  const uy = (p.by - p.ay) / len;
  return { x: p.ax + ux * d, y: p.ay + uy * d, heading: Math.atan2(forward ? uy : -uy, forward ? ux : -ux) };
}

/**
 * `n` walkers on lines through the middle of the room, each at its own angle across a half turn and a
 * little off-centre, so every pair of lines crosses. Start phases are drawn by the seed until nobody
 * comes within CROSSING_GAP_M of anybody else for CROSSING_HORIZON_S seconds: the walkers cross each other's paths
 * and never each other.
 */
export function crossingPaths(n: number, seed: number, room: { halfX: number; halfY: number }): LinePath[] {
  const rand = rng(seed);
  const lines = Array.from({ length: n }, (_, i) => {
    const angle = (Math.PI * (i + 0.5)) / n + (rand() - 0.5) * 0.2;
    const ux = Math.cos(angle);
    const uy = Math.sin(angle);
    const off = (i - (n - 1) / 2) * LINE_SPACING_M; // sideways, so the crossings are not all at one point
    const ox = -uy * off;
    const oy = ux * off;
    const [bx, by] = exitPoint(ux, uy, ox, oy, room.halfX, room.halfY);
    const [ax, ay] = exitPoint(-ux, -uy, ox, oy, room.halfX, room.halfY);
    return { ax, ay, bx, by, speed: 0.8 + 0.4 * rand(), clipOffset: rand() };
  });
  // One walker at a time: draw a start phase until they keep clear of everyone already placed.
  // (Drawing all phases at once almost never works with five: every pair crosses repeatedly.)
  const steps = Math.round(CROSSING_HORIZON_S / 0.1);
  const track = (p: LinePath) => Array.from({ length: steps }, (_, k) => lineAt(p, k * 0.1));
  for (let restart = 0; restart < 100; restart++) {
    const placed: LinePath[] = [];
    const tracks: ReturnType<typeof track>[] = [];
    for (const l of lines) {
      let ok: LinePath | null = null;
      for (let attempt = 0; attempt < 300 && !ok; attempt++) {
        const cand: LinePath = { ...l, phase: rand() * 20 };
        const mine = track(cand);
        const clear = tracks.every((other) => mine.every((c, k) => Math.hypot(c.x - other[k].x, c.y - other[k].y) >= CROSSING_GAP_M));
        if (clear) {
          ok = cand;
          tracks.push(mine);
        }
      }
      if (!ok) break;
      placed.push(ok);
    }
    if (placed.length === n) return placed;
  }
  throw new Error(`could not keep ${n} crossing walkers ${CROSSING_GAP_M} m apart`);
}

export type WalkerPath = CrowdPath | LinePath;

/** Position and heading of whichever kind of path at time `t`. */
export function walkerAt(p: WalkerPath, t: number): { x: number; y: number; heading: number } {
  return "ax" in p ? lineAt(p, t) : pathAt(p, t);
}
