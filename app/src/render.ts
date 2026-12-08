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
