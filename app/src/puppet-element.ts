/**
 * <posesim-puppet>: the controls for driving the figure by hand (MP3D-39). A switch turns puppet
 * mode on (the scripted walker stops); then W A S D or the arrow keys walk the figure relative to
 * the room view, and a click on the floor of the room view walks it there. The action buttons
 * (crouch, sit, arms up, wave, dance, punch) play for a few seconds, then it returns to idle;
 * walking cancels one. Everything it does is
 * sent as events (puppet-bus.ts); it has no props.
 */
import type { LimbName } from "./limb-goals";
import { PUPPET_FRAME, sendCmd, type PuppetFrame } from "./puppet-bus";

// Hanging at the side: where a limb starts when you take it over, in limb lengths from its root.
const LIMB_UI: [LimbName, string, [number, number, number]][] = [
  ["left_hand", "Left hand", [0, -0.2, -0.85]],
  ["right_hand", "Right hand", [0, 0.2, -0.85]],
  ["left_foot", "Left foot", [0, -0.12, -0.97]],
  ["right_foot", "Right foot", [0, 0.12, -0.97]],
];
const AXES = ["forward", "right", "up"];

const ACTIONS: [string, string][] = [
  ["crouch", "Crouch"],
  ["sit", "Sit"],
  ["arms_up", "Arms up"],
  ["wave", "Wave"],
  ["dance", "Dance"],
  ["punch", "Punch"],
];

export default class PuppetControls extends HTMLElement {
  #status = document.createElement("div");
  #box = document.createElement("input");
  #buttons: HTMLButtonElement[] = [];
  #limbBoxes: HTMLInputElement[] = [];

  constructor() {
    super();
    const root = this.attachShadow({ mode: "open" });
    const wrap = document.createElement("div");
    wrap.style.cssText = "font:13px system-ui,sans-serif;color:var(--text,#222);display:flex;flex-direction:column;gap:6px";
    const label = document.createElement("label");
    label.style.cssText = "display:flex;gap:8px;align-items:center;cursor:pointer";
    this.#box.type = "checkbox";
    label.append(this.#box, "Control the figure (stops the scripted walk)");
    const hint = document.createElement("div");
    hint.style.cssText = "color:var(--muted,#667);font-size:12px";
    hint.textContent = "W A S D or the arrow keys walk it, relative to the room view; click the floor in the room view to walk there.";
    this.#status.style.cssText = "font:12px ui-monospace,monospace;color:var(--muted,#667);min-height:1.2em";
    const row = document.createElement("div");
    row.style.cssText = "display:flex;gap:6px;flex-wrap:wrap";
    for (const [name, text] of ACTIONS) {
      const b = document.createElement("button");
      b.textContent = text;
      b.dataset.action = name;
      b.disabled = true;
      b.style.cssText = "padding:4px 10px;cursor:pointer";
      b.addEventListener("click", () => sendCmd({ type: "action", name }));
      this.#buttons.push(b);
      row.append(b);
    }
    wrap.append(label, hint, row, this.#limbPanel(), this.#status);
    root.append(wrap);
    this.#box.addEventListener("change", () => {
      sendCmd({ type: "enable", on: this.#box.checked });
      for (const b of this.#buttons) b.disabled = !this.#box.checked;
      if (!this.#box.checked) {
        this.#status.textContent = "scripted walk";
        for (const b of this.#limbBoxes) b.checked = false;
      }
    });
  }

  /** Sliders that put a hand or foot where you want it; the cameras see the posed figure. */
  #limbPanel(): HTMLElement {
    const box = document.createElement("details");
    box.style.cssText = "font-size:12px";
    const sum = document.createElement("summary");
    sum.textContent = "Pose limbs by hand (reach in limb lengths from the shoulder or hip)";
    sum.style.cursor = "pointer";
    box.append(sum);
    for (const [limb, title, start] of LIMB_UI) {
      const row = document.createElement("div");
      row.style.cssText = "display:flex;gap:10px;align-items:center;margin:4px 0";
      const on = document.createElement("input");
      on.type = "checkbox";
      on.dataset.limb = limb;
      const name = document.createElement("span");
      name.textContent = title;
      name.style.width = "70px";
      row.append(on, name);
      const values = [...start] as [number, number, number];
      const send = () => sendCmd({ type: "limb", limb, goal: on.checked ? [...values] : null });
      AXES.forEach((axis, i) => {
        const r = document.createElement("input");
        r.type = "range";
        r.min = "-1";
        r.max = "1";
        r.step = "0.05";
        r.value = String(values[i]);
        r.title = axis;
        r.dataset.axis = axis;
        r.style.width = "110px";
        r.addEventListener("input", () => {
          values[i] = Number(r.value);
          if (on.checked) send();
        });
        row.append(axis[0], r);
      });
      on.addEventListener("change", send);
      this.#limbBoxes.push(on);
      box.append(row);
    }
    return box;
  }

  connectedCallback(): void {
    window.addEventListener(PUPPET_FRAME, this.#onFrame);
    this.#status.textContent = "scripted walk";
  }

  disconnectedCallback(): void {
    window.removeEventListener(PUPPET_FRAME, this.#onFrame);
  }

  #onFrame = (e: Event): void => {
    const f = (e as CustomEvent<PuppetFrame>).detail;
    if (!f.enabled) return;
    const s = f.state;
    const deg = Math.round((s.heading * 180) / Math.PI);
    this.#status.textContent = `at (${s.x.toFixed(2)}, ${s.y.toFixed(2)}) m, facing ${deg} deg, ${f.action ? f.action.name : s.speed > 0.05 ? "walking" : "standing"}`;
  };
}
