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
