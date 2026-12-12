"""Reloading the real camera nodes and fusion from a new design (MP3D-38). Needs the pose models."""

import json
import socket

import pytest

from posesim.layout import Layout
from posesim.services import ServiceManager

pytestmark = pytest.mark.integration


def design(n: int) -> Layout:
    spots = [[-3.6, -2.6, 2.8], [3.6, -2.6, 2.8], [0, 2.8, 2.6], [0, -2.8, 2.6]]
    return Layout.model_validate(
        {
            "version": 2,
            "name": "t",
            "room": {"size": [8, 6, 3]},
            "image": {"width": 640, "height": 480},
            "cameras": [
                {"id": f"cam{i}", "position": spots[i], "target": [0, 0, 0.9], "vfov_deg": 45}
                for i in range(n)
            ],
        }
    )


def listening(port: int) -> bool:
    with socket.socket() as s:
        s.settimeout(0.5)
        return s.connect_ex(("127.0.0.1", port)) == 0


def test_a_new_design_replaces_the_running_services(tmp_path):
    m = ServiceManager(tmp_path, ready_timeout=240)
    try:
        plan = m.start(design(3))
        assert all(listening(p) for p in [*plan.node_ports.values(), plan.fusion_port])
        assert m.running

        plan2 = m.start(design(2))  # fewer cameras: the third node must be gone
        assert sorted(plan2.node_ports) == ["cam0", "cam1"]
        assert listening(plan2.fusion_port)
        assert not listening(9003)
        calibs = sorted(p.stem for p in plan2.calibration_dir.glob("*.json"))
        assert calibs == ["cam0", "cam1"]
        assert json.loads((plan2.calibration_dir / "cam1.json").read_text())["id"] == "cam1"
    finally:
        m.stop()
    assert not m.running
    assert not listening(9001)
