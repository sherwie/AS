#!/usr/bin/env python3
"""
v8_two_weeks_master_sample.py — True Broadcast-Quality (CRF 18 / 192kbps Stereo)
"Two Weeks Before Christmas" Investigative Documentary Proof Sample (~66s)
===============================================================================
Upgrades over v7:
  1. TIMELESS 2-WEEK FRAMING: "Two weeks before Christmas" / "The Panic Window"
     (relatable micro-story hook: €30 gift -> 40 minutes -> €190 cart -> €920 bill).
  2. TIGHT 2.2s–3.8s DOCUMENTARY PACING: 18 100%-UNIQUE visual shots (0 repeats),
     alternating graded 35mm live-action B-roll, bespoke 35mm hero stills, and
     animated editorial documentary evidence graphics.
  3. MAGNETIC MICRO-GRAPHICS (SAFE TOP/RIGHT ZONES — ZERO SUBTITLE COLLISION):
     - Opener Title ("TWO WEEKS TO CHRISTMAS / THE PANIC WINDOW.")
     - Smoked-Glass Cart Spike Card (€30 -> €190 in 40 MIN)
     - Dossier Stamp ("THE PANIC WINDOW • FINAL 14 DAYS")
     - 3 Numbered Trap Index Pills (01 Fake Urgency, 02 Inflated Anchors, 03 One-Tap Pay Later)
     - Budget Shock Pill (€400 CAP -> €920 BILL)
     - Animated 30fps Vox Paper Counter-System Ledger (+€520.00 PROTECTED / ZERO DEBT)
     - Closing Payoff Title ("PROTECT YOUR €520.")
  4. STUDIO SOUND DESIGN: 48kHz 192kbps Stereo AAC (-14.0 LUFS), clean natural
     `en-GB-RyanNeural`, subtle ticking clock pulse in Act 1, 0.75s dead-silence
     drop before the pivot, warm major resolution in Act 2, and 9 synced SFX cues.
  5. 100% PUNCTUATED KARAOKE SUBTITLES & CONSISTENT MATH (€400 vs €920 = €520).
"""

from __future__ import annotations

import asyncio
import json
import re
import subprocess
import sys
import wave
from pathlib import Path
from typing import Any

import edge_tts
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT_DIR = Path(__file__).resolve().parent.parent
ARTIFACTS_DIR = Path("/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/283c62c9-7adc-4fd6-88b0-d270921201eb")
RAW_CORPUS_DIR = ROOT_DIR / "public" / "broll_corpus"
FONTS_DIR = ROOT_DIR / "pipeline" / "fonts"
SFX_DIR = Path("/home/antigravity/OpenMontage/.agents/skills/hyperframes-media/assets/sfx")
WORK_DIR = ROOT_DIR / "public" / "renders" / "sample-v8-two-weeks-master"
FINAL_OUT = ROOT_DIR / "public" / "renders" / "sample-45s-holiday-trap-30fps.mp4"
THUMBS_DIR = ROOT_DIR / "public" / "renders" / "sample-45s-thumbs"

sys.path.insert(0, str(ROOT_DIR / "pipeline"))
from v4_short_sample_master import create_title_png, render_multi_highlight_paper_mp4
from v5_cinema_flagship_sample import FPS, HEIGHT, LETTERBOX_H, WIDTH, animate_hero_still_mp4, probe_duration

# High-Retention "Two Weeks Before Christmas" Investigative Script (100% Consistent Math!)
SCRIPT_BEATS = [
    ("b1_hook",
     "Two weeks before Christmas, something strange happens to your brain.",
     0.48),
    ("b2_story",
     "You open your phone to buy one €30 gift. Forty minutes later, you've spent €190 — and you can't even remember half of what's in your cart.",
     0.38),
    ("b3_twist",
     "You think you're just running out of time. You're not.",
     0.45),
    ("b4_machine",
     "Major retailers have spent thirty years studying what happens to human decision-making in the final fourteen days before Christmas.",
     0.32),
    ("b5_name",
     "Inside the industry, they call it the Panic Window.",
     0.50),
    ("b6_three_traps",
     "During these two weeks, stores quietly flip three psychological switches: fake countdown urgency, inflated anchor discounts, and frictionless one-tap 'Pay Later' credit.",
     0.40),
    ("b7_damage",
     "That's why the average shopper who swore they'd spend €400 walks into January staring at a €920 credit card bill.",
     0.45),
    ("b8_pivot",
     "But here's the move they never expect you to make.",
     0.72),
    ("b9_promise",
     "In this video, we're exposing all three traps — and giving you the exact three-column counter-system that protects €520 of your cash before Christmas Eve.",
     0.85),
]

USED_ASSETS: set[str] = set()


