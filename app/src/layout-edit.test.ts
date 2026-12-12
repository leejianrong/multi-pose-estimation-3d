import { expect, test } from "vitest";
import { addElement, halfExtent, moveElement, removeElement, resizeRoom, updateElement } from "./layout-edit";
import type { Layout } from "./types";

const base = (): Layout => ({
  version: 2,
  name: "t",
  room: { size: [8, 6, 3] },
  image: { width: 640, height: 480 },
  cameras: [
    { id: "cam0", position: [-3.6, -2.6, 2.8], target: [0, 0, 0.9], vfov_deg: 45, dist: [0, 0, 0, 0, 0] },
    { id: "cam1", position: [3.6, -2.6, 2.8], target: [0, 0, 0.9], vfov_deg: 45, dist: [0, 0, 0, 0, 0] },
  ],
  objects: [{ id: "obj0", seed: 1, position: [-2.7, 1.2], yaw_deg: 20, size: [1.8, 0.9, 0.8], waves: 3, amplitude: 0.16, color: "#2f6f8f" }],
  speakers: [{ id: "spk0", position: [-3.5, 2.7, 1], channel: "left" }],
});

const inside = (l: Layout) => {
  const [w, d, h] = l.room.size;
  for (const c of [...l.cameras, ...l.speakers]) {
    expect(Math.abs(c.position[0])).toBeLessThanOrEqual(w / 2 + 1e-9);
    expect(Math.abs(c.position[1])).toBeLessThanOrEqual(d / 2 + 1e-9);
    expect(c.position[2]).toBeGreaterThanOrEqual(0);
    expect(c.position[2]).toBeLessThanOrEqual(h + 1e-9);
  }
  for (const o of l.objects) {
    const [hx, hy] = halfExtent(o);
    expect(Math.abs(o.position[0]) + hx).toBeLessThanOrEqual(w / 2 + 1e-9);
    expect(Math.abs(o.position[1]) + hy).toBeLessThanOrEqual(d / 2 + 1e-9);
  }
};

test("half extent follows the yaw like the Python check", () => {
  expect(halfExtent({ size: [2, 1, 1], yaw_deg: 0 })).toEqual([1, 0.5]);
  const [x, y] = halfExtent({ size: [2, 1, 1], yaw_deg: 90 });
  expect(x).toBeCloseTo(0.5);
  expect(y).toBeCloseTo(1);
});

test("a rippled sculpture takes more room than its nominal box", () => {
  const [flat] = halfExtent({ size: [2, 1, 1], yaw_deg: 0, amplitude: 0 });
  const [rippled] = halfExtent({ size: [2, 1, 1], yaw_deg: 0, amplitude: 0.3 });
  expect(rippled).toBeCloseTo(flat * 1.48, 6); // up to 1 + 1.6 * amplitude, as the mesh ripples
});

test("dragging an object into a wall stops it at the wall", () => {
  const l = moveElement(base(), "object", "obj0", [-9, 0]);
  inside(l);
  expect(l.objects[0].position[0]).toBeLessThan(-2.5);
});

test("dragging a camera keeps its height and stays in the room", () => {
  const l = moveElement(base(), "camera", "cam0", [-12, 12]);
  inside(l);
  expect(l.cameras[0].position[2]).toBe(2.8);
  expect(l.cameras[0].position[1]).toBe(3);
});

test("shrinking the room pulls everything back inside", () => {
  const l = resizeRoom(base(), [4, 3, 2.5]);
  expect(l.room.size).toEqual([4, 3, 2.5]);
  inside(l);
});

test("the room cannot shrink below a usable size", () => {
  expect(resizeRoom(base(), [0.5, 0.5, 0.5]).room.size).toEqual([3, 3, 2]);
});

test("a camera cannot be removed when only two remain", () => {
  expect(removeElement(base(), "camera", "cam0").cameras).toHaveLength(2);
});

test("objects and speakers can be removed", () => {
  expect(removeElement(base(), "object", "obj0").objects).toHaveLength(0);
  expect(removeElement(base(), "speaker", "spk0").speakers).toHaveLength(0);
});

test("added elements get unique ids and start inside the room", () => {
  let l = base();
  for (const kind of ["camera", "camera", "object", "object", "speaker"] as const) l = addElement(l, kind);
  inside(l);
  for (const items of [l.cameras, l.objects, l.speakers]) expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
  expect(l.cameras).toHaveLength(4);
});

test("typing a number outside the room is clamped, not stored", () => {
  const l = updateElement(base(), "camera", "cam1", { position: [50, 0, 99] });
  inside(l);
  expect(l.cameras[1].position[2]).toBe(3);
});

test("edits do not change the layout they started from", () => {
  const a = base();
  moveElement(a, "object", "obj0", [1, 1]);
  expect(a).toEqual(base());
});
