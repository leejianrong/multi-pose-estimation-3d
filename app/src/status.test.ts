import { expect, test } from "vitest";
import { waitingBanner } from "./status";

test("banner is empty when every service is up", () => {
  expect(waitingBanner([])).toBe("");
});

test("banner names the services that are down and says how to start the pipeline", () => {
  const text = waitingBanner(["cam0", "cam2", "fusion"]);
  expect(text).toContain("cam0, cam2, fusion");
  expect(text).toContain("camera-node");
  expect(text).toContain("fusion");
});
