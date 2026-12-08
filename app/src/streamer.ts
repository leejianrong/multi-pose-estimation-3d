import * as THREE from "three";
import type { Calibration } from "./types";
import { cameraFromCalibration } from "./cameras";
import { StageStats } from "./metrics";
import { prepareRender } from "./lighting";

export interface CameraRig {
  calib: Calibration;
  camera: THREE.PerspectiveCamera;
  ws: WebSocket;
}

/** Wire format shared with python/posesim/messages.py: u32be header length, JSON header, JPEG. */
export function packFrame(header: object, jpeg: ArrayBuffer): ArrayBuffer {
  const h = new TextEncoder().encode(JSON.stringify(header));
  const out = new Uint8Array(4 + h.length + jpeg.byteLength);
  new DataView(out.buffer).setUint32(0, h.length, false);
  out.set(h, 4);
  out.set(new Uint8Array(jpeg), 4 + h.length);
  return out.buffer;
}

export class Streamer {
  readonly rigs: CameraRig[] = [];
  private renderer: THREE.WebGLRenderer;
  readonly canvas: HTMLCanvasElement;
  readonly sentAt = new Map<number, number>();
  /** Browser-side stage timings (render, bitmap, encode) per camera image, and per whole frame. */
  readonly stats = new StageStats();
  readonly captureTimes: number[] = [];

  /** `ports` null: no sockets, for offline rendering (use `render`, not `capture`). */
  constructor(
    calibs: Calibration[],
    ports: Record<string, number> | null,
    host = "127.0.0.1",
  ) {
    this.canvas = document.createElement("canvas");
    this.canvas.width = calibs[0].width;
    this.canvas.height = calibs[0].height;
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: false });
    this.renderer.setSize(this.canvas.width, this.canvas.height, false);
    for (const c of calibs) {
      const ws = (ports ? new WebSocket(`ws://${host}:${ports[c.id]}/frames`) : null) as WebSocket;
      if (ws) ws.binaryType = "arraybuffer";
      this.rigs.push({ calib: c, camera: cameraFromCalibration(c), ws });
    }
  }

  get connected(): boolean {
    return this.rigs.every((r) => r.ws?.readyState === WebSocket.OPEN);
  }

  /** Render every camera for this frame, return the bitmaps (for tiles) and send the JPEGs. */
  async capture(scene: THREE.Scene, frameId: number, tCapture: number): Promise<Map<string, ImageBitmap>> {
    const { bitmaps, packets } = await this.render(scene, frameId);
    // Send all three together. Rendering the cameras one after another takes a few hundred ms in
    // software GL, which would spread one frame's images further apart than fusion's matching
    // window; real cameras are triggered together, so the images of a frame leave together too.
    for (const { rig, jpeg } of packets) {
      if (rig.ws.readyState === WebSocket.OPEN)
        rig.ws.send(packFrame({ camera_id: rig.calib.id, frame_id: frameId, t_capture: tCapture }, jpeg));
    }
    return bitmaps;
  }

  /** Render every camera and encode the JPEGs, without sending anything. */
  async render(
    scene: THREE.Scene,
    frameId: number,
  ): Promise<{ bitmaps: Map<string, ImageBitmap>; packets: { rig: CameraRig; jpeg: ArrayBuffer }[] }> {
    const bitmaps = new Map<string, ImageBitmap>();
    const t0 = performance.now();
    this.sentAt.set(frameId, t0);
    const packets: { rig: CameraRig; jpeg: ArrayBuffer }[] = [];
    for (const rig of this.rigs) {
      const t1 = performance.now();
      prepareRender(this.renderer, scene);
      this.renderer.render(scene, rig.camera);
      const t2 = performance.now();
      bitmaps.set(rig.calib.id, await createImageBitmap(this.canvas)); // forces the GL work to finish
      const t3 = performance.now();
      const blob: Blob = await new Promise((res, rej) =>
        this.canvas.toBlob((b) => (b ? res(b) : rej(new Error("toBlob failed"))), "image/jpeg", 0.92),
      );
      this.stats.add("render_ms", t2 - t1);
      this.stats.add("bitmap_ms", t3 - t2);
      this.stats.add("encode_ms", performance.now() - t3);
      packets.push({ rig, jpeg: await blob.arrayBuffer() });
    }
    this.stats.add("capture_frame_ms", performance.now() - t0);
    this.captureTimes.push(t0);
    return { bitmaps, packets };
  }
}
