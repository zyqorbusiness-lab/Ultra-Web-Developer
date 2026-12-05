#!/usr/bin/env python3
"""extract-frames.py — standalone frame extractor for reference-frame-breakdown.

Turns one reference video (a local file you have the right to study) into:
  - frames/          thumbnails (interval samples + scene-change frames)
  - contact-sheet.jpg  all thumbnails in one grid, timestamp on each cell
  - frames.json      machine-readable frame list (t, kind, file, empty study fields)
  - frames.md        human-readable study sheet: one row per frame with the
                     fields to fill (effect, animation what/how/trigger, easing,
                     text, font, colour, background, subject, transition, camera)

This is the lightweight, self-contained companion to the full 60 fps kit
(skills/reference-to-video/kit/ref_breakdown.py). Use this one when you need
a quick, honest sample of a clip without the full kit: interval frames show
the rhythm, scene frames show the cuts, and the contact sheet lets you judge
the whole clip at a glance. What it does NOT do: measure motion, colours or
audio (the full kit does that), and it never downloads anything — you pass a
local file. Third-party frames stay in your study folder; never commit them
to a public repo (see SKILL.md, honesty rules).

USAGE
  python3 scripts/extract-frames.py <video.mp4> -o <outdir>
      [--every 0.5] [--scene 0.40] [--width 480] [--cols 6] [--max-frames 120]

  --every   seconds between interval samples (default 0.5; 0 = scene frames only)
  --scene   scene-change threshold 0..1 (default 0.40; lower = more frames)
  --width   thumbnail width in px (default 480)
  --cols    contact-sheet columns (default 6)
  --max-frames  safety cap (default 120)

Needs: python3 + pillow + ffmpeg/ffprobe on PATH. Exit codes: 0 ok,
2 bad input / missing tool, 1 ffmpeg failure. No network access.
"""
import argparse
import json
import os
import shutil
import subprocess
import sys


def die(msg, code=2):
    print(f"extract-frames: {msg}", file=sys.stderr)
    sys.exit(code)


def run(cmd, timeout=120):
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
    except FileNotFoundError:
        die(f"missing tool: {cmd[0]} (install ffmpeg + python3-pillow)")
    except subprocess.TimeoutExpired:
        die(f"timed out: {' '.join(cmd[:4])} ...", 1)
    if p.returncode != 0:
        tail = (p.stderr or p.stdout or "")[-800:]
        die(f"{cmd[0]} failed ({p.returncode}): {tail}", 1)
    return p


def probe(video):
    out = run([
        "ffprobe", "-v", "error", "-select_streams", "v:0",
        "-show_entries", "stream=width,height,r_frame_rate,codec_name,nb_frames",
        "-show_entries", "format=duration,size",
        "-of", "json", video,
    ]).stdout
    try:
        data = json.loads(out)
        stream = data["streams"][0]
        fmt = data.get("format", {})
        rate = stream.get("r_frame_rate", "0/1")
        num, _, den = rate.partition("/")
        fps = float(num) / float(den) if den and float(den) else 0.0
        return {
            "width": stream.get("width"),
            "height": stream.get("height"),
            "codec": stream.get("codec_name"),
            "fps": round(fps, 3) if fps else None,
            "nb_frames": stream.get("nb_frames"),
            "duration_s": round(float(fmt.get("duration", 0)), 3),
            "size_bytes": int(fmt.get("size", 0) or 0),
        }
    except Exception as e:
        die(f"could not probe video stream in {video}: {e}", 1)


def extract_interval(video, out_frames, every, width, max_frames):
    """Sample one frame every `every` seconds. Returns [(t, filename)]."""
    if every <= 0:
        return []
    fps = 1.0 / every
    pattern = os.path.join(out_frames, "i_%04d.jpg")
    vf = f"fps={fps:.4f},scale={width}:-2"
    run(["ffmpeg", "-v", "error", "-y", "-i", video, "-vf", vf,
         "-frames:v", str(max_frames), "-q:v", "3", pattern])
    files = sorted(f for f in os.listdir(out_frames) if f.startswith("i_"))
    return [(round(i * every, 3), f) for i, f in enumerate(files)]


