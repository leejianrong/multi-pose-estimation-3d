/**
 * <posesim-live>: the live dashboard (MP3D-71). One screen with the room view, the three camera
 * feeds, the controls for the figure you drive, who the cameras see, and a slim pipeline bar.
 * Design: the "Live dashboard" artboard. It connects to the camera nodes (/poses, /preview) and to
 * fusion itself, and hosts the room view, the camera feeder and the sound as child elements.
 *
 * Props: config (room.json plus this design), render, quality, calibs, objects, speakers, session,
 * host, fps, repoBase, title. Events: `stop` (back to the entry screen), `edit` (open the room editor).
 */
import * as Tone from "tone";
import dashboard from "../../config/dashboard.json";
import type { GestureEvent } from "./action-sound";
import Feeder from "./feeder-element";
import { limbPanel } from "./limb-panel";
import { assignTracks, colourName, describeNearest, GestureBadges, median, RateMeter } from "./live-model";
import { type ObjectSpec, buildSculpture } from "./objects";
import { distanceToPolygon, pelvisXY } from "./proximity";
import { PERFORMANCE_EVENT, PUPPET_FRAME, sendCmd, setPuppetOn, type PuppetFrame } from "./puppet-bus";
import { parsePerformance, type Performance } from "./performance";
import type { RenderConfig } from "./render";
import Room from "./room-element";
import type { Session } from "./session";
import Sound from "./sound-element";
import { loadDark, saveDark, THEMES } from "./theme";
import Timeline from "./timeline-element";
import { trackColor } from "./track-color";
import type { LayoutSpeaker, RoomConfig, Skeleton3D } from "./types";

for (const [name, cls] of [
  ["pl-room", Room],
  ["pl-feeder", Feeder],
  ["pl-sound", Sound],
  ["pl-timeline", Timeline],
] as const) {
  if (!customElements.get(name)) customElements.define(name, cls);
}

const ACTIONS: [string, string][] = [
  ["crouch", "Crouch"],
  ["sit", "Sit"],
  ["arms_up", "Arms up"],
  ["wave", "Wave"],
  ["dance", "Dance"],
  ["punch", "Punch"],
  ["jump", "Jump"],
];
const KEYS = [
  ["W", "w", "ArrowUp"],
  ["A", "a", "ArrowLeft"],
  ["S", "s", "ArrowDown"],
  ["D", "d", "ArrowRight"],
];

