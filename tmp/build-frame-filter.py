from __future__ import annotations

import json
import re
from pathlib import Path

import numpy as np
from PIL import Image


ROOT = Path("public/images/units")
OUT = Path("tmp/unit-frame-filter.json")


def frame_files(unit_dir: Path):
    files = [p for p in unit_dir.iterdir() if p.is_file() and re.search(r"_sprite_\d+\.png$", p.name)]
    files.sort(key=lambda p: int(re.search(r"_(\d+)\.png$", p.name).group(1)))
    return files


def coverage(path: Path) -> float:
    a = np.asarray(Image.open(path).convert("RGBA").resize((36, 36), Image.Resampling.BILINEAR))[:, :, 3]
    return float((a > 8).mean())


def main() -> None:
    out = {}
    for unit_dir in sorted([p for p in ROOT.iterdir() if p.is_dir()]):
        files = frame_files(unit_dir)
        if len(files) < 40:
            continue
        sample = files[: min(160, len(files))]
        cov = [coverage(f) for f in sample]
        even = float(np.mean([cov[i] for i in range(0, len(cov), 2)]))
        odd = float(np.mean([cov[i] for i in range(1, len(cov), 2)]))
        mx = max(even, odd)
        mn = min(even, odd)
        ratio = mn / mx if mx > 1e-6 else 1.0
        # Strong alternating mask/tint pattern: one parity is tiny pieces.
        if ratio < 0.45 and mx > 0.08 and mn < 0.06:
            keep = "even" if even > odd else "odd"
            out[unit_dir.name] = {
                "keepParity": keep,
                "evenCoverage": round(even, 5),
                "oddCoverage": round(odd, 5),
                "ratio": round(ratio, 5),
            }

    OUT.write_text(json.dumps(out, indent=2), encoding="utf-8")
    print(f"Wrote {OUT} ({len(out)} units)")
    for u, d in out.items():
        print(f"  {u}: keep {d['keepParity']} (even={d['evenCoverage']}, odd={d['oddCoverage']})")


if __name__ == "__main__":
    main()
