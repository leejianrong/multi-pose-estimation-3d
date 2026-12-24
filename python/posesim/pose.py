"""2D person detection + pose on CPU (ADR-0007). Heavy imports are deferred."""

from __future__ import annotations

import contextlib
import json
import os
import time
from collections.abc import Iterator
from dataclasses import dataclass
from pathlib import Path
from typing import Protocol

import numpy as np

from .messages import Person2D

POSE_CONFIG = Path(__file__).resolve().parents[2] / "config" / "pose.json"
DET_URL = (
    "https://download.openmmlab.com/mmpose/v1/projects/rtmposev1/onnx_sdk/"
    "yolox_tiny_8xb8-300e_humanart-6f3252f9.zip"
)
POSE_URL = (
    "https://download.openmmlab.com/mmpose/v1/projects/rtmposev1/onnx_sdk/"
    "rtmpose-s_simcc-body7_pt-body7_420e-256x192-acd4a1ef_20230504.zip"
)


@contextlib.contextmanager
def _download_lock() -> Iterator[None]:
    """rtmlib's first-run download is not safe for concurrent processes; serialise it."""
    try:
        import fcntl
    except ImportError:  # non-POSIX: no lock
        yield
        return
    lock = Path(os.environ.get("XDG_CACHE_HOME", Path.home() / ".cache")) / "posesim-model.lock"
    lock.parent.mkdir(parents=True, exist_ok=True)
    with open(lock, "w") as f:
        fcntl.flock(f, fcntl.LOCK_EX)
        try:
            yield
        finally:
            fcntl.flock(f, fcntl.LOCK_UN)


def _limit_ort_threads(threads: int) -> None:
    """rtmlib builds its ONNX sessions without options; cap threads so 3 nodes can share a CPU."""
    import onnxruntime as ort

    original = ort.InferenceSession
    if getattr(original, "_posesim_patched", False):
        return

    def patched(*args, **kwargs):
        opts = kwargs.pop("sess_options", None) or ort.SessionOptions()
        opts.intra_op_num_threads = threads
        opts.inter_op_num_threads = 1
        return original(*args, sess_options=opts, **kwargs)

    patched._posesim_patched = True  # type: ignore[attr-defined]
    ort.InferenceSession = patched  # type: ignore[misc,assignment]


class PoseEstimator(Protocol):
    def __call__(self, image: np.ndarray) -> tuple[list[Person2D], dict[str, float]]: ...


def _bbox_from_keypoints(kp: np.ndarray, sc: np.ndarray, shape: tuple[int, ...]) -> list[float]:
    ok = sc > 0.3
    pts = kp[ok] if ok.sum() >= 4 else kp
    x1, y1 = pts.min(axis=0)
    x2, y2 = pts.max(axis=0)
    w, h = (x2 - x1) * 1.25, (y2 - y1) * 1.25
    cx, cy = (x1 + x2) / 2, (y1 + y2) / 2
    return [
        float(max(0, cx - w / 2)),
        float(max(0, cy - h / 2)),
        float(min(shape[1], cx + w / 2)),
        float(min(shape[0], cy + h / 2)),
    ]


@dataclass
class TrackedBox:
    """A person's box between detector runs, with the pose score it last had and how many
    detector rounds in a row have missed it."""

    box: list[float]
    score: float
    misses: int = 0


