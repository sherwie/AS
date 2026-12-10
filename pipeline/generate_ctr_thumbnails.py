#!/usr/bin/env python3
"""
generate_ctr_thumbnails.py — High-CTR 1280x720 YouTube Thumbnail Pack Generator
===============================================================================
Applies the "40% Effort on CTR" rule: 3 distinct, phone-screen-legible 1280x720
thumbnails built from our bespoke 35mm photorealistic hero shots with high-contrast
Bebas Neue display typography, subtle dark vignette gradient for instant contrast,
and zero visual clutter (max 2-4 words per thumbnail).
"""

from __future__ import annotations

import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT_DIR = Path(__file__).resolve().parent.parent
ARTIFACTS_DIR = Path("/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/283c62c9-7adc-4fd6-88b0-d270921201eb")
FONTS_DIR = ROOT_DIR / "pipeline" / "fonts"
OUT_DIR = ROOT_DIR / "public" / "renders" / "ep01-20min-calm-budgeting-masterclass" / "youtube_thumbnails"

W, H = 1280, 720


def find_hero(pattern: str) -> Path:
    matches = sorted(ARTIFACTS_DIR.glob(pattern))
    if not matches:
        raise FileNotFoundError(f"No hero image matching {pattern}")
    return matches[-1]


def make_left_gradient(width: int, height: int, strength: int = 230) -> Image.Image:
    """Smooth left-to-right dark cinema gradient so bold left-side text pops on mobile."""
    grad = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(grad)
    for x in range(width):
        frac = max(0.0, 1.0 - (x / (width * 0.72)))
        alpha = int(strength * (frac ** 1.35))
        draw.line([(x, 0), (x, height)], fill=(5, 7, 12, alpha))
    return grad


def draw_stroked_text(
    draw: ImageDraw.ImageDraw,
    pos: tuple[int, int],
    text: str,
    font: ImageFont.FreeTypeFont,
    fill: tuple[int, int, int, int],
    shadow_offset: int = 6,
) -> None:
    x, y = pos
    # Deep drop shadow
    draw.text((x + shadow_offset, y + shadow_offset), text, font=font, fill=(0, 0, 0, 225))
    # Subtle 2px outline
    for ox, oy in [(-2, 0), (2, 0), (0, -2), (0, 2)]:
        draw.text((x + ox, y + oy), text, font=font, fill=(0, 0, 0, 200))
    draw.text((x, y), text, font=font, fill=fill)


