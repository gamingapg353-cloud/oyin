# Modelni tez ko'rish: blender -b --factory-startup -P blender/korish.py -- <model> <aniqligi> <rasm.png> [burchak...]
import math, os, sys
import bpy
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]
P = os.path.dirname(os.path.abspath(__file__))
g = {'__name__': 'model', 'SIFAT': float(a[1]), 'PAPKA': P}
exec(compile(open(os.path.join(P, a[0] + '.py'), encoding='utf-8').read(), a[0] + '.py', 'exec'), g)
s = g['yasa']()
bpy.context.window.scene = s
# o'ng tomondagi g'ildiraklar ham ko'rinsin
s.render.engine = 'BLENDER_EEVEE' if 'BLENDER_EEVEE' in [e.identifier for e in s.render.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE_NEXT'
w = bpy.data.worlds.new('w'); w.use_nodes = True; s.world = w
w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .68, .85, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .9
q = bpy.data.objects.new('q', bpy.data.lights.new('q', 'SUN')); q.data.energy = 3.4; q.rotation_euler = (.75, .25, .6); s.collection.objects.link(q)
me = bpy.data.meshes.new('yer'); me.from_pydata([(-30, -30, 0), (30, -30, 0), (30, 30, 0), (-30, 30, 0)], [], [(0, 1, 2, 3)]); yer = bpy.data.objects.new('yer', me); s.collection.objects.link(yer)
m = bpy.data.materials.new('yer'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs[0].default_value = (.22, .23, .25, 1); me.materials.append(m)
o = [x for x in s.collection.all_objects if x.get('qism') == 'kuzov' and not x.get('agar')][0]
ps = [o.matrix_world @ Vector(c) for c in o.bound_box]; L = max(p.y for p in ps) - min(p.y for p in ps); H = max(p.z for p in ps)
kam = bpy.data.objects.new('k', bpy.data.cameras.new('k')); s.collection.objects.link(kam); s.camera = kam; kam.data.lens = 50
s.render.resolution_x, s.render.resolution_y = 900, 560
s.view_settings.view_transform = 'AgX' if 'AgX' in [e.identifier for e in s.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard'
for i, b in enumerate(a[3:] or ['215', '35']):
    br, bal = (b.split('/') + ['.34'])[:2]; r = math.radians(float(br)); d = L * 1.75 + 2; mar = Vector((0, 0, H * .47))
    kam.location = mar + Vector((math.sin(r) * d, math.cos(r) * d, d * float(bal)))
    kam.rotation_euler = (mar - kam.location).to_track_quat('-Z', 'Y').to_euler()
    s.render.filepath = os.path.abspath(a[2]).replace('.png', f'_{i}.png'); bpy.ops.render.render(write_still=True, scene=s.name)
