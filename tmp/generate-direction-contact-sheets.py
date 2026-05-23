from __future__ import annotations

import json
from pathlib import Path
from typing import List

from PIL import Image, ImageDraw, ImageFont


SPLIT_ROOT = Path("public/images/units_split")
OUT_ROOT = Path("tmp/direction_sheets")


def load_font(size: int):
    try:
        return ImageFont.truetype("arial.ttf", size)
    except Exception:
        return ImageFont.load_default()


def list_unit_dirs() -> List[Path]:
    return sorted([p for p in SPLIT_ROOT.iterdir() if p.is_dir() and (p / "manifest.json").exists()])


def alpha_coverage(path: Path) -> float:
    im = Image.open(path).convert("RGBA")
    a = im.getchannel("A")
    h = a.histogram()
    if not h:
        return 0.0
    opaque = sum(h[16:])
    total = max(1, sum(h))
    return opaque / total


def representative_frame_of_dir(dir_path: Path) -> Path | None:
    frames = sorted([p for p in dir_path.iterdir() if p.is_file() and p.suffix.lower() == ".png"])
    if not frames:
        return None
    scored = []
    for p in frames:
        try:
            scored.append((alpha_coverage(p), p))
        except Exception:
            continue
    if not scored:
        return frames[0]
    scored.sort(key=lambda x: x[0], reverse=True)
    return scored[0][1]


def ordered_dirs(unit_dir: Path, phase_dir: Path) -> List[Path]:
    manifest_path = unit_dir / "manifest.json"
    dir_map = {p.name: p for p in phase_dir.iterdir() if p.is_dir()}
    if not manifest_path.exists():
        return sorted(dir_map.values(), key=lambda p: p.name)

    try:
        man = json.loads(manifest_path.read_text(encoding="utf-8"))
    except Exception:
        return sorted(dir_map.values(), key=lambda p: p.name)

    phase = man.get(phase_dir.name) or {}
    labels = phase.get("dirLabels") or []
    out: List[Path] = []
    used = set()
    for name in labels:
        p = dir_map.get(name)
        if p is None:
            continue
        out.append(p)
        used.add(name)
    for name in sorted(dir_map.keys()):
        if name in used:
            continue
        out.append(dir_map[name])
    return out


def make_phase_sheet(unit: str, unit_dir: Path, phase_dir: Path, out_path: Path) -> bool:
    dirs = ordered_dirs(unit_dir, phase_dir)
    thumbs = []
    for i, d in enumerate(dirs):
        fr = representative_frame_of_dir(d)
        if not fr:
            continue
        im = Image.open(fr).convert("RGBA")
        thumbs.append((i, d.name, im))
    if not thumbs:
        return False

    cell_w = 170
    cell_h = 170
    cols = 4
    rows = (len(thumbs) + cols - 1) // cols
    header_h = 48
    canvas = Image.new("RGBA", (cols * cell_w, header_h + rows * cell_h), (15, 19, 28, 255))
    draw = ImageDraw.Draw(canvas)
    f_title = load_font(20)
    f_label = load_font(14)
    draw.text((14, 12), f"{unit} :: {phase_dir.name}", fill=(230, 238, 255, 255), font=f_title)

    for i, (idx, name, im) in enumerate(thumbs):
        r = i // cols
        c = i % cols
        x = c * cell_w
        y = header_h + r * cell_h
        draw.rectangle((x + 8, y + 8, x + cell_w - 8, y + cell_h - 8), outline=(75, 108, 170, 255), width=2)
        t = im.copy()
        t.thumbnail((120, 120), Image.Resampling.BICUBIC)
        px = x + (cell_w - t.width) // 2
        py = y + 30
        canvas.alpha_composite(t, (px, py))
        draw.text((x + 12, y + 12), f"{idx:02d} {name}", fill=(191, 215, 255, 255), font=f_label)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out_path)
    return True


def main() -> None:
    OUT_ROOT.mkdir(parents=True, exist_ok=True)
    manifest = {
        "generatedAt": __import__("datetime").datetime.utcnow().isoformat() + "Z",
        "sheets": [],
    }

    for unit_dir in list_unit_dirs():
        unit = unit_dir.name
        player = unit_dir / "player"
        for phase in ("move", "attack"):
            phase_dir = player / phase
            if not phase_dir.exists():
                continue
            out = OUT_ROOT / f"{unit}__{phase}.png"
            ok = make_phase_sheet(unit, unit_dir, phase_dir, out)
            if ok:
                manifest["sheets"].append(
                    {
                        "unit": unit,
                        "phase": phase,
                        "path": str(out).replace("\\", "/"),
                    }
                )

    (OUT_ROOT / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"wrote {len(manifest['sheets'])} sheets to {OUT_ROOT}")


if __name__ == "__main__":
    main()
