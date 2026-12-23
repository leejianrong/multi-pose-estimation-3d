/**
 * <posesim-room>: the 3D room view as a single-file web component, for indah's custom-component
 * seam (ADR-0039 there). It reuses `Sim` for the room, the avatar and its animation, so it looks
 * like the sim page's dashboard view. Props arrive as properties:
 *   config    room.json (geometry, avatar)       objects  sculpture specs
 *   people    one 17-joint array per fused person (room frame, metres)
 *   trackIds  the track id of each person, same order: sets the colour of their skeleton (set before people)
 *   t         sim time in seconds, which drives the avatar's walk
 *   repoBase  URL prefix that serves the repo's `assets/` folder (same origin)
 */
import { trackColorNumber } from "./track-color";
import { readSession, type Session } from "./session";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { prepareRender } from "./lighting";
import { buildSculpture, type ObjectSpec } from "./objects";
import { resolveLevel, type RenderConfig } from "./render";
import { PUPPET_FRAME, sendCmd, setViewAzimuth, puppetOn, type PuppetFrame } from "./puppet-bus";
import { Sim } from "./sim";
import type { RoomConfig } from "./types";

const BONES: [number, number][] = [
  [5, 7], [7, 9], [6, 8], [8, 10], [5, 6], [11, 12], [5, 11], [6, 12], [11, 13], [13, 15], [12, 14], [14, 16],
  [0, 1], [0, 2], [1, 3], [2, 4], [0, 5], [0, 6],
];
type Joints = (number[] | null)[];
const FOLLOW_BACK_M = 3.2; // where the follow camera starts: behind and above the figure
const FOLLOW_UP_M = 1.8;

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
    const fill = document.createElement("style");
    fill.textContent = ":host([fill]){display:block;height:100%}:host([fill]) canvas{aspect-ratio:auto;height:100%;border-radius:0}:host([fill]) div{display:none}";
    root.append(fill, this.#canvas, this.#status);
    this.#camera.up.set(0, 0, 1);
    this.#camera.position.set(0, -8.5, 6);
    this.#camera.layers.enable(1); // dashboard-only overlays such as the room outline
    this.#camera.layers.enable(2); // walls: drawn here, from inside only (Sim.dressForDisplay)
  }

  connectedCallback(): void {
    this.#renderer = new THREE.WebGLRenderer({ canvas: this.#canvas, antialias: true });
    this.#controls = new OrbitControls(this.#camera, this.#canvas);
    this.#controls.target.set(0, 0, 1);
    this.#controls.addEventListener("change", () => {
      this.#dirty = true;
      this.#publishAzimuth();
    });
    this.#publishAzimuth();
    window.addEventListener(PUPPET_FRAME, this.#onPuppet);
    this.#canvas.addEventListener("pointerdown", this.#clickDown);
    this.#canvas.addEventListener("pointerup", this.#clickUp);
    const loop = () => {
      const w = this.#canvas.clientWidth;
      const h = this.#canvas.clientHeight;
      if (w && (this.#canvas.width !== w || this.#canvas.height !== h)) {
        this.#renderer!.setSize(w, h, false);
        this.#camera.aspect = w / h;
        this.#camera.updateProjectionMatrix();
        this.#dirty = true;
      }
      this.#follow();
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
    window.removeEventListener(PUPPET_FRAME, this.#onPuppet);
    this.#canvas.removeEventListener("pointerdown", this.#clickDown);
    this.#canvas.removeEventListener("pointerup", this.#clickUp);
    this.#controls?.dispose();
    this.#renderer?.dispose();
  }

  #view: "orbit" | "top" | "follow" = "orbit";
  #saved?: { pos: THREE.Vector3; target: THREE.Vector3 };

  /** "orbit" is the free view; "top" looks straight down on the whole room. */
  set view(v: "orbit" | "top" | "follow") {
    if (v === this.#view || !this.#controls) return;
    if (this.#view === "orbit" && v !== "orbit") {
      this.#saved = { pos: this.#camera.position.clone(), target: this.#controls.target.clone() };
    }
    if (v === "follow") {
      const me = this.#sim?.figures[0]?.avatar.position;
      const at = me ? new THREE.Vector3(me.x, me.y, 1) : new THREE.Vector3(0, 0, 1);
      this.#controls.target.copy(at);
      this.#camera.position.set(at.x, at.y - FOLLOW_BACK_M, at.z + FOLLOW_UP_M);
    } else if (v === "top") {
      const [w, d] = this.#config?.size ?? [8, 6];
      const half = Math.tan((this.#camera.fov * Math.PI) / 360);
      const height = 1.1 * Math.max(d / 2 / half, w / 2 / (half * this.#camera.aspect));
      this.#controls.target.set(0, 0, 0);
      this.#camera.position.set(0, -0.01, height); // a hair off vertical keeps "up" defined
    } else if (this.#saved) {
      this.#camera.position.copy(this.#saved.pos);
      this.#controls.target.copy(this.#saved.target);
    }
    this.#view = v;
    this.#controls.update();
    this.#dirty = true;
    this.#publishAzimuth();
  }

  /** Where each figure stands (room frame, metres), in figure order; figure 0 is the one you drive. */
  figurePositions(): { x: number; y: number }[] {
    return (this.#sim?.figures ?? []).map((f) => ({ x: f.avatar.position.x, y: f.avatar.position.y }));
  }

  /** Follow mode: carry the camera along with person 1, keeping whatever angle the user orbited to. */
  #follow(): void {
    const me = this.#sim?.figures[0]?.avatar.position;
    if (this.#view !== "follow" || !me || !this.#controls) return;
    const dx = me.x - this.#controls.target.x;
    const dy = me.y - this.#controls.target.y;
    if (Math.abs(dx) + Math.abs(dy) < 1e-4) return;
    this.#controls.target.x += dx;
    this.#controls.target.y += dy;
    this.#camera.position.x += dx;
    this.#camera.position.y += dy;
    this.#dirty = true;
  }

  /** The world angle this view looks along, so the puppet's keys are relative to it. */
  #publishAzimuth(): void {
    const d = new THREE.Vector3();
    this.#camera.getWorldDirection(d);
    setViewAzimuth(Math.atan2(d.y, d.x));
  }

  #onPuppet = (e: Event): void => {
    const f = (e as CustomEvent<PuppetFrame>).detail;
    if (!this.#sim) return;
    if (f.enabled) this.#sim.updatePuppet(f.state, f.dt, f.action, f.limbs);
    else this.#sim.clearPuppet();
    this.#showTarget(f.enabled ? f.target : null);
    this.#dirty = true;
  };

  #marker?: THREE.Mesh;
  #showTarget(t: [number, number] | null): void {
    if (!this.#sim) return;
    if (!this.#marker) {
      this.#marker = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.17, 24), new THREE.MeshBasicMaterial({ color: 0x2f6f8f }));
      this.#marker.layers.set(1); // dashboard only: the sensor cameras must not see it
      this.#marker.position.z = 0.01;
      this.#sim.scene.add(this.#marker);
    }
    this.#marker.visible = !!t;
    if (t) this.#marker.position.set(t[0], t[1], 0.01);
  }

  // A click that did not drag walks the figure there; a drag orbits the view.
  #downAt: [number, number] | null = null;
  #clickDown = (e: PointerEvent): void => void (this.#downAt = [e.clientX, e.clientY]);
  #clickUp = (e: PointerEvent): void => {
    const d = this.#downAt;
    this.#downAt = null;
    if (!d || !puppetOn() || !this.#sim || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 4) return;
    const r = this.#canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, this.#camera);
    const hit = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), new THREE.Vector3());
    if (hit) sendCmd({ type: "walkTo", x: hit.x, y: hit.y });
  };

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
  #session?: Partial<Session>;
  set session(v: Partial<Session>) {
    this.#session = v;
  }
  #configPending?: RoomConfig;

  set config(cfg: RoomConfig) {
    if (!this.#render) {
      this.#configPending = cfg; // wait for the render levels
      return;
    }
    if (!cfg || cfg === this.#config) return;
    this.#config = cfg;
    // props arrive one after another in the same tick: build once all of them have been set
    queueMicrotask(() => this.#build(cfg));
  }

  #build(cfg: RoomConfig): void {
    const sim = new Sim(cfg, resolveLevel(this.#render!, this.#quality));
    sim.scene.add(this.#sculptures, this.#skeletons);
    this.#sim = sim;
    this.#rebuildObjects(); // the shadows need the level, so objects set earlier are built again
    this.#dirty = true;
    this.#status.textContent = "loading avatar...";
    const url = (p: string) => `${this.#repoBase}/${p}`;
    const session = readSession(this.#session, location.search);
    void sim.loadRoom(url).then(() => {
      sim.dressForDisplay(); // after the textures, which set the floor's roughness
      this.#dirty = true;
    });
    sim
      .load(url(cfg.avatar.path), url(cfg.avatar.animation_path), cfg.avatar.clip, session.people, session.seed, session.layout, session.characters, url(cfg.avatar.female_path))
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
    this.#status.textContent = `t = ${this.#t.toFixed(1)} s, ${this.#people.length} person(s) in 3D` + (this.#ids.length ? ` (ids ${this.#ids.join(", ")})` : "");
  }

  #ids: number[] = [];
  /** Track ids of `people`, in the same order: each person is drawn in their own colour. */
  set trackIds(ids: number[]) {
    this.#ids = ids ?? [];
  }

  set people(people: Joints[]) {
    this.#people = people ?? [];
    this.#dirty = true;
    this.#caption();
    this.#skeletons.clear();
    this.#people.forEach((joints, k) => {
      const pts: number[] = [];
      for (const [i, j] of BONES) {
        const p = joints[i];
        const q = joints[j];
        if (p && q) pts.push(p[0], p[1], p[2], q[0], q[1], q[2]);
      }
      const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      const lines = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: this.#ids[k] === undefined ? 0xd73027 : trackColorNumber(this.#ids[k]), depthTest: false }));
      lines.renderOrder = 10;
      lines.frustumCulled = false;
      this.#skeletons.add(lines);
    });
  }
}
