/**
 * <posesim-entry>: the entry screen (MP3D-69). Pick a room, how many people, who they are and the
 * picture quality, then go live. Design: the "Entry screen" artboard of the dashboard design.
 *
 * Props: rooms (RoomCard[], from python/posesim/entry.py), qualities (names, in speed order),
 * quality (the default one), status (a message to show by the Go live button).
 * Events: `go`, detail = {room, people, characters, quality}; `design`, to open the room editor.
 * Light or dark follows the toggle, which is remembered in this browser.
 */
import { chooseRoom, initialChoice, planOf, TRACK_COLORS, type Choice, type Plan, type RoomCard } from "./entry-model";
import { MAX_PEOPLE, type Characters } from "./session";

const NS = "http://www.w3.org/2000/svg";
const QUALITY_NOTES: Record<string, string> = {
  draft: "Fastest. Flat light, no room reflections.",
  normal: "Room lighting and a mirror floor. No shadows.",
  realistic: "Adds soft shadows. Slowest; best for testing detection.",
};
const CHARACTER_TITLES: Record<Characters, string> = { male: "Male", female: "Female", mix: "A mix" };
const THEMES = {
  light: "--ground:#e8ebf2;--panel:#ffffff;--ink:#161b33;--onink:#ffffff;--muted:#4a5175;--line:#cfd4e6;--chip:#eef0f8;--accent:#2b3fe0;--side:#161b33;",
  dark: "--ground:#0e111b;--panel:#181d2e;--ink:#eceefb;--onink:#0e111b;--muted:#a3a9d0;--line:#323a5c;--chip:#262d47;--accent:#5468ff;--side:#202747;",
};
const THEME_KEY = "posesim-theme";

const CSS = `
:host{display:block;position:fixed;inset:0;overflow:auto;z-index:1000}
*{box-sizing:border-box}
.root{background:var(--ground);color:var(--ink);font:16px/1.45 Figtree,"Segoe UI",system-ui,sans-serif;padding:28px 48px 56px;min-height:100vh}
.wrap{max-width:1344px;margin:0 auto;display:flex;flex-direction:column;gap:28px}
h1,h2,h3,.display{font-family:"Bricolage Grotesque","Avenir Next","Segoe UI",system-ui,sans-serif}
h1{margin:0;font-size:52px;line-height:1.02;letter-spacing:-.03em;max-width:720px}
h2{margin:0;font-size:24px;letter-spacing:-.01em}
button{font:inherit;color:inherit;cursor:pointer}
button:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
header{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px}
.brand{display:flex;align-items:baseline;gap:14px}.brand b{font-size:26px;letter-spacing:-.02em}
.muted{color:var(--muted)}.mono{font-family:"IBM Plex Mono",ui-monospace,monospace}
.cols{display:flex;flex-wrap:wrap;gap:32px;align-items:flex-start}
main{flex:999 1 640px;min-width:0;display:flex;flex-direction:column;gap:32px}
section{display:flex;flex-direction:column;gap:14px}
.grid3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.grid5{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
.grid3s{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.pair{display:flex;flex-wrap:wrap;gap:32px}.pair>section{flex:1 1 360px}
.card{border:0;border-radius:14px;background:var(--panel);box-shadow:0 0 0 1px var(--line);transition:box-shadow .15s;text-align:left;padding:0}
.card[aria-pressed=true]{box-shadow:0 0 0 3px var(--accent)}
.room{overflow:hidden;display:flex;flex-direction:column}
.room svg{display:block;width:100%;height:auto;background:#161b33}
.room .t{display:flex;flex-direction:column;gap:4px;padding:14px 16px 16px}
.room .row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:2px 8px}
.room b{font-size:19px}.room small{font-size:12px}.room span.b{font-size:14px;color:var(--muted)}
.own{border:2px dashed var(--line);background:transparent;min-height:200px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;padding:16px;box-shadow:none}
.own b{font-size:19px}.own span{font-size:14px;color:var(--muted)}
.n{padding:16px 8px 14px;display:flex;flex-direction:column;align-items:center;gap:8px}
.n b{font-size:44px;line-height:1}.dots{display:flex;gap:5px;height:14px}.dots i{width:14px;height:14px;border-radius:50%}
.opt{padding:14px;display:flex;flex-direction:column;gap:4px}.opt b{font-size:15px}.opt span{font-size:13px;color:var(--muted);line-height:1.35}
.chr{padding:14px 8px;display:flex;flex-direction:column;align-items:center;gap:8px}.chr b{font-size:15px}
.note{margin:0;font-size:14px;color:var(--muted);max-width:620px}
aside{position:sticky;top:28px;flex:1 1 380px;max-width:460px;min-width:0;background:var(--side);color:#eceefb;border-radius:20px;padding:24px;display:flex;flex-direction:column;gap:18px}
aside h2{font-size:24px}aside .plan{display:block;width:100%;height:auto;background:#0d1020;border-radius:12px}
dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:10px 18px;font-size:15px}dt{color:#a3a9d0}dd{margin:0;font-weight:600}
.go{border:0;border-radius:12px;background:#fff;color:#161b33;font-family:"Bricolage Grotesque","Avenir Next",system-ui,sans-serif;font-weight:700;font-size:22px;padding:16px 20px;min-height:56px;display:flex;justify-content:space-between;align-items:center}
.go[disabled]{opacity:.6;cursor:progress}
.aside-note{margin:0;font-size:13px;color:#a3a9d0}.err{color:#ffb4a8}
.toggle{border:1.5px solid var(--line);background:var(--panel);border-radius:999px;padding:6px 14px;font-weight:600;font-size:14px;min-height:40px}
.hd{display:flex;align-items:center;gap:16px}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
@media (max-width:720px){.root{padding:20px 16px 40px}h1{font-size:38px}.grid3{grid-template-columns:repeat(2,minmax(0,1fr))}.grid5{grid-template-columns:repeat(3,minmax(0,1fr))}}
`;