const CSS = `
:host{display:block;position:fixed;inset:0;overflow:auto;z-index:1000}
*{box-sizing:border-box}
.root{background:var(--ground);color:var(--ink);font:15px/1.4 Figtree,"Segoe UI",system-ui,sans-serif;min-height:100%;padding:16px 24px 20px;display:flex;flex-direction:column;gap:14px}
h2{margin:0;font:700 20px "Bricolage Grotesque","Avenir Next","Segoe UI",system-ui,sans-serif}
button{font:inherit;color:inherit;cursor:pointer}
button:focus-visible,summary:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.mono{font-family:"IBM Plex Mono",ui-monospace,monospace}.muted{color:var(--muted)}
.top{display:flex;align-items:center;flex-wrap:wrap;gap:12px 20px}
.brand{font:700 22px "Bricolage Grotesque","Avenir Next",system-ui,sans-serif;letter-spacing:-.02em}
.chips{display:flex;gap:8px;flex-wrap:wrap}.chip{background:var(--panel);border-radius:999px;padding:5px 12px;font-size:14px;font-weight:600}
.sp{flex:1 1 0}.conn{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--muted)}
.dot{width:10px;height:10px;border-radius:50%;background:var(--warn)}.dot.ok{background:var(--ok)}
.btn{border:1.5px solid var(--ink);background:transparent;border-radius:10px;padding:8px 14px;font-weight:600;font-size:14px;min-height:40px}
.btn.solid{background:var(--ink);color:var(--onink);border-color:var(--ink)}
.toggle{border:1.5px solid var(--line);background:var(--panel);border-radius:999px;padding:6px 14px;font-weight:600;font-size:14px;min-height:40px}
.cols{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start}
.left{flex:999 1 640px;min-width:0;display:flex;flex-direction:column;gap:12px}
.stage{position:relative;border-radius:16px;overflow:hidden;background:#12151f;height:440px}
.stage pl-room{position:absolute;inset:0}
.ov{position:absolute;display:flex;gap:6px;flex-wrap:wrap}
.pill{display:flex;align-items:center;gap:7px;background:rgba(18,21,31,.82);color:#fff;border-radius:999px;padding:5px 12px 5px 8px;font-size:13px;font-weight:600}
.pill i{width:12px;height:12px;border-radius:50%}
.tag{background:rgba(18,21,31,.82);color:#dfe3f7;border-radius:9px;padding:7px 12px;font-size:13px}
.view{border:0;border-radius:9px;padding:7px 12px;font-size:13px;font-weight:600;min-height:36px;background:rgba(18,21,31,.82);color:#fff}
.view[aria-pressed=true]{background:var(--accent)}
.feeds{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.feed{margin:0;position:relative;border-radius:12px;overflow:hidden;background:#12151f;aspect-ratio:4/3}
.feed canvas{display:block;width:100%;height:100%;object-fit:cover}
.feed figcaption{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-between;gap:8px;padding:6px 10px;background:linear-gradient(to top,rgba(18,21,31,.9),rgba(18,21,31,0));color:#fff;font-size:13px}
.rail{flex:1 1 360px;max-width:440px;min-width:0;display:flex;flex-direction:column;gap:12px}
.card{background:var(--panel);border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:14px}
.row{display:flex;align-items:center;justify-content:space-between;gap:10px}
.who{display:flex;align-items:center;gap:8px}.who i{width:12px;height:12px;border-radius:50%}
.sw{white-space:nowrap;border:0;border-radius:999px;padding:6px 14px;font-weight:600;font-size:13px;min-height:36px;background:var(--chip)}
.sw[aria-pressed=true]{background:var(--ok);color:#fff}
.keys{display:grid;grid-template-columns:repeat(3,40px);grid-template-rows:repeat(2,40px);gap:4px}
.key{display:flex;align-items:center;justify-content:center;border-radius:8px;font:500 14px "IBM Plex Mono",ui-monospace,monospace;background:var(--chip);box-shadow:inset 0 -2px 0 var(--line)}
.key.on{background:var(--ink);color:var(--onink)}
.pills{display:flex;flex-wrap:wrap;gap:6px}
.pill2{border:0;border-radius:9px;padding:7px 12px;font-size:14px;font-weight:600;min-height:38px;background:var(--chip)}
.pill2[aria-pressed=true]{background:var(--accent);color:#fff}
.pill2:disabled,.btn:disabled{opacity:.45;cursor:not-allowed}
.acts{display:flex;gap:8px;flex-wrap:wrap}.acts .btn{flex:1 1 90px;display:flex;align-items:center;justify-content:center;gap:7px;min-height:42px;padding:8px}
.rec{width:10px;height:10px;border-radius:50%;background:#c4161c}
ul{list-style:none;margin:0;padding:0}
li.person{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--line)}
li.person i{width:14px;height:14px;border-radius:50%;flex:none}
.badge{flex:none;font-size:13px;font-weight:600;border-radius:999px;padding:3px 10px;background:var(--chip)}
.badge.on{background:var(--accent);color:#fff}
.bar{background:var(--side);color:#dfe3f7;border-radius:12px;padding:8px 16px;display:flex;align-items:center;flex-wrap:wrap;gap:8px 24px;font:12.5px "IBM Plex Mono",ui-monospace,monospace}
.bar b{font:600 13px Figtree,system-ui,sans-serif;color:#fff}.bar small{color:#a9afd6;font-size:inherit}
.bar button{border:0;background:transparent;color:#fff;font:600 13px Figtree,system-ui,sans-serif;text-decoration:underline;min-height:32px}
.details{background:var(--panel);border-radius:12px;padding:14px 16px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;font-size:14px}
.details>div{display:flex;flex-direction:column;gap:2px;min-width:0}.details b{font-weight:600}
.wide{grid-column:1/-1}
.hidden{display:none}
.note{margin:0;font-size:14px;color:var(--muted)}.small{font-size:13px}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
@media (max-width:900px){.details{grid-template-columns:repeat(2,minmax(0,1fr))}.feeds{grid-template-columns:1fr}}
`;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", text = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

