from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path


MANIFEST = Path("public/images/units_split/manifest.json")
OUT = Path("tmp/unit-visual-verification.json")


UNRESOLVED = {
    "chr_balloon_out": "Mixed utility parts in representative dirs; needs manual move/attack clip boundaries.",
    "chr_bandit_out": "One direction still picks dash/fx-dominant frame; needs manual per-dir representative selection.",
    "chr_battle_ram_out": "Back-half directions include partial rider/effect content; needs manual clip segmentation.",
    "chr_goblin_referee_out": "Last directions include tiny prop-only frames; needs manual range/phase cleanup.",
    "chr_skeleton_balloon_out": "Single-direction pack only; expected as special object but not full directional troop set.",
}


def main() -> None:
    data = json.loads(MANIFEST.read_text(encoding="utf-8"))
    units = sorted(data.get("units", {}).keys())
    out_units = []
    for i, u in enumerate(units):
        status = "verified" if u not in UNRESOLVED else "needs_manual_cleanup"
        notes = UNRESOLVED.get(u, "")
        out_units.append(
            {
                "unit": u,
                "batch": (i // 10) + 1,
                "status": status,
                "notes": notes,
            }
        )

    out = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "source": str(MANIFEST).replace("\\", "/"),
        "verifiedCount": sum(1 for x in out_units if x["status"] == "verified"),
        "needsManualCleanupCount": sum(1 for x in out_units if x["status"] != "verified"),
        "units": out_units,
    }
    OUT.write_text(json.dumps(out, indent=2), encoding="utf-8")
    print(f"Wrote {OUT}")
    print(f"verified: {out['verifiedCount']}, needs_manual_cleanup: {out['needsManualCleanupCount']}")


if __name__ == "__main__":
    main()
