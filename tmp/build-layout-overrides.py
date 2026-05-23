from __future__ import annotations

import json
from pathlib import Path


AUDIT_PATH = Path("tmp/unit-split-audit.json")
OUT_PATH = Path("tmp/unit-layout-overrides.json")
MANUAL_OVERRIDES = {
    "chr_bandit_out": {"move": "interleaved", "attack": "interleaved"},
}


def main() -> None:
    audit = json.loads(AUDIT_PATH.read_text(encoding="utf-8"))
    units = audit.get("units", [])
    out = {}

    for u in units:
        flags = set(u.get("flags", []))
        unit = u["unit"]
        move = u.get("move")
        attack = u.get("attack")
        ov = {}

        if "move_interleaved_likely" in flags or (move and move.get("likelyInterleaved")):
            ov["move"] = "interleaved"
        if "attack_interleaved_likely" in flags or (attack and attack.get("likelyInterleaved")):
            ov["attack"] = "interleaved"

        if ov:
            out[unit] = ov

    for unit, ov in MANUAL_OVERRIDES.items():
        merged = dict(out.get(unit, {}))
        merged.update(ov)
        out[unit] = merged

    OUT_PATH.write_text(json.dumps(out, indent=2), encoding="utf-8")
    print(f"Wrote {OUT_PATH} ({len(out)} units overridden)")


if __name__ == "__main__":
    main()
