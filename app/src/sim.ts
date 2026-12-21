import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { contactShadow, footprintEllipse } from "./contact-shadow";
import { loadEnvironment } from "./lighting";
import type { NamedCondition, NamedLevel } from "./render";
import type { SculptureObject } from "./objects";
import { resolveWalkers } from "./collide";
import type { Pt } from "./proximity";
import { crossingPaths, crowdPaths } from "./crowd";
import { Figure } from "./figure";
import { avatarFor, type Characters } from "./session";
import type { ManualGoals } from "./limb-goals";
import type { ActiveAction } from "./puppet-bus";
import type { PuppetState } from "./puppet";
import type { GtSkeleton, RoomConfig, SurfaceTextures } from "./types";

THREE.Object3D.DEFAULT_UP.set(0, 0, 1); // room frame: Z up, +Y front

export class Sim {
  readonly scene = new THREE.Scene();
  readonly figures: Figure[] = [];
  private footprints: Pt[][] = [];
  private floorMat: THREE.MeshStandardMaterial;
  private floor: THREE.Mesh;
  private dressing: THREE.Object3D[] = []; // walls and skirting, for dressForDisplay
  private overlays: THREE.Object3D[] = []; // the grid and outline
  private wallMat: THREE.MeshStandardMaterial;
  private wallSize: [number, number, number];

