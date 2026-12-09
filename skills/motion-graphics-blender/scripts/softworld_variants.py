#!/usr/bin/env python3
"""softworld_variants.py — render a small set of softworld.py variants (seed + palette + style)
as PNG stills, one Blender run per variant. Plain python3 driver (not a Blender script).
Run:  python3 softworld_variants.py --out renders/variants [--blender PATH] [--w 540 --h 960 --samples 8 --frame 60]
Variants: pastel (seed 7, clay) · vivid (seed 21, glossy) · teal-mono (seed 42, clay).
Exits non-zero if any variant fails. Everything is procedural (softworld.py primitives) — no external assets.
"""
import argparse, os, shutil, subprocess, sys

VARIANTS = [
    ("pastel",    dict(seed=7,  style="clay",   palette="#ffc2d9,#c9d8ff,#ffe08a,#b8f0d0,#ffb48f", bg1="#fff4ec", bg2="#ffd9c7")),
    ("vivid",     dict(seed=21, style="glossy", palette="#ff8fb1,#7fa8ff,#ffd23f,#5fd39a,#ff9a5c", bg1="#eef2ff", bg2="#c9d8ff")),
    ("teal-mono", dict(seed=42, style="clay",   palette="#17423c,#2e7d6b,#8fd0bd,#f3ede1,#c9a227", bg1="#f3ede1", bg2="#d8e6dd")),
]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True, help="output dir for variant stills")
    ap.add_argument("--blender", default=os.environ.get("BLENDER", ""), help="blender binary (default: $BLENDER, ~/workspace/tools/blender, or PATH)")
    ap.add_argument("--w", type=int, default=540); ap.add_argument("--h", type=int, default=960)
    ap.add_argument("--samples", type=int, default=8); ap.add_argument("--frame", type=int, default=60)
    ap.add_argument("--seconds", type=float, default=6.0); ap.add_argument("--count", type=int, default=14)
    ap.add_argument("--only", default="", help="comma list of variant names to run (default: all)")
    a = ap.parse_args()
    blender = a.blender or next((p for p in [os.path.expanduser("~/workspace/tools/blender"), shutil.which("blender") or ""] if p and os.path.exists(p)), "")
    if not blender:
        sys.exit("softworld_variants: no blender found — pass --blender PATH or set $BLENDER")
    script = os.path.join(os.path.dirname(os.path.abspath(__file__)), "softworld.py")
    os.makedirs(a.out, exist_ok=True)
    only = {x.strip() for x in a.only.split(",") if x.strip()}
    failed = []
    for name, v in VARIANTS:
        if only and name not in only: continue
        still = os.path.join(a.out, f"softworld_{name}.png")
        cmd = [blender, "-b", "--factory-startup", "-P", script, "--",
               "--seed", str(v["seed"]), "--style", v["style"], "--palette", v["palette"],
               "--bg1", v["bg1"], "--bg2", v["bg2"], "--count", str(a.count), "--seconds", str(a.seconds),
               "--fmt", "PNG", "--w", str(a.w), "--h", str(a.h), "--samples", str(a.samples),
               "--still", still, "--frame", str(a.frame)]
        print(f"[variants] {name}: seed={v['seed']} style={v['style']} -> {still}", flush=True)
        r = subprocess.run(cmd, capture_output=True, text=True)
        tail = "\n".join((r.stdout + r.stderr).splitlines()[-6:])
        ok = r.returncode == 0 and os.path.exists(still) and os.path.getsize(still) > 0
        print(tail)
        print(f"[variants] {name}: {'OK ' + str(os.path.getsize(still)) + ' bytes' if ok else 'FAILED (exit ' + str(r.returncode) + ')'}", flush=True)
        if not ok: failed.append(name)
    if failed: sys.exit(f"softworld_variants: FAILED variants: {failed}")
    print("[variants] all requested variants rendered")

if __name__ == "__main__":
    main()
