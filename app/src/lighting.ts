import * as THREE from "three";
import type { NamedLevel } from "./render";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";

/** Image-based light, soft shadows and tone mapping, shared by the dashboard and the camera renders. */

/** Load an equirectangular HDR image (CC0, see ASSETS.md) to light the scene. */
export async function loadEnvironment(url: string): Promise<THREE.Texture> {
  const tex = await new RGBELoader().loadAsync(url);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  return tex;
}

const configured = new WeakSet<THREE.WebGLRenderer>();
const environments = new WeakMap<THREE.WebGLRenderer, THREE.Texture>();

/**
 * Call before every render. Each renderer has its own GL context, so the environment map is
 * prefiltered once per renderer, and the shared scene is pointed at that renderer's copy.
 */
export function prepareRender(renderer: THREE.WebGLRenderer, scene: THREE.Scene): void {
  const settings = scene.userData.lighting as
    | { exposure: number; level: NamedLevel; equirect?: THREE.Texture }
    | undefined;
  if (!settings) return;
  if (!configured.has(renderer)) {
    configured.add(renderer);
    renderer.toneMapping = settings.level.tone_mapping ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping;
    renderer.shadowMap.enabled = settings.level.shadows;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }
  renderer.toneMappingExposure = settings.exposure;
  if (!settings.equirect) return;
  let env = environments.get(renderer);
  if (!env) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    env = pmrem.fromEquirectangular(settings.equirect).texture;
    pmrem.dispose();
    environments.set(renderer, env);
  }
  scene.environment = env;
}
