import { describe, expect, it } from "vitest";
import fusion from "../../config/fusion.json";
import { trackColor, trackColorNumber } from "./track-color";

describe("trackColor", () => {
  it("gives the same id the same colour every time", () => {
    for (let id = 0; id < 20; id++) expect(trackColor(id)).toBe(trackColor(id));
  });

  it("gives the first people different colours", () => {
    const first = Array.from({ length: fusion.track_palette.length }, (_, i) => trackColor(i));
    expect(new Set(first).size).toBe(first.length);
  });

  it("does not change when other people come and go (it depends on the id alone)", () => {
    expect(trackColor(3)).toBe(fusion.track_palette[3]);
  });

  it("reuses the palette for ids beyond it, and copes with odd ids", () => {
    expect(trackColor(fusion.track_palette.length)).toBe(trackColor(0));
    expect(trackColor(-1)).toBe(trackColor(fusion.track_palette.length - 1));
  });

  it("gives colours as numbers for three.js", () => {
    expect(trackColorNumber(0)).toBe(parseInt(fusion.track_palette[0].slice(1), 16));
  });
});
