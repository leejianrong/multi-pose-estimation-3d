/**
 * <posesim-puppet>: the controls for driving the figure by hand (MP3D-39). A switch turns puppet
 * mode on (the scripted walker stops); then W A S D or the arrow keys walk the figure relative to
 * the room view, and a click on the floor of the room view walks it there. Everything it does is
 * sent as events (puppet-bus.ts); it has no props.
 */
import { PUPPET_FRAME, sendCmd, type PuppetFrame } from "./puppet-bus";

export default class PuppetControls extends HTMLElement {
  #status = document.createElement("div");
  #box = document.createElement("input");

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
    wrap.append(label, hint, this.#status);
    root.append(wrap);
    this.#box.addEventListener("change", () => {
      sendCmd({ type: "enable", on: this.#box.checked });
      if (!this.#box.checked) this.#status.textContent = "scripted walk";
    });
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
    this.#status.textContent = `at (${s.x.toFixed(2)}, ${s.y.toFixed(2)}) m, facing ${deg} deg, ${s.speed > 0.05 ? "walking" : "standing"}`;
  };
}
