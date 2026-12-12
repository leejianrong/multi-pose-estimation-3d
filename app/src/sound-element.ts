/**
 * <posesim-sound>: the proximity tones as a web component for indah's custom-component seam.
 * Listens to fusion directly: one tone per sculpture, panned by its x, loud when a person is
 * close; each detected gesture (fusion's /gestures stream) also plays its own sound on the sculpture
 * nearest the person. Props: config (room.json), objects (sculpture specs), speakers (the design's speakers: each
 * tone is spread over them by distance), host. The person nearest a sculpture also shapes its tone: a
 * higher hand opens the filter, faster limbs are louder. Click once to unlock audio.
 */
import { ActionSounder, type GestureEvent } from "./action-sound";
import { ToneActionVoice } from "./action-voice";
import { LimbMixer } from "./limb-map";
import { buildSculpture, type ObjectSpec } from "./objects";
import { distanceToPolygon, pelvisXY } from "./proximity";
import { PENTATONIC_HZ, ProximityMixer, SpeakerBus, ToneVoice, startOnGesture } from "./sound";
import type { LayoutSpeaker, RoomConfig, Skeleton3D } from "./types";

export default class Sound extends HTMLElement {
  #label = document.createElement("div");
  #cfg?: RoomConfig;
  #specs: ObjectSpec[] = [];
  #host = "127.0.0.1";
  #started = false;
  #speakers: LayoutSpeaker[] = [];
  #mixer?: ProximityMixer;

  constructor() {
    super();
    this.#label.style.cssText = "font:12px ui-monospace,monospace;color:var(--muted,#666);padding:4px 0";
    this.#label.textContent = "sound: click the page once to enable";
    this.attachShadow({ mode: "open" }).append(this.#label);
  }

  set config(v: RoomConfig) {
    this.#cfg = v;
    this.#maybeStart();
  }
  set objects(v: ObjectSpec[]) {
    this.#specs = v ?? [];
    this.#maybeStart();
  }
  set speakers(v: LayoutSpeaker[]) {
    this.#speakers = v ?? [];
    this.#mixer?.setSpeakers(this.#speakers);
  }
  set host(v: string) {
    this.#host = v;
  }
  connectedCallback(): void {
    this.#maybeStart();
  }

  #maybeStart(): void {
    if (this.#started || !this.isConnected || !this.#cfg || !this.#specs.length) return;
    this.#started = true;
    const cfg = this.#cfg;
    const sculptures = this.#specs.map(buildSculpture);
    const bus = new SpeakerBus();
    const voices = sculptures.map((_, i) => new ToneVoice(PENTATONIC_HZ[i % PENTATONIC_HZ.length], bus));
    const mixer = new ProximityMixer(
      sculptures.map((o, i) => ({ id: o.spec.id, x: o.spec.position[0], y: o.spec.position[1], voice: voices[i] })),
      cfg.size[0] / 2,
      { speakers: this.#speakers, law: cfg.audio },
    );
    this.#mixer = mixer;
    const limbs = new LimbMixer(cfg.limb_mapping, sculptures.map((o, i) => ({ id: o.spec.id, footprint: o.footprint, voice: voices[i] })));
    startOnGesture();
    const sounder = new ActionSounder(
      cfg.action_sounds,
      sculptures.map((o) => ({ id: o.spec.id, x: o.spec.position[0], footprint: o.footprint })),
      cfg.size[0] / 2,
      new ToneActionVoice(),
    );
    const openGestures = () => {
      const ws = new WebSocket(`ws://${this.#host}:${cfg.services.fusion}/gestures`);
      ws.onmessage = (e) => sounder.onGesture(JSON.parse(e.data as string) as GestureEvent);
      ws.onclose = () => setTimeout(openGestures, 1000);
    };
    openGestures();
    const open = () => {
      const ws = new WebSocket(`ws://${this.#host}:${cfg.services.fusion}`);
      ws.onmessage = (e) => {
        const m = JSON.parse(e.data as string) as Skeleton3D;
        sounder.onSkeleton(m);
        limbs.update(m);
        const nearest: Record<string, number> = {};
        for (const person of m.people) {
          const pelvis = pelvisXY(person.joints);
          if (!pelvis) continue;
          for (const o of sculptures) nearest[o.spec.id] = Math.min(nearest[o.spec.id] ?? Infinity, distanceToPolygon(pelvis, o.footprint));
        }
        const gains = mixer.update(nearest);
        this.#label.textContent = "sound: " + Object.entries(gains).map(([k, g]) => `${k} ${g.toFixed(2)}`).join("  ");
      };
      ws.onclose = () => setTimeout(open, 1000);
    };
    open();
  }
}
