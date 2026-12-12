/**
 * <posesim-preview>: the setup screen's 3D preview (MP3D-34). Shows a design as the sim will
 * render it: room, sculptures, an avatar for scale, speakers, and each camera's view frustum, with
 * small thumbnails of what each camera sees. Props: layout (a design), config (room.json, for the
 * avatar, lighting and surfaces), render (render.json), quality, repoBase. It follows layout changes.
 */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { cameraFromLayout } from "./layout-camera";
import { prepareRender } from "./lighting";
import { buildSculpture } from "./objects";
import { resolveLevel, type RenderConfig } from "./render";
import { Sim } from "./sim";
import type { Layout, LayoutCamera, RoomConfig } from "./types";

const THUMB_W = 224;
const THUMB_H = 168;
const FRUSTUM_COLOR = 0x2f6f8f;

export default class Preview extends HTMLElement {
  #canvas = document.createElement("canvas");
  #thumbs = document.createElement("div");
  #status = document.createElement("div");
  #renderer?: THREE.WebGLRenderer;
  #thumbRenderer?: THREE.WebGLRenderer; // its own GL context: the main one keeps its viewport
  #camera = new THREE.PerspectiveCamera(50, 1.4, 0.1, 80);
  #controls?: OrbitControls;
  #raf = 0;
  #dirty = true;
  #thumbsDirty = false;
  #thumbTimer = 0;
  #sim?: Sim;
  #config?: RoomConfig;
  #render?: RenderConfig;
  #quality: string | null = null;
  #repoBase = "/repo";
  #layout?: Layout;
  #simSize = "";
  #objects = new THREE.Group();
  #overlay = new THREE.Group(); // frustums and speakers: layer 1, so no camera image ever contains them
  #thumbCanvases = new Map<string, HTMLCanvasElement>();

  constructor() {
    super();
    const root = this.attachShadow({ mode: "open" });
    this.#canvas.style.cssText = "width:100%;aspect-ratio:7/5;display:block;border-radius:8px;background:#d9dde3";
    this.#thumbs.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;margin:8px 0";
    this.#status.style.cssText = "font:12px ui-monospace,monospace;color:var(--muted,#666);min-height:1.2em";
    root.append(this.#canvas, this.#thumbs, this.#status);
    this.#camera.up.set(0, 0, 1);
    this.#camera.position.set(0, -9, 6.5);
    this.#camera.layers.enable(1);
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
      if (this.#sim && this.#thumbsDirty) {
        this.#thumbsDirty = false;
        this.#renderThumbs();
      }
      this.#raf = requestAnimationFrame(loop);
    };
    loop();
  }

