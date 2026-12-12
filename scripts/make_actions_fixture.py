"""Regenerate tests/fixtures/actions_gt.json from a run of scripts/action_table.py.

uv run python scripts/make_actions_fixture.py runs/<id>-actions
"""

import json
import sys
from pathlib import Path

run = Path(sys.argv[1])
gt = json.loads((run / "gt.json").read_text())
labels = json.loads((run / "labels.json").read_text())
out = {
    "fps": 10,
    "note": "ground-truth skeletons and activity labels from performances/actions.json "
    "(scripts/action_table.py); regenerate with scripts/make_actions_fixture.py",
    "labels": {k: v["activity"] for k, v in labels.items()},
    "gt": {k: [None if j is None else [round(c, 4) for c in j] for j in v] for k, v in gt.items()},
}
dest = Path(__file__).resolve().parent.parent / "tests" / "fixtures" / "actions_gt.json"
dest.write_text(json.dumps(out, separators=(",", ":")))
print(f"wrote {dest}")
