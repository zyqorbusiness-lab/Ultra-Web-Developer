"""product_hero.py — Template D: original primitive-built product hero (bottle silhouette on a plinth)
with studio lighting, an optional turntable, stills/frames AND a configurator-ready GLB export.
Everything is built from Blender primitives in code — no external models, textures or HDRIs.
Run:  blender -b --factory-startup -P product_hero.py -- --body "#17423c" --cap "#c9a227" --label "#f3ede1" \
        --still renders/hero.png --frame 45 --glb renders/hero.glb
      blender -b --factory-startup -P product_hero.py -- --turntable 1 --seconds 6 --out renders/turn --glb renders/hero.glb
Args: --body/--cap/--label/--plinth hex   --bg1/--bg2 backdrop gradient (top/bottom)  --transparent 1
      --turntable 1 (rotate 360 over --seconds)  --cam push|static  --glb PATH (export product only, transforms applied)
      --seconds --fps --samples --w --h  --still F --frame N | --stills a,b --still_dir D | --out DIR  --save_blend F.blend
GLB notes (export, credits; optimising lives in model-optimisation-phone): see GLB-EXPORT.md in this folder.
"""
import bpy, os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mk3d import *

a = args(dict(body="#17423c", cap="#c9a227", label="#f3ede1", plinth="#e8e2d4",
              bg1="#ffe9d6", bg2="#eda87e", transparent=False, turntable=True, cam="push",
              seconds=6.0, fps=30, samples=12, w=810, h=1440,
              still="", stills="", still_dir="", out="", frame=45, start=0, end=0, save_blend="", glb=""))
s = reset_scene(a["w"], a["h"], a["fps"], a["seconds"], a["samples"], motion_blur=False, transparent=a["transparent"])
world_studio(strength=0.55)
if a["transparent"]:
    shadow_catcher(dist=-2.0, vertical=False)
else:
    gradient_backdrop(a["bg1"], a["bg2"], dist=-5.0, emit=0.25)
    bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, -0.001))  # floor the plinth sits on
    floor = bpy.context.object; floor.name = "Floor"
    floor.data.materials.append(clay("FloorMat", a["bg2"]))
studio_lights(key=600, rim=700, fill=120)

root = bpy.data.objects.new("Product", None); bpy.context.collection.objects.link(root)
parts = []
def part(obj, material):
    obj.data.materials.append(material); obj.parent = root; parts.append(obj); return obj

# plinth: squat cylinder + thin top disc
bpy.ops.mesh.primitive_cylinder_add(radius=0.95, depth=0.18, vertices=64, location=(0, 0, 0.09))
part(bpy.context.object, clay("Plinth", a["plinth"])).name = "Plinth"
bpy.ops.mesh.primitive_cylinder_add(radius=0.72, depth=0.05, vertices=64, location=(0, 0, 0.205))
part(bpy.context.object, glossy_plastic("PlinthTop", a["plinth"], rough=0.35)).name = "PlinthTop"
# bottle body, shoulder (cone), neck, cap, label tube, neck ring — all primitives, Z-up
bpy.ops.mesh.primitive_cylinder_add(radius=0.45, depth=1.45, vertices=64, location=(0, 0, 0.23 + 0.725))
body = part(bpy.context.object, glossy_plastic("Body", a["body"], rough=0.22)); body.name = "Body"
bpy.ops.mesh.primitive_cone_add(radius1=0.45, radius2=0.17, depth=0.42, vertices=64, location=(0, 0, 0.23 + 1.45 + 0.21))
part(bpy.context.object, glossy_plastic("Shoulder", a["body"], rough=0.22)).name = "Shoulder"
bpy.ops.mesh.primitive_cylinder_add(radius=0.17, depth=0.22, vertices=48, location=(0, 0, 0.23 + 1.45 + 0.42 + 0.11))
part(bpy.context.object, glossy_plastic("Neck", a["body"], rough=0.22)).name = "Neck"
bpy.ops.mesh.primitive_cylinder_add(radius=0.20, depth=0.26, vertices=48, location=(0, 0, 0.23 + 1.45 + 0.42 + 0.22 + 0.13))
cap = part(bpy.context.object, candy_chrome("Cap", a["cap"])); cap.name = "Cap"
bev = cap.modifiers.new("CapBevel", "BEVEL"); bev.width = 0.02; bev.segments = 3; bev.limit_method = "ANGLE"
bpy.ops.mesh.primitive_cylinder_add(radius=0.462, depth=0.72, vertices=64, end_fill_type="NOTHING", location=(0, 0, 0.23 + 0.72))
part(bpy.context.object, clay("Label", a["label"])).name = "Label"
bpy.ops.mesh.primitive_torus_add(major_radius=0.185, minor_radius=0.022, major_segments=48, minor_segments=12,
                                 location=(0, 0, 0.23 + 1.45 + 0.42 + 0.02))
part(bpy.context.object, candy_chrome("Ring", a["cap"])).name = "NeckRing"
for o in parts: bpy.ops.object.shade_smooth() if o.type == "MESH" else None

T = a["seconds"]
if a["turntable"]:
    for k in range(5):
        key(root, "rotation_euler", T * k / 4, (0, 0, math.radians(360 * k / 4)), "linear")
cam, aim = camera(loc=(1.9, 3.6, 1.5), lens=50, aim=(0, 0, 1.0), fstop=5.6)
if a["cam"] == "push":
    key(cam, "location", 0, (2.2, 4.2, 1.7), "ease"); key(cam, "location", T, (1.6, 3.2, 1.35), "ease")

if a["glb"]:  # configurator-ready export: product parts only, scale/rotation baked, modifiers applied
    bpy.ops.object.select_all(action="DESELECT")
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    glb_path = os.path.abspath(a["glb"]); os.makedirs(os.path.dirname(glb_path) or ".", exist_ok=True)
    try:
        bpy.ops.export_scene.gltf(filepath=glb_path, export_format="GLB", use_selection=True,
                                  export_apply=True, export_yup=True)
    except TypeError:
        bpy.ops.export_scene.gltf(filepath=glb_path, export_format="GLB", use_selection=True)
    print(f"[product_hero] GLB exported: {glb_path} ({os.path.getsize(glb_path)} bytes, {len(parts)} parts)")
run_output(a)
