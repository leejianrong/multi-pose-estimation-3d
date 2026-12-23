# Controlling the figure (E11)

In live mode you can take over the figure instead of watching the scripted circle walk. The cameras, nodes, fusion, zones and sound see it exactly as they see the scripted walker, because the pipeline only gets camera images.

## Walking (MP3D-39)

Switch **Driving** on in the "Drive person 1" card of the live dashboard (`<posesim-live>`). The scripted walk stops; untick to go back to it.

- **W A S D or the arrow keys** walk it relative to the room view: "forward" is away from the dashboard camera, so turning the view turns the keys. Keys are ignored while you type in a text box.
- **Click the floor** in the room view to walk there (a drag still orbits the view). A blue ring marks the target; any key cancels it.
- The figure turns to face where it walks (8 rad/s), blends between the idle and walk clips, stays 0.3 m from the walls, and walks at 1.2 m/s. All of it is `config/room.json` under `avatar.puppet`.

![Puppet walking in the live pipeline](img/puppet-walk.png)

The picture is from the live demo after a click-to-walk: one person fused in 3D, MPJPE 29 mm, the blue ring is the click target.

## How it fits together

| Piece | Where |
| --- | --- |
| movement rules (camera-relative, turning, click-to-walk, room limits), no three.js | `app/src/puppet.ts`, tested in `puppet.test.ts` |
| poses the avatar by blending clips, deterministic for a given sequence of states and `dt` | `Sim.updatePuppet` in `app/src/sim.ts` |
| keys and commands, one step per simulated frame | `app/src/puppet-driver.ts`, called from the feeder before each capture |
| controls panel | `app/src/live-element.ts`, `app/src/limb-panel.ts` |
| window events between the modules (they are separate bundles) | `app/src/puppet-bus.ts` |

The feeder owns the figure; the room view receives each frame's state and moves its own copy of the avatar, so the dashboard shows it too.

Limits: the figure walks through sculptures (only the room walls stop it); the simulated clock steps by 1/fps per frame, so on a slow machine the figure moves slowly in wall time but identically in sim time.

## Action buttons (MP3D-40)

Crouch, Sit, Arms up, Wave, Dance and Punch sit under the checkbox once puppet mode is on. Each plays for a few seconds, blends back to idle, and is cancelled by walking. The list, clips and durations are `avatar.puppet.actions` in `config/room.json`; a test (`tests/unit/test_puppet_config.py`) checks every clip exists in the animation library.

- **Crouch, sit, dance, punch** blend in a clip of the Quaternius library (`Crouch_Idle_Loop`, `Sitting_Idle_Loop`, `Dance_Loop`, `Punch_Jab`). There is no chair, so the figure sits in the air.
- **Arms up and wave** have no clip in the library, so the arms are posed by a two-bone IK solver (`app/src/limb-ik.ts`, tested): the hand goes to a spot given in arm lengths from the shoulder, in the figure's own frame, the elbow bends down and outward, and the pose fades in and out. Wave adds a side-to-side wiggle at 2.5 Hz. The same solver is what the direct limb posing (MP3D-41) builds on.
- Ground truth follows the posed bones, so MPJPE stays meaningful during an action.

![Arms up, seen by the cameras](img/puppet-arms-up.png)

![Waving](img/puppet-wave.png)

## Posing limbs by hand (MP3D-41)

Open **Pose limbs by hand** under the action buttons. Each of the four limbs (left and right hand, left and right foot) has a checkbox and three sliders: how far the hand or foot reaches forward, to the right and up, in limb lengths from the shoulder or hip, in the figure's own frame. Ticking a limb hands it to the IK solver (`limb-ik.ts`, shared with the action buttons); unticking gives it back to the animation. Limbs fade in and out like the actions. A hand-set limb wins over an action's pose (`limb-goals.ts`, tested). The elbows bend down and outward, the knees forward.

