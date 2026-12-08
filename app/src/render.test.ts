import { expect, test } from "vitest";
import { resolveLevel, type RenderConfig } from "./render";

const cfg: RenderConfig = {
  default: "realistic",
  levels: {
    draft: { shadows: false, shadow_map_size: 0, environment: false, tone_mapping: false, contact_shadows: true, key_light_intensity: 1.6, fill_light_intensity: 1.4 },
    realistic: { shadows: true, shadow_map_size: 2048, environment: true, tone_mapping: true, contact_shadows: true, key_light_intensity: 2.2, fill_light_intensity: 0.25 },
  },
};

test("no name gives the default level", () => {
  expect(resolveLevel(cfg, undefined).name).toBe("realistic");
  expect(resolveLevel(cfg, null).name).toBe("realistic");
});

test("a named level is returned with its settings", () => {
  const l = resolveLevel(cfg, "draft");
  expect(l.name).toBe("draft");
  expect(l.shadows).toBe(false);
  expect(l.environment).toBe(false);
});

test("an unknown level names the choices instead of silently using the default", () => {
  expect(() => resolveLevel(cfg, "ultra")).toThrow(/ultra.*draft.*realistic/);
});
