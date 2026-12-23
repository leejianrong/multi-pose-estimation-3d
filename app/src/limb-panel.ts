/** Sliders that put a hand or foot where you want it; the cameras see the posed figure. */
import type { LimbName } from "./limb-goals";
import { sendCmd } from "./puppet-bus";

// Hanging at the side: where a limb starts when you take it over, in limb lengths from its root.
const LIMB_UI: [LimbName, string, [number, number, number]][] = [
  ["left_hand", "Left hand", [0, -0.2, -0.85]],
  ["right_hand", "Right hand", [0, 0.2, -0.85]],
  ["left_foot", "Left foot", [0, -0.12, -0.97]],
  ["right_foot", "Right foot", [0, 0.12, -0.97]],
];
const AXES = ["forward", "right", "up"];

/** The panel, and a function that releases every limb (when driving is switched off). */
export function limbPanel(): { el: HTMLElement; release: () => void } {
  const boxes: HTMLInputElement[] = [];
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
    boxes.push(on);
    box.append(row);
  }
  return { el: box, release: () => boxes.forEach((b) => (b.checked = false)) };
}

