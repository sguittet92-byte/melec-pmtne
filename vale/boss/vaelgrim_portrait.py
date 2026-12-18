# Portrait du menu du grimoire : rendu Cycles du modèle en garde (bpy 5.x)
import os, sys, math, importlib.util, bpy
HERE = os.path.dirname(os.path.abspath(__file__))
from mathutils import Vector
spec = importlib.util.spec_from_file_location('vm', os.path.join(HERE, 'vaelgrim_model.py'))
vm = importlib.util.module_from_spec(spec); spec.loader.exec_module(vm)
spec2 = importlib.util.spec_from_file_location('va', os.path.join(HERE, 'vaelgrim_anim.py'))
va = importlib.util.module_from_spec(spec2); spec2.loader.exec_module(va)
arm, body, shards = vm.build_all()
for n in ('Altar', 'Grimoire'): bpy.data.objects[n].hide_render = True
va.apply_pose(arm, va.GUARD)
for k, o in enumerate(shards):
    a = k / 7 * 6.283 + .4
    o.location = (math.cos(a) * 1.25, math.sin(a) * .9 - .2, .9 + (k % 3) * .55)
    o.rotation_euler = (k * .7, k * 1.3, k)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 64; sc.cycles.device = 'CPU'
try: sc.cycles.use_denoising = True
except Exception: pass
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (.03, .015, .06, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1
# matériaux : renfort des émissions pour le portrait
for m in bpy.data.materials:
    bs = m.node_tree.nodes.get('Principled BSDF') if m.node_tree else None
    if not bs: continue
    if m.name in ('glow', 'blade_edge', 'crystal'): bs.inputs['Emission Strength'].default_value *= 2.5
def light(name, loc, e, col, size=2):
    ld = bpy.data.lights.new(name, 'AREA'); ld.energy = e; ld.size = size; ld.color = col
    o = bpy.data.objects.new(name, ld); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector((0, 0, 1.5)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
light('key', (-2.5, -3.5, 3.5), 380, (1, .85, .95)); light('rimL', (3, 2.5, 2.8), 1400, (.6, .3, 1), 3); light('rimR', (-3, 2.5, 2.5), 1100, (.75, .35, 1), 3)
light('under', (0, -2.5, -.2), 300, (.6, .25, 1))
# lueur au sol
bpy.ops.mesh.primitive_circle_add(radius=1.6, fill_type='NGON', location=(0, 0, .01))
g = bpy.context.active_object; gm = bpy.data.materials.new('groundglow'); gm.use_nodes = True
nt = gm.node_tree; nt.nodes.clear(); out = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (.5, .15, 1, 1); em.inputs[1].default_value = .35
nt.links.new(em.outputs[0], out.inputs[0]); g.data.materials.append(gm)
cd = bpy.data.cameras.new('c'); cd.lens = 42; cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); sc.camera = cam
cam.location = (-1.1, -4.6, 1.15); cam.rotation_euler = (Vector((.05, 0, 1.42)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
sc.render.resolution_x = 520; sc.render.resolution_y = 640; sc.render.filepath = '/tmp/vaelgrim_portrait.png'
bpy.ops.render.render(write_still=True)
print('PORTRAIT OK')
from PIL import Image
Image.open('/tmp/vaelgrim_portrait.png').convert('RGB').save(os.path.join(HERE, 'vaelgrim_portrait.webp'), 'WEBP', quality=82)
print('WEBP OK')
