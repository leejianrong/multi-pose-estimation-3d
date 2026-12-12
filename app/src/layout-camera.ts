import * as THREE from "three";
import type { LayoutCamera } from "./types";

/** A three.js camera for a design's camera: same view as the calibration made from it (look-at, Z up). */
export function cameraFromLayout(c: LayoutCamera, image: { width: number; height: number }): THREE.PerspectiveCamera {
  const cam = new THREE.PerspectiveCamera(c.vfov_deg, image.width / image.height, 0.1, 40);
  cam.up.set(0, 0, 1);
  cam.position.set(...c.position);
  cam.lookAt(new THREE.Vector3(...c.target));
  cam.layers.enable(2); // walls
  cam.updateMatrixWorld(true);
  return cam;
}
