/**
 * One controlled figure over simulated time: the movement, the action in progress and the
 * hand-set limbs, advanced one frame at a time (MP3D-39 to 42). The live driver and the replay of
 * a recorded performance both run it, so the same inputs give the same frames.
 */
import type { LimbName, ManualGoals } from "./limb-goals";
import type { Pt } from "./proximity";
import { Puppet, type PuppetInput, type PuppetState } from "./puppet";
import type { ActiveAction, PuppetCmd, PuppetFrame } from "./puppet-bus";
import type { RoomConfig } from "./types";

/** What the session needs of the sim; `Sim` implements it. */
export interface Posable {
  actionSeconds(name: string): number;
  updatePuppet(p: PuppetState, dt: number, action: ActiveAction | null, manual: ManualGoals): void;
  clearPuppet(): void;
}

export class PuppetSession {
  enabled = false;
  readonly puppet: Puppet;
  private action: (ActiveAction & { seconds: number; frames: number }) | null = null;
  private limbs: ManualGoals = {};
  private wasEnabled = false;

  constructor(
    private sim: Posable,
    private cfg: RoomConfig,
    readonly fps: number,
    start: [number, number, number] = [0, 0, Math.PI / 2],
  ) {
    this.puppet = new Puppet(cfg.avatar.puppet, start[0], start[1], start[2]);
  }

  /** The sculptures the figure cannot walk into; set on every session so a replay keeps the same path. */
  setObjects(footprints: Pt[][]): void {
    this.puppet.blockers = { footprints, margin: this.cfg.collision.object_margin_m };
  }

  /** Commands that would put a fresh session in the same hand-set pose (for the start of a recording). */
  snapshot(): PuppetCmd[] {
    return Object.entries(this.limbs).flatMap(([limb, goal]) => (goal ? [{ type: "limb" as const, limb: limb as LimbName, goal }] : []));
  }

  command(c: PuppetCmd): void {
    if (c.type === "enable") {
      this.enabled = c.on;
      this.action = null;
      this.limbs = {};
      if (!c.on) this.puppet.stop();
    } else if (c.type === "record" || c.type === "replay" || c.type === "tour" || !this.enabled) {
      return;
    } else if (c.type === "walkTo") {
      this.action = null;
      this.puppet.walkTo(c.x, c.y);
    } else if (c.type === "face") {
      this.puppet.faceAt(c.x, c.y);
    } else if (c.type === "limb") {
      this.limbs = { ...this.limbs, [c.limb]: c.goal };
    } else if (c.type === "action") {
      const seconds = this.sim.actionSeconds(c.name);
      if (seconds > 0) {
        this.puppet.stop();
        this.action = { name: c.name, age: 0, seconds, frames: 0 };
      }
    }
  }

  /**
   * Advance one simulated frame with the keys held now and the view heading. Returns what the room
   * view needs to copy the figure, or null while the scripted walker is in charge.
   */
  tick(input: PuppetInput, azimuth: number): PuppetFrame | null {
    const dt = 1 / this.fps;
    if (!this.enabled) {
      const was = this.wasEnabled;
      this.wasEnabled = false;
      if (!was) return null;
      this.sim.clearPuppet();
      return { enabled: false, state: { ...this.puppet.state }, dt, action: null, target: null, limbs: {} };
    }
    this.wasEnabled = true;
    const [w, d] = this.cfg.size;
    if (this.action && (input.forward || input.right)) this.action = null; // walking ends an action
    this.puppet.step(dt, this.action ? { forward: 0, right: 0 } : input, azimuth, [w, d]);
    const current = this.action && { name: this.action.name, age: this.action.age };
    this.sim.updatePuppet(this.puppet.state, dt, current, this.limbs);
    const frame: PuppetFrame = {
      enabled: true,
      state: { ...this.puppet.state },
      dt,
      action: current,
      target: this.puppet.target,
      limbs: { ...this.limbs },
    };
    if (this.action) {
      // count frames rather than adding dt up: 50 additions of 0.1 stay just under 5.0
      this.action.frames++;
      this.action.age = this.action.frames / this.fps;
      if (this.action.age >= this.action.seconds - 1e-9) this.action = null; // back to idle
    }
    return frame;
  }
}
