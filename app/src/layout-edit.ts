/** Pure edit rules for a design: every edit returns a new layout that is still valid (docs/layout.md). */
import type { ElementKind, Layout, LayoutCamera, LayoutObject, LayoutSpeaker } from "./types";

type Size3 = [number, number, number];
export const MIN_ROOM: Size3 = [3, 3, 2];
const MIN_CAMERAS = 2;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

/** The mesh ripples by up to 1 + 1.6 * amplitude (objects.ts), so it can reach past its nominal box. */
const RIPPLE_REACH = 1.6;

/** Half the width (x) and depth (y) of a yawed footprint, ripple included (same as layout.py). */
export function halfExtent(o: { size: number[]; yaw_deg: number; amplitude?: number }): [number, number] {
  const a = (o.yaw_deg * Math.PI) / 180;
  const c = Math.abs(Math.cos(a));
  const s = Math.abs(Math.sin(a));
  const reach = 1 + RIPPLE_REACH * (o.amplitude ?? 0);
  const [hl, hw] = [(o.size[0] / 2) * reach, (o.size[1] / 2) * reach];
  return [hl * c + hw * s, hl * s + hw * c];
}

function fitObject(room: Size3, o: LayoutObject): void {
  const [hx, hy] = halfExtent(o);
  const mx = Math.max(0, room[0] / 2 - hx);
  const my = Math.max(0, room[1] / 2 - hy);
  o.position = [clamp(o.position[0], -mx, mx), clamp(o.position[1], -my, my)];
}

function fitPoint(room: Size3, p: [number, number, number]): [number, number, number] {
  return [clamp(p[0], -room[0] / 2, room[0] / 2), clamp(p[1], -room[1] / 2, room[1] / 2), clamp(p[2], 0, room[2])];
}

function fitAll(l: Layout): Layout {
  const room = l.room.size;
  for (const c of l.cameras) {
    c.position = fitPoint(room, c.position);
    c.target = fitPoint(room, c.target);
  }
  for (const s of l.speakers) s.position = fitPoint(room, s.position);
  for (const o of l.objects) fitObject(room, o);
  return l;
}

type Item = LayoutCamera | LayoutObject | LayoutSpeaker;
function list(l: Layout, kind: ElementKind): Item[] {
  return kind === "camera" ? l.cameras : kind === "object" ? l.objects : l.speakers;
}

/** Move an element on the floor plane; cameras and speakers keep their height. */
export function moveElement(layout: Layout, kind: ElementKind, id: string, xy: [number, number]): Layout {
  const l = clone(layout);
  const item = list(l, kind).find((i) => i.id === id);
  if (!item) return l;
  if (kind === "object") (item as LayoutObject).position = xy;
  else {
    const p = (item as LayoutCamera | LayoutSpeaker).position;
    if (kind === "camera") {
      // the aim point travels with the camera, so dragging it does not swing the view
      const c = item as LayoutCamera;
      const d = [xy[0] - p[0], xy[1] - p[1]];
      c.target = [c.target[0] + d[0], c.target[1] + d[1], c.target[2]];
    }
    (item as LayoutCamera | LayoutSpeaker).position = [xy[0], xy[1], p[2]];
  }
  return fitAll(l);
}

/** Apply a partial change (from a numeric field), then pull the result back into the room. */
export function updateElement(layout: Layout, kind: ElementKind, id: string, patch: Record<string, unknown>): Layout {
  const l = clone(layout);
  const item = list(l, kind).find((i) => i.id === id);
  if (item) Object.assign(item, patch);
  return fitAll(l);
}

export function resizeRoom(layout: Layout, size: Size3): Layout {
  const l = clone(layout);
  l.room.size = [Math.max(MIN_ROOM[0], size[0]), Math.max(MIN_ROOM[1], size[1]), Math.max(MIN_ROOM[2], size[2])];
  return fitAll(l);
}

export function removeElement(layout: Layout, kind: ElementKind, id: string): Layout {
  const l = clone(layout);
  if (kind === "camera") {
    if (l.cameras.length <= MIN_CAMERAS) return l; // triangulation needs two views
    l.cameras = l.cameras.filter((c) => c.id !== id);
  } else if (kind === "object") l.objects = l.objects.filter((o) => o.id !== id);
  else l.speakers = l.speakers.filter((s) => s.id !== id);
  return l;
}

function freshId(prefix: string, items: { id: string }[]): string {
  const taken = new Set(items.map((i) => i.id));
  let n = items.length;
  while (taken.has(`${prefix}${n}`)) n++;
  return `${prefix}${n}`;
}

export function addElement(layout: Layout, kind: ElementKind): Layout {
  const l = clone(layout);
  const [w, d, h] = l.room.size;
  if (kind === "camera") {
    // a corner of the room, high up, looking at the middle; later cameras take other corners
    const k = l.cameras.length % 4;
    const sx = k % 2 === 0 ? -1 : 1;
    const sy = k < 2 ? -1 : 1;
    l.cameras.push({
      id: freshId("cam", l.cameras),
      position: [sx * (w / 2 - 0.4), sy * (d / 2 - 0.4), Math.min(2.6, h)],
      target: [0, 0, 0.9],
      vfov_deg: 45,
      dist: [0, 0, 0, 0, 0],
    });
  } else if (kind === "object") {
    const seed = l.objects.reduce((m, o) => Math.max(m, o.seed), 0) + 7;
    l.objects.push({ id: freshId("obj", l.objects), seed, position: [0, 0], yaw_deg: 0, size: [1.4, 0.8, 0.7], waves: 3, amplitude: 0.15, color: "#8f6f2f" });
  } else {
    l.speakers.push({ id: freshId("spk", l.speakers), position: [0, d / 2 - 0.3, 1], channel: l.speakers.length % 2 === 0 ? "left" : "right" });
  }
  return fitAll(l);
}
