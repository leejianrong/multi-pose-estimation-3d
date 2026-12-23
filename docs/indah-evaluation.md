# Evaluation: indah for the demo dashboard (MP3D-16)

[indah](https://github.com/leejianrong/indah) is a Python UI framework: reactive signals, one port, a pre-built shell, no Node. I built a prototype dashboard with it, `scripts/dashboard_indah.py`, and ran it against the live pipeline.

![indah prototype](img/indah-dashboard-prototype.png)

Run `make demo` and open the printed URL. indah is not a project dependency; `make demo` fetches it with `uv run --with indah`.

## What it replaces well

About 190 lines of Python gave:

- Per-camera FPS as `Stat` cards, coloured warn/ok against the 10 FPS target.
- A streaming `Chart` of node time per frame, one line per camera.
- Camera images with keypoints (`ImageOverlay` points) and a top-down room map with sculpture boxes and the person's pelvis.
- Light and dark themes, card layout and typography, with no CSS written by us.

It is a clear step up in looks from the hand-built dashboard, and it gets that from the framework's default design.

## What it cannot replace

- **The room view.** The 3D scene with orbit controls, the avatar, ground-truth and estimated skeletons and the pulsing sculptures is three.js in the sim page. indah has no 3D view. A custom component can ship an ES module that defines an element, so three.js could in principle be bundled into one, but I did not try it.
- **Ground truth and MPJPE** (solved, MP3D-20). Ground truth exists only inside the sim page, so the page now sends each frame's error to fusion (`/accuracy`), which relays it to dashboards. The indah dashboard shows the median of the last 100. In a 40 s run the sim page and the indah card both read 28 mm.
- **Camera images** (solved, MP3D-19). Frames go from the sim page to the nodes, so the page cannot get them directly. Each node now serves its newest processed frame's JPEG on `/preview` (2 per second, the bytes as received, no re-encoding), and the tiles show it with that frame's keypoints.

The result is two pages: the sim page (room view, audio) and the indah page (pipeline health).

## Spike: the 3D room view inside indah (MP3D-21)

`app/src/room-element.ts` is a `<posesim-room>` web component. It reuses `Sim`, so it draws the room, the sculptures, the animated avatar (driven by the sim time of each fused frame), orbit controls and one red skeleton per fused person. `npm run build:room` (since replaced by the live module, `<posesim-live>`) bundled it, three.js included, into one file, `app/dist-room/room.js`, and `scripts/dashboard_indah.py` registers it through indah's `register_component(module=...)` seam. The Python side relays each fused skeleton to it as a prop.

![one-page demo](img/indah-dashboard-prototype.png)

| Question | Result |
|---|---|
| Size against indah's 1 MB module limit | 786 KB (179 KB gzipped) with the avatar loader and animation. The first spike without the avatar was 668 KB. About 240 KB to spare. |
| WebGL under indah's CSP | Works. The element got a WebGL context and drew in headless Chromium with no CSP errors in the console. |
| Orbit controls | Work: dragging on the canvas changed the image. |
| Live skeleton | The red skeleton follows the pipeline. In a 30 s headless run the page received about 5 fused frames per second, matching what the browser sim produced there. A 10 FPS relay is untested. |
| Avatar and animation assets | indah has no static-files option, but its app is a plain Starlette app, so a `Mount` appended to `app.router.routes` serves `assets/` same-origin at `/repo/assets`. The module loads the avatar and the walk clip from there, under indah's CSP, with no console errors (MP3D-22). No change to indah is needed. |

Verified headless (MP3D-22): the avatar walks in the module and the red skeleton tracks it. Not tested: the sound, and the sim itself moving into the module. The sim still runs in the sim page, which feeds the camera frames, the ground truth and the audio.

**Go/no-go: go.** The blockers I expected (size, WebGL under the policy, asset serving) did not appear.

## One page (MP3D-23)

Decision: **one page, three modules.** indah blocks iframes (its CSP has no `frame-src`), so the sim page cannot be embedded. Instead the simulation moved into the indah page as two more custom components, each under the 1 MB module limit:

| Module | What it does | Size |
|---|---|---|
| `<posesim-room>` | the 3D room view: avatar, sculptures, skeletons, orbit | 786 KB (179 KB gzip) |
| `<posesim-feeder>` | the simulation: renders the three cameras, sends JPEGs to the nodes, reports MPJPE to fusion | 766 KB (175 KB gzip) |
| `<posesim-sound>` | the proximity tones (Tone.js), listening to fusion | 483 KB (111 KB gzip) |

Tone.js is its own module because the feeder with Tone was 1,057 KB, 8 KB over the limit. Each module bundles its own three.js, so about 500 KB is duplicated: acceptable, and the limit is per module. The page's CSP lists the node and fusion websockets (`csp_connect_hosts`).

`make demo` now starts the nodes, fusion and the indah dashboard (no Vite) and prints one URL. Headless check against the whole thing in one page: the simulation fed 223 frames, 222 were fused, MPJPE read 28 mm, the room view showed the avatar with its skeleton, and the sound module's gains rose as the avatar neared a sculpture (0.89 for the closest one).

Trade-offs to know:
- The tab must stay visible: browsers slow background tabs, and the feeder is a timer in the tab. The sim page had the same limit.
- The room view now renders only when something changes, because a 60 FPS loop starved the feeder under software GL.
- The sim page (`make dev`) still works on its own and is the development view; the pulse on sculptures is in the feeder's scene (the cameras see it), not in the room view.
- Not heard: I could not play the audio here. The sound module computed the gains correctly, but whether it sounds right needs a browser with speakers.
- Not measured: FPS on a real GPU (MP3D-17).

## Recommendation

Use indah as the single demo page, as built above. Keep the sim page for development. The room view, the simulation and the sound all live in indah as custom components, so one page works.

If one page matters more than the look, the cheaper alternative is to copy indah's colours and type into the existing dashboard.

The two earlier gaps (camera images, MPJPE) are closed. What is left is the 3D room view (MP3D-21).

## Not verified

- The FPS cards in an earlier screenshot read 0.3. In a plain `make demo` page, headless software GL redraws the room view every animation frame and starves the frame capture, so I verified with the sim page in scenario mode (it redraws once a second). Real speed needs a GPU run (MP3D-17).
