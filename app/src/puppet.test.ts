import { expect, test } from "vitest";
import { Puppet, type PuppetConfig } from "./puppet";

const cfg: PuppetConfig = { speed_mps: 1.4, turn_rate_rad_s: 8, arrive_m: 0.08, wall_margin_m: 0.3 };
const room: [number, number] = [8, 6];
const NORTH = Math.PI / 2; // the dashboard camera looks toward +Y, so "up" on screen is +Y
const none = { forward: 0, right: 0 };

function run(p: Puppet, seconds: number, input = none, view = NORTH) {
  for (let i = 0; i < seconds * 50; i++) p.step(0.02, input, view, room);
}

test("forward moves away from the camera, right moves to the screen's right", () => {
  const p = new Puppet(cfg, 0, 0);
  run(p, 1, { forward: 1, right: 0 });
  expect(p.state.y).toBeCloseTo(1.4, 1);
  expect(p.state.x).toBeCloseTo(0, 3);
  const q = new Puppet(cfg, 0, 0);
  run(q, 1, { forward: 0, right: 1 });
  expect(q.state.x).toBeCloseTo(1.4, 1); // with the camera looking at +Y, screen right is +X
});

test("movement is camera-relative: turning the view turns the controls", () => {
  const p = new Puppet(cfg, 0, 0);
  run(p, 1, { forward: 1, right: 0 }, 0); // camera looking along +X
  expect(p.state.x).toBeCloseTo(1.4, 1);
  expect(Math.abs(p.state.y)).toBeLessThan(0.05);
});

test("diagonal keys are no faster than straight ones", () => {
  const p = new Puppet(cfg, 0, 0);
  run(p, 1, { forward: 1, right: 1 });
  expect(Math.hypot(p.state.x, p.state.y)).toBeCloseTo(1.4, 1);
});

test("the figure turns to face where it walks, not instantly but within a fraction of a second", () => {
  const p = new Puppet(cfg, 0, 0, 0); // starts facing +X
  p.step(0.02, { forward: 1, right: 0 }, NORTH, room);
  expect(p.state.heading).toBeGreaterThan(0);
  expect(p.state.heading).toBeLessThan(NORTH);
  run(p, 0.5, { forward: 1, right: 0 });
  expect(p.state.heading).toBeCloseTo(NORTH, 2);
});

test("it turns the short way round the circle", () => {
  const p = new Puppet(cfg, 0, 0, -3.0);
  run(p, 0.1, { forward: 0, right: -1 }, NORTH); // walking toward -X, heading pi
  expect(Math.abs(p.state.heading)).toBeGreaterThan(2.9); // went across -pi/+pi, not back through 0
});

test("it stays inside the room with a margin from the walls", () => {
  const p = new Puppet(cfg, 0, 0);
  run(p, 10, { forward: 1, right: 0 });
  expect(p.state.y).toBeCloseTo(3 - 0.3, 3);
  run(p, 10, { forward: 0, right: 1 });
  expect(p.state.x).toBeCloseTo(4 - 0.3, 3);
});

test("it reports whether it is walking", () => {
  const p = new Puppet(cfg, 0, 0);
  p.step(0.02, none, NORTH, room);
  expect(p.state.speed).toBe(0);
  p.step(0.02, { forward: 1, right: 0 }, NORTH, room);
  expect(p.state.speed).toBeCloseTo(1.4, 6);
});

test("click-to-walk goes to the point, faces it on the way and stops there", () => {
  const p = new Puppet(cfg, 0, 0, 0);
  p.walkTo(2, 2);
  p.step(0.02, none, NORTH, room);
  expect(p.state.heading).toBeGreaterThan(0);
  run(p, 3, none);
  expect(p.state.x).toBeCloseTo(2, 1);
  expect(p.state.y).toBeCloseTo(2, 1);
  expect(p.target).toBeNull();
  expect(p.state.speed).toBe(0);
  expect(p.state.heading).toBeCloseTo(Math.PI / 4, 1); // keeps facing the way it came
});

test("a click outside the room walks to the nearest allowed point", () => {
  const p = new Puppet(cfg, 0, 0);
  p.walkTo(9, 0);
  run(p, 8, none);
  expect(Math.abs(p.state.x - (4 - 0.3))).toBeLessThanOrEqual(cfg.arrive_m + 1e-9); // stops at the wall limit
});

test("pressing a key cancels click-to-walk", () => {
  const p = new Puppet(cfg, 0, 0);
  p.walkTo(3, 0);
  run(p, 0.3, none);
  p.step(0.02, { forward: 1, right: 0 }, NORTH, room);
  expect(p.target).toBeNull();
});

test("the same inputs give the same path (replays are deterministic)", () => {
  const a = new Puppet(cfg, 0, 0);
  const b = new Puppet(cfg, 0, 0);
  for (const p of [a, b]) {
    run(p, 1, { forward: 1, right: 0 });
    p.walkTo(-2, -1);
    run(p, 2, none);
  }
  expect(a.state).toEqual(b.state);
});

test("faceAt turns the figure on the spot to look at a point, then stops turning", () => {
  const p = new Puppet(cfg, 1, 1, 0);
  p.faceAt(1, 3); // straight up the room: heading pi/2
  run(p, 0.5, none);
  expect(p.state.heading).toBeCloseTo(Math.PI / 2, 2);
  expect(p.state.x).toBe(1);
  expect(p.state.y).toBe(1);
  expect(p.state.speed).toBe(0);
  const before = p.state.heading;
  run(p, 0.5, none);
  expect(p.state.heading).toBe(before);
});

test("walking cancels a pending turn", () => {
  const p = new Puppet(cfg, 0, 0, 0);
  p.faceAt(0, 5);
  p.step(0.02, { forward: 0, right: 1 }, NORTH, room);
  run(p, 0.5, none);
  expect(p.state.heading).toBeCloseTo(0, 1); // went right (+X) and kept that heading
});

test("it can say whether it has finished turning", () => {
  const p = new Puppet(cfg, 0, 0, 0);
  p.faceAt(0, 5);
  expect(p.turning).toBe(true);
  run(p, 0.5, none);
  expect(p.turning).toBe(false);
});

const EAST = 0;
const wall: [number, number][] = [
  [1, -1],
  [1.5, -1],
  [1.5, 1],
  [1, 1],
];

test("stops at the margin in front of a sculpture, and slides along it", () => {
  const p = new Puppet(cfg, 0, 0, 0);
  p.blockers = { footprints: [wall], margin: 0.2 };
  run(p, 3, { forward: 1, right: 0 }, EAST);
  expect(p.state.x).toBeLessThanOrEqual(0.8 + 1e-6);
  expect(p.state.x).toBeGreaterThan(0.7);
  run(p, 1, { forward: 1, right: 1 }, EAST); // diagonal: keeps moving along the surface
  expect(p.state.y).toBeLessThan(-0.1);
});

test("is never inside a sculpture after a click-to-walk through it", () => {
  const p = new Puppet(cfg, 0, 0, 0);
  p.blockers = { footprints: [wall], margin: 0.2 };
  p.walkTo(2.5, 0);
  run(p, 8, none, EAST);
  expect(p.state.x).toBeLessThanOrEqual(0.8 + 1e-6);
});
