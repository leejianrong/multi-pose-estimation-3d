import type * as THREE from "three";
import { readSession } from "./session";
import { Dashboard } from "./dashboard";
import { buildSculpture, type ObjectSpec } from "./objects";
import { ZoneTracker, distanceToPolygon, pelvisXY } from "./proximity";
import { resolveCondition, resolveLevel, type ConditionsConfig, type RenderConfig } from "./render";
import { frameLabel, type FrameLabel } from "./labels";
import { PerformancePlayer, parsePerformance, type Performance } from "./performance";
import { planTour } from "./tour";
import { PuppetSession } from "./puppet-session";
import { Sim } from "./sim";
import { PENTATONIC_HZ, ProximityMixer, ToneVoice, pulseIntensity, startOnGesture } from "./sound";
import { waitingBanner } from "./status";
import { Streamer } from "./streamer";
import type { Calibration, GtSkeleton, Pose2D, RoomConfig, Skeleton3D } from "./types";

const q = new URLSearchParams(location.search);
const scenario = q.get("scenario") !== null;
const duration = Number(q.get("duration") ?? 20); // sim seconds, scenario mode
const camFps = Number(q.get("fps") ?? 10);
const host = q.get("host") ?? "127.0.0.1";

async function json<T>(url: string): Promise<T> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r.json() as Promise<T>;
}

/** Keep a websocket subscription alive; the returned function says whether it is connected now. */
function subscribe<T>(url: string, onMsg: (m: T) => void): () => boolean {
  let ws: WebSocket;
  const open = () => {
    ws = new WebSocket(url);
    ws.onmessage = (e) => onMsg(JSON.parse(e.data as string) as T);
    ws.onclose = () => setTimeout(open, 1000);
  };
  open();
  return () => ws.readyState === WebSocket.OPEN;
}

/** A reconnecting websocket we only write to; messages sent while it is down are dropped. */
function sender(url: string): (m: unknown) => void {
  let ws: WebSocket;
  const open = () => {
    ws = new WebSocket(url);
    ws.onclose = () => setTimeout(open, 1000);
  };
  open();
  return (m) => {
    if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(m));
  };
}

/**
 * Offline render (?render=1): draw the scripted scenario as fast as the machine allows, with no
 * services running, and hand each camera's JPEG to the driver (`window.__saveFrame`, exposed by
 * app/scripts/render_frames.mjs). The pipeline can then play the files back at the true camera rate.
 * Open loop: the sculptures do not pulse, since nothing is fed back from the pipeline.
 */
async function renderOffline(
  sim: Sim,
  calibs: Calibration[],
  fps: number,
  duration: number,
  quality: string,
  pose: (frame: number) => FrameLabel,
): Promise<void> {
  const save = (window as unknown as { __saveFrame: (cam: string, frame: number, b64: string) => Promise<void> }).__saveFrame;
  const streamer = new Streamer(calibs, null);
  const gt: Record<number, GtSkeleton> = {};
  const people: Record<number, GtSkeleton[]> = {}; // every person's ground truth, only with more than one
  const labels: Record<number, FrameLabel> = {};
  const t0 = performance.now();
  const frames = Math.round(duration * fps);
  for (let i = 0; i < frames; i++) {
    labels[i] = pose(i); // sim clock, so the recording does not depend on how long rendering took
    gt[i] = sim.groundTruth();
    if (sim.figures.length > 1) people[i] = sim.groundTruths();
    const { packets } = await streamer.render(sim.scene, i);
    for (const { rig, jpeg } of packets) {
      const url = await new Promise<string>((res) => {
        const r = new FileReader();
        r.onload = () => res(r.result as string);
        r.readAsDataURL(new Blob([jpeg]));
      });
      await save(rig.calib.id, i, url.slice(url.indexOf(",") + 1));
    }
  }
  (window as unknown as { __report: unknown }).__report = {
    quality,
    condition: sim.condition.name,
    frames,
    fps,
    render_total_s: (performance.now() - t0) / 1000,
    render_stage_ms: streamer.stats.summary(),
    gt_by_frame: gt,
    people: sim.figures.length,
    gt_people_by_frame: people,
    labels_by_frame: labels,
    performance: q.get("performance") ?? (q.get("tour") !== null ? `tour:${q.get("tour")}` : null),
    performance_plan: (window as unknown as { __performance: Performance | null }).__performance,
  };
  document.title = "DONE";
}

