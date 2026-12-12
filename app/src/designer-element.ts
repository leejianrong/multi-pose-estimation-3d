/**
 * <posesim-designer>: the object designer (MP3D-35). Edits one sculpture's parameters with a live 3D
 * preview and its floor footprint. Prop: spec (an object of the layout, or null). Event: `change`,
 * detail = the designed fields only (seed, size, waves, amplitude, colour, material), sent when a
 * control is released; position and yaw belong to the room editor, so a stale copy here can never
 * move the object.
 * The shape depends only on seed, size, waves and amplitude, so the same spec always gives the
 * same sculpture (buildSculpture); colour and material only change how it looks.
 */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { MATERIALS, buildSculpture, type Material, type ObjectSpec } from "./objects";

const W = 380;
const H = 260;
const QUIET_MS = 1500;

export default class Designer extends HTMLElement {
  #canvas = document.createElement("canvas");
  #controlsBox = document.createElement("div");
  #note = document.createElement("div");
  #renderer?: THREE.WebGLRenderer;
  #scene = new THREE.Scene();
  #camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 50);
  #orbit?: OrbitControls;
  #stage = new THREE.Group();
  #raf = 0;
  #dirty = true;
  #spec: ObjectSpec | null = null;
  #lastEmit = 0;

  constructor() {
    super();
    const root = this.attachShadow({ mode: "open" });
    root.append(this.#note, this.#canvas, this.#controlsBox);
    this.#note.style.cssText = "font:13px system-ui,sans-serif;color:var(--muted,#667);margin-bottom:6px";
    this.#canvas.style.cssText = `width:${W}px;height:${H}px;display:block;border-radius:8px;background:#e6e8ec`;
    this.#controlsBox.style.cssText = "display:flex;gap:10px 14px;flex-wrap:wrap;margin-top:10px;font:13px system-ui,sans-serif";
    this.#camera.up.set(0, 0, 1);
    this.#scene.background = new THREE.Color(0xe6e8ec);
    this.#scene.add(this.#stage);
    this.#scene.add(new THREE.HemisphereLight(0xffffff, 0x778899, 0.6));
    const sun = new THREE.DirectionalLight(0xfff4e6, 1.6);
    sun.position.set(2, -3, 5);
    this.#scene.add(sun);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(2.2, 48), new THREE.MeshStandardMaterial({ color: 0xcfc9bd, roughness: 0.9 }));
    floor.position.z = -0.002;
    this.#scene.add(floor);
  }

  connectedCallback(): void {
    this.#renderer = new THREE.WebGLRenderer({ canvas: this.#canvas, antialias: true });
    this.#renderer.setSize(W, H, false);
    const pmrem = new THREE.PMREMGenerator(this.#renderer);
    this.#scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    this.#renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.#camera.position.set(2.4, -3.2, 1.9);
    this.#orbit = new OrbitControls(this.#camera, this.#canvas);
    this.#orbit.target.set(0, 0, 0.35);
    this.#orbit.addEventListener("change", () => (this.#dirty = true));
    const loop = () => {
      this.#orbit!.update();
      if (this.#dirty) {
        this.#dirty = false;
        this.#renderer!.render(this.#scene, this.#camera);
      }
      this.#raf = requestAnimationFrame(loop);
    };
    loop();
    this.#show();
  }

  disconnectedCallback(): void {
    cancelAnimationFrame(this.#raf);
    this.#orbit?.dispose();
    this.#renderer?.dispose();
  }

  set spec(v: ObjectSpec | null) {
    if (JSON.stringify(v) === JSON.stringify(this.#spec)) return;
    // The server echoes each edit back. While the user is still editing this object an older echo
    // would overwrite a newer local change, so for a moment the local state wins.
    if (v && this.#spec && v.id === this.#spec.id && Date.now() - this.#lastEmit < QUIET_MS) return;
    this.#spec = v ? structuredClone(v) : null;
    this.#show();
  }

  #show(): void {
    this.#stage.clear();
    this.#controlsBox.replaceChildren();
    const s = this.#spec;
    this.#canvas.style.display = s ? "block" : "none";
    if (!s) {
      this.#note.textContent = "Click an object in the editor to design it.";
      return;
    }
    this.#note.textContent = `Designing ${s.id}`;
    this.#rebuild();
    this.#buildControls(s);
  }

  /** Redraw the sculpture and footprint from the current spec (shown at the origin, yaw 0). */
  #rebuild(): void {
    const s = this.#spec;
    if (!s) return;
    for (const c of [...this.#stage.children]) {
      this.#stage.remove(c);
      (c as THREE.Mesh).geometry?.dispose();
    }
    const o = buildSculpture({ ...s, position: [0, 0], yaw_deg: 0 });
    this.#stage.add(o.mesh);
    const ring = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(o.footprint.map(([x, y]) => new THREE.Vector3(x, y, 0.01))),
      new THREE.LineBasicMaterial({ color: 0xe8b923 }),
    );
    this.#stage.add(ring);
    const xs = o.footprint.map((p) => p[0]);
    const ys = o.footprint.map((p) => p[1]);
    const fw = Math.max(...xs) - Math.min(...xs);
    const fd = Math.max(...ys) - Math.min(...ys);
    this.#note.textContent = `Designing ${s.id}: footprint ${fw.toFixed(2)} x ${fd.toFixed(2)} m (yellow line)`;
    this.#dirty = true;
  }

  #emit(): void {
    const { seed, size, waves, amplitude, color, material } = this.#spec!;
    this.#lastEmit = Date.now();
    this.dispatchEvent(new CustomEvent("change", { detail: { seed, size, waves, amplitude, color, material: material ?? "resin" }, bubbles: true, composed: true }));
  }

  #field(label: string, input: HTMLElement): HTMLLabelElement {
    const l = document.createElement("label");
    l.style.cssText = "display:flex;flex-direction:column;gap:2px;font-size:11px;color:#667";
    l.append(label, input);
    return l;
  }

  #number(key: "seed", min = 0, step = 1): HTMLInputElement {
    const i = document.createElement("input");
    i.type = "number";
    i.min = String(min);
    i.step = String(step);
    i.style.width = "72px";
    i.value = String(this.#spec![key]);
    i.addEventListener("change", () => {
      this.#spec![key] = Math.max(min, Math.round(Number(i.value) || 0));
      this.#rebuild();
      this.#emit();
    });
    return i;
  }

  #size(idx: number): HTMLInputElement {
    const i = document.createElement("input");
    i.type = "number";
    i.min = "0.3";
    i.max = "4";
    i.step = "0.1";
    i.style.width = "64px";
    i.value = String(this.#spec!.size[idx]);
    i.addEventListener("change", () => {
      const v = Math.min(4, Math.max(0.3, Number(i.value) || 1));
      i.value = String(v);
      const size = [...this.#spec!.size] as [number, number, number];
      size[idx] = v;
      this.#spec!.size = size;
      this.#rebuild();
      this.#emit();
    });
    return i;
  }

  #slider(key: "waves" | "amplitude", min: number, max: number, step: number): HTMLElement {
    const wrap = document.createElement("div");
    wrap.style.cssText = "display:flex;gap:6px;align-items:center";
    const r = document.createElement("input");
    r.type = "range";
    r.min = String(min);
    r.max = String(max);
    r.step = String(step);
    r.value = String(this.#spec![key]);
    const out = document.createElement("span");
    out.textContent = r.value;
    r.addEventListener("input", () => {
      this.#spec![key] = Number(r.value);
      out.textContent = r.value;
      this.#rebuild(); // live while dragging
    });
    r.addEventListener("change", () => this.#emit());
    wrap.append(r, out);
    return wrap;
  }

  #buildControls(s: ObjectSpec): void {
    const seed = this.#number("seed");
    const reroll = document.createElement("button");
    reroll.textContent = "new seed";
    reroll.addEventListener("click", () => {
      s.seed = Math.floor(Math.random() * 9999);
      seed.value = String(s.seed);
      this.#rebuild();
      this.#emit();
    });
    const colour = document.createElement("input");
    colour.type = "color";
    colour.value = s.color;
    colour.addEventListener("input", () => {
      s.color = colour.value;
      this.#rebuild();
    });
    colour.addEventListener("change", () => this.#emit());
    const material = document.createElement("select");
    for (const m of Object.keys(MATERIALS)) material.append(new Option(m, m, false, (s.material ?? "resin") === m));
    material.addEventListener("change", () => {
      s.material = material.value as Material;
      this.#rebuild();
      this.#emit();
    });
    const row = (...kids: HTMLElement[]) => {
      const d = document.createElement("div");
      d.style.cssText = "display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;width:100%";
      d.append(...kids);
      return d;
    };
    this.#controlsBox.append(
      row(this.#field("seed", seed), reroll, this.#field("colour", colour), this.#field("material", material)),
      row(this.#field("length (m)", this.#size(0)), this.#field("width (m)", this.#size(1)), this.#field("height (m)", this.#size(2))),
      row(this.#field("waves", this.#slider("waves", 0, 8, 1)), this.#field("amplitude", this.#slider("amplitude", 0, 0.4, 0.01))),
    );
  }
}
