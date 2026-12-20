import { describe, expect, it } from "vitest";
import { MAX_PEOPLE, readSession } from "./session";

describe("readSession", () => {
  it("is one person on rings when nothing is given", () => {
    expect(readSession(undefined, "")).toEqual({ people: 1, seed: 0, layout: "rings" });
  });

  it("takes the settings the page passes", () => {
    expect(readSession({ people: 3, seed: 7, layout: "crossing" }, "")).toEqual({ people: 3, seed: 7, layout: "crossing" });
  });

  it("lets the page URL override them, so ?people=3 works on the live page", () => {
    expect(readSession({ people: 1 }, "?people=3&seed=2&layout=crossing")).toEqual({ people: 3, seed: 2, layout: "crossing" });
  });

  it("keeps people between 1 and the maximum, and a whole number", () => {
    expect(readSession({ people: 0 }, "").people).toBe(1);
    expect(readSession({ people: 99 }, "").people).toBe(MAX_PEOPLE);
    expect(readSession({ people: 2.7 }, "").people).toBe(2);
    expect(readSession(undefined, "?people=abc").people).toBe(1);
  });

  it("ignores an unknown layout", () => {
    expect(readSession({ layout: "spiral" as never }, "").layout).toBe("rings");
  });
});
