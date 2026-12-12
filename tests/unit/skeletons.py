"""Synthetic COCO-17 skeletons for the gesture tests: a person built from a few numbers."""

from __future__ import annotations

import math

from posesim.messages import Person3D, Skeleton3D

THIGH = 0.45
SHIN = 0.45
TORSO = 0.55
HALF_HIP = 0.1
HALF_SHOULDER = 0.2
ARM = (0.3, 0.28)  # upper arm, forearm


def person(
    x: float = 0.0,
    y: float = 0.0,
    heading: float = 0.0,
    hip_z: float = 0.96,
    thigh_pitch_deg: float = 70.0,
    knee_deg: float = 157.0,
    left_wrist: tuple[float, float, float] = (0.0, 0.1, -0.55),
    right_wrist: tuple[float, float, float] = (0.0, -0.1, -0.55),
    conf: float = 0.9,
) -> list[list[float] | None]:
    """A person facing `heading` (0 = +X). Each wrist is given relative to its own shoulder as
    (forward, left, up) in the person's frame; the elbow is halfway, a little lower."""
    c, s = math.cos(heading), math.sin(heading)

    def world(f: float, left: float, z: float) -> list[float]:
        return [x + f * c - left * s, y + f * s + left * c, z, conf]

    j: list[list[float] | None] = [None] * 17
    sh_z = hip_z + TORSO
    j[11], j[12] = world(0, HALF_HIP, hip_z), world(0, -HALF_HIP, hip_z)
    j[5], j[6] = world(0, HALF_SHOULDER, sh_z), world(0, -HALF_SHOULDER, sh_z)
    p = math.radians(thigh_pitch_deg)
    shin_dir = p + math.radians(180 - knee_deg)  # direction of the shin, below horizontal
    for side, knee_i, ankle_i in ((1, 13, 15), (-1, 14, 16)):
        kf, kz = THIGH * math.cos(p), hip_z - THIGH * math.sin(p)
        af, az = kf + SHIN * math.cos(shin_dir), kz - SHIN * math.sin(shin_dir)
        j[knee_i] = world(kf, side * HALF_HIP, kz)
        j[ankle_i] = world(af, side * HALF_HIP, az)
    for side, wr_i, el_i, wrist in ((1, 9, 7, left_wrist), (-1, 10, 8, right_wrist)):
        lateral = side * HALF_SHOULDER
        j[wr_i] = world(wrist[0], lateral + wrist[1], sh_z + wrist[2])
        j[el_i] = world(wrist[0] / 2, lateral + wrist[1] / 2, sh_z + wrist[2] / 2 - 0.05)
    return j


def standing(**kw) -> list[list[float] | None]:
    return person(**kw)


def crouching(**kw) -> list[list[float] | None]:
    return person(**{"hip_z": 0.52, "thigh_pitch_deg": 10.0, "knee_deg": 67.0, **kw})


def sitting(**kw) -> list[list[float] | None]:
    return person(**{"hip_z": 0.6, "thigh_pitch_deg": 4.0, "knee_deg": 96.0, **kw})


def arms_up(**kw) -> list[list[float] | None]:
    return person(**{"left_wrist": (0.0, 0.0, 0.6), "right_wrist": (0.0, 0.0, 0.6), **kw})


def skeleton(
    frame: int, joints: list[list[float] | None], fps: float = 10.0, track: int = 0
) -> Skeleton3D:
    return Skeleton3D(
        frame_id=frame,
        t_capture=frame / fps,
        t_fused=frame / fps,
        people=[Person3D(track_id=track, joints=joints)],
        cameras_used=[],
    )


def lifted(joints, dz: float):
    """The same pose `dz` metres off the floor (a jump)."""
    return [None if j is None else [j[0], j[1], j[2] + dz, j[3]] for j in joints]


def arm_swing(forward: float, side: str = "right", **kw):
    """A standing person with one wrist out in front of the shoulder, at shoulder height."""
    key = "right_wrist" if side == "right" else "left_wrist"
    return person(**{key: (forward, -0.1 if side == "right" else 0.1, 0.0), **kw})
