import * as THREE from "three";
import { expect, test } from "vitest";
import { Sim } from "./sim";
import type { NamedLevel } from "./render";
import type { RoomConfig } from "./types";

const cfg = {
  size: [8, 6, 3],
  surfaces: { baseboard: { height_m: 0.1, thickness_m: 0.02, color: "#ffffff" } },
  lighting: { hdri: "", environment_intensity: 1, exposure: 1 },
} as unknown as RoomConfig;
const level = { name: "draft", shadows: false, shadow_map_size: 0, environment: false, tone_mapping: false, key_light_intensity: 1, fill_light_intensity: 1, contact_shadows: false } as unknown as NamedLevel;

test("every wall faces into the room, so each can be seen from inside and dropped from outside", () => {
  const sim = new Sim(cfg, level);
  const walls = sim.scene.children.filter((o) => o.layers.isEnabled(2) && !(o as THREE.Mesh).geometry.type.startsWith("Box"));
  expect(walls).toHaveLength(4);
  for (const w of walls) {
    w.updateMatrixWorld();
    const normal = new THREE.Vector3(0, 0, 1).transformDirection(w.matrixWorld);
    const inward = new THREE.Vector3(-w.position.x, -w.position.y, 0).normalize();
    expect(normal.dot(inward)).toBeGreaterThan(0.99);
  }
});

test("a display sim draws the walls on the default layer too, and keeps the camera sim's walls off it", () => {
  const camera = new Sim(cfg, level);
  const display = new Sim(cfg, level);
  display.dressForDisplay();
  const wallsOf = (s: Sim) => s.scene.children.filter((o) => o.layers.isEnabled(2));
  expect(wallsOf(camera).every((o) => !o.layers.isEnabled(0))).toBe(true);
  expect(wallsOf(display).every((o) => o.layers.isEnabled(0))).toBe(true);
});