function s<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, ...kids: Element[]): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  e.append(...kids);
  return e;
}

function planSvg(p: Plan, vw: number, vh: number, label: string, o: { fill: string; stroke: string; camR: number; strokeW: number; people?: boolean }): SVGSVGElement {
  const svg = s("svg", { viewBox: `0 0 ${vw} ${vh}`, role: "img", "aria-label": label });
  svg.append(s("rect", { x: p.rect.x, y: p.rect.y, width: p.rect.w, height: p.rect.h, fill: o.fill, stroke: o.stroke, "stroke-width": o.strokeW }));
  for (const c of p.cones) svg.append(s("polygon", { points: c, fill: "#8fa0ff", "fill-opacity": 0.17 }));
  for (const b of p.objs) {
    svg.append(s("rect", { x: b.x, y: b.y, width: b.w, height: b.h, rx: b.rx, fill: "#ffd166", transform: `rotate(${b.rotate.deg} ${b.rotate.cx} ${b.rotate.cy})` }));
  }
  for (const c of p.cams) svg.append(s("circle", { cx: c.x, cy: c.y, r: o.camR, fill: "#fff" }));
  if (o.people) for (const d of p.people) svg.append(s("circle", { cx: d.x, cy: d.y, r: 7, fill: d.color, stroke: "#0d1020", "stroke-width": 2 }));
  return svg;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", text = ""): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

export default class Entry extends HTMLElement {
  #rooms: RoomCard[] = [];
  #qualities: string[] = ["draft", "normal", "realistic"];
  #defaultQuality = "normal";
  #status = "";
  #busy = false;
  #choice?: Choice;
  #dark = false;
  #root = el("div", "root");

  constructor() {
    super();
    try {
      this.#dark = localStorage.getItem(THEME_KEY) === "dark";
    } catch {
      /* private mode: stay light */
    }
    const style = el("style");
    style.textContent = CSS;
    this.attachShadow({ mode: "open" }).append(style, this.#root);
  }

  set rooms(v: RoomCard[]) {
    this.#rooms = v ?? [];
    if (this.#rooms.length && (!this.#choice || !this.#rooms.some((r) => r.id === this.#choice!.room))) this.#choice = initialChoice(this.#rooms, this.#defaultQuality);
    this.#render();
  }
  set qualities(v: string[]) {
    if (v?.length) this.#qualities = v;
    this.#render();
  }
  set quality(v: string) {
    this.#defaultQuality = v;
    if (this.#choice && !this.#qualities.includes(this.#choice.quality)) this.#choice.quality = v;
    if (this.#choice && this.#choice.quality === "") this.#choice.quality = v;
  }
  set status(v: string) {
    this.#status = v ?? "";
    this.#busy = false;
    this.#render();
  }

  #set(patch: Partial<Choice>): void {
    if (!this.#choice) return;
    this.#choice = { ...this.#choice, ...patch };
    this.#render();
  }

  #card(pressed: boolean, cls: string, label: string, onClick: () => void): HTMLButtonElement {
    const b = el("button", `card ${cls}`);
    b.type = "button";
    b.setAttribute("aria-pressed", String(pressed));
    b.setAttribute("aria-label", label);
    b.addEventListener("click", onClick);
    return b;
  }

  #render(): void {
    const c = this.#choice;
    if (!c) return;
    const room = this.#rooms.find((r) => r.id === c.room)!;
    this.#root.style.cssText = this.#dark ? THEMES.dark : THEMES.light;
    this.#root.replaceChildren();
    const wrap = el("div", "wrap");

    const head = el("header");
    const brand = el("div", "brand");
    brand.append(Object.assign(el("b", "display", "posesim")), el("span", "muted", "A sound sculpture you can walk up to, simulated."));
    const hd = el("div", "hd");
    hd.append(el("span", "mono muted", "3 cameras · 3 camera nodes · fusion"));
    const toggle = el("button", "toggle", this.#dark ? "Light mode" : "Dark mode");
    toggle.type = "button";
    toggle.setAttribute("aria-pressed", String(this.#dark));
    toggle.addEventListener("click", () => {
      this.#dark = !this.#dark;
      try {
        localStorage.setItem(THEME_KEY, this.#dark ? "dark" : "light");
      } catch {
        /* not remembered */
      }
      this.#render();
    });
    hd.append(toggle);
    head.append(brand, hd);

    const main = el("main");
    main.append(el("h1", "", "Set up the room, then go live."));

    // Room
    const rs = el("section");
    rs.append(el("h2", "", "Room"));
    const grid = el("div", "grid3");
    for (const r of this.#rooms) {
      const b = this.#card(r.id === c.room, "room", `${r.title}: ${r.objects.length} sculptures, ${r.size[0]} by ${r.size[1]} metres`, () => this.#set(chooseRoom(c, r)));
      b.append(planSvg(planOf(r, 240, 150, 12, 0), 240, 150, `Plan of ${r.title}`, { fill: "#2a3358", stroke: "#8d95c4", camR: 3.4, strokeW: 1.5 }));
      const t = el("span", "t");
      const row = el("span", "row");
      row.append(el("b", "display", r.title), el("small", "mono muted", `${r.objects.length} sculptures · ${r.size[0]}×${r.size[1]} m`));
      t.append(row, el("span", "b", r.blurb));
      b.append(t);
      grid.append(b);
    }
    const own = el("button", "card own");
    own.type = "button";
    own.append(el("b", "display", "Design your own"), el("span", "", "Opens the room editor: set the size, place sculptures and cameras. Saved rooms appear here."));
    own.addEventListener("click", () => this.dispatchEvent(new CustomEvent("design", { bubbles: true, composed: true })));
    grid.append(own);
    rs.append(grid);

    // People
    const ps = el("section");
    ps.append(el("h2", "", "People"));
    const pg = el("div", "grid5");
    for (let n = 1; n <= MAX_PEOPLE; n++) {
      const b = this.#card(c.people === n, "n", `${n} ${n === 1 ? "person" : "people"}`, () => this.#set({ people: n }));
      const dots = el("span", "dots");
      for (let i = 0; i < n; i++) dots.append(Object.assign(el("i"), { style: `background:${TRACK_COLORS[i]}` }));
      b.append(el("b", "display", String(n)), dots);
      pg.append(b);
    }
    ps.append(pg, el("p", "note", "Person 1 is the figure you control. The others walk on their own and steer around sculptures and each other."));

    // Characters and quality
    const pair = el("div", "pair");
    const cs = el("section");
    cs.append(el("h2", "", "Characters"));
    const cg = el("div", "grid3s");
    for (const id of ["male", "female", "mix"] as Characters[]) {
      const b = this.#card(c.characters === id, "chr", CHARACTER_TITLES[id], () => this.#set({ characters: id }));
      b.append(el("b", "", CHARACTER_TITLES[id]));
      cg.append(b);
    }
    cs.append(cg, el("p", "note", "In a mix, people alternate between a man and a woman, starting with a man."));
    const qs = el("section");
    qs.append(el("h2", "", "Picture quality"));
    const qg = el("div", "grid3s");
    for (const q of this.#qualities) {
      const b = this.#card(c.quality === q, "opt", q, () => this.#set({ quality: q }));
      b.append(el("b", "", q[0].toUpperCase() + q.slice(1)), el("span", "", QUALITY_NOTES[q] ?? ""));
      qg.append(b);
    }
    qs.append(qg);
    pair.append(cs, qs);
    main.append(rs, ps, pair);

    // Session panel
    const side = el("aside");
    side.setAttribute("aria-label", "Your session");
    side.append(el("h2", "display", "Your session"));
    const sessionPlan = planSvg(planOf(room, 360, 240, 14, c.people), 360, 240, `Top-down plan of ${room.title} with ${c.people} people`, { fill: "#1c2244", stroke: "#8d95c4", camR: 5, strokeW: 2, people: true });
    sessionPlan.setAttribute("class", "plan");
    side.append(sessionPlan);
    const dl = el("dl");
    const row = (k: string, v: string) => dl.append(el("dt", "", k), el("dd", "", v));
    row("Room", `${room.title}, ${room.size[0]}×${room.size[1]} m, ${room.objects.length} sculptures`);
    row("People", `${c.people}, you control person 1`);
    row("Characters", CHARACTER_TITLES[c.characters]);
    row("Quality", c.quality[0].toUpperCase() + c.quality.slice(1));
    side.append(dl);
    const go = el("button", "go");
    go.type = "button";
    go.disabled = this.#busy;
    go.append(el("span", "", this.#busy ? "Starting..." : "Go live"));
    const arrow = s("svg", { viewBox: "0 0 24 24", width: 24, height: 24, fill: "none", stroke: "#161b33", "stroke-width": 2.5, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, s("path", { d: "M5 12h14M13 6l6 6-6 6" }));
    go.append(arrow);
    go.addEventListener("click", () => {
      this.#busy = true;
      this.#status = "Starting the three camera nodes and fusion. The first run loads the pose models.";
      this.#render();
      this.dispatchEvent(new CustomEvent("go", { detail: { ...c }, bubbles: true, composed: true }));
    });
    side.append(go);
    const note = el("p", "aside-note" + (this.#status && !this.#busy ? " err" : ""), this.#status || "Starts the three camera nodes and fusion. This takes about 4 seconds.");
    note.setAttribute("role", "status");
    side.append(note);

    const cols = el("div", "cols");
    cols.append(main, side);
    wrap.append(head, cols);
    this.#root.append(wrap);
  }
}
