# motion-graphics-blender

Real 3D objects from Python in Blender: a product hero and podium (with GLB export), a tilted device with camera zooms to UI points, a soft-3D world. Text and effects go to effectcraft-compositing. Read [SKILL.md](SKILL.md).

```
blender -b --factory-startup -P scripts/product_hero.py -- --still hero.png --frame 45 --samples 6 --glb hero.glb
```