def extract_scenes(video, out_frames, scene, width, max_frames):
    """Extract frames where the scene score exceeds the threshold.
    Uses ffmpeg's scene detection + showinfo to recover timestamps.
    Zero scene frames is a valid result (one continuous shot, no cuts):
    ffmpeg exits non-zero when nothing was written, so that case is
    tolerated here — the interval pass already proved the file decodes."""
    pattern = os.path.join(out_frames, "s_%04d.jpg")
    vf = (f"select='gt(scene,{scene})',scale={width}:-2,showinfo")
    try:
        p = subprocess.run(
            ["ffmpeg", "-v", "info", "-y", "-i", video, "-vf", vf,
             "-vsync", "vfr", "-frames:v", str(max_frames), "-q:v", "3", pattern],
            capture_output=True, text=True, timeout=120)
    except FileNotFoundError:
        die("missing tool: ffmpeg (install ffmpeg + python3-pillow)")
    except subprocess.TimeoutExpired:
        die("timed out: ffmpeg scene pass", 1)
    files_so_far = [f for f in os.listdir(out_frames) if f.startswith("s_")]
    if p.returncode != 0 and not files_so_far:
        # No frame passed the threshold: report 0 scenes, do not fail.
        return []
    if p.returncode != 0:
        tail = (p.stderr or p.stdout or "")[-800:]
        die(f"ffmpeg scene pass failed ({p.returncode}): {tail}", 1)
    times = []
    for line in (p.stderr or "").splitlines():
        if "showinfo" in line and "pts_time:" in line:
            try:
                times.append(round(float(line.split("pts_time:")[1].split()[0]), 3))
            except Exception:
                pass
    files = sorted(f for f in os.listdir(out_frames) if f.startswith("s_"))
    # Pair files with timestamps in order; if showinfo missed one, keep the file
    # with an unknown time rather than dropping evidence.
    out = []
    for i, f in enumerate(files):
        out.append((times[i] if i < len(times) else None, f))
    return out


def contact_sheet(out_frames, entries, out_path, cols, width):
    from PIL import Image, ImageDraw, ImageFont

    def font(sz):
        for cand in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
                     "DejaVuSans-Bold.ttf"):
            try:
                return ImageFont.truetype(cand, sz)
            except Exception:
                continue
        return ImageFont.load_default()

    thumbs = []
    for e in entries:
        path = os.path.join(out_frames, e["file"])
        im = Image.open(path).convert("RGB")
        thumbs.append((e, im))
    if not thumbs:
        return None
    cell_w = max(im.width for _, im in thumbs)
    cell_h = max(im.height for _, im in thumbs)
    label_h = 22
    rows = (len(thumbs) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * cell_w, rows * (cell_h + label_h)), (24, 24, 24))
    draw = ImageDraw.Draw(sheet)
    fnt = font(13)
    for idx, (e, im) in enumerate(thumbs):
        r, c = divmod(idx, cols)
        x, y = c * cell_w, r * (cell_h + label_h)
        sheet.paste(im, (x, y))
        t = e["t"] if e["t"] is not None else "?"
        label = f"#{idx + 1} {e['kind'][:1]} t={t}s"
        draw.rectangle([x, y + cell_h, x + cell_w, y + cell_h + label_h], fill=(24, 24, 24))
        draw.text((x + 4, y + cell_h + 4), label, fill=(255, 255, 255), font=fnt)
    sheet.save(out_path, quality=88)
    return out_path


STUDY_FIELDS = ["effect", "animation_what", "animation_how", "animation_trigger",
                "easing", "text", "font", "text_colour", "glow", "background",
                "subject", "broll", "transition", "camera", "sfx", "notes"]