![Freeform pose: right hand forward, left hand out, left foot raised](img/puppet-limbs.png)

In the picture the left hand is out to the side, the right hand forward and the left foot raised; the pipeline still fuses one person, and the live MPJPE tile reads 30 mm. A score on many freeform poses in a headless run comes with MP3D-43.

Not done: dragging the hands and feet in the 3D view (the sliders are the "or joint sliders" half of the card); the torso, head and individual joints are not posable.

## Record and replay (MP3D-42)

What you do to the figure can be saved and played back exactly.

- **Record** (in the controls, once puppet mode is on) starts recording; **Stop and save** downloads `performance-<time>.json`. Only changes are stored: the keys held, the view heading and each command (click-to-walk, action, limb), tagged with the frame they happened on. The format is in `app/src/performance.ts` and `performances/example.json`; start recording while standing still, with no action running.
- **Replay a file** in the controls plays one back in the live page; the figure ends where the performance ends.
- **In a scenario:** `uv run python scripts/run_scenario.py --performance performances/example.json` (and `run_recorded.py --performance ...`) drives the headless sim from the file instead of the circle walk; its length sets the duration.

Why replays are exact: movement and animation advance by a fixed 1/fps per frame (not wall time), and the live driver and the replay run the same `PuppetSession`. Tests: `app/src/performance.test.ts` (a replay equals the live run it came from, frame for frame, including the limbs and the action) and `tests/integration/test_performance_replay.py` (two headless renders give identical ground truth on all 120 frames, and the figure walks and poses as recorded).

The example performance (walk, wave, a short sidestep, a hand and a foot posed, punch) is scored in the next section.

## Ground truth for freeform poses (MP3D-43)

The ground truth is read from the posed rig itself: the world position of each joint's bone after the animation, the action and the IK have all been applied, so it is right for any pose, scripted or not. Nothing else was needed to make it work; what this card adds is the proof, the labels and the scoring.

