/**
 * Record and replay what a person did to the controlled figure (MP3D-42). Only changes are kept:
 * the keys held, the view heading and each command, tagged with the frame they happened on. A replay
 * feeds them back into a PuppetSession frame by frame, so it reproduces the same figure, poses and
 * ground truth every time, on any machine, whatever the rendering speed.
 */
import type { PuppetCmd } from "./puppet-bus";
import type { PuppetInput } from "./puppet";
import type { PuppetFrame } from "./puppet-bus";
import type { PuppetSession } from "./puppet-session";

export type PerformanceEvent =
  | { frame: number; keys: [number, number] } // [forward, right] from this frame on
  | { frame: number; azimuth: number }
  | { frame: number; cmd: PuppetCmd };

export interface Performance {
  version: 1;
  fps: number;
  room: [number, number];
  start: [number, number, number]; // x, y, heading
  frames: number;
  events: PerformanceEvent[];
}

export class PerformanceRecorder {
  private events: PerformanceEvent[] = [];
  private keys: [number, number] | null = null;
  private azimuth: number | null = null;

  constructor(
    private fps: number,
    private room: [number, number],
    private start: [number, number, number],
  ) {}

  /** A command that takes effect at `frame`, before that frame's step. */
  command(frame: number, cmd: PuppetCmd): void {
    this.events.push({ frame, cmd });
  }

  /** The inputs for `frame`; stored only when they differ from the frame before. */
  input(frame: number, input: PuppetInput, azimuth: number): void {
    if (!this.keys || this.keys[0] !== input.forward || this.keys[1] !== input.right) {
      this.keys = [input.forward, input.right];
      this.events.push({ frame, keys: [input.forward, input.right] });
    }
    if (this.azimuth !== azimuth) {
      this.azimuth = azimuth;
      this.events.push({ frame, azimuth });
    }
  }

  finish(frames: number): Performance {
    return { version: 1, fps: this.fps, room: this.room, start: this.start, frames, events: this.events };
  }
}

export function parsePerformance(data: unknown): Performance {
  const p = data as Partial<Performance> | null;
  if (!p || p.version !== 1) throw new Error(`performance version ${p?.version}, expected 1`);
  if (!Array.isArray(p.events)) throw new Error("performance events must be a list");
  if (!(p.fps! > 0) || !(p.frames! >= 0) || p.start?.length !== 3) throw new Error("performance is missing fps, frames or start");
  return p as Performance;
}

export class PerformancePlayer {
  private next = 0;
  private input: PuppetInput = { forward: 0, right: 0 };
  private azimuth = Math.PI / 2;

  constructor(
    private perf: Performance,
    private session: PuppetSession,
  ) {
    if (perf.fps !== session.fps) throw new Error(`performance was recorded at ${perf.fps} fps`);
    session.command({ type: "enable", on: true });
  }

  get frames(): number {
    return this.perf.frames;
  }

  /** Apply the events of `frame` and advance the figure one frame. */
  step(frame: number): PuppetFrame | null {
    while (this.next < this.perf.events.length && this.perf.events[this.next].frame <= frame) {
      const e = this.perf.events[this.next++];
      if ("keys" in e) this.input = { forward: e.keys[0], right: e.keys[1] };
      else if ("azimuth" in e) this.azimuth = e.azimuth;
      else this.session.command(e.cmd);
    }
    return this.session.tick(this.input, this.azimuth);
  }
}