def _iou(a: list[float], b: list[float]) -> float:
    iw = min(a[2], b[2]) - max(a[0], b[0])
    ih = min(a[3], b[3]) - max(a[1], b[1])
    if iw <= 0 or ih <= 0:
        return 0.0
    inter = iw * ih
    union = (a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - inter
    return inter / union


def _contains(outer: list[float], inner: list[float]) -> bool:
    cx, cy = (inner[0] + inner[2]) / 2, (inner[1] + inner[3]) / 2
    return outer[0] <= cx <= outer[2] and outer[1] <= cy <= outer[3]


def duplicates(poses: list[np.ndarray], scores: list[float], cfg: dict[str, float]) -> set[int]:
    """Indices of poses that sit on a person a higher-scoring pose already covers.

    `poses` are (17, 3) arrays of x, y, confidence. Two poses are one person when their joints,
    over the `min_joint_conf` ones both are sure of (at least `duplicate_min_joints`), are on
    average within `duplicate_dist` of the taller pose's height of each other.
    """
    order = sorted(range(len(poses)), key=lambda i: -scores[i])
    kept: list[int] = []
    for i in order:
        if any(_same_person(poses[i], poses[k], cfg) for k in kept):
            continue
        kept.append(i)
    return set(range(len(poses))) - set(kept)


def _same_person(a: np.ndarray, b: np.ndarray, cfg: dict[str, float]) -> bool:
    both = (a[:, 2] >= cfg["min_joint_conf"]) & (b[:, 2] >= cfg["min_joint_conf"])
    if both.sum() < cfg["duplicate_min_joints"]:
        return False
    height = max(
        np.ptp(a[a[:, 2] >= cfg["min_joint_conf"], 1]),
        np.ptp(b[b[:, 2] >= cfg["min_joint_conf"], 1]),
    )
    gap = np.linalg.norm(a[both, :2] - b[both, :2], axis=1).mean()
    return bool(height > 0 and gap / height <= cfg["duplicate_dist"])


def merge_boxes(
    detected: list[list[float]], tracked: list[TrackedBox], cfg: dict[str, float]
) -> list[TrackedBox]:
    """Boxes to run the pose model on after a detector round.

    A detection takes over the tracked box it overlaps most (each detection is used once). A tracked
    box nobody claimed is kept, one more miss, while its last pose score is at least `keep_score`
    and it has been missed fewer than `keep_rounds` times: the tiny detector finds nothing for a
    crouched person, but the pose model still follows them. Unclaimed detections start new boxes.
    """
    pairs = sorted(
        (
            (_iou(d, t.box), i, j)
            for i, d in enumerate(detected)
            for j, t in enumerate(tracked)
            if _iou(d, t.box) >= cfg["match_iou"]
        ),
        reverse=True,
    )
    used_d: set[int] = set()
    used_t: set[int] = set()
    out: list[TrackedBox] = []
    for _, i, j in pairs:
        if i in used_d or j in used_t:
            continue
        used_d.add(i)
        used_t.add(j)
        out.append(TrackedBox(detected[i], tracked[j].score, 0))
    out.extend(TrackedBox(d, 1.0, 0) for i, d in enumerate(detected) if i not in used_d)
    claimed = [t.box for t in out]
    for j, t in enumerate(tracked):
        if j in used_t or t.score < cfg["keep_score"] or t.misses >= cfg["keep_rounds"]:
            continue
        # a box whose centre lies inside a box already taken is the same person, seen smaller
        if any(_contains(b, t.box) for b in claimed):
            continue
        claimed.append(t.box)
        out.append(TrackedBox(t.box, t.score, t.misses + 1))
    return out


class RtmPoseEstimator:
    """YOLOX-tiny every `det_interval` frames, RTMPose-s on every box every frame.

    Between detections the boxes are propagated from the previous frame's keypoints.
    """

    def __init__(
        self,
        det_interval: int = 1,
        device: str = "cpu",
        backend: str = "onnxruntime",
        threads: int = 4,
        det_score_thr: float = 0.4,
    ):
        from rtmlib import YOLOX, RTMPose

        _limit_ort_threads(threads)

        with _download_lock():
            self.det = YOLOX(
                DET_URL,
                model_input_size=(416, 416),
                score_thr=det_score_thr,
                backend=backend,
                device=device,
            )
            self.pose = RTMPose(
                POSE_URL, model_input_size=(192, 256), backend=backend, device=device
            )
        self.det_interval = max(1, det_interval)
        self._n = 0
        self._boxes: list[TrackedBox] = []
        self._box_cfg = json.loads(POSE_CONFIG.read_text())

    def __call__(self, image: np.ndarray) -> tuple[list[Person2D], dict[str, float]]:
        t: dict[str, float] = {}
        t0 = time.perf_counter()
        if self._n % self.det_interval == 0 or not self._boxes:
            found = [list(map(float, b[:4])) for b in self.det(image)]
            self._boxes = merge_boxes(found, self._boxes, self._box_cfg)
        self._n += 1
        t["det_ms"] = (time.perf_counter() - t0) * 1000
        if not self._boxes:
            return [], t
        t1 = time.perf_counter()
        kps, scs = self.pose(image, bboxes=[b.box for b in self._boxes])
        t["pose_ms"] = (time.perf_counter() - t1) * 1000
        people, next_boxes = [], []
        # two boxes can settle on one person after an occlusion: keep the better, or fusion
        # triangulates the second into a ghost person (MP3D-77)
        dup = duplicates(
            [np.hstack([kp, sc[:, None]]) for kp, sc in zip(kps, scs, strict=True)],
            [float(np.mean(sc)) for sc in scs],
            self._box_cfg,
        )
        for n, (tb, kp, sc) in enumerate(zip(self._boxes, kps, scs, strict=True)):
            if n in dup:
                continue
            people.append(
                Person2D(
                    bbox=tb.box,
                    score=float(np.mean(sc)),
                    keypoints=np.hstack([kp, sc[:, None]]).astype(float).tolist(),
                )
            )
            next_boxes.append(
                TrackedBox(_bbox_from_keypoints(kp, sc, image.shape), float(np.mean(sc)), tb.misses)
            )
        self._boxes = next_boxes
        return people, t
