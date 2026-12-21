import { describe, expect, it } from "vitest";
import { chooseRoom, initialChoice, planOf, type RoomCard } from "./entry-model";

const room = (id: string, people: number, w = 8, d = 6): RoomCard => ({
  id,
  title: id,
  blurb: "",
  people,
  saved: false,
  size: [w, d],
  objects: [{ x: 1, y: 1, yaw: 30, length: 1.8, width: 0.9 }],
  cameras: [
    { x: -3.6, y: -2.6 },
    { x: 3.6, y: -2.6 },
    { x: 0, y: 3 },
  ],
});

describe("entry choices", () => {
  const rooms = [room("a", 1), room("b", 3)];

  it("starts on the first room with its suggested people, a mix, and the given quality", () => {
    expect(initialChoice(rooms, "realistic")).toEqual({ room: "a", people: 1, characters: "mix", quality: "realistic" });
  });

  it("picking a room sets its suggested people but keeps the rest", () => {
    const c = chooseRoom({ room: "a", people: 4, characters: "female", quality: "draft" }, rooms[1]);
    expect(c).toEqual({ room: "b", people: 3, characters: "female", quality: "draft" });
  });
});

describe("planOf", () => {
  it("fits the room inside the box, centred, and puts +Y (front) at the top", () => {
    const p = planOf(room("a", 1), 240, 150, 12, 0);
    expect(p.rect.w / p.rect.h).toBeCloseTo(8 / 6);
    expect(p.rect.x).toBeGreaterThanOrEqual(12 - 1e-6);
    expect(p.rect.x + p.rect.w).toBeLessThanOrEqual(240 - 12 + 1e-6);
    expect(p.rect.y + p.rect.h).toBeLessThanOrEqual(150 - 12 + 1e-6);
    const [front, back] = [p.cams[2], p.cams[0]];
    expect(front.y).toBeLessThan(back.y);
  });

  it("places one dot per person, inside the room, coloured by track", () => {
    const p = planOf(room("a", 1), 360, 240, 14, 4);
    expect(p.people).toHaveLength(4);
    for (const d of p.people) {
      expect(d.x).toBeGreaterThan(p.rect.x);
      expect(d.x).toBeLessThan(p.rect.x + p.rect.w);
      expect(d.y).toBeGreaterThan(p.rect.y);
      expect(d.y).toBeLessThan(p.rect.y + p.rect.h);
    }
    expect(new Set(p.people.map((d) => d.color)).size).toBe(4);
  });

  it("draws a sculpture to scale and rotated by its yaw", () => {
    const p = planOf(room("a", 1), 240, 150, 12, 0);
    const o = p.objs[0];
    expect(o.w / p.rect.w).toBeCloseTo(1.8 / 8);
    expect(o.rotate.deg).toBe(-30);
  });
});
