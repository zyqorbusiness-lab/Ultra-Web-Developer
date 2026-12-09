#!/usr/bin/env python3
"""colourway_variants.py — render product_podium.py in 4 saturated colourways (colourway morph:
the background flood colour changes with the product colour, one colour family per frame).
Plain python3 driver (not a Blender script), one Blender run per colourway, mirroring
softworld_variants.py. Each run writes one PNG still and, with --glb, one GLB per colourway.
Run:  python3 colourway_variants.py --out renders/colourways [--glb] [--product bottle|speaker]
      [--blender PATH] [--w 720 --h 900 --samples 32 --frame 45]
Colourways: coral · electric-blue · lime · violet (product body is the deepest step of its
family, flood/disc are lighter steps of the same hue, podium stays cream for contrast).
Everything is procedural (product_podium.py primitives) — no external assets, nothing to credit
beyond the per-GLB credit.json convention in GLB-EXPORT.md §3. Exits non-zero if any run fails.
"""
import argparse, os, shutil, subprocess, sys

CREAM = "#fff6ec"
COLOURWAYS = [
    ("coral",         dict(body="#e83a26", cap="#ffd23f", accent="#ffd23f", disc="#ff8a5c", bg1="#ffa07a", bg2="#ff6a45")),
    ("electric-blue", dict(body="#1f46e0", cap="#7fe7ff", accent="#7fe7ff", disc="#5c86ff", bg1="#8fb0ff", bg2="#4d74ff")),
    ("lime",          dict(body="#5fae14", cap="#e8ffb0", accent="#e8ffb0", disc="#9be15c", bg1="#c4f08a", bg2="#8fd94d")),
    ("violet",        dict(body="#6d1fe0", cap="#ff8fd8", accent="#ff8fd8", disc="#9a5cff", bg1="#c09aff", bg2="#8a4dff")),
]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True, help="output dir for colourway stills (and GLBs with --glb)")
    ap.add_argument("--blender", default=os.environ.get("BLENDER", ""), help="blender binary (default: $BLENDER, ~/workspace/tools/blender, or PATH)")
    ap.add_argument("--product", default="bottle", choices=["bottle", "speaker"])
    ap.add_argument("--glb", action="store_true", help="also export one GLB per colourway")
    ap.add_argument("--w", type=int, default=720); ap.add_argument("--h", type=int, default=900)
    ap.add_argument("--samples", type=int, default=32); ap.add_argument("--frame", type=int, default=45)
    ap.add_argument("--seconds", type=float, default=6.0)
    ap.add_argument("--only", default="", help="comma list of colourway names to run (default: all)")
    a = ap.parse_args()
    blender = a.blender or next((p for p in [os.path.expanduser("~/workspace/tools/blender"), shutil.which("blender") or ""] if p and os.path.exists(p)), "")
    if not blender:
        sys.exit("colourway_variants: no blender found — pass --blender PATH or set $BLENDER")
    script = os.path.join(os.path.dirname(os.path.abspath(__file__)), "product_podium.py")
    os.makedirs(a.out, exist_ok=True)
    only = {x.strip() for x in a.only.split(",") if x.strip()}
    failed = []
    for name, v in COLOURWAYS:
        if only and name not in only: continue
        still = os.path.join(a.out, f"colourway_{name}.png")
        cmd = [blender, "-b", "--factory-startup", "-P", script, "--",
               "--product", a.product, "--body", v["body"], "--cap", v["cap"], "--label", CREAM,
               "--podium", CREAM, "--accent", v["accent"], "--disc", v["disc"],
               "--bg1", v["bg1"], "--bg2", v["bg2"], "--seconds", str(a.seconds),
               "--w", str(a.w), "--h", str(a.h), "--samples", str(a.samples),
               "--still", still, "--frame", str(a.frame)]
        glb = os.path.join(a.out, f"colourway_{name}.glb")
        if a.glb: cmd += ["--glb", glb]
        print(f"[colourways] {name}: body={v['body']} flood={v['bg2']} -> {still}", flush=True)
        r = subprocess.run(cmd, capture_output=True, text=True)
        tail = "\n".join((r.stdout + r.stderr).splitlines()[-6:])
        ok = r.returncode == 0 and os.path.exists(still) and os.path.getsize(still) > 0
        if a.glb:
            ok = ok and os.path.exists(glb) and os.path.getsize(glb) > 0
        print(tail)
        print(f"[colourways] {name}: {'OK still ' + str(os.path.getsize(still)) + ' bytes' + (' + glb ' + str(os.path.getsize(glb)) + ' bytes' if a.glb and os.path.exists(glb) else '') if ok else 'FAILED (exit ' + str(r.returncode) + ')'}", flush=True)
        if not ok: failed.append(name)
    if failed: sys.exit(f"colourway_variants: FAILED colourways: {failed}")
    print("[colourways] all requested colourways rendered")

if __name__ == "__main__":
    main()
