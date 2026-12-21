/**
 * What a live session is made of: how many people walk the room and how. The feeder (which renders
 * the camera images) and the room view (which the user watches) each build their own Sim, so both
 * must read the same settings or the room view shows people the cameras never saw.
 */
export const MAX_PEOPLE = 5;

export type Characters = "male" | "female" | "mix";

export interface Session {
  people: number;
  seed: number;
  layout: "rings" | "crossing";
  characters: Characters;
}

/** Which avatar figure `i` wears. A mix alternates, and figure 0 stays male. */
export function avatarFor(characters: Characters, i: number): "male" | "female" {
  if (characters === "mix") return i % 2 === 0 ? "male" : "female";
  return characters;
}

/** The settings the page passes as a prop, overridden by the page URL (`?people=3&seed=2&layout=crossing`). */
export function readSession(prop: Partial<Session> | undefined, search: string): Session {
  const q = new URLSearchParams(search);
  const num = (url: string | null, fallback: number | undefined, dflt: number): number => {
    const v = url !== null ? Number(url) : fallback;
    return typeof v === "number" && Number.isFinite(v) ? v : dflt;
  };
  const layout = q.get("layout") ?? prop?.layout;
  const chars = q.get("characters") ?? prop?.characters;
  return {
    people: Math.max(1, Math.min(MAX_PEOPLE, Math.floor(num(q.get("people"), prop?.people, 1)))),
    seed: Math.floor(num(q.get("seed"), prop?.seed, 0)),
    layout: layout === "crossing" ? "crossing" : "rings",
    characters: chars === "male" || chars === "female" ? chars : "mix",
  };
}