  disconnectedCallback(): void {
    cancelAnimationFrame(this.#raf);
    clearTimeout(this.#thumbTimer);
    this.#controls?.dispose();
    this.#renderer?.dispose();
    this.#thumbRenderer?.dispose();
  }

  set repoBase(v: string) {
    this.#repoBase = v;
  }
  set quality(v: string | null) {
    this.#quality = v;
  }
  set render(v: RenderConfig) {
    this.#render = v;
    this.#update();
  }
  set config(v: RoomConfig) {
    this.#config = v;
    this.#update();
  }
  set layout(v: Layout) {
    this.#layout = v;
    this.#update();
  }

  #update(): void {
    const l = this.#layout;
    if (!l || !this.#config || !this.#render) return;
    const size = l.room.size.join("x");
    if (size !== this.#simSize) this.#rebuildRoom(l);
    this.#rebuildObjects(l);
    this.#rebuildOverlay(l);
    this.#dirty = true;
    // the thumbnails cost a render per camera: wait for the edits to settle
    clearTimeout(this.#thumbTimer);
    this.#thumbTimer = window.setTimeout(() => (this.#thumbsDirty = true), 350);
    this.#status.textContent = `${l.cameras.length} cameras, ${l.objects.length} objects, ${l.speakers.length} speakers`;
  }

  #rebuildRoom(l: Layout): void {
    this.#simSize = l.room.size.join("x");
    const cfg: RoomConfig = { ...this.#config!, size: l.room.size };
    const sim = new Sim(cfg, resolveLevel(this.#render!, this.#quality));
    sim.scene.add(this.#objects, this.#overlay);
    this.#sim = sim;
    const url = (p: string) => `${this.#repoBase}/${p}`;
    void sim.loadRoom(url).then(() => {
      this.#dirty = true;
      this.#thumbsDirty = true;
    });
    sim
      .load(url(cfg.avatar.path), url(cfg.avatar.animation_path), cfg.avatar.clip)
      .then(() => {
        sim.update(0.5); // a person standing in the room, for scale
        this.#dirty = true;
        this.#thumbsDirty = true;
      })
      .catch((e) => (this.#status.textContent = `avatar failed: ${e}`));
    const [w, d] = l.room.size;
    this.#controls?.target.set(0, 0, 1);
    this.#camera.position.set(0, -Math.max(w, d) * 1.1, Math.max(w, d) * 0.8);
  }

  #rebuildObjects(l: Layout): void {
    this.#objects.clear();
    for (const spec of l.objects) {
      const o = buildSculpture(spec);
      this.#objects.add(o.mesh);
      const shadow = this.#sim?.sculptureShadow(o.footprint);
      if (shadow) this.#objects.add(shadow);
    }
  }

  #rebuildOverlay(l: Layout): void {
    this.#overlay.clear();
    const add = (o: THREE.Object3D) => {
      o.traverse((n) => n.layers.set(1));
      this.#overlay.add(o);
    };
    for (const c of l.cameras) {
      const cam = cameraFromLayout(c, l.image);
      cam.far = Math.max(1, Math.hypot(c.target[0] - c.position[0], c.target[1] - c.position[1], c.target[2] - c.position[2])); // ends at the aim point
      cam.updateProjectionMatrix();
      const helper = new THREE.CameraHelper(cam);
      helper.setColors(new THREE.Color(FRUSTUM_COLOR), new THREE.Color(FRUSTUM_COLOR), new THREE.Color(0xe8b923), new THREE.Color(0x889aa8), new THREE.Color(0x889aa8));
      add(helper);
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.14), new THREE.MeshBasicMaterial({ color: FRUSTUM_COLOR }));
      body.position.set(...c.position);
      body.quaternion.copy(cam.quaternion);
      add(body);
    }
    for (const s of l.speakers) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.3, 16), new THREE.MeshBasicMaterial({ color: s.channel === "left" ? 0x6b8f4e : 0xb0583a }));
      cone.rotation.x = -Math.PI / 2;
      cone.position.set(...s.position);
      add(cone);
    }
  }

  #renderThumbs(): void {
    const l = this.#layout;
    if (!l || !this.#sim) return;
    this.#thumbRenderer ??= new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    const r = this.#thumbRenderer;
    r.setSize(THUMB_W, THUMB_H, false);
    prepareRender(r, this.#sim.scene);
    const ids = new Set(l.cameras.map((c) => c.id));
    for (const [id, cv] of this.#thumbCanvases) {
      if (!ids.has(id)) {
        cv.parentElement?.remove();
        this.#thumbCanvases.delete(id);
      }
    }
    for (const c of l.cameras) this.#drawThumb(r, c, l);
  }

  #drawThumb(r: THREE.WebGLRenderer, c: LayoutCamera, l: Layout): void {
    let cv = this.#thumbCanvases.get(c.id);
    if (!cv) {
      cv = document.createElement("canvas");
      cv.width = THUMB_W;
      cv.height = THUMB_H;
      cv.style.cssText = "display:block;border-radius:4px";
      const wrap = document.createElement("figure");
      wrap.style.cssText = "margin:0;font:11px system-ui,sans-serif;color:var(--muted,#667)";
      const cap = document.createElement("figcaption");
      cap.textContent = c.id;
      wrap.append(cv, cap);
      this.#thumbs.append(wrap);
      this.#thumbCanvases.set(c.id, cv);
    }
    const cam = cameraFromLayout(c, l.image); // layers 0 and 2 only: what the pipeline would see
    r.render(this.#sim!.scene, cam);
    cv.getContext("2d")!.drawImage(r.domElement, 0, 0, THUMB_W, THUMB_H);
  }
}
