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

import { resolveCondition, type ConditionsConfig } from "./render";

const conditions: ConditionsConfig = {
  baseline: {},
  dim: { description: "low light", environment_scale: 0.2, key_scale: 0.2, fill_scale: 0.2 },
  backlit: { description: "window behind", key_position: [0, 4, 2], key_color: "#ffffff" },
};

test("no condition name means the baseline lighting, unchanged", () => {
  expect(resolveCondition(conditions, null)).toEqual({ name: "baseline" });
  expect(resolveCondition(conditions, undefined).name).toBe("baseline");
});

test("a named condition carries its overrides", () => {
  const c = resolveCondition(conditions, "dim");
  expect(c.name).toBe("dim");
  expect(c.key_scale).toBe(0.2);
});

test("an unknown condition names the choices", () => {
  expect(() => resolveCondition(conditions, "foggy")).toThrow(/foggy.*baseline.*dim.*backlit/);
});
