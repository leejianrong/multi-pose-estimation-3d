import * as THREE from "three";
import type { Pt } from "./proximity";

/** Bounding ellipse (centre and radii, metres) of a floor footprint, grown by `margin`. */
export function footprintEllipse(points: Pt[], margin: number) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, rx: ((x1 - x0) / 2) * margin, ry: ((y1 - y0) / 2) * margin };
}

let gradient: THREE.CanvasTexture | null = null;
function softDisc(): THREE.CanvasTexture {
  if (gradient) return gradient;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(0,0,0,1)");
  r.addColorStop(0.5, "rgba(0,0,0,0.55)");
  r.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return (gradient = new THREE.CanvasTexture(c));
}

/**
 * A soft dark disc on the floor: the cheap contact shadow that grounds a figure or an object on
 * every quality level, including those with no shadow map. It is part of the scene (layer 0)
 * because a real floor has it too, and the cameras see it.
 */
export function contactShadow(rx: number, ry: number, opacity: number): THREE.Mesh {
  const mat = new THREE.MeshBasicMaterial({
    map: softDisc(),
    transparent: true,
    opacity,
    depthWrite: false,
    toneMapped: false,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * rx, 2 * ry), mat);
  m.position.z = 0.004;
  m.renderOrder = 1;
  return m;
}
