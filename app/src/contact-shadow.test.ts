import { expect, test } from "vitest";
import { footprintEllipse } from "./contact-shadow";

test("a footprint gives a centre and radii that cover it with a margin", () => {
  const e = footprintEllipse([[1, 2], [3, 2], [3, 4], [1, 4]], 1.25);
  expect(e.cx).toBeCloseTo(2);
  expect(e.cy).toBeCloseTo(3);
  expect(e.rx).toBeCloseTo(1.25);
  expect(e.ry).toBeCloseTo(1.25);
});

test("a long thin footprint stays long and thin", () => {
  const e = footprintEllipse([[0, 0], [4, 0], [4, 1], [0, 1]], 1);
  expect(e.rx).toBeCloseTo(2);
  expect(e.ry).toBeCloseTo(0.5);
});
