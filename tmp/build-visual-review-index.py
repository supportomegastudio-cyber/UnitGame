from __future__ import annotations

import json
from pathlib import Path


TRACKER_PATH = Path("tmp/unit-validation-tracker.json")
SHEETS_MANIFEST = Path("tmp/direction_sheets/manifest.json")
OUT_PATH = Path("tmp/visual-review-index.json")


def main() -> None:
    tracker = json.loads(TRACKER_PATH.read_text(encoding="utf-8"))
    sheets = json.loads(SHEETS_MANIFEST.read_text(encoding="utf-8")).get("sheets", [])
    by_unit = {}
    for s in sheets:
        by_unit.setdefault(s["unit"], {})[s["phase"]] = s["path"]

    rows = []
    for u in tracker["units"]:
        rows.append(
            {
                "unit": u["unit"],
                "batch": u["batch"],
                "status": u["status"],
                "flags": u["flags"],
                "moveSheet": by_unit.get(u["unit"], {}).get("move"),
                "attackSheet": by_unit.get(u["unit"], {}).get("attack"),
                "visualReviewed": False,
                "visualNotes": "",
            }
        )

    out = {
        "generatedAt": __import__("datetime").datetime.utcnow().isoformat() + "Z",
        "totalUnits": len(rows),
        "batches": tracker["batches"],
        "rows": rows,
    }
    OUT_PATH.write_text(json.dumps(out, indent=2), encoding="utf-8")
    print(f"Wrote {OUT_PATH}")


if __name__ == "__main__":
    main()