def load_font(name: str, size: int) -> ImageFont.FreeTypeFont:
    for p in [FONTS_DIR / name, Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")]:
        if p.exists():
            return ImageFont.truetype(str(p), size)
    return ImageFont.load_default()


def normalize_tok(s: str) -> str:
    return re.sub(r"[^a-z0-9]", "", s.lower())


def align_punctuation_to_boundaries(script_text: str, raw_words: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Map Edge-TTS WordBoundary timestamps back onto the original punctuated script tokens
    preserving every `.`, `,`, `?`, `!`, `—`, `'`, and `€` with zero dropped trailing tokens."""
    orig_tokens = script_text.split()
    if not raw_words or not orig_tokens:
        return []

    aligned: list[dict[str, Any]] = []
    w_idx = 0
    n_raw = len(raw_words)
    n_orig = len(orig_tokens)

    for o_idx, otok in enumerate(orig_tokens):
        if w_idx >= n_raw:
            # Never drop trailing punctuation/words; attach tightly after previous word
            prev_end = aligned[-1]["end"] if aligned else 0.0
            aligned.append({"word": otok, "start": round(prev_end, 3), "end": round(prev_end + 0.14, 3)})
            continue

        remaining_raw = max(1, n_raw - w_idx)
        if o_idx == n_orig - 1:
            span = remaining_raw
        elif otok == "—":
            # Em-dash has no spoken token — attach zero-width timing to previous/current slot without consuming raw word!
            prev_end = aligned[-1]["end"] if aligned else float(raw_words[w_idx]["start"])
            aligned.append({"word": otok, "start": round(prev_end, 3), "end": round(min(float(raw_words[w_idx]["start"]), prev_end + 0.08), 3)})
            continue
        elif any(c in otok for c in ("€", "%", "-")):
            span = 1
            if o_idx + 1 < n_orig:
                next_orig = orig_tokens[o_idx + 1]
                if next_orig == "—" and o_idx + 2 < n_orig:
                    next_orig = orig_tokens[o_idx + 2]
                next_norm = normalize_tok(next_orig)
                for look in range(1, min(7, remaining_raw)):
                    if normalize_tok(raw_words[w_idx + look]["word"]) == next_norm and next_norm:
                        span = look
                        break
        else:
            span = 1
            if o_idx + 1 < n_orig:
                next_orig = orig_tokens[o_idx + 1]
                if next_orig == "—" and o_idx + 2 < n_orig:
                    next_orig = orig_tokens[o_idx + 2]
                next_norm = normalize_tok(next_orig)
                cur_norm = normalize_tok(otok)
                if cur_norm and normalize_tok(raw_words[w_idx]["word"]) != cur_norm:
                    if w_idx + 2 < n_raw and normalize_tok(raw_words[w_idx + 2]["word"]) == next_norm and next_norm:
                        span = 2

        st = float(raw_words[w_idx]["start"])
        et = float(raw_words[min(n_raw - 1, w_idx + span - 1)]["end"])
        aligned.append({"word": otok, "start": round(st, 3), "end": round(max(st + 0.05, et), 3)})
        w_idx += span

    return aligned


async def synth_one_beat_clean(text: str, out_mp3: Path) -> list[dict[str, Any]]:
    """Synthesize with calm, authoritative British documentary voice `en-GB-RyanNeural`
    at natural speed (+0%) and restore 100% of original punctuation."""
    voice_name = "en-GB-RyanNeural"
    tts_text = re.sub(r"€(\d+)", r"\1 euros", text)
    for attempt in range(1, 5):
        try:
            comm = edge_tts.Communicate(tts_text, voice=voice_name, rate="+0%", boundary="WordBoundary")
            raw_words: list[dict[str, Any]] = []
            with open(out_mp3, "wb") as f:
                async for chunk in comm.stream():
                    if chunk["type"] == "audio":
                        f.write(chunk["data"])
                    elif chunk["type"] == "WordBoundary":
                        st = chunk["offset"] / 10_000_000.0
                        dur = chunk["duration"] / 10_000_000.0
                        raw_words.append({"word": chunk["text"], "start": st, "end": st + max(0.05, dur)})
            if raw_words and out_mp3.stat().st_size > 5000:
                return align_punctuation_to_boundaries(text, raw_words)
        except Exception as e:
            print(f"  [retry {attempt}/4] {voice_name}: {e}")
            await asyncio.sleep(0.8 * attempt)
    raise RuntimeError(f"TTS failed for: {text}")


async def build_broadcast_voiceover() -> tuple[Path, list[dict[str, Any]], dict[str, tuple[float, float]]]:
    beat_wavs: list[Path] = []
    all_words: list[dict[str, Any]] = []
    beat_windows: dict[str, tuple[float, float]] = {}
    cursor = 0.22

    lead_sil = WORK_DIR / "sil_lead.wav"
    subprocess.run(["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", "0.22", str(lead_sil)], check=True, capture_output=True)
    beat_wavs.append(lead_sil)

    for bid, text, pause_after in SCRIPT_BEATS:
        mp3_p = WORK_DIR / f"{bid}.mp3"
        wav_p = WORK_DIR / f"{bid}.wav"
        punct_words = await synth_one_beat_clean(text, mp3_p)
        subprocess.run(["ffmpeg", "-y", "-i", str(mp3_p), "-ar", "48000", "-ac", "2", str(wav_p)], check=True, capture_output=True)
        b_dur = probe_duration(wav_p)
        b_start = cursor
        for w in punct_words:
            all_words.append({
                "word": w["word"],
                "start": round(b_start + w["start"], 3),
                "end": round(b_start + w["end"], 3),
            })
        beat_wavs.append(wav_p)
        cursor += b_dur
        beat_windows[bid] = (round(b_start, 3), round(cursor, 3))

        if pause_after > 0:
            sil_p = WORK_DIR / f"sil_{bid}.wav"
            subprocess.run(["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", f"{pause_after:.3f}", str(sil_p)], check=True, capture_output=True)
            beat_wavs.append(sil_p)
            cursor += pause_after

    concat_a = WORK_DIR / "vo_concat.txt"
    concat_a.write_text("\n".join(f"file '{p.resolve()}'" for p in beat_wavs), encoding="utf-8")
    clean_vo = WORK_DIR / "vo_48k_clean.wav"
    subprocess.run(
        [
            "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_a),
            "-af", "highpass=f=70,acompressor=threshold=-20dB:ratio=2.2:attack=15:release=160:makeup=1.5",
            "-ar", "48000", "-ac", "2",
            str(clean_vo),
        ],
        check=True,
        capture_output=True,
    )
    (WORK_DIR / "v8_words_punctuated.json").write_text(json.dumps(all_words, indent=2), encoding="utf-8")
    return clean_vo, all_words, beat_windows


def find_word_time(words: list[dict[str, Any]], needle: str, after: float = 0.0) -> float:
    n_low = normalize_tok(needle)
    for w in words:
        if float(w["start"]) >= after and normalize_tok(str(w["word"])) == n_low:
            return float(w["start"])
    return after


def format_ass_time(seconds: float) -> str:
    seconds = max(0.0, seconds)
    h = int(seconds // 3600)
    m = int((seconds % 3600) // 60)
    s = seconds % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def write_punctuated_karaoke_ass(words: list[dict[str, Any]], out_ass: Path, words_per_line: int = 5) -> Path:
    header = """[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: DocSub,Inter,36,&H00F8F6F0,&H0015CCFA,&H0007090E,&HAA04060A,-1,0,0,0,100,100,0.4,0,1,2.4,2.8,2,140,140,66,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    groups: list[list[dict[str, Any]]] = []
    cur: list[dict[str, Any]] = []
    for w in words:
        cur.append(w)
        if len(cur) >= words_per_line or str(w["word"]).endswith((".", "!", "?", ":", "—")):
            groups.append(cur)
            cur = []
    if cur:
        groups.append(cur)

    events = []
    for g_idx, grp in enumerate(groups):
        next_grp_start = float(groups[g_idx + 1][0]["start"]) if g_idx + 1 < len(groups) else None
        for active_idx, active_w in enumerate(grp):
            st = float(active_w["start"])
            if active_idx + 1 < len(grp):
                et = float(grp[active_idx + 1]["start"])
            else:
                et = float(active_w["end"]) + 0.14
                if next_grp_start is not None:
                    et = min(et, max(st + 0.04, next_grp_start - 0.01))
            if et <= st:
                et = st + 0.05
            parts = []
            for j, tok in enumerate(grp):
                txt = str(tok["word"]).replace("{", "").replace("}", "")
                if j == active_idx:
                    parts.append(r"{\c&H15CCFA&}" + txt + r"{\c&HF8F6F0&}")
                else:
                    parts.append(txt)
            events.append(f"Dialogue: 0,{format_ass_time(st)},{format_ass_time(et)},DocSub,,0,0,0,,{' '.join(parts)}")

    out_ass.write_text(header + "\n".join(events) + "\n", encoding="utf-8")
    return out_ass


def create_trap_pill_png(out_png: Path, num: str, label: str, sub: str, accent: tuple[int, int, int]) -> Path:
    """Sleek MagnatesMedia/Vox top-left documentary index pill (never collides with bottom subtitles)."""
    img = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    x0, y0, w, h = 88, 126, 610, 108
    # Smoked glass card
    draw.rounded_rectangle([x0, y0, x0 + w, y0 + h], radius=14, fill=(10, 14, 22, 218), outline=(*accent, 210), width=2)
    # Left accent bar
    draw.rounded_rectangle([x0, y0, x0 + 10, y0 + h], radius=4, fill=(*accent, 255))

    f_num = load_font("BebasNeue-Regular.ttf", 56)
    f_lbl = load_font("Inter-Bold.ttf", 24)
    f_sub = load_font("Inter-Regular.ttf", 17)

    draw.text((x0 + 30, y0 + 22), num, font=f_num, fill=(*accent, 255))
    draw.line([(x0 + 100, y0 + 22), (x0 + 100, y0 + h - 22)], fill=(255, 255, 255, 65), width=2)
    draw.text((x0 + 122, y0 + 22), label, font=f_lbl, fill=(248, 246, 240, 255))
    draw.text((x0 + 122, y0 + 58), sub, font=f_sub, fill=(182, 192, 208, 255))

    img.save(out_png, "PNG")
    return out_png


def create_stat_card_png(
    out_png: Path,
    kicker: str,
    left_lbl: str,
    left_val: str,
    right_lbl: str,
    right_val: str,
    footer: str,
    accent: tuple[int, int, int],
) -> Path:
    """Clean top-right documentary comparison card (€30 -> €190 or €400 -> €920)."""
    img = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    w, h = 500, 192
    x0, y0 = WIDTH - w - 88, 126
    draw.rounded_rectangle([x0, y0, x0 + w, y0 + h], radius=16, fill=(10, 14, 22, 224), outline=(*accent, 220), width=2)
    draw.rectangle([x0 + 24, y0 + 18, x0 + 34, y0 + 34], fill=(*accent, 255))

    f_kick = load_font("Inter-Bold.ttf", 15)
    f_lbl = load_font("Inter-Regular.ttf", 16)
    f_val = load_font("BebasNeue-Regular.ttf", 64)
    f_foot = load_font("Inter-Bold.ttf", 17)

    draw.text((x0 + 44, y0 + 16), kicker, font=f_kick, fill=(*accent, 255))
    draw.line([(x0 + 24, y0 + 46), (x0 + w - 24, y0 + 46)], fill=(255, 255, 255, 45), width=1)

    draw.text((x0 + 28, y0 + 58), left_lbl, font=f_lbl, fill=(170, 180, 198, 255))
    draw.text((x0 + 28, y0 + 80), left_val, font=f_val, fill=(242, 245, 248, 255))

    draw.text((x0 + 208, y0 + 88), "→", font=load_font("Inter-Bold.ttf", 40), fill=(*accent, 255))

    draw.text((x0 + 274, y0 + 58), right_lbl, font=f_lbl, fill=(*accent, 255))
    draw.text((x0 + 274, y0 + 80), right_val, font=f_val, fill=(*accent, 255))

    draw.text((x0 + 28, y0 + 154), footer, font=f_foot, fill=(224, 230, 240, 235))

    img.save(out_png, "PNG")
    return out_png


def create_panic_stamp_png(out_png: Path) -> Path:
    """Editorial crimson/gold documentary dossier stamp ('THE PANIC WINDOW • FINAL 14 DAYS')."""
    img = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    w, h = 760, 176
    x0 = (WIDTH - w) // 2
    y0 = 370
    draw.rounded_rectangle([x0, y0, x0 + w, y0 + h], radius=14, fill=(12, 14, 20, 222), outline=(239, 68, 68, 235), width=3)
    draw.rectangle([x0 + 18, y0 + 18, x0 + w - 18, y0 + 22], fill=(239, 68, 68, 210))

    f_k = load_font("Inter-Bold.ttf", 19)
    f_t = load_font("BebasNeue-Regular.ttf", 84)

    k_txt = "RETAIL PSYCHOLOGY  •  FINAL 14 DAYS"
    kb = draw.textbbox((0, 0), k_txt, font=f_k)
    draw.text((x0 + (w - (kb[2] - kb[0])) // 2, y0 + 34), k_txt, font=f_k, fill=(250, 204, 21, 255))

    t_txt = "THE PANIC WINDOW"
    tb = draw.textbbox((0, 0), t_txt, font=f_t)
    draw.text((x0 + (w - (tb[2] - tb[0])) // 2, y0 + 68), t_txt, font=f_t, fill=(250, 248, 242, 255))

    img.save(out_png, "PNG")
    return out_png


def grade_raw_clip_crf18(clip_id: str, duration: float, out_mp4: Path, grade: str = "cool", pan_dir: int = 1) -> Path:
    """Cut & grade directly from the ORIGINAL raw HD source clip at -crf 18 (zero double compression!)
    with strict uniqueness enforcement via USED_ASSETS."""
    assert clip_id not in USED_ASSETS, f"Duplicate clip detected: {clip_id}"
    USED_ASSETS.add(clip_id)

    matches = list(RAW_CORPUS_DIR.glob(f"clip_{clip_id}_*.mp4"))
    if not matches:
        raise FileNotFoundError(f"Raw clip {clip_id} not found in {RAW_CORPUS_DIR}")
    raw_src = matches[0]

    if grade == "warm":
        color_vf = (
            "colorbalance=rs=0.04:gs=0.01:bs=-0.03:rh=0.06:gh=0.02:bh=-0.04,"
            "curves=all='0/0.02 0.25/0.22 0.5/0.50 0.78/0.82 1/0.97',"
            "eq=contrast=1.08:saturation=0.90:brightness=-0.02"
        )
    else:
        color_vf = (
            "colorbalance=rs=-0.03:gs=-0.01:bs=0.06:rh=0.05:gh=0.01:bh=-0.04,"
            "curves=all='0/0.02 0.22/0.18 0.5/0.48 0.80/0.83 1/0.97',"
            "eq=contrast=1.10:saturation=0.86:brightness=-0.02"
        )

    pan_expr = f"(in_w-1920)*(t/{duration:.2f})" if pan_dir >= 0 else f"(in_w-1920)*(1-t/{duration:.2f})"
    vf = (
        f"scale=2016:1134:force_original_aspect_ratio=increase,"
        f"crop=1920:1080:'{pan_expr}':'(in_h-1080)*(t/{duration:.2f})',"
        f"fps={FPS},"
        f"{color_vf},"
        f"drawbox=x=0:y=0:w=1920:h={LETTERBOX_H}:color=black@1:t=fill,"
        f"drawbox=x=0:y={HEIGHT - LETTERBOX_H}:w=1920:h={LETTERBOX_H}:color=black@1:t=fill"
    )
    subprocess.run(
        [
            "ffmpeg", "-y", "-stream_loop", "-1", "-i", str(raw_src),
            "-t", f"{duration:.3f}", "-an",
            "-vf", vf,
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p",
            str(out_mp4),
        ],
        check=True,
        capture_output=True,
    )
    return out_mp4


def generate_48k_cinema_score(total_dur: float, pivot_t: float, out_wav: Path) -> Path:
    """Rich 48kHz Stereo documentary score:
    Act 1: Warm D-minor cello pad + subtle muted countdown tick pulse + minor plucks
    Pivot: 0.75s true dead silence drop
    Act 2: Warm F-major / C-major hopeful resolution pad + rising acoustic plucks"""
    sr = 48000
    n = int(sr * (total_dur + 1.0))
    t = np.linspace(0, total_dur + 1.0, n, endpoint=False)
    rng = np.random.default_rng(1424)

    sil = np.where((t >= pivot_t - 0.65) & (t <= pivot_t + 0.12), 0.0, 1.0)
    act2 = np.clip((t - (pivot_t + 0.12)) / 1.3, 0.0, 1.0)
    act1 = (1.0 - act2) * np.where(t < pivot_t + 0.12, 1.0, 0.0)

    # Deep warm cello-like drone (D2 + A2 + F3)
    pad1 = (
        0.38 * np.sin(2 * np.pi * 73.42 * t)
        + 0.22 * np.sin(2 * np.pi * 110.00 * t + 0.3)
        + 0.12 * np.sin(2 * np.pi * 174.61 * t + 1.0)
    ) * (0.85 + 0.15 * np.sin(2 * np.pi * 0.38 * t))

    # Warm hopeful major resolution (F2 + C3 + A3 + E4)
    pad2 = (
        0.36 * np.sin(2 * np.pi * 87.31 * t)
        + 0.24 * np.sin(2 * np.pi * 130.81 * t + 0.2)
        + 0.18 * np.sin(2 * np.pi * 220.00 * t + 0.6)
        + 0.10 * np.sin(2 * np.pi * 329.63 * t)
    )

    # Subtle muted countdown watch-tick pulse in Act 1 (every 0.50s — drives momentum without cluttering VO!)
    ticks = np.zeros(n, dtype=np.float64)
    tick_t = 0.50
    while tick_t < pivot_t - 0.85:
        s0 = int(tick_t * sr)
        tlen = min(int(0.035 * sr), n - s0)
        if tlen > 0:
            tt = np.arange(tlen) / sr
            env = np.exp(-tt * 140.0)
            freq = 1650.0 if int(round(tick_t * 2)) % 2 == 0 else 1320.0
            ticks[s0 : s0 + tlen] += 0.055 * np.sin(2 * np.pi * freq * tt) * env
        tick_t += 0.50

    plucks = np.zeros(n, dtype=np.float64)
    minor_notes = [293.66, 349.23, 329.63, 261.63]
    major_notes = [349.23, 440.00, 523.25, 659.25]
    cur_t = 0.45
    idx_n = 0
    while cur_t < total_dur - 0.5:
        if not (pivot_t - 0.80 <= cur_t <= pivot_t + 0.10):
            s0 = int(cur_t * sr)
            plen = min(int(1.4 * sr), n - s0)
            if plen > 0:
                pt = np.arange(plen) / sr
                freq = minor_notes[idx_n % 4] if cur_t < pivot_t else major_notes[idx_n % 4]
                env = np.exp(-pt * 3.0) * np.minimum(1.0, pt / 0.012)
                plucks[s0 : s0 + plen] += (0.14 * np.sin(2 * np.pi * freq * pt) + 0.04 * np.sin(2 * np.pi * freq * 2 * pt)) * env
        cur_t += 1.25
        idx_n += 1

    amb = np.convolve(rng.normal(0, 1, n), np.ones(18) / 18.0, mode="same") * 0.015 * act1
    mix = ((pad1 * act1 + pad2 * act2) * 0.22 + plucks * 0.42 + ticks) * sil + amb
    mix *= np.clip(t / 0.7, 0.0, 1.0) * np.clip((total_dur - t) / 1.8, 0.0, 1.0)

    left = np.clip(mix * 0.95, -0.95, 0.95)
    right = np.clip(np.roll(mix, 360) * 0.95, -0.95, 0.95)
    pcm = (np.stack([left, right], axis=-1) * 32767.0).astype(np.int16)

    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())
    return out_wav


def main() -> int:
    WORK_DIR.mkdir(parents=True, exist_ok=True)
    vo_wav = WORK_DIR / "vo_48k_clean.wav"
    words_json = WORK_DIR / "v8_words_punctuated.json"
    if vo_wav.exists() and words_json.exists() and (WORK_DIR / "b9_promise.wav").exists():
        print("▶ 1. Reusing cached 48kHz broadcast VO & punctuated timestamps...")
        words = json.loads(words_json.read_text(encoding="utf-8"))
        bwin = {}
        cur_t = 0.22
        for bid, _, pause_after in SCRIPT_BEATS:
            bd = probe_duration(WORK_DIR / f"{bid}.wav")
            bwin[bid] = (round(cur_t, 3), round(cur_t + bd, 3))
            cur_t += bd + pause_after
    else:
        print("▶ 1. Synthesizing 'Two Weeks Before Christmas' Investigative VO (en-GB-RyanNeural, 48kHz stereo, 100% punctuated)...")
        vo_wav, words, bwin = asyncio.run(build_broadcast_voiceover())
    total_dur = probe_duration(vo_wav)
    print(f"  ✔ Broadcast VO ready: {total_dur:.2f}s ({len(words)} punctuated tokens)")
    for k, v in bwin.items():
        print(f"    {k:16s}: {v[0]:5.2f}s -> {v[1]:5.2f}s")

    # Locate our 5 bespoke photorealistic 35mm hero stills (each used ONCE!)
    h_decoy = sorted(ARTIFACTS_DIR.glob("v5_hero_retail_decoy_aisle*.jpg"))[-1]
    h_phone = sorted(ARTIFACTS_DIR.glob("v5_hero_phone_bank_920*.jpg"))[-1]
    h_desk = sorted(ARTIFACTS_DIR.glob("v5_hero_receipts_desk*.jpg"))[-1]
    h_bill = sorted(ARTIFACTS_DIR.glob("v5_hero_january_credit_bill*.jpg"))[-1]
    h_morning = sorted(ARTIFACTS_DIR.glob("v5_hero_calm_january_morning*.jpg"))[-1]

    # Exact word-locked timestamps for precision cuts & documentary micro-graphics
    t_b2 = bwin["b2_story"][0]
    t_forty = find_word_time(words, "Forty", after=t_b2)
    t_remember = find_word_time(words, "and", after=t_forty)
    t_b3 = bwin["b3_twist"][0]
    t_b4 = bwin["b4_machine"][0]
    t_final = find_word_time(words, "in", after=t_b4 + 2.0)
    t_b5 = bwin["b5_name"][0]
    t_b6 = bwin["b6_three_traps"][0]
    t_trap1 = find_word_time(words, "fake", after=t_b6)
    t_trap2 = find_word_time(words, "inflated", after=t_trap1)
    t_trap3 = find_word_time(words, "frictionless", after=t_trap2)
    t_b7 = bwin["b7_damage"][0]
    t_920 = find_word_time(words, "walks", after=t_b7)
    t_b8 = bwin["b8_pivot"][0]
    t_b9 = bwin["b9_promise"][0]
    t_ledger = find_word_time(words, "exact", after=t_b9)
    t_outro = max(t_ledger + 4.8, total_dur - 3.6)

    # 18 100%-UNIQUE tight documentary cuts (2.2s–4.5s average cadence, ZERO repeats!)
    cut_points = [
        ("s01_holiday_night", 0.0, t_b2),
        ("s02_phone_gift", t_b2, t_forty),
        ("s03_tablet_cart", t_forty, t_remember),
        ("s04_loaded_bags", t_remember, t_b3),
        ("s05_compare_tags", t_b3, t_b4),
        ("s06_money_counter", t_b4, t_final),
        ("s07_hero_desk", t_final, t_b5),
        ("s08_window_glow", t_b5, t_b6),
        ("s09_late_checkout", t_b6, t_trap1),
        ("s10_phone_card", t_trap1, t_trap2),
        ("s11_hero_40off", t_trap2, t_trap3),
        ("s12_pos_tap", t_trap3, t_b7),
        ("s13_hero_920_phone", t_b7, t_920),
        ("s14_hero_jan_apr", t_920, t_b8),
        ("s15_count_cash", t_b8, t_b9),
        ("s16_calm_notebook", t_b9, t_ledger),
        ("s17_paper_ledger", t_ledger, t_outro),
        ("s18_hero_morning", t_outro, total_dur),
    ]

    durs = {name: max(0.8, round(end - start, 3)) for name, start, end in cut_points}
    base_mp4 = WORK_DIR / "v8_base.mp4"
    if base_mp4.exists() and base_mp4.stat().st_size > 10_000_000:
        print("▶ 2. Reusing cached 18-shot CRF-18 base timeline (0 repeated scenes)...")
    else:
        print(f"▶ 2. Rendering 18 100%-UNIQUE CRF-18 high-bitrate visual shots (avg {total_dur / 18:.2f}s/shot, ZERO repeats)...")
        segs = [
            grade_raw_clip_crf18("46530", durs["s01_holiday_night"], WORK_DIR / "s01.mp4", "warm", 1),
            grade_raw_clip_crf18("47414", durs["s02_phone_gift"], WORK_DIR / "s02.mp4", "warm", -1),
            grade_raw_clip_crf18("35902", durs["s03_tablet_cart"], WORK_DIR / "s03.mp4", "cool", 1),
            grade_raw_clip_crf18("21331", durs["s04_loaded_bags"], WORK_DIR / "s04.mp4", "cool", -1),
            grade_raw_clip_crf18("49137", durs["s05_compare_tags"], WORK_DIR / "s05.mp4", "cool", 1),
            grade_raw_clip_crf18("45703", durs["s06_money_counter"], WORK_DIR / "s06.mp4", "cool", -1),
            animate_hero_still_mp4(h_desk, WORK_DIR / "s07.mp4", durs["s07_hero_desk"], zoom_end=1.09, pan_x=0.10),
            grade_raw_clip_crf18("46551", durs["s08_window_glow"], WORK_DIR / "s08.mp4", "warm", 1),
            grade_raw_clip_crf18("23249", durs["s09_late_checkout"], WORK_DIR / "s09.mp4", "cool", -1),
            grade_raw_clip_crf18("34241", durs["s10_phone_card"], WORK_DIR / "s10.mp4", "cool", 1),
            animate_hero_still_mp4(h_decoy, WORK_DIR / "s11.mp4", durs["s11_hero_40off"], zoom_end=1.10, pan_x=-0.12),
            grade_raw_clip_crf18("21780", durs["s12_pos_tap"], WORK_DIR / "s12.mp4", "cool", 1),
            animate_hero_still_mp4(h_phone, WORK_DIR / "s13.mp4", durs["s13_hero_920_phone"], zoom_end=1.10, pan_x=0.14),
            animate_hero_still_mp4(h_bill, WORK_DIR / "s14.mp4", durs["s14_hero_jan_apr"], zoom_end=1.09, pan_x=-0.10),
            grade_raw_clip_crf18("18296", durs["s15_count_cash"], WORK_DIR / "s15.mp4", "cool", 1),
            grade_raw_clip_crf18("47210", durs["s16_calm_notebook"], WORK_DIR / "s16.mp4", "warm", -1),
            render_multi_highlight_paper_mp4(
                WORK_DIR / "s17.mp4",
                duration_sec=durs["s17_paper_ledger"],
                doc_type="TWO WEEKS TO CHRISTMAS  •  COUNTER-SYSTEM",
                header_title="Beating The 14-Day Panic Window",
                date_stamp="14 DAYS TO CHRISTMAS",
                rows=[
                    ("Column 1: Shipping & Friction Buffer (15%)", "€60.00"),
                    ("Column 2: Core Family List (55%)", "€220.00"),
                    ("Column 3: High-Thought Gifts (30%)", "€120.00"),
                    ("Average Unplanned December Spend", "€920.00"),
                    ("NET CASH PROTECTED IN YOUR BANK", "+€520.00"),
                ],
                row_highlight_schedule=[
                    (0, 0.35, (250, 204, 21)),
                    (1, 1.15, (250, 204, 21)),
                    (2, 1.95, (250, 204, 21)),
                    (4, 2.85, (16, 185, 129)),
                ],
                stamp_text="ZERO DEBT",
                stamp_time=3.30,
                stamp_color=(16, 155, 105),
            ),
            animate_hero_still_mp4(h_morning, WORK_DIR / "s18.mp4", durs["s18_hero_morning"], zoom_end=1.08, pan_x=0.06),
        ]
        concat_f = WORK_DIR / "v8_concat.txt"
        concat_f.write_text("\n".join(f"file '{p.resolve()}'" for p in segs), encoding="utf-8")
        subprocess.run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_f), "-t", f"{total_dur:.3f}", "-c", "copy", str(base_mp4)], check=True, capture_output=True)

    # Generate crisp editorial documentary overlays (all safely placed above subtitle zone)
    ov_open = create_title_png(
        WORK_DIR / "ov_open.png",
        "TWO WEEKS BEFORE CHRISTMAS",
        ["THE PANIC", "WINDOW."],
        "How retailers engineer the final 14 days to double your bill",
        (250, 204, 21),
    )
    ov_cart = create_stat_card_png(
        WORK_DIR / "ov_cart.png",
        "40-MINUTE CHECKOUT DRIFT",
        "PLANNED GIFT", "€30",
        "ACTUAL CART", "€190",
        "+533% unplanned cart expansion",
        (250, 204, 21),
    )
    ov_panic = create_panic_stamp_png(WORK_DIR / "ov_panic.png")
    ov_t1 = create_trap_pill_png(WORK_DIR / "ov_t1.png", "01", "FAKE COUNTDOWN URGENCY", "Artificial timers trigger loss-aversion panic", (250, 204, 21))
    ov_t2 = create_trap_pill_png(WORK_DIR / "ov_t2.png", "02", "INFLATED ANCHOR DISCOUNTS", "'40% Off' tags built on marked-up list prices", (251, 146, 60))
    ov_t3 = create_trap_pill_png(WORK_DIR / "ov_t3.png", "03", "ONE-TAP 'PAY LATER' CREDIT", "Removes checkout pain until January bills hit", (239, 68, 68))
    ov_920 = create_stat_card_png(
        WORK_DIR / "ov_920.png",
        "JANUARY STATEMENT IMPACT",
        "ORIGINAL CAP", "€400",
        "JANUARY BILL", "€920",
        "€520 silently drained in 14 days",
        (239, 68, 68),
    )
    ov_close = create_title_png(
        WORK_DIR / "ov_close.png",
        "THE 3-COLUMN COUNTER-SYSTEM",
        ["PROTECT YOUR €520."],
        "Full forensic breakdown starts now.",
        (16, 185, 129),
    )

    ass_path = write_punctuated_karaoke_ass(words, WORK_DIR / "v8_punctuated_karaoke.ass", words_per_line=5)

    # Fast CRF-18 composite: each PNG is decoded ONLY for its active window (3-5s) via setpts + eof_action=pass!
    overlays = [
        (ov_open, 0.18, 2.85),
        (ov_cart, t_forty - 0.10, t_b3 - 0.25),
        (ov_panic, t_b5 + 0.30, t_b6 - 0.20),
        (ov_t1, t_trap1 - 0.08, t_trap2 - 0.12),
        (ov_t2, t_trap2 - 0.08, t_trap3 - 0.12),
        (ov_t3, t_trap3 - 0.08, t_b7 - 0.18),
        (ov_920, t_b7 + 0.25, t_b8 - 0.25),
        (ov_close, t_outro + 0.15, total_dur - 0.10),
    ]

    cmd = ["ffmpeg", "-y", "-i", str(base_mp4)]
    for ov_p, st, et in overlays:
        win_d = max(0.6, round(et - st, 3))
        cmd += ["-loop", "1", "-framerate", str(FPS), "-t", f"{win_d:.3f}", "-i", str(ov_p)]

    fc_parts = []
    prev_v = "[0:v]"
    for idx, (_, st, et) in enumerate(overlays, start=1):
        win_d = max(0.6, round(et - st, 3))
        fade_out_local = max(0.30, round(win_d - 0.28, 3))
        fc_parts.append(
            f"[{idx}:v]format=rgba,fade=t=in:st=0:d=0.26:alpha=1,fade=t=out:st={fade_out_local:.3f}:d=0.26:alpha=1,setpts=PTS-STARTPTS+{st:.3f}/TB[ov{idx}];"
        )
        next_v = f"[v{idx}]"
        fc_parts.append(
            f"{prev_v}[ov{idx}]overlay=0:0:eof_action=pass:enable='between(t,{st:.3f},{et:.3f})'{next_v};"
        )
        prev_v = next_v

    fc_parts.append(f"{prev_v}ass='{ass_path}'[vout]")
    fc = "".join(fc_parts)

    vis_mp4 = WORK_DIR / "v8_visuals_crf18.mp4"
    print("▶ 2b. Compositing 8 editorial micro-graphics + punctuated karaoke subtitles at CRF 18...")
    subprocess.run(
        cmd + [
            "-filter_complex", fc,
            "-map", "[vout]",
            "-t", f"{total_dur:.3f}",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p",
            str(vis_mp4),
        ],
        check=True,
        capture_output=True,
    )

    print("▶ 3. Mastering 48kHz 192kbps Stereo Broadcast Audio (-14.0 LUFS) with Clock Pulse, 0.75s Silence Drop & 9 SFX...")
    pivot_t = t_b9
    score_wav = generate_48k_cinema_score(total_dur, pivot_t, WORK_DIR / "v8_score_48k.wav")

    d_notif = int((t_b2 + 0.15) * 1000)
    d_pop = int((t_forty - 0.05) * 1000)
    d_panic = int((t_b5 + 0.30) * 1000)
    d_t1 = int(t_trap1 * 1000)
    d_t2 = int(t_trap2 * 1000)
    d_t3 = int(t_trap3 * 1000)
    d_riser = max(0, int((t_920 - 1.10) * 1000))
    d_hit920 = int(t_920 * 1000)
    d_ledger = int(t_ledger * 1000)
    d_chime = int((t_ledger + 3.30) * 1000)

    aud_fc = (
        "[0:a]asplit=2[vo_main][vo_sc];"
        "[1:a][vo_sc]sidechaincompress=threshold=0.018:ratio=5.5:attack=35:release=320[mus_duck];"
        f"[2:a]volume=0.14,adelay={d_notif}|{d_notif}[s_notif];"
        f"[3:a]volume=0.16,adelay={d_pop}|{d_pop}[s_pop];"
        f"[4:a]volume=0.22,adelay={d_panic}|{d_panic}[s_panic];"
        f"[5:a]volume=0.16,adelay={d_t1}|{d_t1}[s_t1];"
        f"[6:a]volume=0.16,adelay={d_t2}|{d_t2}[s_t2];"
        f"[7:a]volume=0.16,adelay={d_t3}|{d_t3}[s_t3];"
        f"[8:a]volume=0.14,adelay={d_riser}|{d_riser}[s_riser];"
        f"[9:a]volume=0.26,adelay={d_hit920}|{d_hit920}[s_hit];"
        f"[10:a]volume=0.18,adelay={d_ledger}|{d_ledger}[s_led];"
        f"[11:a]volume=0.16,adelay={d_chime}|{d_chime}[s_ch];"
        "[vo_main][mus_duck][s_notif][s_pop][s_panic][s_t1][s_t2][s_t3][s_riser][s_hit][s_led][s_ch]"
        "amix=inputs=12:duration=first:dropout_transition=0:normalize=0,"
        "loudnorm=I=-14.0:TP=-1.5:LRA=11[aout]"
    )

    master_wav = WORK_DIR / "v8_master_48k_14lufs.wav"
    subprocess.run(
        [
            "ffmpeg", "-y",
            "-i", str(vo_wav),
            "-i", str(score_wav),
            "-i", str(SFX_DIR / "notification.mp3"),
            "-i", str(SFX_DIR / "pop.mp3"),
            "-i", str(SFX_DIR / "impact-bass-2.mp3"),
            "-i", str(SFX_DIR / "whoosh-short.mp3"),
            "-i", str(SFX_DIR / "whoosh-short.mp3"),
            "-i", str(SFX_DIR / "whoosh-short.mp3"),
            "-i", str(SFX_DIR / "riser.mp3"),
            "-i", str(SFX_DIR / "impact-bass-1.mp3"),
            "-i", str(SFX_DIR / "whoosh-cinematic.mp3"),
            "-i", str(SFX_DIR / "chime.mp3"),
            "-filter_complex", aud_fc,
            "-map", "[aout]",
            "-t", f"{total_dur:.3f}",
            "-ar", "48000", "-ac", "2",
            str(master_wav),
        ],
        check=True,
        capture_output=True,
    )

    subprocess.run(
        [
            "ffmpeg", "-y",
            "-i", str(vis_mp4),
            "-i", str(master_wav),
            "-map", "0:v:0", "-map", "1:a:0",
            "-c:v", "copy",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
            "-shortest", "-movflags", "+faststart",
            str(FINAL_OUT),
        ],
        check=True,
        capture_output=True,
    )

    # Extract 5 verification frames across all key moments & copy to artifacts
    THUMBS_DIR.mkdir(parents=True, exist_ok=True)
    thumbs_spec = [
        (1.4, "beat1_400_cap.jpg"),
        (t_forty + 1.2, "beat1_920_spike.jpg"),
        (t_trap2 + 1.0, "beat2_4_traps.jpg"),
        (t_ledger + 3.55, "beat3_3_columns.jpg"),
        (total_dur - 1.5, "beat4_payoff.jpg"),
    ]
    for t_sec, name in thumbs_spec:
        out_jpg = THUMBS_DIR / name
        subprocess.run(
            ["ffmpeg", "-y", "-ss", f"{min(total_dur - 0.3, max(0.5, t_sec)):.2f}", "-i", str(FINAL_OUT), "-frames:v", "1", "-q:v", "2", "-update", "1", str(out_jpg)],
            check=True,
            capture_output=True,
        )
        (ARTIFACTS_DIR / name).write_bytes(out_jpg.read_bytes())

    (ARTIFACTS_DIR / FINAL_OUT.name).write_bytes(FINAL_OUT.read_bytes())

    # Save exact beat timestamps for inline review player
    (WORK_DIR / "v8_markers.json").write_text(
        json.dumps({
            "total_dur": round(total_dur, 2),
            "size_mb": round(FINAL_OUT.stat().st_size / (1024 * 1024), 1),
            "markers": {
                "hook": 0.8,
                "cart_spike": round(t_forty, 1),
                "panic_window": round(t_b5, 1),
                "trap_02": round(t_trap2, 1),
                "ledger": round(t_ledger, 1),
                "payoff": round(t_outro, 1),
            },
        }, indent=2),
        encoding="utf-8",
    )

    print(f"✅ Rendered v8_two_weeks_master_sample ({total_dur:.1f}s, 18 unique shots, CRF 18, 48kHz 192kbps Stereo) -> {FINAL_OUT} ({FINAL_OUT.stat().st_size / (1024*1024):.1f} MB)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
