export interface Calibration {
  version: number;
  id: string;
  width: number;
  height: number;
  K: number[][];
  dist: number[];
  R: number[][];
  t: number[];
}

export interface SurfaceTextures {
  map: string;
  normal: string;
  roughness: string;
  tile_m: number;
}

/** Settings for the controlled figure (config/room.json avatar.puppet). */
export interface PuppetSettings {
  speed_mps: number;
  turn_rate_rad_s: number;
  arrive_m: number;
  wall_margin_m: number;
  blend_s: number; // time to cross-fade between clips
  clips: Record<string, string>; // idle and walk: name -> clip in the animation library
  actions: Record<string, ActionSpec>;
}

/** A waypoint tour (config/room.json avatar.tour): walk up to objects, face them, dwell and act. */
export interface TourSettings {
  stops: number;
  stand_distance_m: number; // how far from the object's edge the figure stops
  dwell_s: [number, number]; // seeded range for how long it stays at each object
  actions: string[]; // what it may do there
  tail_s: number; // quiet time after the last stop
}

/** A one-button action. `clip` blends in an animation; `arms` poses an arm by inverse kinematics. */
export interface ActionSpec {
  clip?: string;
  /** a sequence of clips (a jump: take-off, air, landing); `lift_m` hops the figure off the floor during one */
  segments?: { clip: string; seconds: number; lift_m?: number }[];
  seconds?: number; // how long it lasts; a clip's own length when omitted
  /** hand position per side, in arm lengths from the shoulder: [forward, right, up] of the figure */
  arms?: Partial<Record<"left" | "right", [number, number, number]>>;
  wiggle?: Partial<Record<"left" | "right", [number, number, number]>>; // added, times sin(2 pi hz t)
  hz?: number;
}

export interface RoomConfig {
  size: [number, number, number];
  camera_width: number;
  camera_height: number;
  cameras: { id: string }[];
  avatar: {
    path: string;
    female_path: string;
    animation_path: string;
    clip: string;
    path_radius: number;
    speed_mps: number;
    shoulder_to_ankle_m: number;
    puppet: PuppetSettings;
    tour: TourSettings;
  };
  services: { nodes: Record<string, number>; fusion: number };
  surfaces: {
    floor: SurfaceTextures;
    wall: SurfaceTextures;
    baseboard: { height_m: number; thickness_m: number; color: string };
  };
  collision: { person_gap_m: number; object_margin_m: number; wall_margin_m: number };
  lighting: { hdri: string; environment_intensity: number; exposure: number };
  audio: { rolloff: number; min_distance_m: number; source_height_m: number };
  action_sounds: Record<string, import("./action-sound").ActionPatch>;
  action_sound_latency_ms: number;
  limb_mapping: import("./limb-map").LimbMapping;
}

export type Joint3 = [number, number, number];
export type GtSkeleton = (Joint3 | null)[]; // 17 COCO joints, room frame, metres

export interface Person2D {
  bbox: number[];
  score: number;
  keypoints: number[][];
}
export interface Pose2D {
  camera_id: string;
  frame_id: number;
  t_capture: number;
  people: Person2D[];
  timings_ms: Record<string, number>;
}
export interface Person3D {
  track_id: number;
  joints: (number[] | null)[];
  partial: boolean;
  views: string[];
}
export interface Skeleton3D {
  frame_id: number;
  t_capture: number;
  people: Person3D[];
  cameras_used: string[];
  cameras_down: string[];
  timings_ms: Record<string, number>;
}

/** A design (python/posesim/layout.py, docs/layout.md): the one file for room, cameras, objects, speakers. */
export interface LayoutCamera {
  id: string;
  position: [number, number, number];
  target: [number, number, number];
  vfov_deg: number;
  dist: [number, number, number, number, number];
}
export interface LayoutObject {
  id: string;
  seed: number;
  position: [number, number];
  yaw_deg: number;
  size: [number, number, number];
  waves: number;
  amplitude: number;
  color: string;
  material?: "resin" | "matte" | "metal";
}
export interface LayoutSpeaker {
  id: string;
  position: [number, number, number];
  channel: "left" | "right";
}
export interface Layout {
  version: 2;
  name: string;
  room: { size: [number, number, number] };
  image: { width: number; height: number };
  cameras: LayoutCamera[];
  objects: LayoutObject[];
  speakers: LayoutSpeaker[];
}
export type ElementKind = "camera" | "object" | "speaker";
