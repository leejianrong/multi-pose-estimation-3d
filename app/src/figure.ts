import * as THREE from "three";
import { actionSeconds, liftAt, segmentAt } from "./action-timeline";
import { contactShadow } from "./contact-shadow";
import { walkerAt, type WalkerPath } from "./crowd";
import { solveTwoBone, type V3 } from "./limb-ik";
import { LIMBS, limbGoals, type LimbGoals, type LimbName, type ManualGoals } from "./limb-goals";
import type { PuppetState } from "./puppet";
import type { ActiveAction } from "./puppet-bus";
import type { GtSkeleton, RoomConfig } from "./types";

// COCO-17 index -> joint node names of the Quaternius universal humanoid rig (left/right is
// still resolved at load, see resolveSides).
const BONES = {
  shoulder: ["upperarm_l", "upperarm_r"],
  elbow: ["lowerarm_l", "lowerarm_r"],
  wrist: ["hand_l", "hand_r"],
  hip: ["thigh_l", "thigh_r"],
  knee: ["calf_l", "calf_r"],
  ankle: ["foot_l", "foot_r"],
  toe: ["ball_l", "ball_r"],
} as const;
// COCO indices of [left, right] for each joint kind
const COCO: Record<string, [number, number]> = {
  shoulder: [5, 6],
  elbow: [7, 8],
  wrist: [9, 10],
  hip: [11, 12],
  knee: [13, 14],
  ankle: [15, 16],
};


/**
 * One person in the room: the rigged avatar, its animation mixer, and everything that moves it, either
 * along a scripted ring or driven as the puppet (clip blending plus two-bone IK for the limbs).
 * Sim holds one or more of these; MP3D-53 added the rest to the original single avatar.
 */
export class Figure {
  readonly avatar = new THREE.Group();
  readonly shadow?: THREE.Mesh;
  private mixer?: THREE.AnimationMixer;
  private duration = 1;
  private nodes: Record<string, THREE.Object3D> = {};
  private swapSides = false;
  private yawOffset = 0;
  private actions: Record<string, THREE.AnimationAction> = {};
  private puppetMode = false;

  constructor(
    private cfg: RoomConfig,
    contactShadows: boolean,
    public path: WalkerPath,
  ) {
    if (contactShadows) this.shadow = contactShadow(0.45, 0.45, 0.5);
  }

  /** Bind `model` (this figure's own copy of the character) to the animation library, and play `clip`. */
  attach(model: THREE.Object3D, anims: { animations: THREE.AnimationClip[] }, clip: string, animationUrl: string): void {
    model.rotation.x = Math.PI / 2; // glTF is Y-up, the room is Z-up
    this.avatar.add(model);
    model.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    model.traverse((o) => (this.nodes[o.name] = o));
    this.mixer = new THREE.AnimationMixer(model);
    const walk = THREE.AnimationClip.findByName(anims.animations, clip);
    if (!walk) throw new Error(`clip ${clip} not found in ${animationUrl}`);
    this.duration = walk.duration;
    this.mixer.clipAction(walk).play();
    // The clips the controlled figure blends between; all run, and weights pick which is visible.
    const { clips, actions } = this.cfg.avatar.puppet;
    const wanted: Record<string, string> = { ...clips };
    for (const [name, spec] of Object.entries(actions)) {
      if (spec.clip) wanted[name] = spec.clip;
      spec.segments?.forEach((g, i) => (wanted[`${name}:${i}`] = g.clip));
    }
    for (const [name, clipName] of Object.entries(wanted)) {
      const c = THREE.AnimationClip.findByName(anims.animations, clipName);
      if (!c) throw new Error(`clip ${clipName} not found in ${animationUrl}`);
      const a = this.mixer.clipAction(c);
      a.play();
      this.actions[name] = a;
    }
    this.setScriptedWeights();
    this.pose(this.path.clipOffset);
    // Rescale so shoulder-to-ankle matches the config.
    model.updateMatrixWorld(true);
    const span = Math.abs(this.world(BONES.shoulder[0]).z - this.world(BONES.ankle[0]).z);
    model.scale.setScalar(this.cfg.avatar.shoulder_to_ankle_m / span);
    this.resolveSides();
  }

  private world(name: string): THREE.Vector3 {
    return this.nodes[name].getWorldPosition(new THREE.Vector3());
  }

