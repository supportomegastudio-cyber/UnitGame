from __future__ import annotations

import json
import math
import os
from dataclasses import dataclass
from pathlib import Path
from typing import Dict, List, Tuple

import numpy as np
from PIL import Image


ROOT_UNITS = Path("public/images/units")
ROOT_SPLIT = Path("public/images/units_split")


def list_raw_sprite_files(unit_dir: Path) -> List[Path]:
    files = []
    for n in os.listdir(unit_dir):
        if n.lower().endswith(".png") and "_sprite_" in n.lower():
            files.append(unit_dir / n)
    files.sort(key=lambda p: int(p.stem.split("_")[-1]))
    return files


def load_thumb(path: Path, size: int = 40) -> np.ndarray:
    im = Image.open(path).convert("RGBA").resize((size, size), Image.Resampling.BILINEAR)
    arr = np.asarray(im, dtype=np.float32)
    alpha = arr[:, :, 3:4] / 255.0
    rgb = arr[:, :, :3] * alpha
    return np.concatenate([rgb, arr[:, :, 3:4]], axis=2)


def diff(a: np.ndarray, b: np.ndarray) -> float:
    return float(np.mean(np.abs(a - b)))


def layout_score(seq: List[np.ndarray], dirs: int, mode: str) -> float:
    total = len(seq)
    if dirs <= 0:
        return 1e9
    per = total // dirs
    if per < 2:
        return 1e9
    vals: List[float] = []
    for d in range(dirs):
        prev = None
        for step in range(per):
            idx = d * per + step if mode == "grouped" else step * dirs + d
            cur = seq[idx]
            if prev is not None:
                vals.append(diff(prev, cur))
            prev = cur
    if not vals:
        return 1e9
    return float(sum(vals) / len(vals))


def opaque_ratio(a: np.ndarray) -> float:
    alpha = a[:, :, 3]
    return float(np.count_nonzero(alpha > 8) / alpha.size)


@dataclass
class PhaseResult:
    name: str
    grouped: float
    interleaved: float
    likely_interleaved: bool
    dirs: int
    frames: int
    low_coverage: bool


@dataclass
class UnitResult:
    unit: str
    raw_frames: int
    plan_source: str
    move: PhaseResult | None
    attack: PhaseResult | None
    flags: List[str]


def analyze_phase(
    raw: List[Path], start: int, end: int, dirs: int, name: str
) -> PhaseResult | None:
    if start < 0 or end < start or start >= len(raw):
        return None
    end = min(end, len(raw) - 1)
    phase_files = raw[start : end + 1]
    frames = len(phase_files)
    if frames < max(8, dirs):
        return None
    thumbs = [load_thumb(p) for p in phase_files]
    g = layout_score(thumbs, dirs, "grouped")
    i = layout_score(thumbs, dirs, "interleaved")
    likely_interleaved = i < g * 0.9
    ratios = [opaque_ratio(t) for t in thumbs[: min(32, len(thumbs))]]
    low_cov = (sum(ratios) / len(ratios)) < 0.05
    return PhaseResult(
        name=name,
        grouped=g,
        interleaved=i,
        likely_interleaved=likely_interleaved,
        dirs=dirs,
        frames=frames,
        low_coverage=low_cov,
    )


def analyze_unit(unit: str) -> UnitResult | None:
    raw_dir = ROOT_UNITS / unit
    man_path = ROOT_SPLIT / unit / "manifest.json"
    if not raw_dir.exists() or not man_path.exists():
        return None
    raw = list_raw_sprite_files(raw_dir)
    if not raw:
        return None
    man = json.loads(man_path.read_text(encoding="utf-8"))
    flags: List[str] = []

    move_data = man.get("move") or {}
    atk_data = man.get("attack") or {}
    move = analyze_phase(raw, move_data.get("start", 0), move_data.get("end", -1), int(move_data.get("dirs", 0)), "move")
    atk = analyze_phase(raw, atk_data.get("start", 0), atk_data.get("end", -1), int(atk_data.get("dirs", 0)), "attack")

    if move and move.likely_interleaved:
        flags.append("move_interleaved_likely")
    if atk and atk.likely_interleaved:
        flags.append("attack_interleaved_likely")
    if move and move.low_coverage:
        flags.append("move_low_coverage_parts")
    if atk and atk.low_coverage:
        flags.append("attack_low_coverage_parts")
    if man.get("planSource") == "auto":
        flags.append("auto_plan")

    return UnitResult(
        unit=unit,
        raw_frames=len(raw),
        plan_source=man.get("planSource", "unknown"),
        move=move,
        attack=atk,
        flags=flags,
    )


def main() -> None:
    units = sorted([p.name for p in ROOT_UNITS.iterdir() if p.is_dir()])
    results: List[UnitResult] = []
    for u in units:
        r = analyze_unit(u)
        if r:
            results.append(r)

    print(f"Audited units: {len(results)}")
    for bi in range(0, len(results), 10):
        batch = results[bi : bi + 10]
        print("")
        print(f"Batch {bi // 10 + 1} ({bi + 1}-{bi + len(batch)}):")
        for r in batch:
            move_s = "-"
            atk_s = "-"
            if r.move:
                move_s = f"g:{r.move.grouped:.2f}/i:{r.move.interleaved:.2f}"
            if r.attack:
                atk_s = f"g:{r.attack.grouped:.2f}/i:{r.attack.interleaved:.2f}"
            flag_s = ",".join(r.flags) if r.flags else "ok"
            print(f"  {r.unit:28s} frames:{r.raw_frames:4d} move[{move_s}] atk[{atk_s}] flags:{flag_s}")

    out = {
        "generatedAt": __import__("datetime").datetime.utcnow().isoformat() + "Z",
        "units": [
            {
                "unit": r.unit,
                "rawFrames": r.raw_frames,
                "planSource": r.plan_source,
                "move": None
                if not r.move
                else {
                    "groupedScore": r.move.grouped,
                    "interleavedScore": r.move.interleaved,
                    "likelyInterleaved": r.move.likely_interleaved,
                    "dirs": r.move.dirs,
                    "frames": r.move.frames,
                    "lowCoverage": r.move.low_coverage,
                },
                "attack": None
                if not r.attack
                else {
                    "groupedScore": r.attack.grouped,
                    "interleavedScore": r.attack.interleaved,
                    "likelyInterleaved": r.attack.likely_interleaved,
                    "dirs": r.attack.dirs,
                    "frames": r.attack.frames,
                    "lowCoverage": r.attack.low_coverage,
                },
                "flags": r.flags,
            }
            for r in results
        ],
    }
    out_path = Path("tmp/unit-split-audit.json")
    out_path.write_text(json.dumps(out, indent=2), encoding="utf-8")
    print("")
    print(f"Wrote {out_path}")


if __name__ == "__main__":
    main()
