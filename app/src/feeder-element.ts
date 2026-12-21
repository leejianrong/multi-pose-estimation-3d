/**
 * <posesim-feeder>: the simulation half of the demo as a web component for indah's custom
 * component seam. It renders the three virtual cameras, sends their JPEGs to the camera nodes,
 * and reports each frame's MPJPE to fusion. It draws nothing visible except a one-line caption.
 * Sound is a separate module (`<posesim-sound>`): Tone.js would push this one over indah's 1 MB limit. It must stay in a visible tab: browsers slow background tabs down.
 *
 * Props: config (room.json), calibs (calibration/*.json), objects (sculpture specs), host,
 * repoBase (URL prefix that serves `assets/`), fps, render (config/render.json), quality (a level name).
 */
import { Streamer } from "./streamer";
import { buildSculpture, type ObjectSpec } from "./objects";
import { mpjpe } from "./metrics";
import { resolveLevel, type RenderConfig } from "./render";
import { frameLabel } from "./labels";
import { PuppetDriver } from "./puppet-driver";
import { sendLabel } from "./puppet-bus";
import { Sim } from "./sim";
import { readSession, type Session } from "./session";
import { ProximityMixer, pulseIntensity } from "./sound-mix";
import { nearestDistances, pelvisXY } from "./proximity";
import type { Calibration, GtSkeleton, RoomConfig, Skeleton3D } from "./types";
import type * as THREE from "three";

function reconnecting(url: string, onMsg?: (data: string) => void): { send(m: unknown): void } {
  let ws: WebSocket;
  const open = () => {
    ws = new WebSocket(url);
    if (onMsg) ws.onmessage = (e) => onMsg(e.data as string);
    ws.onclose = () => setTimeout(open, 1000);
  };
  open();
  return {
    send(m) {
      if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(m));
    },
  };
}

export default class Feeder extends HTMLElement {
  #caption = document.createElement("div");
  #cfg?: RoomConfig;
  #calibs: Calibration[] = [];
  #specs: ObjectSpec[] = [];
  #host = "127.0.0.1";
  #repoBase = "/repo";
  #fps = 10;
  #render?: RenderConfig;
  #quality: string | null = null;
  #session?: Partial<Session>;
  #started = false;
  #timer = 0;
  #pulseRaf = 0;
  #stopPuppet = () => {};

  constructor() {
    super();
    this.#caption.style.cssText = "font:12px ui-monospace,monospace;color:var(--muted,#666);padding:4px 0";
    this.attachShadow({ mode: "open" }).append(this.#caption);
    this.#caption.textContent = "simulation: waiting for config";
  }

  set config(v: RoomConfig) {
    this.#cfg = v;
    this.#maybeStart();
  }
  set calibs(v: Calibration[]) {
    this.#calibs = v ?? [];
    this.#maybeStart();
  }
  set objects(v: ObjectSpec[]) {
    this.#specs = v ?? [];
    this.#maybeStart();
  }
  set host(v: string) {
    this.#host = v;
  }
  set repoBase(v: string) {
    this.#repoBase = v;
  }
  set render(v: RenderConfig) {
    this.#render = v;
    this.#maybeStart();
  }
  set quality(v: string | null) {
    this.#quality = v;
  }
  set session(v: Partial<Session>) {
    this.#session = v;
  }
  set fps(v: number) {
    this.#fps = v;
  }

  connectedCallback(): void {
    this.#maybeStart();
  }

  disconnectedCallback(): void {
    clearInterval(this.#timer);
    cancelAnimationFrame(this.#pulseRaf);
    this.#stopPuppet();
  }

  #maybeStart(): void {
    if (this.#started || !this.isConnected || !this.#cfg || !this.#render || !this.#calibs.length || !this.#specs.length) return;
    this.#started = true;
    // props arrive one after another in the same tick: start once all of them have been set
    void Promise.resolve().then(() => this.#run(this.#cfg!, this.#calibs, this.#specs)).catch((e) => (this.#caption.textContent = `simulation failed: ${e}`));
  }

  async #run(cfg: RoomConfig, calibs: Calibration[], specs: ObjectSpec[]): Promise<void> {
    const sim = new Sim(cfg, resolveLevel(this.#render!, this.#quality));
    const sculptures = specs.map(buildSculpture);
    for (const o of sculptures) sim.addSculpture(o);
    const url = (p: string) => `${this.#repoBase}/${p}`;
    this.#caption.textContent = "simulation: loading avatar";
    await sim.loadRoom(url);
    const session = readSession(this.#session, location.search);
    await sim.load(url(cfg.avatar.path), url(cfg.avatar.animation_path), cfg.avatar.clip, session.people, session.seed, session.layout, session.characters, url(cfg.avatar.female_path));

    const puppet = new PuppetDriver(sim, cfg, this.#fps);
    puppet.setObjects(sculptures.map((o) => ({ id: o.spec.id, footprint: o.footprint })));
    this.#stopPuppet = () => puppet.close();
    const streamer = new Streamer(calibs, cfg.services.nodes, this.#host);
    // Gains only drive the sculptures' pulse, which the cameras see; the tones are in <posesim-sound>.
    const mixer = new ProximityMixer(
      sculptures.map((o) => ({ id: o.spec.id, x: o.spec.position[0], voice: { setGain() {}, setPan() {} } })),
      cfg.size[0] / 2,
    );
    const gains: Record<string, number> = {};
    const gtByFrame = new Map<number, GtSkeleton>();
    const errors: number[] = [];
    const footprints = sculptures.map((o) => ({ id: o.spec.id, footprint: o.footprint }));
    let skeletons = 0;
    const accuracy = reconnecting(`ws://${this.#host}:${cfg.services.fusion}/accuracy`);
    reconnecting(`ws://${this.#host}:${cfg.services.fusion}`, (data) => {
      const m = JSON.parse(data) as Skeleton3D;
      skeletons++;
      for (const person of m.people) {
        if (!pelvisXY(person.joints)) continue;
        const gt = gtByFrame.get(m.frame_id);
        const e = gt ? mpjpe(gt, person.joints) : null;
        if (e !== null) {
          errors.push(e);
          accuracy.send({ frame_id: m.frame_id, mpjpe_mm: e * 1000 });
        }
      }
      Object.assign(gains, mixer.update(nearestDistances(m.people, footprints)));
    });

    // The sculptures pulse with proximity, and the cameras see it.
    const pulse = () => {
      const t = performance.now() / 1000;
      for (const o of sculptures) {
        const mat = o.mesh.material as THREE.MeshPhysicalMaterial;
        mat.emissive.set(o.spec.color);
        mat.emissiveIntensity = pulseIntensity(gains[o.spec.id] ?? 0, t);
      }
      this.#pulseRaf = requestAnimationFrame(pulse);
    };
    pulse();

    let frameId = 0;
    let busy = false;
    this.#timer = window.setInterval(async () => {
      if (busy || !streamer.connected) return;
      busy = true;
      const t = frameId / this.#fps; // sim clock: deterministic regardless of wall pacing
      puppet.tick();
      sendLabel({ frame: frameId, t, activity: frameLabel(puppet.last).activity });
      if (!puppet.enabled) sim.update(t);
      gtByFrame.set(frameId, sim.groundTruth());
      gtByFrame.delete(frameId - 300);
      const bitmaps = await streamer.capture(sim.scene, frameId, t);
      for (const bm of bitmaps.values()) bm.close();
      frameId++;
      busy = false;
      this.#caption.textContent = `simulation: frame ${frameId}, ${skeletons} fused`;
    }, 1000 / this.#fps);
  }
}
