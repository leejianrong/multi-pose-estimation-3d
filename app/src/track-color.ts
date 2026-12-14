import fusion from "../../config/fusion.json";

/** The colour of a tracked person: the same id always gets the same colour (config/fusion.json `track_palette`). */
export function trackColor(id: number): string {
  const p = fusion.track_palette;
  return p[((id % p.length) + p.length) % p.length];
}

export const trackColorNumber = (id: number): number => parseInt(trackColor(id).slice(1), 16);
