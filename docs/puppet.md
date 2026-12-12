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
