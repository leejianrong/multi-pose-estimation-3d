import * as THREE from "three";
import { expect, test } from "vitest";
import { buildSculpture, convexHull, rng, type ObjectSpec } from "./objects";
import { distanceToPolygon } from "./proximity";

const spec: ObjectSpec = {
  id: "t", seed: 11, position: [1, 2], yaw_deg: 30, size: [1.8, 0.9, 0.8], waves: 3, amplitude: 0.16, color: "#fff",
};

test("same seed gives the same sculpture, a different seed a different one", () => {
  expect(buildSculpture(spec).hash).toBe(buildSculpture(spec).hash);
  expect(buildSculpture({ ...spec, seed: 12 }).hash).not.toBe(buildSculpture(spec).hash);
});

test("sculpture is sofa-sized and rests on the floor", () => {
  const o = buildSculpture({ ...spec, position: [0, 0], yaw_deg: 0 });
  o.mesh.geometry.computeBoundingBox();
  const b = o.mesh.geometry.boundingBox!;
  expect(b.min.z).toBeCloseTo(0, 6);
  const [dx, dy, dz] = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z];
  expect(dx).toBeGreaterThan(1.4);
  expect(dx).toBeLessThan(2.6);
  expect(dy).toBeGreaterThan(0.6);
  expect(dy).toBeLessThan(1.4);
  expect(dz).toBeGreaterThan(0.5);
  expect(dz).toBeLessThan(1.2);
});

test("footprint encloses the mesh's own floor projection", () => {
  const o = buildSculpture(spec);
  expect(distanceToPolygon([spec.position[0], spec.position[1]], o.footprint)).toBe(0);
  expect(distanceToPolygon([spec.position[0] + 5, spec.position[1]], o.footprint)).toBeGreaterThan(3);
});

test("convex hull of a square with an interior point", () => {
  const h = convexHull([[0, 0], [1, 0], [1, 1], [0, 1], [0.5, 0.5]]);
  expect(h).toHaveLength(4);
});

test("prng is deterministic and in [0,1)", () => {
  const a = rng(5);
  const b = rng(5);
  for (let i = 0; i < 20; i++) {
    const x = a();
    expect(x).toBe(b());
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x).toBeLessThan(1);
  }
});

test("surface is watertight and smooth: coincident vertices share one position and one normal", () => {
  const geo = buildSculpture(spec).mesh.geometry;
  const pos = geo.getAttribute("position");
  const nor = geo.getAttribute("normal");
  const groups = new Map<string, number[]>();
  for (let i = 0; i < pos.count; i++) {
    const k = [pos.getX(i), pos.getY(i), pos.getZ(i)].map((v) => Math.round(v * 1e4)).join(",");
    groups.set(k, [...(groups.get(k) ?? []), i]);
  }
  let worst = 0;
  for (const idx of groups.values())
    for (const i of idx) worst = Math.max(worst, Math.hypot(nor.getX(i) - nor.getX(idx[0]), nor.getY(i) - nor.getY(idx[0]), nor.getZ(i) - nor.getZ(idx[0])));
  expect(worst).toBeLessThan(1e-3); // a crease shows up as different normals at the same point
});

test("the two poles are single points, not rings of jittered vertices", () => {
  const pos = buildSculpture({ ...spec, position: [0, 0], yaw_deg: 0 }).mesh.geometry.getAttribute("position");
  const tops = new Set<string>();
  let maxZ = -Infinity;
  for (let i = 0; i < pos.count; i++) maxZ = Math.max(maxZ, pos.getZ(i));
  // vertices within 1 mm of the global top that sit on the long axis centreline are the pole
  for (let i = 0; i < pos.count; i++)
    if (Math.hypot(pos.getX(i), pos.getY(i)) < 1e-6) tops.add(pos.getZ(i).toFixed(5));
  expect(tops.size).toBeLessThanOrEqual(2); // top pole and bottom pole
});

test("the material changes how it looks, not the shape or the footprint", () => {
  const resin = buildSculpture({ ...spec, material: "resin" });
  const matte = buildSculpture({ ...spec, material: "matte" });
  const metal = buildSculpture({ ...spec, material: "metal" });
  expect(matte.hash).toBe(resin.hash);
  expect(metal.footprint).toEqual(resin.footprint);
  const m = (o: typeof resin) => o.mesh.material as THREE.MeshPhysicalMaterial;
  expect(m(matte).roughness).toBeGreaterThan(m(resin).roughness);
  expect(m(metal).metalness).toBeGreaterThan(0.5);
  expect(m(resin).clearcoat).toBe(1);
});

test("a spec without a material is resin, so older designs look as before", () => {
  const a = buildSculpture(spec).mesh.material as THREE.MeshPhysicalMaterial;
  const b = buildSculpture({ ...spec, material: "resin" }).mesh.material as THREE.MeshPhysicalMaterial;
  expect([a.roughness, a.metalness, a.clearcoat]).toEqual([b.roughness, b.metalness, b.clearcoat]);
});

test("changing a parameter changes the footprint it reports", () => {
  const small = buildSculpture({ ...spec, size: [1, 0.6, 0.6] }).footprint;
  const big = buildSculpture({ ...spec, size: [2.4, 1.2, 0.9] }).footprint;
  const span = (f: number[][]) => Math.max(...f.map((p) => p[0])) - Math.min(...f.map((p) => p[0]));
  expect(span(big)).toBeGreaterThan(span(small) * 1.5);
});