def build_thumbnail(
    hero_path: Path,
    out_path: Path,
    badge_text: str,
    badge_bg: tuple[int, int, int],
    line1: str,
    line1_color: tuple[int, int, int],
    line2: str,
    line2_color: tuple[int, int, int],
    accent_bar_color: tuple[int, int, int],
) -> Path:
    img = Image.open(hero_path).convert("RGB").resize((W, H), Image.LANCZOS)
    img = ImageEnhance.Contrast(img).enhance(1.14)
    img = ImageEnhance.Color(img).enhance(1.10)
    rgba = img.convert("RGBA")

    # Apply smooth left-side contrast gradient
    rgba.alpha_composite(make_left_gradient(W, H, strength=225))
    draw = ImageDraw.Draw(rgba, "RGBA")

    f_badge = ImageFont.truetype(str(FONTS_DIR / "JetBrainsMono.ttf"), 24)
    f_huge = ImageFont.truetype(str(FONTS_DIR / "BebasNeue.ttf"), 158)
    f_sub = ImageFont.truetype(str(FONTS_DIR / "BebasNeue.ttf"), 136)

    # Top-left punchy pill badge
    bx, by = 64, 58
    bb = draw.textbbox((0, 0), badge_text.upper(), font=f_badge)
    bw = (bb[2] - bb[0]) + 34
    bh = (bb[3] - bb[1]) + 20
    draw.rounded_rectangle([bx, by, bx + bw, by + bh], radius=8, fill=(*badge_bg, 245))
    draw.text((bx + 17, by + 8), badge_text.upper(), font=f_badge, fill=(10, 12, 16, 255))

    # Massive mobile-legible 2-line hook
    draw_stroked_text(draw, (60, 132), line1.upper(), f_huge, (*line1_color, 255), shadow_offset=8)
    draw_stroked_text(draw, (60, 290), line2.upper(), f_sub, (*line2_color, 255), shadow_offset=8)

    # Bottom accent bar
    draw.rectangle([64, 452, 310, 464], fill=(*accent_bar_color, 255))

    out_path.parent.mkdir(parents=True, exist_ok=True)
    rgba.convert("RGB").save(str(out_path), quality=95)
    return out_path


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    # Thumbnail A: The €400 -> €920 Holiday Trap (Primary High-CTR Winner)
    t_a = build_thumbnail(
        find_hero("v5_hero_phone_bank_920*.jpg"),
        OUT_DIR / "thumb_A_400_to_920_trap.jpg",
        badge_text="DECISION LEDGER AUDIT",
        badge_bg=(250, 204, 21),
        line1="€400 TO €920",
        line1_color=(255, 255, 255),
        line2="THE HIDDEN TRAP",
        line2_color=(250, 204, 21),
        accent_bar_color=(239, 68, 68),
    )

    # Thumbnail B: The 40% OFF Retail Lie (Curiosity / Investigative Angle)
    t_b = build_thumbnail(
        find_hero("v5_hero_retail_decoy_aisle*.jpg"),
        OUT_DIR / "thumb_B_40_percent_lie.jpg",
        badge_text="RETAIL PSYCHOLOGY",
        badge_bg=(239, 68, 68),
        line1="THE 40% LIE",
        line1_color=(255, 255, 255),
        line2="HOW STORES WIN",
        line2_color=(250, 204, 21),
        accent_bar_color=(250, 204, 21),
    )

    # Thumbnail C: The 21.9% APR January Debt Hangover (Pain / Urgency Angle)
    t_c = build_thumbnail(
        find_hero("v5_hero_january_credit_bill*.jpg"),
        OUT_DIR / "thumb_C_january_debt_trap.jpg",
        badge_text="JANUARY BANK AUDIT",
        badge_bg=(239, 68, 68),
        line1="STOP THE LEAK",
        line1_color=(255, 255, 255),
        line2="KEEP €528 CASH",
        line2_color=(16, 185, 129),
        accent_bar_color=(16, 185, 129),
    )

    # Copy all 3 thumbnails to artifacts folder too
    for p in (t_a, t_b, t_c):
        (ARTIFACTS_DIR / p.name).write_bytes(p.read_bytes())

    # Write ready-to-paste YouTube Studio Upload Pack (Titles, Description, Chapters, Tags)
    upload_pack = {
        "recommended_titles": [
            "Why Your €400 Holiday Budget Quietly Becomes €920 (The 4 Retail Traps)",
            "The €400 Money Trap: How Stores Double Your Spending Before January",
            "I Audited 45 Days of Holiday Receipts — Here's Where €520 Vanished",
            "The Quiet Budgeting System That Keeps €528 in Your Bank Every December",
            "Stop Falling for 40% Off: The Decision-Math Guide to Calm Budgeting",
        ],
        "thumbnails": [
            {"id": "A", "file": str(t_a), "angle": "€400 TO €920 — THE HIDDEN TRAP (Highest curiosity gap)"},
            {"id": "B", "file": str(t_b), "angle": "THE 40% LIE — HOW STORES WIN (Evergreen retail psychology)"},
            {"id": "C", "file": str(t_c), "angle": "STOP THE LEAK — KEEP €528 CASH (Direct financial payoff)"},
        ],
        "chapters_youtube_description": (
            "00:00 Cold Open — €400 Promised vs €920 Spent\n"
            "00:56 Chapter 01 — The €400 to €920 Holiday Spending Illusion\n"
            "02:55 Chapter 02 — Autopsy of the 4 Invisible Leak Multipliers\n"
            "05:25 Chapter 03 — How Stores Hijack Your Mental Calculator\n"
            "08:00 Chapter 04 — Forensic Audit of Fake 40%-Off Discounts\n"
            "10:33 Chapter 05 — The 3-Column Calm Budgeting Protocol\n"
            "13:03 Chapter 06 — Asymmetric Value Arbitrage (€24 vs €65)\n"
            "15:40 Chapter 07 — The 48-Hour Dopamine Cooling Rule\n"
            "18:05 Chapter 08 — Dec 26 Pivot: 21.9% APR Debt Hangover Reset\n"
            "20:34 Chapter 09 — 90-Day Zombie Subscription & No-Spend Audit\n"
            "23:00 Chapter 10 — Supermarket Shelf Architecture (+€175/Mo)\n"
            "25:27 Chapter 11 — Why a €35,000 Car Actually Costs €74,200\n"
            "27:56 Chapter 12 — Quiet Budgeting: The 2-Account Automated System\n"
        ),
    }
    (OUT_DIR / "youtube_upload_pack.json").write_text(json.dumps(upload_pack, indent=2), encoding="utf-8")
    print(f"✅ Generated 3 High-CTR 1280x720 YouTube Thumbnails + Upload Pack -> {OUT_DIR}")


if __name__ == "__main__":
    main()
