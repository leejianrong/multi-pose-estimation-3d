import cv2
import numpy as np

from posesim.calibration import look_at
from posesim.messages import Person2D
from posesim.replay import replay

X = np.random.default_rng(3).uniform([-0.5, -0.5, 0.1], [0.5, 0.5, 1.8], (17, 3))


def test_replay_groups_frames_by_id_and_fuses_one_skeleton_per_frame(tmp_path):
    calibs = {
        "cam0": look_at("cam0", (-3.6, -2.6, 2.8), (0, 0, 1.0), 60),
        "cam1": look_at("cam1", (3.6, -2.6, 2.8), (0, 0, 1.0), 60),
    }
    img = np.zeros((480, 640, 3), np.uint8)
    for cam in calibs:
        for fid in (0, 8):  # sparse frame ids, as in the committed fixture
            cv2.imwrite(str(tmp_path / f"{cam}_{fid:05d}.jpg"), img)

    def factory_for(cam):
        def est(_img):
            kp = np.hstack([calibs[cam].project(X), np.full((17, 1), 0.9)])
            return [Person2D(bbox=[0, 0, 1, 1], score=0.9, keypoints=kp.tolist())], {}

        return est

    skels = replay(tmp_path, calibs, factory_for)
    assert [s.frame_id for s in skels] == [0, 8]
    assert all(len(s.people) == 1 and s.cameras_used == ["cam0", "cam1"] for s in skels)
    assert skels[1].t_capture == 0.8
