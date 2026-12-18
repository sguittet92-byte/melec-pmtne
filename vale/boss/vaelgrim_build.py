# =====================================================================
#  VAELGRIM — construction complète et export pour Unsung Vale
#    python3 vaelgrim_build.py            (module bpy 5.x)
#  Produit : boss/vaelgrim.blend, boss/vaelgrim.glb
#  (le jeu embarque vaelgrim.glb compressé dans vale/index.html)
# =====================================================================
import os, sys, math, importlib.util, bpy

HERE = os.path.dirname(os.path.abspath(__file__))


def load(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


vm = load('vm', 'vaelgrim_model.py')
va = load('va', 'vaelgrim_anim.py')

arm, body, shards = vm.build_all()

# ---- occlusion ambiante cuite dans les couleurs de sommets (creux plus sombres) ----
sc = bpy.context.scene
sc.render.fps = 30; sc.render.fps_base = 1.0
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 64
try:
    ca = body.data.color_attributes.new('AO', 'BYTE_COLOR', 'CORNER')
    body.data.color_attributes.active_color = ca
    body.data.color_attributes.render_color_index = 0
    bpy.ops.object.select_all(action='DESELECT')
    body.select_set(True); bpy.context.view_layer.objects.active = body
    sc.render.bake.target = 'VERTEX_COLORS'
    sc.world = sc.world or bpy.data.worlds.new('w')
    bpy.ops.object.bake(type='AO')
    print('AO OK')
except Exception as e:
    print('AO bake skipped:', e)

# ---- animations ----
va.make_all(arm)
va.reset(arm)

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'vaelgrim.blend'))

bpy.ops.object.select_all(action='DESELECT')
bpy.ops.export_scene.gltf(
    filepath=os.path.join(HERE, 'vaelgrim.glb'), export_format='GLB',
    export_animations=True, export_animation_mode='ACTIONS', export_force_sampling=True, export_frame_step=2,
    export_optimize_animation_size=True, export_skins=True, export_all_influences=False,
    export_morph=False, export_texcoords=False, export_normals=True, export_tangents=False,
    export_vertex_color='ACTIVE', export_materials='EXPORT', export_yup=True, export_cameras=False, export_lights=False)
print('GLB', os.path.getsize(os.path.join(HERE, 'vaelgrim.glb')))
