/** Render quality levels (config/render.json): what the lighting costs, as a choice. */
export interface RenderLevel {
  shadows: boolean;
  shadow_map_size: number;
  environment: boolean; // image-based light and reflections
  tone_mapping: boolean;
  contact_shadows: boolean; // soft disc under the figure and each sculpture
  key_light_intensity: number;
  fill_light_intensity: number;
}
export interface RenderConfig {
  default: string;
  levels: Record<string, RenderLevel>;
}
export type NamedLevel = RenderLevel & { name: string };

export function resolveLevel(cfg: RenderConfig, name: string | null | undefined): NamedLevel {
  const key = name ?? cfg.default;
  const level = cfg.levels[key];
  if (!level) throw new Error(`unknown render quality "${key}"; choose one of ${Object.keys(cfg.levels).join(", ")}`);
  return { name: key, ...level };
}

/** A lighting condition to test the pipeline under (config/lighting_conditions.json); every field is an override. */
export interface LightingCondition {
  description?: string;
  environment_scale?: number; // multiplies the image-based light
  key_scale?: number; // multiplies the key light
  fill_scale?: number; // multiplies the fill light
  exposure?: number; // fixed camera exposure; there is no auto-exposure in the sim
  key_color?: string;
  key_position?: [number, number, number];
  fill_color?: string;
  fill_ground_color?: string;
  shadow_radius?: number; // 0 gives a hard-edged shadow
}
export type ConditionsConfig = Record<string, LightingCondition>;
export type NamedCondition = LightingCondition & { name: string };

export function resolveCondition(cfg: ConditionsConfig, name: string | null | undefined): NamedCondition {
  const key = name ?? "baseline";
  const c = cfg[key];
  if (!c) throw new Error(`unknown lighting condition "${key}"; choose one of ${Object.keys(cfg).join(", ")}`);
  return key === "baseline" && Object.keys(c).length === 0 ? { name: key } : { name: key, ...c };
}
