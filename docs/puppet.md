# Controlling the figure (E11)

In live mode you can take over the figure instead of watching the scripted circle walk. The cameras, nodes, fusion, zones and sound see it exactly as they see the scripted walker, because the pipeline only gets camera images.

## Walking (MP3D-39)

Tick **Control the figure** in the Simulation card (`<posesim-puppet>`). The scripted walk stops; untick to go back to it.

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
| controls panel | `app/src/puppet-element.ts` |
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
