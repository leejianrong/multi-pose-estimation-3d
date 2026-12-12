/**
 * How the puppet controls, the camera feeder and the room view talk (MP3D-39). They are separate
 * modules in one page, so they cannot share imports at run time; they share window events:
 *   posesim:puppet-cmd  controls -> feeder    what the user asked for
 *   posesim:puppet      feeder -> room view   where the figure is after each simulated frame
 *   window.__posesimView                      the room view's camera heading, for camera-relative keys
 */
import type { V3 } from "./limb-ik";
import type { LimbName, ManualGoals } from "./limb-goals";
import type { Performance } from "./performance";
import type { PuppetState } from "./puppet";

/** An action in progress: its name and how long it has been running (sim seconds). */
export interface ActiveAction {
  name: string;
  age: number;
}

export const PUPPET_FRAME = "posesim:puppet";
export const PUPPET_CMD = "posesim:puppet-cmd";
export const LABEL_EVENT = "posesim:label"; // feeder -> timeline: what the figure was doing in each frame; detail: FrameLabelEvent
export const PERFORMANCE_EVENT = "posesim:performance"; // a finished recording; detail: Performance

export interface PuppetFrame {
  enabled: boolean;
  state: PuppetState;
  dt: number;
  action: ActiveAction | null;
  target: [number, number] | null;
  limbs: ManualGoals; // limbs posed by hand
}

export type PuppetCmd =
  | { type: "enable"; on: boolean }
  | { type: "walkTo"; x: number; y: number }
  | { type: "face"; x: number; y: number } // turn on the spot to look at a point
  | { type: "action"; name: string }
  | { type: "limb"; limb: LimbName; goal: V3 | null } // pose a limb by hand; null releases it
  | { type: "record"; on: boolean } // start or stop recording a performance
  | { type: "replay"; performance: Performance } // play a recorded performance from its start
  | { type: "tour"; seed: number }; // walk a seeded tour of the objects: face each, dwell, act

export function sendCmd(cmd: PuppetCmd): void {
  window.dispatchEvent(new CustomEvent(PUPPET_CMD, { detail: cmd }));
}

export function sendFrame(frame: PuppetFrame): void {
  window.dispatchEvent(new CustomEvent(PUPPET_FRAME, { detail: frame }));
}

type View = { azimuth: number; puppetOn: boolean };
const view = (): View => ((window as unknown as { __posesimView?: View }).__posesimView ??= { azimuth: Math.PI / 2, puppetOn: false });

/** World angle the room view's camera looks along; the default view looks toward +Y. */
export const viewAzimuth = (): number => view().azimuth;
export const setViewAzimuth = (a: number): void => void (view().azimuth = a);
export const puppetOn = (): boolean => view().puppetOn;
export const setPuppetOn = (on: boolean): void => void (view().puppetOn = on);

/** The sim's ground-truth activity for one captured frame, on the same sim clock as fusion's events. */
export interface FrameLabelEvent {
  frame: number;
  t: number;
  activity: string;
}

export function sendLabel(e: FrameLabelEvent): void {
  window.dispatchEvent(new CustomEvent(LABEL_EVENT, { detail: e }));
}