  /** Decide which named side is the person's anatomical left, and which way they face. */
  private resolveSides(): void {
    this.avatar.rotation.z = 0;
    this.avatar.position.set(0, 0, 0);
    this.avatar.updateMatrixWorld(true);
    const [tl, tr] = BONES.toe.map((n) => this.world(n));
    const [al, ar] = BONES.ankle.map((n) => this.world(n));
    // On this rig the ball joints sit in front of the ankles. If a different avatar has them behind,
    // left/right come out swapped in analyze_run.py (as-is MPJPE worse than swapped): negate here.
    const fwd = tl.sub(al).add(tr.sub(ar));
    fwd.z = 0;
    fwd.normalize();
    // anatomical right-hand side of a person facing `fwd` with +Z up is fwd x up
    const rightVec = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 0, 1));
    const [sl, sr] = BONES.shoulder.map((n) => this.world(n));
    this.swapSides = sr.sub(sl).dot(rightVec) < 0; // named "R" is actually on the left
    this.yawOffset = -Math.atan2(fwd.y, fwd.x); // rotate so the person faces +X at yaw 0
  }

  private pose(t: number): void {
    this.mixer?.setTime(t % this.duration);
  }

  /** Scripted walk: only the scripted clip is visible. */
  private setScriptedWeights(): void {
    for (const [name, a] of Object.entries(this.actions)) a.setEffectiveWeight(this.cfg.avatar.puppet.clips[name] === this.cfg.avatar.clip ? 1 : 0);
  }

  /** Back to the scripted circle walk (used when puppet control is switched off). */
  clearPuppet(): void {
    if (!this.puppetMode) return;
    this.puppetMode = false;
    for (const a of Object.values(this.actions)) a.timeScale = 1;
    this.setScriptedWeights();
  }

  get puppeted(): boolean {
    return this.puppetMode;
  }

  /** How long an action lasts, in seconds: its configured time, its segments, else its clip's own length. */
  actionSeconds(name: string): number {
    const spec = this.cfg.avatar.puppet.actions[name];
    if (!spec) return 0;
    return actionSeconds(spec, () => this.actions[name]?.getClip().duration ?? 1);
  }

  private clipKey: string | null = null; // the clip an action last started, to restart it when it changes

  /**
   * Put the figure where the puppet is and advance its animation by `dt`. `action` is the action
   * in progress, if any: a clip is blended in (restarted at age 0), arms are posed by IK. `manual`
   * are limb goals set by hand; they win over the action's.
   * Deterministic: the same states and dts give the same frames.
   */
  updatePuppet(p: PuppetState, dt: number, action: ActiveAction | null = null, manual: ManualGoals = {}): void {
    this.puppetMode = true;
    const cfg = this.cfg.avatar;
    const spec = action ? cfg.puppet.actions[action.name] : undefined;
    const seg = spec && action ? segmentAt(spec, action.age) : null;
    const key = seg ? (spec!.segments ? `${action!.name}:${seg.index}` : action!.name) : null;
    const clipped = key && this.actions[key] ? key : null;
    const want = clipped ?? (p.speed > 0.05 ? "walk" : "idle");
    const startedKey = clipped ? `${action!.name}@${seg!.index}` : null;
    if (clipped && (startedKey !== this.clipKey || action!.age < dt * 0.5)) this.actions[clipped].time = 0; // each clip starts at its beginning
    this.clipKey = startedKey;
    const rate = dt / Math.max(cfg.puppet.blend_s, 1e-3);
    for (const [name, a] of Object.entries(this.actions)) {
      const target = name === want ? 1 : 0;
      const w = a.getEffectiveWeight();
      a.setEffectiveWeight(w + Math.max(-rate, Math.min(rate, target - w)));
    }
    if (this.actions.walk) this.actions.walk.timeScale = Math.max(p.speed, 0.3) / cfg.speed_mps;
    this.mixer?.update(dt);
    this.avatar.position.set(p.x, p.y, spec && action ? liftAt(spec, action.age) : 0);
    this.avatar.rotation.z = p.heading + this.yawOffset;
    this.shadow?.position.set(p.x, p.y, 0.004);
    this.avatar.updateMatrixWorld(true);
    this.poseLimbs(limbGoals(spec ?? null, action?.age ?? 0, manual), p.heading, rate);
  }

  private limbWeight: Record<LimbName, number> = { left_hand: 0, right_hand: 0, left_foot: 0, right_foot: 0 };
  private limbLast: LimbGoals = {};

  /** Pose the limbs that have goals by IK, fading each in and out; the animation drives the rest. */
  private poseLimbs(goals: LimbGoals, heading: number, rate: number): void {
    for (const limb of Object.keys(LIMBS) as LimbName[]) {
      const g = goals[limb];
      if (g) this.limbLast[limb] = g;
      const w = this.limbWeight[limb];
      this.limbWeight[limb] = w + Math.max(-rate, Math.min(rate, (g ? 1 : 0) - w));
      const last = this.limbLast[limb];
      if (this.limbWeight[limb] > 0 && last) this.reach(limb, last, heading, this.limbWeight[limb]);
      else delete this.limbLast[limb];
    }
  }

  /** Move one limb toward its goal by weight `w` (0 = as animated). */
  private reach(limb: LimbName, goal: V3, heading: number, w: number): void {
    const { side, leg } = LIMBS[limb];
    const idx = (side === "left") !== this.swapSides ? 0 : 1;
    const upper = this.nodes[(leg ? BONES.hip : BONES.shoulder)[idx]];
    const lower = this.nodes[(leg ? BONES.knee : BONES.elbow)[idx]];
    const end = this.nodes[(leg ? BONES.ankle : BONES.wrist)[idx]];
    const S = upper.getWorldPosition(new THREE.Vector3());
    const E0 = lower.getWorldPosition(new THREE.Vector3());
    const W0 = end.getWorldPosition(new THREE.Vector3());
    const l1 = S.distanceTo(E0);
    const l2 = E0.distanceTo(W0);
    const fwd = new THREE.Vector3(Math.cos(heading), Math.sin(heading), 0);
    const right = new THREE.Vector3(Math.sin(heading), -Math.cos(heading), 0);
    const L = l1 + l2;
    const want = S.clone().addScaledVector(fwd, goal[0] * L).addScaledVector(right, goal[1] * L).add(new THREE.Vector3(0, 0, goal[2] * L));
    const T = W0.clone().lerp(want, w);
    const out = (side === "left" ? -1 : 1) * 0.5;
    // arms bend down and outward; legs bend forward (knees), a little outward
    const pole = leg ? fwd.clone().addScaledVector(right, out * 0.4) : new THREE.Vector3(0, 0, -1).addScaledVector(right, out * 1.4);
    const E = new THREE.Vector3(...solveTwoBone(S.toArray() as V3, T.toArray() as V3, l1, l2, pole.toArray() as V3));
    this.aim(upper, S, E0, E);
    const E1 = lower.getWorldPosition(new THREE.Vector3());
    const W1 = end.getWorldPosition(new THREE.Vector3());
    const endGoal = E1.clone().addScaledVector(T.clone().sub(E1).normalize(), l2);
    this.aim(lower, E1, W1, endGoal);
  }

  /** Rotate `bone` (at `from`) so the point that is at `now` moves to `want`. */
  private aim(bone: THREE.Object3D, from: THREE.Vector3, now: THREE.Vector3, want: THREE.Vector3): void {
    const dq = new THREE.Quaternion().setFromUnitVectors(now.clone().sub(from).normalize(), want.clone().sub(from).normalize());
    const world = bone.getWorldQuaternion(new THREE.Quaternion()).premultiply(dq);
    const parent = bone.parent!.getWorldQuaternion(new THREE.Quaternion());
    bone.quaternion.copy(parent.invert().multiply(world));
    bone.updateMatrixWorld(true);
  }

  /** Where the scripted path wants this figure at `t`, or where the puppet has it. */
  wantedAt(t: number): [number, number] {
    if (this.puppetMode) return [this.avatar.position.x, this.avatar.position.y];
    const at = walkerAt(this.path, t);
    return [at.x, at.y];
  }

  get fixedInPlace(): boolean {
    return this.puppetMode;
  }

  /** Walk this figure's ring (the original circle for figure 0); t in seconds. Does nothing while puppeted. */
  update(t: number, spot?: [number, number]): void {
    if (this.puppetMode) return;
    const at = { ...walkerAt(this.path, t) };
    if (spot) [at.x, at.y] = spot; // where the collision rules let it stand
    this.avatar.position.set(at.x, at.y, 0);
    this.avatar.rotation.z = at.heading + this.yawOffset; // facing the tangent
    this.shadow?.position.set(at.x, at.y, 0.004);
    this.pose(t + this.path.clipOffset);
    this.avatar.updateMatrixWorld(true);
  }

  groundTruth(): GtSkeleton {
    const gt: GtSkeleton = Array(17).fill(null);
    for (const [kind, [iL, iR]] of Object.entries(COCO)) {
      const [nl, nr] = BONES[kind as keyof typeof BONES];
      const left = this.swapSides ? nr : nl;
      const right = this.swapSides ? nl : nr;
      gt[iL] = this.world(left).toArray() as [number, number, number];
      gt[iR] = this.world(right).toArray() as [number, number, number];
    }
    return gt;
  }
}
