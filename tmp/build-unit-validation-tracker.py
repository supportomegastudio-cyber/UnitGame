from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path


AUDIT_PATH = Path("tmp/unit-split-audit.json")
OUT_PATH = Path("tmp/unit-validation-tracker.json")


def main() -> None:
    data = json.loads(AUDIT_PATH.read_text(encoding="utf-8"))
    units = data.get("units", [])

    tracker_units = []
    for idx, u in enumerate(sorted(units, key=lambda x: x["unit"])):
        flags = u.get("flags", [])
        if not flags:
            status = "verified"
        elif flags == ["auto_plan"]:
            status = "needs_manual_plan"
        elif "low_coverage_parts" in ",".join(flags):
            status = "needs_layer_check"
        elif "interleaved_likely" in ",".join(flags):
            status = "needs_direction_layout_check"
        else:
            status = "needs_manual_plan"

        tracker_units.append(
            {
                "unit": u["unit"],
                "status": status,
                "batch": (idx // 10) + 1,
                "flags": flags,
                "rawFrames": u.get("rawFrames"),
                "notes": "",
            }
        )

    out = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "sourceAudit": str(AUDIT_PATH).replace("\\", "/"),
        "totalUnits": len(tracker_units),
        "batches": {
            "size": 10,
            "count": (len(tracker_units) + 9) // 10,
        },
        "units": tracker_units,
    }
    OUT_PATH.write_text(json.dumps(out, indent=2), encoding="utf-8")

    by_status = {}
    for u in tracker_units:
        by_status[u["status"]] = by_status.get(u["status"], 0) + 1

    print(f"Wrote {OUT_PATH}")
    print("Status counts:")
    for k in sorted(by_status):
        print(f"  {k}: {by_status[k]}")


if __name__ == "__main__":
    main()
