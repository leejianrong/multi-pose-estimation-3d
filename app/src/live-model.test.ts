import { describe, expect, it } from "vitest";
import { assignTracks, colourName, describeNearest, GestureBadges, median, RateMeter } from "./live-model";

describe("RateMeter", () => {
  it("is the frames per second over the window", () => {
    const m = new RateMeter(30);
    expect(m.fps()).toBeNull();
    for (let i = 0; i < 11; i++) m.tick(i * 100); // 100 ms apart
    expect(m.fps()).toBeCloseTo(10);
  });

  it("forgets frames older than the window", () => {
    const m = new RateMeter(3);
    [0, 1000, 2000, 2100, 2200].forEach((t) => m.tick(t));
    expect(m.fps()).toBeCloseTo(10);
  });
});

describe("median", () => {
  it("takes the middle, or the mean of the middle two", () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 2, 3])).toBe(2.5);
    expect(median([])).toBeNull();
  });
});

describe("colourName", () => {
  it("names a sculpture by its colour", () => {
    expect(colourName("#2f6f8f")).toBe("blue");
    expect(colourName("#b0583a")).toBe("rust");
    expect(colourName("#6b8f4e")).toBe("green");
    expect(colourName("#8a5fa8")).toBe("purple");
    expect(colourName("#b8902e")).toBe("gold");
    expect(colourName("#888888")).toBe("grey");
  });
});

describe("describeNearest", () => {
  const z = { touch_m: 0.3, close_m: 1.0, near_m: 2.0 };
  const obj = { name: "green" };
  it("says how close in words, using the thresholds", () => {
    expect(describeNearest(0.1, obj, z)).toBe("At the green sculpture");
    expect(describeNearest(0.6, obj, z)).toBe("Close to the green sculpture, 0.6 m");
    expect(describeNearest(1.4, obj, z)).toBe("Near the green sculpture, 1.4 m");
    expect(describeNearest(2.3, obj, z)).toBe("In the open, 2.3 m from the nearest");
  });
  it("says so when there is no sculpture", () => {
    expect(describeNearest(Infinity, null, z)).toBe("No sculptures in the room");
  });
});

describe("GestureBadges", () => {
  const ev = (person: number, gesture: string, phase: "start" | "end" | "trigger") => ({ person, gesture, phase, frame_id: 0, t: 0 });
  it("shows a held gesture from its start to its end", () => {
    const b = new GestureBadges(2000);
    b.on(ev(1, "wave", "start"), 0);
    expect(b.label(1, 5000)).toBe("wave");
    b.on(ev(1, "wave", "end"), 5100);
    expect(b.label(1, 5200)).toBeNull();
  });
  it("shows a one-off trigger for a short while", () => {
    const b = new GestureBadges(2000);
    b.on(ev(2, "clap", "trigger"), 1000);
    expect(b.label(2, 2500)).toBe("clap");
    expect(b.label(2, 3500)).toBeNull();
  });
  it("keeps people apart", () => {
    const b = new GestureBadges(2000);
    b.on(ev(1, "wave", "start"), 0);
    expect(b.label(2, 10)).toBeNull();
  });
});

describe("assignTracks", () => {
  const figs = [
    { x: 0, y: 0 },
    { x: 3, y: 0 },
    { x: 0, y: 3 },
  ];
  it("gives each track the nearest figure, within reach", () => {
    const m = assignTracks(new Map(), [{ id: 7, x: 3.2, y: 0.1 }, { id: 9, x: 0.1, y: 0 }], figs, 1);
    expect(m.get(7)).toBe(1);
    expect(m.get(9)).toBe(0);
  });
  it("never gives one figure to two tracks", () => {
    const m = assignTracks(new Map(), [{ id: 1, x: 0.2, y: 0 }, { id: 2, x: 0.3, y: 0 }], figs, 1);
    expect(new Set(m.values()).size).toBe(m.size);
    expect(m.size).toBe(1);
  });
  it("leaves a track with no figure close enough unmatched", () => {
    expect(assignTracks(new Map(), [{ id: 1, x: 8, y: 8 }], figs, 1).size).toBe(0);
  });
  it("keeps a track on its figure while another one passes closer", () => {
    const prev = new Map([[5, 0]]);
    const m = assignTracks(prev, [{ id: 5, x: 0.9, y: 0 }, { id: 6, x: 0.3, y: 0 }], figs, 1);
    expect(m.get(5)).toBe(0);
    expect(m.get(6)).toBeUndefined();
  });
});