async function main(): Promise<void> {
  const root = document.getElementById("app")!;
  const cfg = await json<RoomConfig>("/repo/config/room.json");
  const calibs = await Promise.all(cfg.cameras.map((c) => json<Calibration>(`/repo/calibration/${c.id}.json`)));
  const level = resolveLevel(await json<RenderConfig>("/repo/config/render.json"), q.get("quality"));
  const condition = resolveCondition(await json<ConditionsConfig>("/repo/config/lighting_conditions.json"), q.get("condition"));
  const sim = new Sim(cfg, level, condition);
  const { objects: specs } = await json<{ objects: ObjectSpec[] }>("/repo/config/objects.json");
  const sculptures = specs.map(buildSculpture);
  for (const o of sculptures) sim.addSculpture(o);
  const zones = new ZoneTracker();
  // Silent in headless scenario runs: no audio device, and the pulse alone is enough to check.
  const voiceFor = (i: number) => (scenario ? { setGain() {}, setPan() {} } : new ToneVoice(PENTATONIC_HZ[i % PENTATONIC_HZ.length]));
  const mixer = new ProximityMixer(
    sculptures.map((o, i) => ({ id: o.spec.id, x: o.spec.position[0], voice: voiceFor(i) })),
    cfg.size[0] / 2,
  );
  if (!scenario) startOnGesture();
  const gains: Record<string, number> = {};
  await sim.loadRoom((p) => `/repo/${p}`);
  // ?people=N (1 to 5): that many scripted walkers, ?seed=S for their paths; ?layout=crossing sends them back and forth across the room instead of round rings
  const session = readSession(undefined, location.search);
  const people = session.people;
  await sim.load(`/repo/${cfg.avatar.path}`, `/repo/${cfg.avatar.animation_path}`, cfg.avatar.clip, people, session.seed, session.layout, session.characters, `/repo/${cfg.avatar.female_path}`);
  // ?performance=<repo path>: replay a recorded puppet performance instead of the scripted walk.
  const perfPath = q.get("performance");
  // ?tour=<seed>: a seeded waypoint tour of the objects (dwell, face, act) instead.
  const tourSeed = q.get("tour");
  const perf: Performance | null = perfPath
    ? parsePerformance(await json<unknown>(`/repo/${perfPath}`))
    : tourSeed !== null
      ? planTour({
          seed: Number(tourSeed),
          objects: sculptures.map((o) => ({ id: o.spec.id, footprint: o.footprint })),
          cfg,
          fps: camFps,
          start: [0, 0, Math.PI / 2],
          actionSeconds: (n) => sim.actionSeconds(n),
          stops: q.get("stops") ? Number(q.get("stops")) : undefined,
        })
      : null;
  (window as unknown as { __performance: Performance | null }).__performance = perf; // so a run can keep the plan
  const replay = perf && new PuppetSession(sim, cfg, camFps, perf.start);
  replay?.setObjects(sculptures.map((o) => o.footprint));
  const player = perf && replay && new PerformancePlayer(perf, replay);
  const pose = (frame: number): FrameLabel => {
    if (player) return frameLabel(player.step(frame));
    sim.update(frame / camFps);
    return frameLabel(null);
  };
  const runSeconds = perf ? perf.frames / camFps : duration;
  if (q.get("render") !== null) return renderOffline(sim, calibs, camFps, runSeconds, level.name, pose);
  const streamer = new Streamer(calibs, cfg.services.nodes, host);
  const dash = new Dashboard(root, sim.scene, calibs.map((c) => c.id), !scenario);
  dash.browserStats = streamer.stats;
  dash.captureTimes = streamer.captureTimes;

  const poseUp = new Map<string, () => boolean>();
  for (const c of calibs)
    poseUp.set(c.id, subscribe<Pose2D>(`ws://${host}:${cfg.services.nodes[c.id]}/poses`, (m) => dash.onPose2D(m)));
  // Ground truth exists only here, so report this frame's error to fusion for other dashboards.
  const reportAccuracy = sender(`ws://${host}:${cfg.services.fusion}/accuracy`);
  const fusionUp = subscribe<Skeleton3D>(`ws://${host}:${cfg.services.fusion}`, (m) => {
    const err = dash.onSkeleton(m, streamer.sentAt.get(m.frame_id));
    if (err !== null) reportAccuracy({ frame_id: m.frame_id, mpjpe_mm: err * 1000 });
    const nearest: Record<string, number> = {};
    for (const person of m.people) {
      const pelvis = pelvisXY(person.joints);
      if (!pelvis) continue;
      for (const o of sculptures) {
        const d = distanceToPolygon(pelvis, o.footprint);
        nearest[o.spec.id] = Math.min(nearest[o.spec.id] ?? Infinity, d);
        for (const e of zones.update(person.track_id, o.spec.id, d, m.t_capture)) dash.onZoneEvent(e);
      }
    }
    Object.assign(gains, mixer.update(nearest));
  });

  // Headless scenario runs share the CPU with the pose nodes, so the dashboard redraws rarely.
  const loop = () => {
    const t = performance.now() / 1000;
    for (const o of sculptures) {
      const mat = o.mesh.material as THREE.MeshPhysicalMaterial;
      mat.emissive.set(o.spec.color);
      mat.emissiveIntensity = pulseIntensity(gains[o.spec.id] ?? 0, t);
    }
    dash.draw();
    if (scenario) setTimeout(loop, 1000);
    else requestAnimationFrame(loop);
  };
  loop(); // draw before the services are up, so the page is never blank
  const down = () => [
    ...streamer.rigs.filter((r) => r.ws.readyState !== WebSocket.OPEN).map((r) => r.calib.id),
    ...(fusionUp() ? [] : ["fusion"]),
  ];
  while (down().length > 0) {
    dash.banner = waitingBanner(down());
    await new Promise((r) => setTimeout(r, 500));
  }
  dash.banner = "";
  await new Promise((r) => setTimeout(r, 500));

  const labels: Record<number, FrameLabel> = {};
  const gtPeople: Record<number, GtSkeleton[]> = {};
  let frameId = 0;
  let busy = false;
  const maxFrames = Math.round(runSeconds * camFps);
  const tick = async () => {
    if (busy) return;
    busy = true;
    const t = frameId / camFps; // sim clock: deterministic regardless of wall pacing
    labels[frameId] = pose(frameId);
    const gt = sim.groundTruth();
    if (sim.figures.length > 1) gtPeople[frameId] = sim.groundTruths();
    const bitmaps = await streamer.capture(sim.scene, frameId, t);
    dash.onFrameSent(frameId, gt, bitmaps);
    frameId++;
    busy = false;
    if (scenario && frameId >= maxFrames) {
      clearInterval(timer);
      await new Promise((r) => setTimeout(r, 3000)); // let the pipeline drain
      (window as unknown as { __report: unknown }).__report = { ...dash.report(), quality: level.name, labels_by_frame: labels, performance_plan: perf, people: sim.figures.length, gt_people_by_frame: gtPeople };
      document.title = "DONE";
    }
  };
  const timer = setInterval(tick, 1000 / camFps);
}

main().catch((e) => {
  document.body.textContent = `error: ${e}`;
  (window as unknown as { __error: string }).__error = String(e);
});
