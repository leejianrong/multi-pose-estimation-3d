/**
 * <posesim-editor>: the setup screen's top-down room editor (MP3D-33) for indah's custom-component seam.
 *
 * Props: layout (a design, docs/layout.md), coverage (python/posesim/coverage.py report or null),
 * errors (strings to show). Events: `change`, detail = the edited layout, sent when a drag ends or a
 * field is committed; `select`, detail = {kind, id} of the clicked element (null when none). Python validates it and sends the layout back as the source of truth.
 * Edits are clamped by layout-edit.ts, so a drag can never produce a layout Python would reject.
 */
import { addElement, moveElement, removeElement, resizeRoom, updateElement } from "./layout-edit";
import type { ElementKind, Layout, LayoutCamera, LayoutObject, LayoutSpeaker } from "./types";

interface Coverage {
  step_m: number;
  xs: number[];
  ys: number[];
  counts: number[][];
  evaluated: boolean[][];
}
type Sel = { kind: ElementKind; id: string } | null;
const NS = "http://www.w3.org/2000/svg";
const PX_PER_M = 80;
const PAD = 28;
const KIND_COLOR: Record<ElementKind, string> = { camera: "#2f6f8f", object: "#b0583a", speaker: "#6b8f4e" };

function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, parent?: Element): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  parent?.append(e);
  return e;
}

export default class Editor extends HTMLElement {
  #layout?: Layout;
  #pending?: Layout; // an update that arrived mid-drag
  #coverage: Coverage | null = null;
  #errors: string[] = [];
  #sel: Sel = null;
  #showCoverage = true;
  #drag: { kind: ElementKind; id: string; what: "body" | "aim" } | null = null;
  #root: HTMLDivElement;
  #canvas: HTMLDivElement;
  #panel: HTMLDivElement;