function button(cls: string, text: string, onClick: () => void): HTMLButtonElement {
  const b = el("button", cls, text);
  b.type = "button";
  b.addEventListener("click", onClick);
  return b;
}

interface Hosted {
  room: HTMLElement;
  feeder: HTMLElement;
  sound: HTMLElement;
  timeline: HTMLElement;
}

interface Feed {
  id: string;
  canvas: HTMLCanvasElement;
  fps: HTMLElement;
  meter: RateMeter;
  sees: number;
  up: boolean;
  lastPose: number;
  nodeMs: number[];
  points: Map<number, [number, number, number][]>;
}

export default class Live extends HTMLElement {
  #p: {
    config?: RoomConfig;
    render?: RenderConfig;
    quality: string | null;
    calibs: unknown[];
    objects: ObjectSpec[];
    speakers: LayoutSpeaker[];
    session: Partial<Session>;
    host: string;
    fps: number;
    repoBase: string;
    title: string;
  } = { quality: null, calibs: [], objects: [], speakers: [], session: {}, host: "127.0.0.1", fps: 10, repoBase: "/repo", title: "" };
  #started = false;
  #dark = loadDark();
  #root = el("div", "root");
  #sockets: WebSocket[] = [];
  #closed = false;
  #feeds: Feed[] = [];
  #people: Skeleton3D["people"] = [];
  #errors: number[] = [];
  #fuseMs = 0;
  #simT = 0;
  #badges = new GestureBadges(dashboard.gesture_badge_s * 1000);
  #driving = false;
  #action: string | null = null;
  #view: "orbit" | "top" | "follow" = "orbit";
  #assigned = new Map<number, number>(); // track id -> which sim figure it is
  #sound = false;
  #open = false;
  #pressed = new Set<string>();
  #room?: HTMLElement & { view?: string; trackIds?: number[]; people?: unknown; figurePositions?: () => { x: number; y: number }[] };
  #refresh = 0;
  #recording = false;
  #release: () => void = () => {};
  #names: { name: string; footprint: [number, number][] }[] = [];

  constructor() {
    super();
    const style = el("style");
    style.textContent = CSS;
    this.attachShadow({ mode: "open" }).append(style, this.#root);
  }

  set config(v: RoomConfig) { this.#p.config = v; this.#maybeStart(); }
  set render(v: RenderConfig) { this.#p.render = v; this.#maybeStart(); }
  set quality(v: string | null) { this.#p.quality = v; }
  set calibs(v: unknown[]) { this.#p.calibs = v ?? []; this.#maybeStart(); }
  set objects(v: ObjectSpec[]) { this.#p.objects = v ?? []; this.#maybeStart(); }
  set speakers(v: LayoutSpeaker[]) { this.#p.speakers = v ?? []; }
  set session(v: Partial<Session>) { this.#p.session = v ?? {}; }
  set host(v: string) { this.#p.host = v; }
  set fps(v: number) { this.#p.fps = v; }
  set repoBase(v: string) { this.#p.repoBase = v; }
  set title(v: string) { this.#p.title = v; }

  connectedCallback(): void {
    window.addEventListener(PERFORMANCE_EVENT, this.#save);
    window.addEventListener(PUPPET_FRAME, this.#onFrame);
    window.addEventListener("keydown", this.#key);
    window.addEventListener("keyup", this.#key);
    this.#maybeStart();
  }

  disconnectedCallback(): void {
    this.#closed = true;
    window.removeEventListener(PERFORMANCE_EVENT, this.#save);
    window.removeEventListener(PUPPET_FRAME, this.#onFrame);
    window.removeEventListener("keydown", this.#key);
    window.removeEventListener("keyup", this.#key);
    clearInterval(this.#refresh);
    for (const s of this.#sockets) s.close();
    setPuppetOn(false);
  }

  #maybeStart(): void {
    const p = this.#p;
    if (this.#started || !this.isConnected || !p.config || !p.render || !p.calibs.length || !p.objects.length) return;
    this.#started = true;
    void Promise.resolve().then(() => this.#build());
  }

  // ---- page ----------------------------------------------------------------------------------

  #build(): void {
    const cfg = this.#p.config!;
    const objects = this.#p.objects;
    const cams = Object.keys(cfg.services.nodes);
    const sculptures = objects.map(buildSculpture);
    this.#names = sculptures.map((o) => ({ name: colourName(o.spec.color), footprint: o.footprint }));
    this.#feeds = cams.map((id) => ({
      id,
      canvas: Object.assign(el("canvas"), { width: cfg.camera_width, height: cfg.camera_height }),
      fps: el("span", "mono"),
      meter: new RateMeter(dashboard.fps_window_frames),
      sees: 0,
      up: false,
      lastPose: 0,
      nodeMs: [],
      points: new Map(),
    }));
    this.#renderPage();
    for (const f of this.#feeds) this.#connectNode(f, cfg.services.nodes[f.id]);
    this.#connectFusion(cfg.services.fusion);
    this.#refresh = window.setInterval(() => this.#refreshLive(), 500);
    this.#maybeMute();
  }

  #maybeMute(): void {
    Tone.getDestination().mute = !this.#sound;
  }

  /** Everything except the three hosted children is rebuilt on a theme or state change; the children are moved, not recreated. */
  #stageHost = el("div", "stage");
  #hosted?: Hosted;

  #hostChildren(): Hosted {
    if (this.#hosted) return this.#hosted;
    const p = this.#p;
    const room = document.createElement("pl-room") as HTMLElement & Record<string, unknown>;
    room.setAttribute("fill", "");
    room.render = p.render;
    room.quality = p.quality;
    room.session = p.session;
    room.repoBase = p.repoBase;
    room.config = p.config;
    room.objects = p.objects;
    this.#room = room;
    const feeder = document.createElement("pl-feeder") as HTMLElement & Record<string, unknown>;
    Object.assign(feeder, { config: p.config, render: p.render, quality: p.quality, calibs: p.calibs, objects: p.objects, repoBase: p.repoBase, session: p.session, host: p.host, fps: p.fps });
    feeder.style.display = "none";
    const sound = document.createElement("pl-sound") as HTMLElement & Record<string, unknown>;
    Object.assign(sound, { config: p.config, objects: p.objects, speakers: p.speakers, host: p.host });
    sound.style.display = "none";
    const timeline = document.createElement("pl-timeline") as HTMLElement & Record<string, unknown>;
    Object.assign(timeline, { config: p.config, host: p.host });
    this.#hosted = { room, feeder, sound, timeline };
    return this.#hosted;
  }

  #renderPage(): void {
    const p = this.#p;
    const cfg = p.config!;
    const kids = this.#hostChildren();
    this.#root.style.cssText = this.#dark ? THEMES.dark : THEMES.light;
    this.#root.replaceChildren();

    // top bar
    const top = el("header", "top");
    top.append(el("span", "brand", "posesim"));
    const chips = el("span", "chips");
    const people = p.session.people ?? 1;
    const q = p.quality ?? "";
    for (const t of [p.title, `${people} ${people === 1 ? "person" : "people"}`, q ? q[0].toUpperCase() + q.slice(1) : ""]) if (t) chips.append(el("span", "chip", t));
    const conn = el("span", "conn");
    conn.append(el("span", "dot"));
    conn.append(el("span"));
    conn.id = "conn";
    const toggle = button("toggle", this.#dark ? "Light mode" : "Dark mode", () => {
      this.#dark = !this.#dark;
      saveDark(this.#dark);
      this.#renderPage();
    });
    toggle.setAttribute("aria-pressed", String(this.#dark));
    top.append(chips, el("span", "sp"), conn, toggle, button("btn", "Edit room", () => this.#emit("edit")), button("btn solid", "Stop", () => this.#emit("stop")));

    // room view
    const stage = this.#stageHost;
    stage.replaceChildren(kids.room, kids.feeder, kids.sound);
    const chipsBox = el("div", "ov");
    chipsBox.id = "people-chips";
    chipsBox.style.cssText = "left:14px;top:14px";
    const views = el("div", "ov");
    views.style.cssText = "right:14px;top:14px";
    for (const [id, label] of [["orbit", "Orbit"], ["top", "From above"], ["follow", "Follow person 1"]] as const) {
      const b = button("view", label, () => {
        this.#view = id;
        (this.#room as unknown as { view: string }).view = id;
        views.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.id === id)));
      });
      b.dataset.id = id;
      b.setAttribute("aria-pressed", String(this.#view === id));
      views.append(b);
    }
    const hint = el("div", "tag", "Drag to turn the view. Click the floor to walk there. Arrow keys or WASD to move.");
    hint.style.cssText = "position:absolute;left:14px;bottom:14px";
    const clock = el("div", "tag mono");
    clock.id = "clock";
    clock.style.cssText = "position:absolute;right:14px;bottom:14px;font-size:12px";
    stage.append(chipsBox, views, hint, clock);

    // feeds
    const feeds = el("section", "feeds");
    feeds.setAttribute("aria-label", "Camera feeds");
    for (const f of this.#feeds) {
      const fig = el("figure", "feed");
      const cap = el("figcaption");
      cap.append(el("b", "", f.id), f.fps);
      fig.append(f.canvas, cap);
      feeds.append(fig);
    }
    const left = el("div", "left");
    left.append(stage, feeds);

    // right rail
    const rail = el("aside", "rail");
    rail.setAttribute("aria-label", "Controls");
    rail.append(this.#driveCard(), this.#peopleCard(), this.#soundCard());
    const cols = el("div", "cols");
    cols.append(left, rail);

    // pipeline bar and details
    const bar = el("footer", "bar");
    bar.id = "bar";
    const details = this.#detailsPanel(kids.timeline, cfg.services.fusion);
    this.#root.append(top, cols, bar, details);
    this.#refreshLive();
  }

  #emit(name: string): void {
    this.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true }));
  }

  #driveCard(): HTMLElement {
    const card = el("section", "card");
    const head = el("div", "row");
    const who = el("h2", "who");
    who.append(Object.assign(el("i"), { style: `background:${trackColor(0)}` }), "Drive person 1");
    const sw = button("sw", this.#driving ? "Driving" : "Off", () => {
      this.#driving = !this.#driving;
      sendCmd({ type: "enable", on: this.#driving });
      setPuppetOn(this.#driving);
      if (!this.#driving) {
        this.#action = null;
        this.#release();
      }
      this.#renderPage();
    });
    sw.setAttribute("aria-pressed", String(this.#driving));
    head.append(who, sw);

    const keysRow = el("div", "row");
    keysRow.style.cssText = "justify-content:flex-start;gap:16px;flex-wrap:wrap";
    const keys = el("div", "keys");
    keys.setAttribute("aria-hidden", "true");
    const place = [null, "W", null, "A", "S", "D"];
    for (const k of place) {
      const c = el("span", k ? "key" : "", k ?? "");
      if (k) c.dataset.key = k;
      keys.append(c);
    }
    const hint = el("p", "note", "Keys move away from you, back and sideways, whichever way the view is turned. Or click the floor.");
    hint.style.cssText += ";flex:1 1 140px;margin:0";
    keysRow.append(keys, hint);

    const actions = el("div");
    actions.append(Object.assign(el("div", "muted small", "Actions"), { style: "font-weight:600;margin-bottom:6px" }));
    const pills = el("div", "pills");
    for (const [name, label] of ACTIONS) {
      const b = button("pill2", label, () => {
        this.#action = this.#action === name ? null : name;
        if (this.#action) sendCmd({ type: "action", name });
        pills.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.name === this.#action)));
      });
      b.dataset.name = name;
      b.disabled = !this.#driving;
      b.setAttribute("aria-pressed", String(this.#action === name));
      pills.append(b);
    }
    actions.append(pills);

    const acts = el("div", "acts");
    const rec = button("btn", this.#recording ? "Stop and save" : "Record", () => {
      this.#recording = !this.#recording;
      sendCmd({ type: "record", on: this.#recording });
      rec.lastChild!.textContent = this.#recording ? "Stop and save" : "Record";
    });
    rec.textContent = "";
    rec.append(el("span", "rec"), el("span", "", this.#recording ? "Stop and save" : "Record"));
    rec.disabled = !this.#driving;
    const file = Object.assign(el("input"), { type: "file", accept: "application/json,.json" });
    file.style.display = "none";
    file.addEventListener("change", async () => {
      const f = file.files?.[0];
      if (!f) return;
      try {
        sendCmd({ type: "replay", performance: parsePerformance(JSON.parse(await f.text())) });
        this.#driving = true;
        setPuppetOn(true);
        this.#renderPage();
        this.#flash(`Replaying ${f.name}`);
      } catch (e) {
        this.#flash(`Not a performance file: ${e}`);
      }
    });
    const replay = button("btn", "Replay", () => file.click());
    const tour = button("btn", "Tour objects", () => sendCmd({ type: "tour", seed: Math.floor(Math.random() * 1e6) }));
    tour.disabled = !this.#driving;
    tour.title = "Walk up to each sculpture, face it, stay a while and act (a new random tour each time)";
    acts.append(rec, replay, tour, file);

    const limbs = limbPanel();
    this.#release = limbs.release;
    const status = el("div", "mono muted small");
    status.id = "drive-status";
    status.setAttribute("role", "status");
    card.append(head, keysRow, actions, acts, limbs.el, status);
    return card;
  }

  #flash(text: string): void {
    const s = this.#root.querySelector<HTMLElement>("#drive-status");
    if (s) s.textContent = text;
  }

  #peopleCard(): HTMLElement {
    const card = el("section", "card");
    card.style.gap = "10px";
    card.append(el("h2", "", "People the cameras see"));
    const list = el("ul");
    list.id = "people";
    card.append(list);
    return card;
  }

  #soundCard(): HTMLElement {
    const card = el("section", "card");
    card.style.cssText = "flex-direction:row;align-items:center;justify-content:space-between;padding:14px 16px";
    const t = el("div");
    t.style.cssText = "display:flex;flex-direction:column";
    t.append(el("b", "", "Sound"), el("span", "muted small", "Plays in this tab. Louder near a sculpture."));
    const b = button("sw", this.#sound ? "On" : "Turn on", () => {
      this.#sound = !this.#sound;
      if (this.#sound) void Tone.start();
      this.#maybeMute();
      b.textContent = this.#sound ? "On" : "Turn on";
      b.setAttribute("aria-pressed", String(this.#sound));
    });
    b.setAttribute("aria-pressed", String(this.#sound));
    card.append(t, b);
    return card;
  }

  #detailsPanel(timeline: HTMLElement, fusionPort: number): HTMLElement {
    const box = el("section", "details" + (this.#open ? "" : " hidden"));
    box.id = "details";
    box.setAttribute("aria-label", "Pipeline details");
    const cell = (title: string, id: string) => {
      const c = el("div");
      c.append(el("b", "", title), Object.assign(el("span", "mono muted small"), { id }));
      return c;
    };
    box.append(cell("Camera nodes", "d-nodes"), cell("Fusion", "d-fusion"), cell("Gestures", "d-gestures"), cell("Machine", "d-machine"));
    const tl = el("div", "wide");
    tl.append(el("b", "", "What you did against what was detected (needs Driving on)"), timeline);
    box.append(tl);
    void fusionPort;
    return box;
  }

  // ---- data ----------------------------------------------------------------------------------

  #connectNode(f: Feed, port: number): void {
    const cfg = this.#p.config!;
    const host = this.#p.host;
    const open = (path: string, binary: boolean, onMsg: (d: string | ArrayBuffer) => void, onState?: (up: boolean) => void) => {
      if (this.#closed) return;
      const ws = new WebSocket(`ws://${host}:${port}/${path}`);
      if (binary) ws.binaryType = "arraybuffer";
      this.#sockets.push(ws);
      ws.onopen = () => onState?.(true);
      ws.onmessage = (e) => onMsg(e.data as string | ArrayBuffer);
      ws.onclose = () => {
        onState?.(false);
        setTimeout(() => open(path, binary, onMsg, onState), 1000);
      };
    };
    open("poses", false, (d) => {
      const m = JSON.parse(d as string) as { frame_id: number; people: { keypoints: [number, number, number][] }[]; timings_ms: Record<string, number> };
      f.meter.tick(performance.now());
      f.lastPose = performance.now();
      f.sees = m.people.length;
      const total = m.timings_ms.node_total_ms;
      if (total !== undefined) f.nodeMs = [...f.nodeMs.slice(-59), total];
      f.points.set(m.frame_id, m.people.flatMap((q) => q.keypoints.filter((k) => k[2] > 0.3)));
      f.points.delete(m.frame_id - 60);
    }, (up) => (f.up = up));
    open("preview", true, async (d) => {
      const buf = d as ArrayBuffer;
      const n = new DataView(buf).getUint32(0);
      const header = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))) as { frame_id: number };
      const bmp = await createImageBitmap(new Blob([new Uint8Array(buf, 4 + n)], { type: "image/jpeg" }));
      const ctx = f.canvas.getContext("2d")!;
      ctx.drawImage(bmp, 0, 0, f.canvas.width, f.canvas.height);
      bmp.close();
      ctx.fillStyle = "#ffd166";
      for (const [x, y] of f.points.get(header.frame_id) ?? []) {
        ctx.beginPath();
        ctx.arc(x, y, 3.5, 0, 6.3);
        ctx.fill();
      }
    });
    void cfg;
  }

  #connectFusion(port: number): void {
    const host = this.#p.host;
    const open = (path: string, onMsg: (d: unknown) => void) => {
      if (this.#closed) return;
      const ws = new WebSocket(`ws://${host}:${port}${path}`);
      this.#sockets.push(ws);
      ws.onmessage = (e) => onMsg(JSON.parse(e.data as string));
      ws.onclose = () => setTimeout(() => open(path, onMsg), 1000);
    };
    open("", (m) => {
      const s = m as Skeleton3D;
      this.#people = s.people;
      this.#simT = s.t_capture;
      this.#fuseMs = s.timings_ms.fuse_ms ?? 0;
      const room = this.#room as unknown as Record<string, unknown> | undefined;
      if (room) {
        room.trackIds = s.people.map((q) => q.track_id);
        room.people = s.people.map((q) => q.joints);
        room.t = s.t_capture;
      }
    });
    open("/gestures", (m) => this.#badges.on(m as GestureEvent, performance.now()));
    open("/accuracy", (m) => {
      this.#errors = [...this.#errors.slice(-(dashboard.mpjpe_window_frames - 1)), (m as { mpjpe_mm: number }).mpjpe_mm];
    });
  }

  /** The people the cameras see, named by the sim figure they are (person 1 is the one you drive). */
  #labelled(): { person: Skeleton3D["people"][number]; label: string }[] {
    const figures = this.#room?.figurePositions?.() ?? [];
    const tracks = this.#people.flatMap((pp) => {
      const at = pelvisXY(pp.joints);
      return at ? [{ id: pp.track_id, x: at[0], y: at[1] }] : [];
    });
    this.#assigned = assignTracks(this.#assigned, tracks, figures, dashboard.track_match_reach_m);
    const fig = (pp: Skeleton3D["people"][number]) => this.#assigned.get(pp.track_id);
    return [...this.#people]
      .sort((a, b) => (fig(a) ?? 99) - (fig(b) ?? 99) || a.track_id - b.track_id)
      .map((person) => ({ person, label: fig(person) === undefined ? "Someone" : `Person ${fig(person)! + 1}` }));
  }

  // ---- redraw on a timer, so a burst of messages costs one DOM update ---------------------------

  #refreshLive(): void {
    const q = <T extends HTMLElement>(id: string) => this.#root.querySelector<T>(`#${id}`);
    const now = performance.now();
    const up = this.#feeds.filter((f) => f.up && now - f.lastPose < 5000).length;
    for (const f of this.#feeds) {
      const fps = f.meter.fps();
      f.fps.textContent = `${fps === null ? "-" : fps.toFixed(0)} fps · sees ${f.sees}`;
    }
    const conn = q("conn");
    if (conn) {
      conn.firstElementChild!.className = "dot" + (up === this.#feeds.length ? " ok" : "");
      conn.lastElementChild!.textContent = `${up} of ${this.#feeds.length} cameras connected`;
    }
    const people = this.#labelled();
    const chips = q("people-chips");
    if (chips) {
      chips.replaceChildren(
        ...people.map(({ person, label }) => {
          const c = el("span", "pill");
          c.append(Object.assign(el("i"), { style: `background:${trackColor(person.track_id)}` }), label);
          return c;
        }),
      );
    }
    const clock = q("clock");
    if (clock) clock.textContent = `t = ${this.#simT.toFixed(1)} s`;

    const list = q("people");
    if (list) {
      const z = dashboard;
      list.replaceChildren(
        ...people.map(({ person: pp, label }) => {
          const li = el("li", "person");
          const pelvis = pelvisXY(pp.joints);
          let best = Infinity;
          let which: { name: string } | null = null;
          if (pelvis) {
            for (const o of this.#names) {
              const d = distanceToPolygon(pelvis, o.footprint);
              if (d < best) [best, which] = [d, o];
            }
          }
          const name = el("b", "", label);
          name.style.cssText = "flex:none;width:76px";
          const near = el("span", "muted", describeNearest(best, which, z));
          near.style.cssText = "flex:1 1 0;min-width:0;font-size:14px";
          const g = this.#badges.label(pp.track_id, now);
          li.append(Object.assign(el("i"), { style: `background:${trackColor(pp.track_id)}` }), name, near, el("span", "badge" + (g ? " on" : ""), g ?? "Walking"));
          return li;
        }),
      );
      if (!this.#people.length) list.append(Object.assign(el("li", "muted", "Nobody in view yet. Cameras need at least two views of a person."), { style: "padding:8px 0" }));
    }

    const err = median(this.#errors);
    const nodeMs = median(this.#feeds.flatMap((f) => f.nodeMs));
    const bar = q("bar");
    if (bar) {
      bar.replaceChildren(
        Object.assign(el("b"), { textContent: "Pipeline" }),
        ...[
          ["error", err === null ? "-" : `${err.toFixed(0)} mm`],
          ["fusion", `${this.#fuseMs.toFixed(0)} ms`],
          ["node", nodeMs === null ? "-" : `${nodeMs.toFixed(0)} ms`],
          ["tracks", String(this.#people.length)],
          ["nodes", `${up}/${this.#feeds.length} up`],
        ].map(([k, v]) => {
          const s = el("span");
          s.append(Object.assign(el("small"), { textContent: k + " " }), v);
          return s;
        }),
        el("span", "sp"),
        button("", this.#open ? "Hide details" : "Show details", () => {
          this.#open = !this.#open;
          q("details")?.classList.toggle("hidden", !this.#open);
          this.#refreshLive();
        }),
      );
    }
    const set = (id: string, text: string) => {
      const e = q(id);
      if (e) e.textContent = text;
    };
    set("d-nodes", this.#feeds.map((f) => `${f.id} ${median(f.nodeMs)?.toFixed(0) ?? "-"} ms`).join("  "));
    set("d-fusion", `${this.#people.length} people matched, error ${err === null ? "-" : err.toFixed(0) + " mm"} (target ${dashboard.mpjpe_target_mm})`);
    set("d-gestures", "wave, crouch, arms up, punch, jump, dance, sit");
    set("d-machine", `quality ${this.#p.quality ?? "default"}, fps target ${dashboard.fps_target}`);
    this.#root.querySelectorAll<HTMLElement>(".key").forEach((k) => k.classList.toggle("on", this.#driving && this.#pressed.has(k.dataset.key!)));
  }

  // ---- input ---------------------------------------------------------------------------------

  #key = (e: KeyboardEvent): void => {
    const hit = KEYS.find((k) => k[1] === e.key.toLowerCase() || k[2] === e.key);
    if (!hit) return;
    if (e.type === "keydown") this.#pressed.add(hit[0]);
    else this.#pressed.delete(hit[0]);
    this.#root.querySelectorAll<HTMLElement>(".key").forEach((k) => k.classList.toggle("on", this.#driving && this.#pressed.has(k.dataset.key!)));
  };

  #onFrame = (e: Event): void => {
    const f = (e as CustomEvent<PuppetFrame>).detail;
    if (!f.enabled) return;
    const s = f.state;
    const deg = Math.round((s.heading * 180) / Math.PI);
    this.#flash(`at (${s.x.toFixed(2)}, ${s.y.toFixed(2)}) m, facing ${deg} deg, ${f.action ? f.action.name : s.speed > 0.05 ? "walking" : "standing"}`);
    if (!f.action && this.#action) {
      this.#action = null;
      this.#root.querySelectorAll<HTMLElement>(".pill2").forEach((x) => x.setAttribute("aria-pressed", "false"));
    }
  };

  #save = (e: Event): void => {
    const perf = (e as CustomEvent<Performance>).detail;
    this.#recording = false;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(perf, null, 1)], { type: "application/json" }));
    a.download = `performance-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    this.#flash(`Saved ${a.download}: ${perf.frames} frames. Put it in performances/ to replay it in a scenario.`);
    this.#renderPage();
  };
}