- **It is the rig.** `tests/integration/test_performance_replay.py` replays the example headless and checks that every bone length stays within 2 cm on all 120 frames (IK never stretches the skeleton), and that a hand-set wrist ends within 3 cm of where it was told to go.
- **Labels.** Every frame carries what the figure was doing (`app/src/labels.ts`): `activity` (`idle`, `walk`, or the action's name), the action, the limbs posed by hand with their goals, and the figure's position and heading. They come out of the render as `labels_by_frame` (and `labels.json` in a recorded run). MP3D-46 builds the per-frame action labels on this.
- **Scoring per activity.** `run_recorded.py --performance performances/example.json` now reports `by_activity` next to the overall score (`posesim.scoring.score_by_label`).

The example through the whole pipeline (realistic render, 120 frames, a person found on every frame):

| activity | frames | median MPJPE | p95 |
| --- | --- | --- | --- |
| walk | 32 | 25.7 mm | 35.3 mm |
| wave | 30 | 23.4 mm | 27.3 mm |
| punch | 9 | 34.3 mm | 52.0 mm |
| idle (includes the hand and foot posed by hand) | 49 | 37.1 mm | 63.6 mm |
| all | 120 | 29.4 mm | 61.5 mm |

So the freeform pose is the hardest: the pipeline is still far inside the 80 mm target but about 40% worse than on a walk.

A finding from the first version of this performance: it sidestepped to (2.4, 0.9) m, which only one camera sees, and the per-activity table showed it at once (no person on 88% of the idle frames and every punch frame, while walking and waving were fine). The coverage map from the design tools gave the same answer, so the example now stays inside covered floor. For a performance, `run_scenario` and `run_recorded` report the person ratio but do not gate on it.

## Waypoint tours with dwell (MP3D-44)

A tour makes the figure visit the objects by itself: walk to a set distance from one, turn to face it, stay a seeded while doing an action, then go to the next.

- **Run one:** the **Tour the objects** button in the controls (a new random seed each click), or headless `uv run python scripts/run_scenario.py --tour 7` (also `run_recorded.py --tour 7`; `--stops N` for more or fewer objects). The same seed always gives the same tour; the plan is saved as `performance.json` in the run directory and replays like any recorded performance (`--performance`).
- **Settings:** `avatar.tour` in `config/room.json`: stops, the stand distance (0.2 m from the object's edge), the dwell range (3 to 6 s, never shorter than the action plus half a second), and which actions it may do. A test checks that the stand distance plus the arrival tolerance stays inside the touch zone (under 0.3 m); with 0.25 m the figure stopped just short of it.
- **How:** `app/src/tour.ts` plans the tour by running the real `PuppetSession`, so arrival times are exactly what the sim will do, and emits an ordinary `Performance` (walkTo, face, action). The new `face` command turns the figure on the spot (`Puppet.faceAt`). Objects are visited in a seeded shuffle, every object once before any repeats.

Checked three ways: unit tests (`tour.test.ts`: repeatable from the seed, stands 0.2 m away facing the object, dwell inside the range, close then touch zone events for every object, stays in the room); and a seeded tour through the whole pipeline (`--tour 7`, 235 frames, a person on 89%, median MPJPE 34 mm), where the zone events show the figure going far, near, close, touch at each object in turn and staying in touch for several seconds (obj1: touch from 4.5 s to 6.7 s; obj2 from 8.4 s to 14.2 s).

## More than one person (MP3D-53)

The sim can hold up to five scripted walkers (`?people=N&seed=S` on the sim page, `--people N --seed S` on `scripts/run_scenario.py` and `run_recorded.py`). Each is a `Figure` (`app/src/figure.ts`): its own copy of the avatar (`SkeletonUtils.clone`) bound to the shared animation library, its own mixer, ground truth and contact shadow. Figure 0 is the one the puppet controls and walks the original circle, so a one-person run is unchanged and the other figures never alter it (tested: person 0's ground truth is identical for 1, 3 and 5 people).

The others walk concentric rings around the room centre (`app/src/crowd.ts`), 0.4 m apart so no two can touch, each with a seeded start angle, direction, speed (0.8 to 1.2 times the base) and animation offset so the gaits are out of step. Five fit inside the 8 x 6 m room (rings of radius 0.5 to 2.1 m about the base 1.3 m); asking for more than the room holds throws.

The render report has `people` and, when there is more than one, `gt_people_by_frame` (every person's COCO-17 ground truth per frame, index 0 being `gt_by_frame`); the runners save it as `gt_people.json`. With several people the person-ratio gate and the baseline are skipped, as for a performance: fusion still follows a single person until MP3D-55, so MPJPE with more than one walker is not yet meaningful.

![Five walkers seen by one camera](img/five-people.jpg)

## People on the live dashboard (MP3D-68)

`?people=N` used to work only on the plain sim page (`make dev`) and in headless runs: the live dashboard builds its simulation inside `<posesim-feeder>` (the cameras) and `<posesim-room>` (what you watch), and both made a one-figure sim. They now take a `session` prop (`people`, `seed`, `layout`, read by `readSession` in `app/src/session.ts`), and the page URL overrides it, so `http://localhost:8000/?people=3` works. `POSESIM_PEOPLE=3 make demo` sets the default. Both elements must agree, or the room view shows people the cameras never saw; figure 0 is still the one you drive, and the others walk scripted paths.

## Collision (MP3D-72)

People can no longer walk through sculptures or each other. The rules are in `collision` in `config/room.json`:
`object_margin_m` (nearest a pelvis may come to a sculpture's floor footprint), `person_gap_m` (nearest two people may stand) and `wall_margin_m`.
The figure you drive stops at a sculpture and slides along it. The scripted walkers keep their paths, but where a path would cross a sculpture
or another person they are pushed out of the way, the same way every time (`app/src/collide.ts`). The margin is below the 0.3 m "touch" zone, so you can still reach it.