def main():
    ap = argparse.ArgumentParser(description="Extract interval + scene frames from a reference video.")
    ap.add_argument("video", help="local video file (mp4/webm/mov)")
    ap.add_argument("-o", "--out", required=True, help="output directory")
    ap.add_argument("--every", type=float, default=0.5, help="seconds between interval samples (0 = off)")
    ap.add_argument("--scene", type=float, default=0.40, help="scene-change threshold 0..1")
    ap.add_argument("--width", type=int, default=480, help="thumbnail width px")
    ap.add_argument("--cols", type=int, default=6, help="contact-sheet columns")
    ap.add_argument("--max-frames", type=int, default=120, help="safety cap per pass")
    args = ap.parse_args()

    if not os.path.isfile(args.video):
        die(f"no such file: {args.video}")
    if not (0 < args.scene <= 1):
        die("--scene must be in (0, 1]")
    if args.every < 0:
        die("--every must be >= 0")
    if shutil.which("ffmpeg") is None or shutil.which("ffprobe") is None:
        die("ffmpeg/ffprobe not on PATH")
    try:
        import PIL  # noqa: F401
    except ImportError:
        die("pillow not installed (pip install pillow)")

    meta = probe(args.video)
    out_frames = os.path.join(args.out, "frames")
    os.makedirs(out_frames, exist_ok=True)

    interval = extract_interval(args.video, out_frames, args.every, args.width, args.max_frames)
    scenes = extract_scenes(args.video, out_frames, args.scene, args.width, args.max_frames)

    entries = []
    for t, f in interval:
        entries.append({"t": t, "kind": "interval", "file": f, **{k: "" for k in STUDY_FIELDS}})
    for t, f in scenes:
        entries.append({"t": t, "kind": "scene", "file": f, **{k: "" for k in STUDY_FIELDS}})
    entries.sort(key=lambda e: (e["t"] is None, e["t"] if e["t"] is not None else 0, e["kind"]))

    sheet_path = os.path.join(args.out, "contact-sheet.jpg")
    contact_sheet(out_frames, entries, sheet_path, args.cols, args.width)

    payload = {
        "source": os.path.basename(args.video),
        "probe": meta,
        "settings": {"every_s": args.every, "scene_threshold": args.scene,
                     "thumb_width": args.width, "cols": args.cols},
        "counts": {"interval": len(interval), "scene": len(scenes), "total": len(entries)},
        "frames": entries,
        "viewed": "NOT YET VIEWED — open contact-sheet.jpg and fill every row; "
                  "interval samples miss motion between samples, scene frames mark cuts only.",
    }
    with open(os.path.join(args.out, "frames.json"), "w", encoding="utf-8") as fh:
        json.dump(payload, fh, indent=2)

    lines = [
        f"# Frame study — {os.path.basename(args.video)}",
        "",
        f"- Duration {meta['duration_s']} s · {meta['width']}x{meta['height']} · "
        f"{meta['fps']} fps · codec {meta['codec']} · {meta['size_bytes']} bytes",
        f"- Settings: interval every {args.every} s, scene threshold {args.scene}, "
        f"thumbnails {args.width} px wide",
        f"- Frames: {len(interval)} interval + {len(scenes)} scene = {len(entries)} total. "
        "Open `contact-sheet.jpg`, then fill every row below.",
        "- Animation rule: write what moves, how it moves, and what triggers it "
        "(load / scroll / hover / cut). Mark anything you did not see move as *inference*.",
        "",
        "| # | t (s) | kind | file | effect | animation: what / how / trigger | easing | text | font | text colour | glow | background | subject | transition | camera | sfx |",
        "|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|",
    ]
    for i, e in enumerate(entries, 1):
        lines.append(f"| {i} | {e['t']} | {e['kind']} | frames/{e['file']} |  |  |  |  |  |  |  |  |  |  |  |  |")
    lines += ["", "## Summary (fill after viewing)",
              "- Structure / rhythm:",
              "- Text system:",
              "- Colour (flag banned purple/violet/blue-neon/cyan as SKIP):",
              "- Sound:",
              "- make_it_ours (≥ 3 changes):",
              ""]
    with open(os.path.join(args.out, "frames.md"), "w", encoding="utf-8") as fh:
        fh.write("\n".join(lines))

    print(f"extract-frames: {len(interval)} interval + {len(scenes)} scene = {len(entries)} frames")
    print(f"  contact sheet: {sheet_path}")
    print(f"  frame list:    {os.path.join(args.out, 'frames.json')} + frames.md")
    print(f"  source: {meta['duration_s']}s {meta['width']}x{meta['height']} {meta['fps']}fps {meta['codec']}")


if __name__ == "__main__":
    main()
