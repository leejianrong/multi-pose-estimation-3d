import * as THREE from "three";
import { expect, test } from "vitest";
import { cameraFromLayout } from "./layout-camera";
import { cameraFromCalibration, projectToPixels } from "./cameras";
import type { Calibration, LayoutCamera } from "./types";

const cam: LayoutCamera = { id: "cam0", position: [-3.6, -2.6, 2.8], target: [0, 0, 0.9], vfov_deg: 45, dist: [0, 0, 0, 0, 0] };

test("the aim point lands in the middle of the image", () => {
  const c = cameraFromLayout(cam, { width: 640, height: 480 });
  const [x, y] = projectToPixels(c, new THREE.Vector3(...cam.target), 640, 480);
  expect(x).toBeCloseTo(320, 3);
  expect(y).toBeCloseTo(240, 3);
});

test("it sees the same pixels as the camera built from the calibration of the same rig", () => {
  // the look-at calibration for this camera, as python/posesim/calibration.look_at writes it
  const eye = new THREE.Vector3(...cam.position);
  const f = new THREE.Vector3(...cam.target).sub(eye).normalize();
  const right = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 0, 1)).normalize();
  const down = new THREE.Vector3().crossVectors(f, right);
  const R = [right, down, f].map((v) => v.toArray());
  const t = R.map((row) => -(row[0] * eye.x + row[1] * eye.y + row[2] * eye.z));
  const fy = 240 / Math.tan((45 / 2) * (Math.PI / 180));
  const calib: Calibration = { version: 1, id: "cam0", width: 640, height: 480, K: [[fy, 0, 320], [0, fy, 240], [0, 0, 1]], dist: [0, 0, 0, 0, 0], R, t };
  const a = cameraFromLayout(cam, { width: 640, height: 480 });
  const b = cameraFromCalibration(calib);
  for (const p of [new THREE.Vector3(1, 1, 0), new THREE.Vector3(-1, 2, 1.7), new THREE.Vector3(2, -1, 0.5)]) {
    const [ax, ay] = projectToPixels(a, p, 640, 480);
    const [bx, by] = projectToPixels(b, p, 640, 480);
    expect(ax).toBeCloseTo(bx, 2);
    expect(ay).toBeCloseTo(by, 2);
  }
});