  constructor() {
    super();
    this.#root = document.createElement("div");
    this.#root.style.cssText = "display:flex;gap:16px;align-items:flex-start;font:13px system-ui,sans-serif;color:var(--text,#222)";
    this.#canvas = document.createElement("div");
    this.#panel = document.createElement("div");
    this.#panel.style.cssText = "min-width:260px;max-width:320px;display:flex;flex-direction:column;gap:10px";
    this.#root.append(this.#canvas, this.#panel);
    this.attachShadow({ mode: "open" }).append(this.#root);
  }

  set layout(v: Layout) {
    if (!v) return;
    if (this.#drag) {
      this.#pending = v;
      return;
    }
    if (this.#layout && JSON.stringify(v) === JSON.stringify(this.#layout)) return;
    this.#layout = v;
    this.#render();
  }
  set coverage(v: Coverage | null) {
    this.#coverage = v;
    if (this.#layout && !this.#drag) this.#render();
  }
  set errors(v: string[]) {
    this.#errors = v ?? [];
    if (this.#layout && !this.#drag) this.#render();
  }

  #emit(): void {
    this.dispatchEvent(new CustomEvent("change", { detail: this.#layout, bubbles: true, composed: true }));
  }
  #commit(next: Layout): void {
    this.#layout = next;
    this.#render();
    this.#emit();
  }

  // world (metres, +Y up the screen) <-> svg pixels
  #px(x: number, y: number): [number, number] {
    const [w, d] = this.#layout!.room.size;
    return [PAD + (x + w / 2) * PX_PER_M, PAD + (d / 2 - y) * PX_PER_M];
  }
  #world(ev: PointerEvent, svgEl: SVGSVGElement): [number, number] {
    const [w, d] = this.#layout!.room.size;
    const r = svgEl.getBoundingClientRect();
    const sx = (ev.clientX - r.left) * (svgEl.viewBox.baseVal.width / r.width);
    const sy = (ev.clientY - r.top) * (svgEl.viewBox.baseVal.height / r.height);
    return [(sx - PAD) / PX_PER_M - w / 2, d / 2 - (sy - PAD) / PX_PER_M];
  }

  #render(): void {
    if (!this.#layout) return;
    this.#renderCanvas();
    this.#renderPanel();
  }

  #renderCanvas(): void {
    const l = this.#layout!;
    const [w, d] = l.room.size;
    const W = w * PX_PER_M + 2 * PAD;
    const H = d * PX_PER_M + 2 * PAD;
    const root = svg("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, style: "background:#f4f2ee;border-radius:8px;touch-action:none;user-select:none" });
    const [x0, y0] = this.#px(-w / 2, d / 2);
    svg("rect", { x: x0, y: y0, width: w * PX_PER_M, height: d * PX_PER_M, fill: "#fff", stroke: "#556070", "stroke-width": 2 }, root);
    const clip = svg("clipPath", { id: "room-clip" }, svg("defs", {}, root));
    svg("rect", { x: x0, y: y0, width: w * PX_PER_M, height: d * PX_PER_M }, clip);

    if (this.#showCoverage && this.#coverage) {
      const c = this.#coverage;
      const g = svg("g", { "pointer-events": "none" }, root);
      c.ys.forEach((y, j) =>
        c.xs.forEach((x, i) => {
          if (!c.evaluated[j][i]) return;
          const n = c.counts[j][i];
          const [px, py] = this.#px(x - c.step_m / 2, y + c.step_m / 2);
          svg("rect", { x: px, y: py, width: c.step_m * PX_PER_M, height: c.step_m * PX_PER_M, fill: n >= 2 ? "#4c9a5a" : n === 1 ? "#e0a030" : "#d04040", opacity: n >= 2 ? 0.14 : 0.35 }, g);
        }),
      );
    }
    // 1 m grid ticks
    for (let gx = Math.ceil(-w / 2); gx <= w / 2; gx++) {
      const [px] = this.#px(gx, 0);
      svg("line", { x1: px, y1: y0, x2: px, y2: y0 + d * PX_PER_M, stroke: "#e2e0da", "stroke-width": 1, "pointer-events": "none" }, root);
    }
    for (let gy = Math.ceil(-d / 2); gy <= d / 2; gy++) {
      const [, py] = this.#px(0, gy);
      svg("line", { x1: x0, y1: py, x2: x0 + w * PX_PER_M, y2: py, stroke: "#e2e0da", "stroke-width": 1, "pointer-events": "none" }, root);
    }
    const label = svg("text", { x: x0 + 6, y: y0 - 8, "font-size": 11, fill: "#667" }, root);
    label.textContent = `${w} x ${d} m, front (+Y) at the top`;

    for (const o of l.objects) this.#drawObject(root, o);
    for (const s of l.speakers) this.#drawSpeaker(root, s);
    for (const c of l.cameras) this.#drawCamera(root, c);

    root.addEventListener("pointermove", (ev) => {
      if (!this.#drag) return;
      const [wx, wy] = this.#world(ev, root);
      const { kind, id, what } = this.#drag;
      if (what === "aim") {
        const cam = this.#layout!.cameras.find((c) => c.id === id)!;
        this.#layout = updateElement(this.#layout!, "camera", id, { target: [wx, wy, cam.target[2]] });
      } else this.#layout = moveElement(this.#layout!, kind, id, [wx, wy]);
      this.#renderCanvas();
    });
    const end = () => {
      if (!this.#drag) return;
      this.#drag = null;
      this.#pending = undefined;
      this.#render();
      this.#emit();
    };
    root.addEventListener("pointerup", end);
    root.addEventListener("pointerleave", end);
    this.#canvas.replaceChildren(root);
  }

  #grab(el: SVGElement, kind: ElementKind, id: string, what: "body" | "aim" = "body"): void {
    el.style.cursor = "grab";
    el.addEventListener("pointerdown", (ev) => {
      ev.stopPropagation();
      (ev.target as Element).setPointerCapture?.(ev.pointerId);
      this.#select({ kind, id });
      this.#drag = { kind, id, what };
      this.#renderPanel();
    });
  }
  #select(sel: Sel): void {
    this.#sel = sel;
    this.dispatchEvent(new CustomEvent("select", { detail: sel, bubbles: true, composed: true }));
  }
  #isSel(kind: ElementKind, id: string): boolean {
    return this.#sel?.kind === kind && this.#sel.id === id;
  }

  #drawObject(root: SVGSVGElement, o: LayoutObject): void {
    const [cx, cy] = this.#px(o.position[0], o.position[1]);
    const g = svg("g", { transform: `translate(${cx} ${cy}) rotate(${-o.yaw_deg})` }, root);
    const [L, Wd] = [o.size[0] * PX_PER_M, o.size[1] * PX_PER_M];
    svg("rect", { x: -L / 2, y: -Wd / 2, width: L, height: Wd, rx: Wd / 3, fill: o.color, opacity: 0.85, stroke: this.#isSel("object", o.id) ? "#000" : "none", "stroke-width": 2 }, g);
    this.#grab(g, "object", o.id);
    const t = svg("text", { x: cx, y: cy + 4, "text-anchor": "middle", "font-size": 11, fill: "#fff", "pointer-events": "none" }, root);
    t.textContent = o.id;
  }

  #drawSpeaker(root: SVGSVGElement, s: LayoutSpeaker): void {
    const [cx, cy] = this.#px(s.position[0], s.position[1]);
    const g = svg("g", {}, root);
    svg("circle", { cx, cy, r: 11, fill: KIND_COLOR.speaker, stroke: this.#isSel("speaker", s.id) ? "#000" : "#fff", "stroke-width": 2 }, g);
    const t = svg("text", { x: cx, y: cy + 4, "text-anchor": "middle", "font-size": 11, fill: "#fff", "pointer-events": "none" }, g);
    t.textContent = s.channel === "left" ? "L" : "R";
    this.#grab(g, "speaker", s.id);
  }

  #drawCamera(root: SVGSVGElement, c: LayoutCamera): void {
    const l = this.#layout!;
    const [cx, cy] = this.#px(c.position[0], c.position[1]);
    const [tx, ty] = this.#px(c.target[0], c.target[1]);
    const az = Math.atan2(ty - cy, tx - cx);
    const hfov = 2 * Math.atan(Math.tan((c.vfov_deg * Math.PI) / 360) * (l.image.width / l.image.height));
    const len = Math.max(60, Math.hypot(tx - cx, ty - cy));
    const wedge = [az - hfov / 2, az + hfov / 2].map((a) => `${cx + Math.cos(a) * len},${cy + Math.sin(a) * len}`);
    svg("polygon", { "clip-path": "url(#room-clip)", points: `${cx},${cy} ${wedge.join(" ")}`, fill: KIND_COLOR.camera, opacity: 0.1, stroke: KIND_COLOR.camera, "stroke-opacity": 0.4, "pointer-events": "none" }, root);
    svg("line", { x1: cx, y1: cy, x2: tx, y2: ty, stroke: KIND_COLOR.camera, "stroke-dasharray": "4 3", "pointer-events": "none" }, root);
    const aim = svg("circle", { cx: tx, cy: ty, r: 6, fill: "#fff", stroke: KIND_COLOR.camera, "stroke-width": 2 }, root);
    this.#grab(aim, "camera", c.id, "aim");
    const g = svg("g", { transform: `translate(${cx} ${cy}) rotate(${(az * 180) / Math.PI})` }, root);
    svg("polygon", { points: "-9,-8 9,0 -9,8", fill: KIND_COLOR.camera, stroke: this.#isSel("camera", c.id) ? "#000" : "#fff", "stroke-width": 2 }, g);
    this.#grab(g, "camera", c.id);
    const t = svg("text", { x: cx, y: cy - 14, "text-anchor": "middle", "font-size": 11, fill: KIND_COLOR.camera, "pointer-events": "none" }, root);
    t.textContent = c.id;
  }

  // ----- side panel -----

  #el<K extends keyof HTMLElementTagNameMap>(tag: K, css = "", text = ""): HTMLElementTagNameMap[K] {
    const e = document.createElement(tag);
    if (css) e.style.cssText = css;
    if (text) e.textContent = text;
    return e;
  }

  #num(label: string, value: number, onCommit: (v: number) => void, step = 0.1): HTMLLabelElement {
    const wrap = this.#el("label", "display:flex;flex-direction:column;font-size:11px;color:#667;gap:2px");
    wrap.append(label);
    const input = this.#el("input", "width:64px;padding:3px 4px");
    input.type = "number";
    input.step = String(step);
    input.value = String(Math.round(value * 1000) / 1000);
    input.addEventListener("change", () => {
      const v = Number(input.value);
      if (Number.isFinite(v)) onCommit(v);
    });
    wrap.append(input);
    return wrap;
  }

  #row(...kids: (Node | string)[]): HTMLDivElement {
    const r = this.#el("div", "display:flex;gap:8px;flex-wrap:wrap");
    r.append(...kids);
    return r;
  }

  #button(text: string, onClick: () => void, disabled = false): HTMLButtonElement {
    const b = this.#el("button", "padding:4px 10px;cursor:pointer", text);
    b.disabled = disabled;
    b.addEventListener("click", onClick);
    return b;
  }

  #renderPanel(): void {
    const l = this.#layout!;
    const p = this.#panel;
    p.replaceChildren();
    const [w, d, h] = l.room.size;
    p.append(this.#el("strong", "", "Room (m)"));
    p.append(
      this.#row(
        this.#num("width", w, (v) => this.#commit(resizeRoom(l, [v, d, h]))),
        this.#num("depth", d, (v) => this.#commit(resizeRoom(l, [w, v, h]))),
        this.#num("height", h, (v) => this.#commit(resizeRoom(l, [w, d, v]))),
      ),
    );
    p.append(
      this.#row(
        this.#button("+ camera", () => this.#commit(addElement(l, "camera"))),
        this.#button("+ object", () => this.#commit(addElement(l, "object"))),
        this.#button("+ speaker", () => this.#commit(addElement(l, "speaker"))),
      ),
    );
    const cov = this.#el("label", "display:flex;gap:6px;align-items:center");
    const box = this.#el("input");
    box.type = "checkbox";
    box.checked = this.#showCoverage;
    box.addEventListener("change", () => {
      this.#showCoverage = box.checked;
      this.#renderCanvas();
    });
    cov.append(box, "show camera coverage");
    p.append(cov);
    if (this.#coverage) {
      const c = this.#coverage;
      let seen = 0;
      let total = 0;
      c.counts.forEach((row, j) => row.forEach((n, i) => c.evaluated[j][i] && (total++, n >= 2 && seen++)));
      const note = this.#el("div", "font-size:12px;color:#667");
      note.textContent = `${Math.round((100 * seen) / Math.max(1, total))}% of the floor is seen by 2 or more cameras (green); orange is 1, red is none.`;
      p.append(note);
    }
    for (const e of this.#errors) p.append(this.#el("div", "color:#b3261e;font-size:12px", e));

    p.append(this.#el("strong", "margin-top:6px", this.#sel ? `${this.#sel.id}` : "Click an element to edit it"));
    if (this.#sel) this.#renderFields(p);
  }

  #renderFields(p: HTMLElement): void {
    const l = this.#layout!;
    const { kind, id } = this.#sel!;
    const set = (patch: Record<string, unknown>) => this.#commit(updateElement(l, kind, id, patch));
    if (kind === "camera") {
      const c = l.cameras.find((x) => x.id === id);
      if (!c) return;
      const at = (i: number, v: number, key: "position" | "target") => set({ [key]: c[key].map((n, k) => (k === i ? v : n)) } as never);
      p.append(this.#row(...(["x", "y", "z"] as const).map((n, i) => this.#num(`pos ${n}`, c.position[i], (v) => at(i, v, "position")))));
      p.append(this.#row(...(["x", "y", "z"] as const).map((n, i) => this.#num(`aim ${n}`, c.target[i], (v) => at(i, v, "target")))));
      p.append(this.#row(this.#num("field of view (deg)", c.vfov_deg, (v) => set({ vfov_deg: Math.min(120, Math.max(15, v)) }), 1)));
    } else if (kind === "object") {
      const o = l.objects.find((x) => x.id === id);
      if (!o) return;
      p.append(this.#row(this.#num("x", o.position[0], (v) => set({ position: [v, o.position[1]] })), this.#num("y", o.position[1], (v) => set({ position: [o.position[0], v] })), this.#num("yaw", o.yaw_deg, (v) => set({ yaw_deg: v }), 5)));
      p.append(this.#row(...(["length", "width", "height"] as const).map((n, i) => this.#num(n, o.size[i], (v) => set({ size: o.size.map((s, k) => (k === i ? Math.max(0.2, v) : s)) as never })))));
    } else {
      const s = l.speakers.find((x) => x.id === id);
      if (!s) return;
      p.append(this.#row(...(["x", "y", "z"] as const).map((n, i) => this.#num(n, s.position[i], (v) => set({ position: s.position.map((q, k) => (k === i ? v : q)) as never })))));
      const sel = this.#el("select");
      for (const ch of ["left", "right"]) sel.append(new Option(ch, ch, false, ch === s.channel));
      sel.addEventListener("change", () => set({ channel: sel.value as "left" | "right" }));
      p.append(this.#row("channel", sel));
    }
    p.append(this.#button("Delete", () => {
      this.#select(null);
      this.#commit(removeElement(l, kind, id));
    }, kind === "camera" && l.cameras.length <= 2));
  }
}
