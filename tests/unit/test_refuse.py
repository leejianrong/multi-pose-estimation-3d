import importlib.util
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("refuse", ROOT / "scripts" / "refuse.py")
refuse = importlib.util.module_from_spec(spec)  # type: ignore[arg-type]
sys.path.insert(0, str(ROOT / "scripts"))
spec.loader.exec_module(refuse)  # type: ignore[union-attr]

CFG = {"tracker": {"coast_s": 0.5}, "single_view": {"enabled": False}, "min_score": 0.3}


def test_overrides_change_only_what_they_name():
    out = refuse.apply_overrides(CFG, ["tracker.coast_s=1.5", "single_view.enabled=true"])
    assert out["tracker"]["coast_s"] == 1.5
    assert out["single_view"]["enabled"] is True
    assert out["min_score"] == 0.3
    assert CFG["tracker"]["coast_s"] == 0.5  # the original is untouched


def test_an_unknown_setting_is_an_error_not_a_silent_new_key():
    with pytest.raises(SystemExit):
        refuse.apply_overrides(CFG, ["tracker.coast=1"])
