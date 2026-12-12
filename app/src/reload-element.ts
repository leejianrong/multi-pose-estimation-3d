/**
 * <posesim-reload>: reloads the page when `token` changes. The setup/live switch changes which page
 * the server builds, so after it flips the mode it bumps this token and the browser fetches the new page.
 * It waits a moment so the server can drop the old session first; otherwise the reload would resume it.
 */
export default class Reload extends HTMLElement {
  #seen: number | undefined;
  set token(v: number) {
    if (this.#seen !== undefined && v !== this.#seen) setTimeout(() => location.reload(), 1200);
    this.#seen = v;
  }
}
