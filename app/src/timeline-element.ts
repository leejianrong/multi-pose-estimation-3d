/**
 * <posesim-timeline>: what the figure was doing against what the detectors said (MP3D-52).
 * One row per gesture. Grey bars are the sim's own label windows; a tick is a detection. Green
 * is a hit, a red outline on a bar is a missed gesture, a red tick a false detection. The log
 * beneath lists the same, newest last. Needs the puppet on: only then is there a label to compare.
 * Props: config (room.json, for the fusion port), host.
 */
import type { GestureEvent } from "./action-sound";
import gestureConfig from "../../config/gestures.json";
import { describe, GESTURES, GestureTimeline } from "./gesture-timeline";
import { LABEL_EVENT, type FrameLabelEvent } from "./puppet-bus";
import type { RoomConfig } from "./types";

const SPAN_S = 60; // seconds shown
const ROW = 20;
const LEFT = 64;
const W = 640;

export default class Timeline extends HTMLElement {
  #canvas = document.createElement("canvas");
  #log = document.createElement("pre");
  #tl = new GestureTimeline(gestureConfig.match);
  #cfg?: RoomConfig;
  #host = "127.0.0.1";
  #ws?: WebSocket;
  #dirty = true;
  #timer?: number;
  #onLabel = (e: Event) => {
    const d = (e as CustomEvent<FrameLabelEvent>).detail;
    if (d.frame === 0) this.#tl = new GestureTimeline(gestureConfig.match); // a new run starts the clock again
    this.#tl.onLabel(d.t, d.activity);
    this.#dirty = true;
  };

  constructor() {
    super();
    this.#canvas.width = W;
    this.#canvas.height = ROW * GESTURES.length + 22;
    this.#log.style.cssText = "font:12px ui-monospace,monospace;margin:4px 0;max-height:9em;overflow:auto;color:var(--text,#222)";
    this.attachShadow({ mode: "open" }).append(this.#canvas, this.#log);
  }

  set config(v: RoomConfig) {
    this.#cfg = v;
    this.#connect();
  }
  set host(v: string) {
    this.#host = v;
  }
  connectedCallback(): void {
    window.addEventListener(LABEL_EVENT, this.#onLabel);
    this.#timer = window.setInterval(() => this.#dirty && this.#draw(), 250);
    this.#connect();
  }
  disconnectedCallback(): void {
    window.removeEventListener(LABEL_EVENT, this.#onLabel);
    clearInterval(this.#timer);
    this.#ws?.close();
    this.#ws = undefined;
  }

  #connect(): void {
    if (this.#ws || !this.isConnected || !this.#cfg) return;
    const port = this.#cfg.services.fusion;
    const open = () => {
      if (!this.isConnected) return;
      const ws = new WebSocket(`ws://${this.#host}:${port}/gestures`);
      this.#ws = ws;
      ws.onmessage = (e) => {
        this.#tl.onEvent(JSON.parse(e.data as string) as GestureEvent);
        this.#dirty = true;
      };
      ws.onclose = () => setTimeout(open, 1000);
    };
    open();
  }

  #draw(): void {
    this.#dirty = false;
    const tl = this.#tl;
    const ctx = this.#canvas.getContext("2d")!;
    const t1 = Math.max(tl.now, SPAN_S);
    const x = (t: number) => LEFT + ((t - (t1 - SPAN_S)) / SPAN_S) * (W - LEFT - 4);
    ctx.clearRect(0, 0, W, this.#canvas.height);
    ctx.font = "11px ui-monospace,monospace";
    const verdicts = tl.verdicts();
    const missed = new Set(verdicts.filter((v) => v.kind === "miss").map((v) => `${v.gesture}|${v.t}`));
    GESTURES.forEach((g, row) => {
      const y = row * ROW;
      ctx.fillStyle = row % 2 ? "#f4f4f4" : "#fafafa";
      ctx.fillRect(LEFT, y, W - LEFT, ROW);
      ctx.fillStyle = "#555";
      ctx.fillText(g, 4, y + 14);
      for (const w of tl.windows.filter((w) => w.activity === g)) {
        const x0 = Math.max(LEFT, x(w.t0));
        const x1 = Math.max(x0 + 2, x(w.t1 + 0.1));
        ctx.fillStyle = "#c9c9c9";
        ctx.fillRect(x0, y + 3, x1 - x0, ROW - 6);
        if (missed.has(`${g}|${w.t0}`)) {
          ctx.strokeStyle = "#d73027";
          ctx.lineWidth = 2;
          ctx.strokeRect(x0, y + 3, x1 - x0, ROW - 6);
        }
      }
      for (const v of verdicts) {
        if (v.gesture !== g || v.kind === "miss") continue;
        ctx.fillStyle = v.kind === "hit" ? "#1a9850" : "#d73027";
        ctx.fillRect(x(v.t) - 1.5, y + 1, 3, ROW - 2);
      }
    });
    ctx.fillStyle = "#777";
    for (let s = 0; s <= SPAN_S; s += 10) {
      const t = t1 - SPAN_S + s;
      ctx.fillText(`${Math.round(t)}s`, x(t) - 8, ROW * GESTURES.length + 14);
    }
    const hits = verdicts.filter((v) => v.kind === "hit").length;
    this.#log.textContent = (tl.windows.length ? "" : "turn the puppet on to see labels\n") + `hits ${hits}, missed ${verdicts.filter((v) => v.kind === "miss").length}, false ${verdicts.filter((v) => v.kind === "false").length}\n` + verdicts.slice(-8).map(describe).join("\n");
  }
}
