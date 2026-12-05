"""product_podium.py — Template E: ayzz-style "product in a world" scene (Beast §9 pattern H).
A primitive-built product (bottle or speaker) stands on a two-tier podium island, a big accent
"sun disc" sits behind it, soft accent shapes float around it, and the whole frame is flooded
with one saturated colour family (pattern A) so the product reads as the hero of a tiny world.
Everything is built from Blender primitives in code — NO external models, textures, HDRIs or
fonts, so there are no assets to credit (see README note in GLB-EXPORT.md §4 convention:
shipped GLBs still get a <model>.glb.credit.json naming Zyqor Studio as author).
Run:  blender -b --factory-startup -P product_podium.py -- --product bottle --body "#ff4d3d" \
        --accent "#ffd23f" --bg1 "#ff7a5c" --bg2 "#ff5a3c" --still renders/podium.png --frame 45 \
        --glb renders/podium.glb
      blender -b --factory-startup -P product_podium.py -- --product speaker --turntable 1 \
        --seconds 6 --out renders/turn --glb renders/podium.glb
Args: --product bottle|speaker  --body/--cap/--label/--podium/--accent/--disc hex
      --bg1/--bg2 backdrop flood (top/bottom)  --transparent 1
      --turntable 1 (rotate product+podium 360 over --seconds)  --cam push|static
      --glb PATH (export product+podium only, transforms applied)
      --seconds --fps --samples --w --h  --still F --frame N | --stills a,b --still_dir D | --out DIR  --save_blend F.blend
Colourway sets of this scene: colourway_variants.py (same folder). GLB notes: GLB-EXPORT.md.
"""
import bpy, os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mk3d import *

a = args(dict(product="bottle", body="#ff4d3d", cap="#ffd23f", label="#fff6ec", podium="#fff6ec",
              accent="#ffd23f", disc="#ff8a5c", bg1="#ff8a5c", bg2="#ff5a3c", transparent=False,
              turntable=False, cam="push", seconds=6.0, fps=30, samples=32, w=720, h=900,
              still="", stills="", still_dir="", out="", frame=45, start=0, end=0, save_blend="", glb=""))
s = reset_scene(a["w"], a["h"], a["fps"], a["seconds"], a["samples"], motion_blur=False, transparent=a["transparent"])
world_studio(strength=0.4)
if a["transparent"]:
    shadow_catcher(dist=-2.0, vertical=False)
else:
    gradient_backdrop(a["bg1"], a["bg2"], dist=-6.0, emit=0.35)
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, -0.001))  # flooded floor the island sits on
    floor = bpy.context.object; floor.name = "Floor"
    floor.data.materials.append(clay("FloorMat", a["bg2"]))
studio_lights(key=450, rim=550, fill=100)

root = bpy.data.objects.new("ProductWorld", None); bpy.context.collection.objects.link(root)
parts = []   # product + podium meshes (GLB export set)
def part(obj, material, export=True):
    obj.data.materials.append(material); obj.parent = root
    if export: parts.append(obj)
    return obj

# --- podium island: wide base disc + main cylinder + top plate (Z-up, island top at z=0.62) ---
bpy.ops.mesh.primitive_cylinder_add(radius=1.9, depth=0.14, vertices=72, location=(0, 0, 0.07))
part(bpy.context.object, clay("IslandBase", a["podium"])).name = "IslandBase"
bpy.ops.mesh.primitive_cylinder_add(radius=1.15, depth=0.42, vertices=72, location=(0, 0, 0.14 + 0.21))
part(bpy.context.object, clay("Podium", a["podium"])).name = "Podium"
bpy.ops.mesh.primitive_cylinder_add(radius=0.92, depth=0.06, vertices=72, location=(0, 0, 0.56 + 0.03))
part(bpy.context.object, glossy_plastic("PodiumTop", a["podium"], rough=0.3)).name = "PodiumTop"
TOP = 0.62

if a["product"] == "speaker":
    # speaker: rounded slab body, two woofers (cylinder + cone + torus ring), tweeter dome
    body = rounded_box("SpeakerBody", 0.95, 1.5, 0.7, radius=0.09, segments=10, location=(0, 0, TOP + 0.75))
    part(body, glossy_plastic("Body", a["body"], rough=0.28))
    for i, (z, r) in enumerate([(TOP + 0.52, 0.30), (TOP + 1.12, 0.19)]):
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=0.06, vertices=56,
                                            location=(0, 0.36, z), rotation=(math.radians(90), 0, 0))
        part(bpy.context.object, clay(f"Woofer{i}", "#20242c")).name = f"Woofer{i}"
        bpy.ops.mesh.primitive_cone_add(radius1=r * 0.62, radius2=r * 0.18, depth=0.09, vertices=56,
                                        location=(0, 0.40, z), rotation=(math.radians(90), 0, 0))
        part(bpy.context.object, glossy_plastic(f"Cone{i}", a["accent"], rough=0.25)).name = f"Cone{i}"
        bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=0.025, major_segments=56, minor_segments=12,
                                         location=(0, 0.39, z), rotation=(math.radians(90), 0, 0))
        part(bpy.context.object, candy_chrome(f"Ring{i}", a["cap"])).name = f"Ring{i}"
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.09, segments=32, ring_count=16, location=(0, 0.34, TOP + 1.38))
    part(bpy.context.object, candy_chrome("Tweeter", a["cap"])).name = "Tweeter"
