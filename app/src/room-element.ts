/**
 * <posesim-room>: the 3D room view as a single-file web component, for indah's custom-component
 * seam (ADR-0039 there). Props arrive as properties: `objects` (sculpture specs) and `people`
 * (one 17-joint array per person, room frame, metres). Spike for MP3D-21: no avatar, no audio.
 */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { buildSculpture, type ObjectSpec } from "./objects";

const BONES: [number, number][] = [
  [5, 7], [7, 9], [6, 8], [8, 10], [5, 6], [11, 12], [5, 11], [6, 12], [11, 13], [13, 15], [12, 14], [14, 16],
  [0, 1], [0, 2], [1, 3], [2, 4], [0, 5], [0, 6],
];
type Joints = (number[] | null)[];

export default class RoomView extends HTMLElement {
  #canvas = document.createElement("canvas");
  #renderer?: THREE.WebGLRenderer;
  #scene = new THREE.Scene();
  #camera = new THREE.PerspectiveCamera(50, 1.4, 0.1, 60);
  #sculptures = new THREE.Group();
  #people = new THREE.Group();
  #controls?: OrbitControls;
  #raf = 0;
  #objects: ObjectSpec[] = [];

  constructor() {
    super();
    const root = this.attachShadow({ mode: "open" });
    this.#canvas.style.cssText = "width:100%;aspect-ratio:7/5;display:block;border-radius:8px;background:#1b2028";
    root.append(this.#canvas);
    this.#camera.up.set(0, 0, 1);
    this.#camera.position.set(0, -8.5, 6);
    this.#scene.add(new THREE.HemisphereLight(0xffffff, 0x667788, 1.4), this.#sculptures, this.#people);
    const sun = new THREE.DirectionalLight(0xffffff, 2);
    sun.position.set(3, -4, 6);
    this.#scene.add(sun);
    const grid = new THREE.GridHelper(8, 8, 0x445066, 0x2c3442);
    grid.rotation.x = Math.PI / 2; // GridHelper lies in XZ; the room floor is XY (Z up)
    this.#scene.add(grid);
  }

  connectedCallback(): void {
    this.#renderer = new THREE.WebGLRenderer({ canvas: this.#canvas, antialias: true });
    this.#controls = new OrbitControls(this.#camera, this.#canvas);
    this.#controls.target.set(0, 0, 1);
    const loop = () => {
      const w = this.#canvas.clientWidth;
      const h = this.#canvas.clientHeight;
      if (w && (this.#canvas.width !== w || this.#canvas.height !== h)) {
        this.#renderer!.setSize(w, h, false);
        this.#camera.aspect = w / h;
        this.#camera.updateProjectionMatrix();
      }
      this.#controls!.update();
      this.#renderer!.render(this.#scene, this.#camera);
      this.#raf = requestAnimationFrame(loop);
    };
    loop();
  }

  disconnectedCallback(): void {
    cancelAnimationFrame(this.#raf);
    this.#controls?.dispose();
    this.#renderer?.dispose();
  }

  set objects(specs: ObjectSpec[]) {
    this.#objects = specs ?? [];
    this.#sculptures.clear();
    for (const spec of this.#objects) this.#sculptures.add(buildSculpture(spec).mesh);
  }
  get objects(): ObjectSpec[] {
    return this.#objects;
  }

  set people(people: Joints[]) {
    this.#people.clear();
    for (const joints of people ?? []) {
      const pts: number[] = [];
      for (const [i, j] of BONES) {
        const p = joints[i];
        const q = joints[j];
        if (p && q) pts.push(p[0], p[1], p[2], q[0], q[1], q[2]);
      }
      const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      this.#people.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xd73027 })));
    }
  }
}
