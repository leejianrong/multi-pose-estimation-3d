import { PUPPET_CMD, sendFrame, setPuppetOn, viewAzimuth, type ActiveAction, type PuppetCmd } from "./puppet-bus";
import type { ManualGoals } from "./limb-goals";
import { Puppet, type PuppetInput } from "./puppet";
import type { Sim } from "./sim";
import type { RoomConfig } from "./types";

const KEYS: Record<string, [keyof PuppetInput, number]> = {
  KeyW: ["forward", 1],
  ArrowUp: ["forward", 1],
  KeyS: ["forward", -1],
  ArrowDown: ["forward", -1],
  KeyD: ["right", 1],
  ArrowRight: ["right", 1],
  KeyA: ["right", -1],
  ArrowLeft: ["right", -1],
};

const typing = (e: Event) => {
  const t = e.target as HTMLElement | null;
  return !!t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName));
};

/**
 * Runs the controlled figure for the feeder: reads the keys and click-to-walk commands, steps the
 * puppet by one simulated frame, poses the sim's avatar, and tells the room view what happened.
 * While off, the scripted walker runs as before.
 */
export class PuppetDriver {
  enabled = false;
  readonly puppet: Puppet;
  private down = new Set<string>();
  private wasEnabled = false;
  private limbs: ManualGoals = {};
  private action: (ActiveAction & { seconds: number }) | null = null;
  private dispose: (() => void)[] = [];

  constructor(
    private sim: Sim,
    private cfg: RoomConfig,
    private fps: number,
  ) {
    this.puppet = new Puppet(cfg.avatar.puppet, 0, 0);
    const on = (type: string, fn: (e: Event) => void) => {
      window.addEventListener(type, fn);
      this.dispose.push(() => window.removeEventListener(type, fn));
    };
    on("keydown", (e) => this.key(e as KeyboardEvent, true));
    on("keyup", (e) => this.key(e as KeyboardEvent, false));
    on("blur", () => this.down.clear());
    on(PUPPET_CMD, (e) => this.command((e as CustomEvent<PuppetCmd>).detail));
  }

  close(): void {
    for (const d of this.dispose) d();
  }

  private key(e: KeyboardEvent, isDown: boolean): void {
    if (!(e.code in KEYS) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (isDown && typing(e)) return;
    if (this.enabled) e.preventDefault(); // arrow keys would otherwise scroll the page
    if (isDown) this.down.add(e.code);
    else this.down.delete(e.code);
  }

  private command(c: PuppetCmd): void {
    if (c.type === "enable") {
      this.enabled = c.on;
      setPuppetOn(c.on);
      this.down.clear();
      this.action = null;
      this.limbs = {};
      if (!c.on) this.puppet.stop();
    } else if (c.type === "walkTo" && this.enabled) {
      this.action = null;
      this.puppet.walkTo(c.x, c.y);
    } else if (c.type === "limb" && this.enabled) {
      this.limbs = { ...this.limbs, [c.limb]: c.goal };
    } else if (c.type === "action" && this.enabled) {
      const seconds = this.sim.actionSeconds(c.name);
      if (seconds > 0) {
        this.puppet.stop();
        this.action = { name: c.name, age: 0, seconds };
      }
    }
  }

  private input(): PuppetInput {
    const i: PuppetInput = { forward: 0, right: 0 };
    for (const code of this.down) {
      const [axis, sign] = KEYS[code];
      i[axis] = Math.max(-1, Math.min(1, i[axis] + sign));
    }
    return i;
  }

  /** One simulated frame (call before capturing the cameras). */
  tick(): void {
    const dt = 1 / this.fps;
    if (!this.enabled) {
      if (this.wasEnabled) {
        this.sim.clearPuppet();
        sendFrame({ enabled: false, state: this.puppet.state, dt, action: null, target: null, limbs: {} });
      }
      this.wasEnabled = false;
      return;
    }
    this.wasEnabled = true;
    const [w, d] = this.cfg.size;
    const input = this.input();
    if (this.action && (input.forward || input.right)) this.action = null; // walking ends an action
    this.puppet.step(dt, this.action ? { forward: 0, right: 0 } : input, viewAzimuth(), [w, d]);
    const current = this.action && { name: this.action.name, age: this.action.age };
    this.sim.updatePuppet(this.puppet.state, dt, current, this.limbs);
    sendFrame({ enabled: true, state: { ...this.puppet.state }, dt, action: current, target: this.puppet.target, limbs: this.limbs });
    if (this.action) {
      this.action.age += dt;
      if (this.action.age >= this.action.seconds) this.action = null; // back to idle
    }
  }
}
