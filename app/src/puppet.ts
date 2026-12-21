/** Where the controlled figure is and how it moves (MP3D-39). Pure maths, no three.js, so it is testable. */
import { pushOutOfPolygon } from "./collide";
import type { Pt } from "./proximity";

export interface PuppetConfig {
  speed_mps: number;
  turn_rate_rad_s: number;
  arrive_m: number; // click-to-walk stops this close to the point
  wall_margin_m: number; // the figure stays this far from the walls
}

export interface PuppetState {
  x: number;
  y: number;
  heading: number; // radians, world angle of the way it faces (0 = +X)
  speed: number; // m/s right now
}

export interface PuppetInput {
  forward: number; // -1..1, away from the camera
  right: number; // -1..1, to the right on screen
}

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export class Puppet {
  state: PuppetState;
  target: [number, number] | null = null;
  private faceHeading: number | null = null;
  /** Sculpture footprints the figure cannot walk into, and how close it may come (MP3D-72). */
  blockers: { footprints: Pt[][]; margin: number } = { footprints: [], margin: 0 };

  constructor(
    private cfg: PuppetConfig,
    x = 0,
    y = 0,
    heading = Math.PI / 2,
  ) {
    this.state = { x, y, heading, speed: 0 };
  }

  walkTo(x: number, y: number): void {
    this.target = [x, y];
  }

  stop(): void {
    this.target = null;
    this.faceHeading = null;
  }

  /** Turn on the spot to look at the point (x, y); any walking cancels it. */
  faceAt(x: number, y: number): void {
    this.faceHeading = Math.atan2(y - this.state.y, x - this.state.x);
  }

  get turning(): boolean {
    return this.faceHeading !== null;
  }

  /**
   * Advance `dt` seconds. `viewAzimuth` is the world angle the dashboard camera looks along, so the
   * keys mean "away from you" and "to your right" whatever way the view is turned. `room` is the
   * floor's width and depth.
   */
  step(dt: number, input: PuppetInput, viewAzimuth: number, room: [number, number]): void {
    const s = this.state;
    let dx = 0;
    let dy = 0;
    const keys = Math.hypot(input.forward, input.right);
    if (keys > 0) {
      this.target = null;
      this.faceHeading = null;
      const f = viewAzimuth;
      const r = viewAzimuth - Math.PI / 2;
      dx = Math.cos(f) * input.forward + Math.cos(r) * input.right;
      dy = Math.sin(f) * input.forward + Math.sin(r) * input.right;
    } else if (this.target) {
      const [tx, ty] = this.clamp(this.target[0], this.target[1], room);
      this.target = [tx, ty];
      const gx = tx - s.x;
      const gy = ty - s.y;
      if (Math.hypot(gx, gy) <= this.cfg.arrive_m) {
        s.x = tx;
        s.y = ty;
        this.target = null;
      } else {
        dx = gx;
        dy = gy;
      }
    }
    const len = Math.hypot(dx, dy);
    if (len === 0) {
      s.speed = 0;
      if (this.faceHeading !== null) {
        const turn = wrap(this.faceHeading - s.heading);
        const maxTurn = this.cfg.turn_rate_rad_s * dt;
        if (Math.abs(turn) <= maxTurn) {
          s.heading = this.faceHeading;
          this.faceHeading = null;
        } else {
          s.heading = wrap(s.heading + Math.sign(turn) * maxTurn);
        }
      }
      return;
    }
    this.faceHeading = null;
    dx /= len;
    dy /= len;
    const want = Math.atan2(dy, dx);
    const turn = wrap(want - s.heading);
    const maxTurn = this.cfg.turn_rate_rad_s * dt;
    s.heading = wrap(s.heading + Math.max(-maxTurn, Math.min(maxTurn, turn)));
    let step = this.cfg.speed_mps * dt;
    if (this.target) step = Math.min(step, Math.hypot(this.target[0] - s.x, this.target[1] - s.y));
    const [nx, ny] = this.block(this.clamp(s.x + dx * step, s.y + dy * step, room));
    if (this.target && Math.hypot(nx - s.x, ny - s.y) < step * 0.05) this.target = null; // pressed against a sculpture
    s.speed = Math.hypot(nx - s.x, ny - s.y) / dt;
    s.x = nx;
    s.y = ny;
    if (this.target && Math.hypot(this.target[0] - nx, this.target[1] - ny) <= this.cfg.arrive_m) {
      this.target = null;
      s.speed = 0;
    }
  }

  private block(p: Pt): Pt {
    let q = p;
    for (const fp of this.blockers.footprints) q = pushOutOfPolygon(q, fp, this.blockers.margin);
    return q;
  }

  private clamp(x: number, y: number, room: [number, number]): [number, number] {
    const hx = room[0] / 2 - this.cfg.wall_margin_m;
    const hy = room[1] / 2 - this.cfg.wall_margin_m;
    return [Math.max(-hx, Math.min(hx, x)), Math.max(-hy, Math.min(hy, y))];
  }
}
