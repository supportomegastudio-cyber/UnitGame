from __future__ import annotations

import json
from pathlib import Path
from typing import List

from PIL import Image, ImageDraw, ImageFont


SHEETS_MANIFEST = Path("tmp/direction_sheets/manifest.json")
OUT_ROOT = Path("tmp/direction_batch_boards")
BATCH_SIZE = 10


def load_font(size: int):
    try:
        return ImageFont.truetype("arial.ttf", size)
    except Exception:
        return ImageFont.load_default()


def list_units() -> List[str]:
    data = json.loads(SHEETS_MANIFEST.read_text(encoding="utf-8"))
    units = sorted({s["unit"] for s in data.get("sheets", [])})
    return units


def open_sheet(unit: str, phase: str) -> Image.Image | None:
    p = Path(f"tmp/direction_sheets/{unit}__{phase}.png")
    if not p.exists():
        return None
    return Image.open(p).convert("RGBA")


def fit(im: Image.Image, w: int, h: int) -> Image.Image:
    t = im.copy()
    t.thumbnail((w, h), Image.Resampling.BICUBIC)
    out = Image.new("RGBA", (w, h), (10, 14, 24, 255))
    ox = (w - t.width) // 2
    oy = (h - t.height) // 2
    out.alpha_composite(t, (ox, oy))
    return out


def draw_unit_row(canvas: Image.Image, y: int, idx: int, unit: str, move: Image.Image | None, attack: Image.Image | None):
    draw = ImageDraw.Draw(canvas)
    f_title = load_font(20)
    f_small = load_font(14)

    row_h = 320
    label_w = 300
    panel_w = 470
    panel_h = 290
    pad = 12

    draw.rounded_rectangle((16, y, canvas.width - 16, y + row_h - 8), radius=14, fill=(14, 22, 36, 255), outline=(45, 82, 138, 255), width=2)
    draw.text((30, y + 16), f"{idx:02d}. {unit}", fill=(231, 241, 255, 255), font=f_title)

    move_box_x = label_w
    atk_box_x = label_w + panel_w + 14
    box_y = y + 18

    draw.rounded_rectangle((move_box_x, box_y, move_box_x + panel_w, box_y + panel_h), radius=10, fill=(9, 14, 24, 255), outline=(64, 106, 170, 255), width=2)
    draw.rounded_rectangle((atk_box_x, box_y, atk_box_x + panel_w, box_y + panel_h), radius=10, fill=(9, 14, 24, 255), outline=(64, 106, 170, 255), width=2)
    draw.text((move_box_x + 10, box_y + 8), "MOVE", fill=(183, 214, 255, 255), font=f_small)
    draw.text((atk_box_x + 10, box_y + 8), "ATTACK", fill=(183, 214, 255, 255), font=f_small)

    if move is not None:
        m = fit(move, panel_w - 20, panel_h - 36)
        canvas.alpha_composite(m, (move_box_x + 10, box_y + 26))
    if attack is not None:
        a = fit(attack, panel_w - 20, panel_h - 36)
        canvas.alpha_composite(a, (atk_box_x + 10, box_y + 26))


def main() -> None:
    units = list_units()
    OUT_ROOT.mkdir(parents=True, exist_ok=True)

    header_h = 84
    row_h = 320
    rows = BATCH_SIZE
    width = 1280
    height = header_h + rows * row_h + 16

    boards = []
    for bi in range(0, len(units), BATCH_SIZE):
        batch = units[bi : bi + BATCH_SIZE]
        canvas = Image.new("RGBA", (width, height), (6, 11, 20, 255))
        draw = ImageDraw.Draw(canvas)
        f_title = load_font(28)
        f_small = load_font(16)
        batch_no = (bi // BATCH_SIZE) + 1
        draw.text((20, 18), f"Direction Review Batch {batch_no}", fill=(235, 245, 255, 255), font=f_title)
        draw.text((20, 54), f"Units {bi + 1}-{bi + len(batch)} of {len(units)}", fill=(166, 196, 232, 255), font=f_small)

        for i, unit in enumerate(batch):
            y = header_h + i * row_h
            move = open_sheet(unit, "move")
            atk = open_sheet(unit, "attack")
            draw_unit_row(canvas, y, bi + i + 1, unit, move, atk)

        out = OUT_ROOT / f"batch_{batch_no:02d}.png"
        canvas.save(out)
        boards.append(str(out).replace("\\", "/"))

    out_manifest = {"generatedAt": __import__("datetime").datetime.utcnow().isoformat() + "Z", "boards": boards}
    (OUT_ROOT / "manifest.json").write_text(json.dumps(out_manifest, indent=2), encoding="utf-8")
    print(f"wrote {len(boards)} batch boards to {OUT_ROOT}")


if __name__ == "__main__":
    main()
