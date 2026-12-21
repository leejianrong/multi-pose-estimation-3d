/** The entry screen's data and drawing maths (MP3D-69), kept apart from the DOM so it can be tested. */
import { MAX_PEOPLE, type Characters } from "./session";

export interface RoomCard {
  id: string;
  title: string;
  blurb: string;
  people: number;
  saved: boolean;
  size: [number, number];
  objects: { x: number; y: number; yaw: number; length: number; width: number }[];
  cameras: { x: number; y: number }[];
}

export interface Choice {
  room: string;
  people: number;
  characters: Characters;
  quality: string;
}

/** config/fusion.json track_palette: person N has the same colour here as on the live dashboard. */
export const TRACK_COLORS = ["#e41a1c", "#377eb8", "#4daf4a", "#ff7f00", "#984ea3"];

export function initialChoice(rooms: RoomCard[], quality: string): Choice {
  const first = rooms[0];
  return { room: first.id, people: first.people, characters: "mix", quality };
}

/** Picking a room also takes its suggested number of people; the other choices stay. */
export function chooseRoom(c: Choice, room: RoomCard): Choice {
  return { ...c, room: room.id, people: Math.max(1, Math.min(MAX_PEOPLE, room.people)) };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

export interface Plan {
  rect: { x: number; y: number; w: number; h: number };
  cones: string[];
  objs: { x: number; y: number; w: number; h: number; rx: number; rotate: { deg: number; cx: number; cy: number } }[];
  cams: { x: number; y: number }[];
  people: { x: number; y: number; color: string }[];
}

/** The room from above in a vw by vh box (+Y, the front, at the top), with `people` dots placed on a ring. */
export function planOf(room: RoomCard, vw: number, vh: number, pad: number, people: number): Plan {
  const [w, d] = room.size;
  const s = Math.min((vw - 2 * pad) / w, (vh - 2 * pad) / d);
  const X = (x: number) => r1(vw / 2 + x * s);
  const Y = (y: number) => r1(vh / 2 - y * s);
  const cones = room.cameras.map((c) => {
    const a = Math.atan2(-c.y, -c.x);
    const len = Math.min(w, d) * 0.75;
    const half = 0.5;
    const pt = (ang: number) => `${X(c.x + Math.cos(ang) * len)},${Y(c.y + Math.sin(ang) * len)}`;
    return `${X(c.x)},${Y(c.y)} ${pt(a - half)} ${pt(a + half)}`;
  });
  const objs = room.objects.map((o) => ({
    x: r1(X(o.x) - (o.length * s) / 2),
    y: r1(Y(o.y) - (o.width * s) / 2),
    w: r1(o.length * s),
    h: r1(o.width * s),
    rx: r1(o.width * s * 0.4),
    rotate: { deg: -o.yaw, cx: X(o.x), cy: Y(o.y) },
  }));
  const ring = Math.min(w, d) / 2 - 1.1;
  const dots = Array.from({ length: people }, (_, i) => {
    const ang = 0.6 + i * 2.1;
    const r = ring * (0.45 + 0.2 * (i % 3));
    return { x: X(r * Math.cos(ang)), y: Y(r * Math.sin(ang)), color: TRACK_COLORS[i] };
  });
  return {
    rect: { x: X(-w / 2), y: Y(d / 2), w: r1(w * s), h: r1(d * s) },
    cones,
    objs,
    cams: room.cameras.map((c) => ({ x: X(c.x), y: Y(c.y) })),
    people: dots,
  };
}