else:  # bottle (same primitive recipe as product_hero.py, standing on the podium)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.45, depth=1.45, vertices=64, location=(0, 0, TOP + 0.725))
    part(bpy.context.object, glossy_plastic("Body", a["body"], rough=0.22)).name = "Body"
    bpy.ops.mesh.primitive_cone_add(radius1=0.45, radius2=0.17, depth=0.42, vertices=64, location=(0, 0, TOP + 1.45 + 0.21))
    part(bpy.context.object, glossy_plastic("Shoulder", a["body"], rough=0.22)).name = "Shoulder"
    bpy.ops.mesh.primitive_cylinder_add(radius=0.17, depth=0.22, vertices=48, location=(0, 0, TOP + 1.45 + 0.42 + 0.11))
    part(bpy.context.object, glossy_plastic("Neck", a["body"], rough=0.22)).name = "Neck"
    bpy.ops.mesh.primitive_cylinder_add(radius=0.20, depth=0.26, vertices=48, location=(0, 0, TOP + 1.45 + 0.42 + 0.22 + 0.13))
    cap = part(bpy.context.object, candy_chrome("Cap", a["cap"])); cap.name = "Cap"
    bev = cap.modifiers.new("CapBevel", "BEVEL"); bev.width = 0.02; bev.segments = 3; bev.limit_method = "ANGLE"
    bpy.ops.mesh.primitive_cylinder_add(radius=0.462, depth=0.72, vertices=64, end_fill_type="NOTHING", location=(0, 0, TOP + 0.72))
    part(bpy.context.object, clay("Label", a["label"])).name = "Label"
    bpy.ops.mesh.primitive_torus_add(major_radius=0.185, minor_radius=0.022, major_segments=48, minor_segments=12,
                                     location=(0, 0, TOP + 1.45 + 0.42 + 0.02))
    part(bpy.context.object, candy_chrome("Ring", a["cap"])).name = "NeckRing"
def smooth(objs):
    for o in objs:
        if o.type == "MESH":
            for p in o.data.polygons: p.use_smooth = True
smooth(parts)

# --- world dressing (not exported): sun disc behind + floating accent shapes with a slow bob ---
bpy.ops.mesh.primitive_cylinder_add(radius=1.7, depth=0.08, vertices=72, location=(0, -2.6, 1.55),
                                    rotation=(math.radians(90), 0, 0))
disc = part(bpy.context.object, clay("SunDisc", a["disc"]), export=False); disc.name = "SunDisc"
disc.visible_glossy = False
T = a["seconds"]
floaters = []
def floater(obj, material, loc, bob=0.12, phase=0.0):
    obj.data.materials.append(material); obj.parent = root; floaters.append(obj)
    for k in range(5):
        t = T * k / 4
        key(obj, "location", t, (loc[0], loc[1], loc[2] + bob * math.sin(phase + k * 1.57)), "ease")
    return obj
bpy.ops.mesh.primitive_torus_add(major_radius=0.34, minor_radius=0.11, major_segments=48, minor_segments=20)
bpy.context.object.rotation_euler = (0.9, 0.3, 0.0)
floater(bpy.context.object, glossy_plastic("FloatTorus", a["accent"], rough=0.25), (-1.55, 0.4, 2.2), phase=0.0)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.26, segments=40, ring_count=20)
floater(bpy.context.object, glossy_plastic("FloatSphere", a["accent"], rough=0.25), (1.6, 0.2, 1.5), phase=1.2)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.16, segments=32, ring_count=16)
floater(bpy.context.object, clay("FloatBall", a["podium"]), (1.35, -0.6, 2.6), phase=2.4)
bpy.ops.mesh.primitive_cylinder_add(radius=0.11, depth=0.55, vertices=32)
pill = bpy.context.object
pb = pill.modifiers.new("B", "BEVEL"); pb.width = 0.105; pb.segments = 8; pb.limit_method = "NONE"
floater(pill, glossy_plastic("FloatPill", a["accent"], rough=0.25), (-1.7, -0.3, 1.1), phase=3.1)
smooth(floaters)

if a["turntable"]:
    for k in range(5):
        key(root, "rotation_euler", T * k / 4, (0, 0, math.radians(360 * k / 4)), "linear")
cam, aim = camera(loc=(2.3, 4.8, 2.0), lens=50, aim=(0, 0, 1.35), fstop=4.0)
if a["cam"] == "push":
    key(cam, "location", 0, (2.7, 5.4, 2.3), "ease"); key(cam, "location", T, (2.0, 4.3, 1.8), "ease")

if a["glb"]:  # configurator-ready export: product + podium only, scale/rotation baked, modifiers applied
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
    print(f"[product_podium] GLB exported: {glb_path} ({os.path.getsize(glb_path)} bytes, {len(parts)} parts)")
run_output(a)