  constructor(private cfg: RoomConfig, readonly level: NamedLevel, readonly condition: NamedCondition = { name: "baseline" }) {
    const [W, D, H] = cfg.size;
    this.scene.background = new THREE.Color(0xd9dde3);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(W, D),
      new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.9 }),
    );
    this.floor = floor;
    this.floorMat = floor.material as THREE.MeshStandardMaterial;
    this.scene.add(floor);
    const grid = new THREE.GridHelper(Math.max(W, D), Math.max(W, D), 0x667, 0x889);
    grid.rotation.x = Math.PI / 2;
    grid.position.z = 0.002;
    grid.layers.set(1); // dashboard only: a painted grid would be in every camera image
    this.overlays.push(grid);
    this.scene.add(grid);
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xe8e4dc, roughness: 1, side: THREE.DoubleSide });
    this.wallMat = wallMat;
    this.wallSize = [W, D, H];
    const bb = cfg.surfaces.baseboard;
    const boardMat = new THREE.MeshStandardMaterial({ color: bb.color, roughness: 0.5 });
    for (const [pos, rotZ, w] of [
      [[0, D / 2, H / 2], 0, W],
      [[0, -D / 2, H / 2], 0, W],
      [[W / 2, 0, H / 2], Math.PI / 2, D],
      [[-W / 2, 0, H / 2], Math.PI / 2, D],
    ] as [number[], number, number][]) {
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(w, H), wallMat);
      wall.rotation.x = Math.PI / 2;
      wall.rotation.y = rotZ;
      wall.position.set(pos[0], pos[1], pos[2]);
      // turn every wall to face into the room (dressForDisplay draws only that side); a half turn keeps the plane where it is
      const facing = new THREE.Vector3(0, 0, 1).applyEuler(wall.rotation);
      if (facing.x * -pos[0] + facing.y * -pos[1] < 0) wall.rotation.y += Math.PI;
      wall.layers.set(2); // seen by the sensor cameras only, so the dashboard can look inside
      wall.receiveShadow = true;
      this.dressing.push(wall);
      this.scene.add(wall);
      const board = new THREE.Mesh(new THREE.BoxGeometry(w, bb.thickness_m, bb.height_m), boardMat);
      board.rotation.z = rotZ;
      const inward = new THREE.Vector2(-pos[0], -pos[1]).normalize().multiplyScalar(bb.thickness_m / 2);
      board.position.set(pos[0] + inward.x, pos[1] + inward.y, bb.height_m / 2);
      board.layers.set(2);
      board.receiveShadow = true;
      this.dressing.push(board);
      this.scene.add(board);
    }
    const light = cfg.lighting;
    floor.receiveShadow = true;
    const c = condition;
    this.scene.environmentIntensity = light.environment_intensity * (c.environment_scale ?? 1);
    this.scene.userData.lighting = { exposure: c.exposure ?? light.exposure, level };
    // Image-based light does the ambient work; a soft-shadowed key light gives direction.
    this.scene.add(new THREE.HemisphereLight(c.fill_color ?? 0xffffff, c.fill_ground_color ?? 0x667788, level.fill_light_intensity * (c.fill_scale ?? 1)));
    const sun = new THREE.DirectionalLight(c.key_color ?? 0xfff4e6, level.key_light_intensity * (c.key_scale ?? 1));
    sun.position.set(...(c.key_position ?? [2, -3, 6]));
    sun.castShadow = level.shadows;
    sun.shadow.mapSize.set(level.shadow_map_size || 1, level.shadow_map_size || 1);
    sun.shadow.camera.left = -W / 2;
    sun.shadow.camera.right = W / 2;
    sun.shadow.camera.top = D / 2;
    sun.shadow.camera.bottom = -D / 2;
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 14;
    sun.shadow.radius = c.shadow_radius ?? 4;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.02;
    this.scene.add(sun);
    const box = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(W, D, H)),
      new THREE.LineBasicMaterial({ color: 0x556070 }),
    );
    box.position.z = H / 2;
    box.layers.set(1); // dashboard only
    this.overlays.push(box);
    this.scene.add(box);
  }

  /**
   * Make this sim look like a room for people to watch (MP3D-73): walls and skirting drawn, but each wall
   * only from inside, so the near ones vanish when you look in from outside; a glossy floor that mirrors
   * the figures; a quiet grid and no wire outline. Only for the room view: camera images come from
   * another Sim that never calls this, so the sensor cameras see what they always saw.
   */
  dressForDisplay(): void {
    for (const o of this.dressing) o.layers.enable(0);
    this.wallMat.side = THREE.FrontSide;
    this.wallMat.needsUpdate = true;
    this.scene.background = new THREE.Color(0x1c2028);
    this.floorMat.roughness = 0.55;
    if (!this.level.environment) return; // draft level: no mirror, it costs a second render of the room
    const [W, D] = this.wallSize;
    // the type declarations leave out the static shader that the module itself defines
    const base = (Reflector as unknown as { ReflectorShader: { fragmentShader: string } }).ReflectorShader;
    const mirror = new Reflector(new THREE.PlaneGeometry(W, D), {
      color: 0x888888,
      textureWidth: 1024,
      textureHeight: 1024,
      clipBias: 0.003,
      shader: {
        ...base,
        fragmentShader: base.fragmentShader.replace(
          "gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );",
          "gl_FragColor = vec4( base.rgb * 0.9, 0.32 );",
        ),
      },
    });
    (mirror.material as THREE.ShaderMaterial).transparent = true;
    (mirror.material as THREE.ShaderMaterial).depthWrite = false;
    mirror.position.z = 0.004;
    this.scene.add(mirror);
    for (const o of this.overlays) {
      if (o.type === "LineSegments") {
        o.visible = false;
        continue;
      }
      const m = (o as THREE.GridHelper).material as THREE.Material;
      m.transparent = true;
      m.opacity = 0.18;
    }
  }

  /** Put a sculpture in the room with its floor shadow. */
  addSculpture(o: SculptureObject): void {
    this.footprints.push(o.footprint);
    this.scene.add(o.mesh);
    const shadow = this.sculptureShadow(o.footprint);
    if (shadow) this.scene.add(shadow);
  }

  /** The soft floor shadow for a sculpture's footprint, or null on a level without contact shadows. */
  sculptureShadow(footprint: Pt[]): THREE.Mesh | null {
    if (!this.level.contact_shadows) return null;
    const e = footprintEllipse(footprint, 1.35);
    const m = contactShadow(e.rx, e.ry, 0.55);
    m.position.x = e.cx;
    m.position.y = e.cy;
    return m;
  }

  /**
   * Fetch what the room is made of: the HDR environment that lights it (not on the draft level)
   * and the floor and wall textures. `url` turns a repo-relative asset path into a fetchable URL.
   */
  async loadRoom(url: (path: string) => string): Promise<void> {
    const loader = new THREE.TextureLoader();
    const tex = async (path: string, srgb: boolean, w: number, h: number, tile: number) => {
      const t = await loader.loadAsync(url(path));
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(w / tile, h / tile);
      t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      t.anisotropy = 4;
      return t;
    };
    const [W, D, H] = this.wallSize;
    const apply = async (mat: THREE.MeshStandardMaterial, s: SurfaceTextures, w: number, h: number) => {
      const [map, normalMap, roughnessMap] = await Promise.all([
        tex(s.map, true, w, h, s.tile_m),
        tex(s.normal, false, w, h, s.tile_m),
        tex(s.roughness, false, w, h, s.tile_m),
      ]);
      Object.assign(mat, { map, normalMap, roughnessMap, color: new THREE.Color(0xffffff), roughness: 1 });
      mat.needsUpdate = true;
    };
    const lighting = this.level.environment
      ? loadEnvironment(url(this.cfg.lighting.hdri)).then((e) => (this.scene.userData.lighting.equirect = e))
      : Promise.resolve();
    // Walls share one material, so one repeat is shared: tiled by the longer wall; the seams are rarely visible.
    await Promise.all([
      lighting,
      apply(this.floorMat, this.cfg.surfaces.floor, W, D),
      apply(this.wallMat, this.cfg.surfaces.wall, Math.max(W, D), H),
    ]);
  }

  /**
   * Load the character and the animation library once, then give each of the `people` figures its own
   * copy bound by bone name. Figure 0 walks the original circle (or is the puppet); the others walk
   * seeded rings of their own, see crowd.ts. `clip` is the scripted walk.
   */
  async load(
    url: string,
    animationUrl: string,
    clip: string,
    people = 1,
    seed = 0,
    layout: "rings" | "crossing" = "rings",
    characters: Characters = "male",
    femaleUrl = url,
  ): Promise<void> {
    const loader = new GLTFLoader();
    const kinds = Array.from({ length: people }, (_, i) => avatarFor(characters, i));
    const [male, female, anims] = await Promise.all([
      kinds.includes("male") ? loader.loadAsync(url) : null,
      kinds.includes("female") ? loader.loadAsync(femaleUrl) : null,
      loader.loadAsync(animationUrl),
    ]);
    const models = { male: male?.scene, female: female?.scene };
    const { path_radius: radius, speed_mps: speed } = this.cfg.avatar;
    const maxRadius = Math.min(this.cfg.size[0], this.cfg.size[1]) / 2 - 0.5;
    const [W, D] = this.cfg.size;
    const paths =
      layout === "crossing" && people > 1
        ? crossingPaths(people, seed, { halfX: W / 2 - 0.8, halfY: D / 2 - 0.8 })
        : crowdPaths(people, seed, { radius, speed }, maxRadius);
    paths.forEach((path, i) => {
      const fig = new Figure(this.cfg, this.level.contact_shadows, path);
      const base = models[kinds[i]]!;
      // The first figure of each kind uses the loaded scene itself; the rest get their own copy.
      fig.attach(kinds.indexOf(kinds[i]) === i ? base : cloneSkinned(base), anims, clip, animationUrl);
      this.scene.add(fig.avatar);
      if (fig.shadow) this.scene.add(fig.shadow);
      this.figures.push(fig);
    });
  }

  /** The figure the puppet controls and the one-person paths use. */
  private get main(): Figure {
    return this.figures[0];
  }

  clearPuppet(): void {
    this.main.clearPuppet();
  }

  get puppeted(): boolean {
    return this.main.puppeted;
  }

  actionSeconds(name: string): number {
    return this.main.actionSeconds(name);
  }

  updatePuppet(p: PuppetState, dt: number, action: ActiveAction | null = null, manual: ManualGoals = {}): void {
    this.main.updatePuppet(p, dt, action, manual);
  }

  /** Every figure walks its ring at time `t` (the puppeted one stays where the puppet put it). */
  update(t: number): void {
    const { person_gap_m, object_margin_m, wall_margin_m } = this.cfg.collision;
    const rules = { personGap: person_gap_m, objectMargin: object_margin_m, halfX: this.cfg.size[0] / 2 - wall_margin_m, halfY: this.cfg.size[1] / 2 - wall_margin_m };
    const spots = resolveWalkers(
      this.figures.map((f) => f.wantedAt(t)),
      this.figures.map((f) => f.fixedInPlace),
      this.footprints,
      rules,
    );
    this.figures.forEach((f, i) => f.update(t, spots[i]));
  }

  /** Ground truth of the main figure. */
  groundTruth(): GtSkeleton {
    return this.main.groundTruth();
  }

  /** Ground truth of every figure, in figure order (index 0 is `groundTruth()`). */
  groundTruths(): GtSkeleton[] {
    return this.figures.map((f) => f.groundTruth());
  }
}
