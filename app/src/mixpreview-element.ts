/**
 * <posesim-mixpreview>: hear and see the spatial mix while designing (MP3D-36). For each sculpture it
 * shows how loud each speaker would be (bars) and the plain-stereo result, and a play button sounds
 * its tone at full volume through the same speaker graph the live sound uses. Moving a speaker or
 * an object in the editor updates the bars and the sound. Props: layout, config (room.json).
 * The stereo result is what a pair of headphones would give too. Click play once to unlock audio.
 */
import { PENTATONIC_HZ, SpeakerBus, ToneVoice, startOnGesture } from "./sound";
import { panFromStereo, speakerGains, stereoOf } from "./spatial-mix";
import type { Layout, RoomConfig } from "./types";

export default class MixPreview extends HTMLElement {
  #root = document.createElement("div");
  #layout?: Layout;
  #cfg?: RoomConfig;
  #bus?: SpeakerBus;
  #voices = new Map<string, ToneVoice>();

  constructor() {
    super();
    this.#root.style.cssText = "font:13px system-ui,sans-serif;color:var(--text,#222)";
    this.attachShadow({ mode: "open" }).append(this.#root);
  }

  set layout(v: Layout) {
    this.#layout = v;
    this.#update();
  }
  set config(v: RoomConfig) {
    this.#cfg = v;
    this.#update();
  }

  disconnectedCallback(): void {
    for (const v of this.#voices.values()) v.dispose();
    this.#voices.clear();
  }

  #update(): void {
    const l = this.#layout;
    const cfg = this.#cfg;
    if (!l || !cfg) return;
    this.#root.replaceChildren();
    const note = document.createElement("div");
    note.style.cssText = "color:var(--muted,#667);font-size:12px;margin-bottom:8px";
    note.textContent =
      l.speakers.length === 0
        ? "This design has no speakers; the sound falls back to a simple left-right pan by x."
        : `${l.speakers.length} speakers (${l.speakers.map((s) => `${s.id}: ${s.channel}`).join(", ")}). Bars: how loud each speaker is for that sculpture. Press play to hear it in stereo.`;
    this.#root.append(note);
    const live = new Set<string>();
    for (const o of l.objects) {
      live.add(o.id);
      const gains = speakerGains([o.position[0], o.position[1]], l.speakers, cfg.audio);
      const { left, right } = stereoOf(gains, l.speakers);
      this.#root.append(this.#row(o.id, o.color, gains, left, right));
      const voice = this.#voices.get(o.id);
      if (voice) {
        voice.setSpeakers(l.speakers);
        voice.setSpeakerGains(gains);
      }
    }
    for (const [id, v] of this.#voices) {
      if (!live.has(id)) {
        v.dispose();
        this.#voices.delete(id);
      }
    }
  }

  #row(id: string, color: string, gains: number[], left: number, right: number): HTMLElement {
    const l = this.#layout!;
    const row = document.createElement("div");
    row.style.cssText = "display:flex;gap:12px;align-items:center;margin:4px 0";
    const play = document.createElement("button");
    play.textContent = this.#voices.has(id) ? "stop" : "play";
    play.style.cssText = "width:56px;padding:3px 0;cursor:pointer";
    play.addEventListener("click", () => this.#toggle(id));
    const dot = document.createElement("span");
    dot.style.cssText = `display:inline-block;width:12px;height:12px;border-radius:50%;background:${color}`;
    const name = document.createElement("span");
    name.style.cssText = "width:48px";
    name.textContent = id;
    row.append(play, dot, name);
    l.speakers.forEach((s, i) => {
      const cell = document.createElement("div");
      cell.style.cssText = "display:flex;flex-direction:column;gap:2px;width:86px;font-size:11px;color:#667";
      const bar = document.createElement("div");
      bar.style.cssText = "height:8px;background:#e6e1d8;border-radius:4px;overflow:hidden";
      const fill = document.createElement("div");
      fill.style.cssText = `height:100%;width:${Math.round(gains[i] * 100)}%;background:${s.channel === "left" ? "#6b8f4e" : "#b0583a"}`;
      bar.append(fill);
      const cap = document.createElement("span");
      cap.textContent = `${s.id} ${gains[i].toFixed(2)}`;
      cell.append(bar, cap);
      row.append(cell);
    });
    const st = document.createElement("span");
    st.style.cssText = "margin-left:auto;font-size:12px;color:#667";
    st.textContent = `stereo L ${left.toFixed(2)}  R ${right.toFixed(2)}  (pan ${panFromStereo(left, right).toFixed(2)})`;
    row.append(st);
    return row;
  }

  #toggle(id: string): void {
    const l = this.#layout!;
    const cfg = this.#cfg!;
    const existing = this.#voices.get(id);
    if (existing) {
      existing.dispose();
      this.#voices.delete(id);
    } else {
      startOnGesture();
      this.#bus ??= new SpeakerBus();
      const idx = l.objects.findIndex((o) => o.id === id);
      const o = l.objects[idx];
      const v = new ToneVoice(PENTATONIC_HZ[idx % PENTATONIC_HZ.length], this.#bus);
      v.setSpeakers(l.speakers);
      v.setSpeakerGains(speakerGains([o.position[0], o.position[1]], l.speakers, cfg.audio));
      v.setGain(1);
      this.#voices.set(id, v);
    }
    this.#update();
  }
}
