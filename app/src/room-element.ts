/**
 * <posesim-room>: the 3D room view as a single-file web component, for indah's custom-component
 * seam (ADR-0039 there). It reuses `Sim` for the room, the avatar and its animation, so it looks
 * like the sim page's dashboard view. Props arrive as properties:
 *   config    room.json (geometry, avatar)       objects  sculpture specs
 *   people    one 17-joint array per fused person (room frame, metres)
 *   t         sim time in seconds, which drives the avatar's walk
 *   repoBase  URL prefix that serves the repo's `assets/` folder (same origin)
 */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { prepareRender } from "./lighting";
import { buildSculpture, type ObjectSpec } from "./objects";
import { resolveLevel, type RenderConfig } from "./render";
import { Sim } from "./sim";
import type { RoomConfig } from "./types";

const BONES: [number, number][] = [
  [5, 7], [7, 9], [6, 8], [8, 10], [5, 6], [11, 12], [5, 11], [6, 12], [11, 13], [13, 15], [12, 14], [14, 16],
  [0, 1], [0, 2], [1, 3], [2, 4], [0, 5], [0, 6],
];
type Joints = (number[] | null)[];

export default class RoomView extends HTMLElement {
  #canvas = document.createElement("canvas");
  #status = document.createElement("div");
  #renderer?: THREE.WebGLRenderer;
  #camera = new THREE.PerspectiveCamera(50, 1.4, 0.1, 60);
  #controls?: OrbitControls;
  #raf = 0;
  #dirty = true; // render only when something changed: a continuous 60 FPS loop would starve the feeder
  #sim?: Sim;
  #config?: RoomConfig;
  #repoBase = "/repo";
  #render?: RenderConfig;
  #quality: string | null = null;
  #objects: ObjectSpec[] = [];
  #people: Joints[] = [];
  #t = 0;
  #loading = true;
  #sculptures = new THREE.Group();
  #skeletons = new THREE.Group();

  constructor() {
    super();
    const root = this.attachShadow({ mode: "open" });
    this.#canvas.style.cssText = "width:100%;aspect-ratio:7/5;display:block;border-radius:8px;background:#d9dde3";
    this.#status.style.cssText = "font:12px ui-monospace,monospace;color:var(--muted,#666);min-height:1.2em";
    root.append(this.#canvas, this.#status);
    this.#camera.up.set(0, 0, 1);
    this.#camera.position.set(0, -8.5, 6);
    this.#camera.layers.enable(1); // dashboard-only overlays such as the room outline
  }

  connectedCallback(): void {
    this.#renderer = new THREE.WebGLRenderer({ canvas: this.#canvas, antialias: true });
    this.#controls = new OrbitControls(this.#camera, this.#canvas);
    this.#controls.target.set(0, 0, 1);
    this.#controls.addEventListener("change", () => (this.#dirty = true));
    const loop = () => {
      const w = this.#canvas.clientWidth;
      const h = this.#canvas.clientHeight;
      if (w && (this.#canvas.width !== w || this.#canvas.height !== h)) {
        this.#renderer!.setSize(w, h, false);
        this.#camera.aspect = w / h;
        this.#camera.updateProjectionMatrix();
        this.#dirty = true;
      }
      this.#controls!.update();
      if (this.#sim && this.#dirty) {
        this.#dirty = false;
        prepareRender(this.#renderer!, this.#sim.scene);
        this.#renderer!.render(this.#sim.scene, this.#camera);
      }
      this.#raf = requestAnimationFrame(loop);
    };
    loop();
  }

  disconnectedCallback(): void {
    cancelAnimationFrame(this.#raf);
    this.#controls?.dispose();
    this.#renderer?.dispose();
  }

  set repoBase(v: string) {
    this.#repoBase = v;
  }

  set render(v: RenderConfig) {
    this.#render = v;
    if (this.#configPending) this.config = this.#configPending;
  }
  set quality(v: string | null) {
    this.#quality = v;
  }
  #configPending?: RoomConfig;

  set config(cfg: RoomConfig) {
    if (!this.#render) {
      this.#configPending = cfg; // wait for the render levels
      return;
    }
    if (!cfg || cfg === this.#config) return;
    this.#config = cfg;
    const sim = new Sim(cfg, resolveLevel(this.#render, this.#quality));
    sim.scene.add(this.#sculptures, this.#skeletons);
    this.#sim = sim;
    this.#rebuildObjects(); // the shadows need the level, so objects set earlier are built again
    this.#dirty = true;
    this.#status.textContent = "loading avatar...";
    const url = (p: string) => `${this.#repoBase}/${p}`;
    void sim.loadRoom(url).then(() => (this.#dirty = true));
    sim
      .load(url(cfg.avatar.path), url(cfg.avatar.animation_path), cfg.avatar.clip)
      .then(() => {
        this.#loading = false;
        sim.update(this.#t);
        this.#dirty = true;
        this.#caption();
      })
      .catch((e) => (this.#status.textContent = `avatar failed: ${e}`));
  }

  set objects(specs: ObjectSpec[]) {
    this.#objects = specs ?? [];
    this.#rebuildObjects();
  }

  #rebuildObjects(): void {
    this.#sculptures.clear();
    this.#dirty = true;
    for (const spec of this.#objects) {
      const o = buildSculpture(spec);
      this.#sculptures.add(o.mesh);
      const shadow = this.#sim?.sculptureShadow(o.footprint);
      if (shadow) this.#sculptures.add(shadow);
    }
  }

  set t(t: number) {
    this.#t = t;
    this.#sim?.update(t);
    this.#dirty = true;
    this.#caption();
  }

  #caption(): void {
    if (this.#loading) return;
    this.#status.textContent = `t = ${this.#t.toFixed(1)} s, ${this.#people.length} person(s) in 3D`;
  }

  set people(people: Joints[]) {
    this.#people = people ?? [];
    this.#dirty = true;
    this.#caption();
    this.#skeletons.clear();
    for (const joints of this.#people) {
      const pts: number[] = [];
      for (const [i, j] of BONES) {
        const p = joints[i];
        const q = joints[j];
        if (p && q) pts.push(p[0], p[1], p[2], q[0], q[1], q[2]);
      }
      const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      const lines = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xd73027, depthTest: false }));
      lines.renderOrder = 10;
      lines.frustumCulled = false;
      this.#skeletons.add(lines);
    }
  }
}
