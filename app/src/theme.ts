/** Light and dark colours shared by the entry screen and the live dashboard; the choice is remembered. */
export const THEMES = {
  light: "--ground:#e8ebf2;--panel:#ffffff;--ink:#161b33;--onink:#ffffff;--muted:#4a5175;--line:#cfd4e6;--chip:#eef0f8;--accent:#2b3fe0;--side:#161b33;--ok:#0f8a4f;--warn:#b45309;",
  dark: "--ground:#0e111b;--panel:#181d2e;--ink:#eceefb;--onink:#0e111b;--muted:#a3a9d0;--line:#323a5c;--chip:#262d47;--accent:#5468ff;--side:#202747;--ok:#3ccf8a;--warn:#f5a84b;",
};
const KEY = "posesim-theme";

export function loadDark(): boolean {
  try {
    return localStorage.getItem(KEY) === "dark";
  } catch {
    return false;
  }
}

export function saveDark(dark: boolean): void {
  try {
    localStorage.setItem(KEY, dark ? "dark" : "light");
  } catch {
    /* not remembered */
  }
}
