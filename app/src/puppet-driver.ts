import { PerformancePlayer, PerformanceRecorder, type Performance } from "./performance";
import type { PuppetInput } from "./puppet";
import { PUPPET_CMD, PERFORMANCE_EVENT, sendFrame, setPuppetOn, viewAzimuth, type PuppetCmd, type PuppetFrame } from "./puppet-bus";
import { PuppetSession } from "./puppet-session";
import type { Sim } from "./sim";
import { planTour, type TourObject } from "./tour";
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
 * Runs the controlled figure for the feeder: reads the keys and commands from the page, steps a
 * PuppetSession by one simulated frame, and tells the room view what happened. It can record the
 * inputs as a performance. While off, the scripted walker runs as before.
 */
export class PuppetDriver {
  session: PuppetSession;
  private player: PerformancePlayer | null = null;
  private playFrame = 0;
  private down = new Set<string>();
  private dispose: (() => void)[] = [];
  private recorder: PerformanceRecorder | null = null;
  private recordedFrames = 0;
  private tourObjects: TourObject[] = [];

  constructor(
    private sim: Sim,
    private cfg: RoomConfig,
    private fps: number,
  ) {
    this.session = new PuppetSession(sim, cfg, fps);
    const on = (type: string, fn: (e: Event) => void) => {
      window.addEventListener(type, fn);
      this.dispose.push(() => window.removeEventListener(type, fn));
    };
    on("keydown", (e) => this.key(e as KeyboardEvent, true));
    on("keyup", (e) => this.key(e as KeyboardEvent, false));
    on("blur", () => this.down.clear());
    on(PUPPET_CMD, (e) => this.command((e as CustomEvent<PuppetCmd>).detail));
  }

  /** The objects a tour visits (their floor footprints). */
  setObjects(objects: TourObject[]): void {
    this.tourObjects = objects;
    this.session.setObjects(objects.map((o) => o.footprint));
  }

  get enabled(): boolean {
    return this.session.enabled;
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
      this.stopRecording();
      setPuppetOn(c.on);
      this.down.clear();
    } else if (c.type === "replay") {
      this.stopRecording();
      this.session = new PuppetSession(this.sim, this.cfg, this.fps, c.performance.start);
      this.session.setObjects(this.tourObjects.map((o) => o.footprint));
      this.player = new PerformancePlayer(c.performance, this.session);
      this.playFrame = 0;
      setPuppetOn(true);
      return;
    } else if (c.type === "tour") {
      this.stopRecording();
      const s = this.session.puppet.state;
      const perf = planTour({
        seed: c.seed,
        objects: this.tourObjects,
        cfg: this.cfg,
        fps: this.fps,
        start: [s.x, s.y, s.heading],
        actionSeconds: (n) => this.sim.actionSeconds(n),
      });
      this.command({ type: "replay", performance: perf });
      return;
    } else if (c.type === "record") {
      if (c.on) this.startRecording();
      else this.stopRecording();
      return;
    } else if (this.recorder && this.enabled) {
      this.recorder.command(this.recordedFrames, c); // takes effect on the next frame's step
    }
    this.session.command(c);
  }

  private startRecording(): void {
    if (!this.enabled || this.recorder) return;
    const s = this.session.puppet.state;
    const [w, d] = this.cfg.size;
    this.recorder = new PerformanceRecorder(this.session.fps, [w, d], [s.x, s.y, s.heading]);
    this.recordedFrames = 0;
    for (const c of this.session.snapshot()) this.recorder.command(0, c); // limbs already posed
  }

  /** Ends a recording and hands the performance to whoever listens (the controls panel saves it). */
  private stopRecording(): void {
    if (!this.recorder) return;
    const perf: Performance = this.recorder.finish(this.recordedFrames);
    this.recorder = null;
    window.dispatchEvent(new CustomEvent(PERFORMANCE_EVENT, { detail: perf }));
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
  /** The latest frame sent, for the label of the frame being captured. */
  last: PuppetFrame | null = null;

  tick(): void {
    this.last = null;
    if (this.player) {
      const frame = this.player.step(this.playFrame++);
      if (this.playFrame >= this.player.frames) this.player = null; // finished: stays where it ended
      this.last = frame ?? null;
      if (frame) sendFrame(frame);
      return;
    }
    const input = this.input();
    const azimuth = viewAzimuth();
    this.recorder?.input(this.recordedFrames, input, azimuth);
    const frame = this.session.tick(input, azimuth);
    if (this.recorder && this.enabled) this.recordedFrames++;
    this.last = frame ?? null;
    if (frame) sendFrame(frame);
  }
}
