"""Build Hypnos' reversible window insert with the repo's Python + bpy 4.3.
Run without --production for a fast private check in references/hypnos/.
"""
import json
import math
from pathlib import Path
import struct
import sys

import bpy
from mathutils import Vector
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
REF = HERE.parents[3] / 'references' / 'hypnos'
sys.path.insert(0, str(HERE))
import furniture  # noqa: E402
import archive_scene  # noqa: E402

production = '--production' in sys.argv
OUT = HERE if production else REF
size = 1024 if production else 512
REF.mkdir(exist_ok=True, parents=True)
(OUT / 'lightmaps').mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 32 if production else 8
scene.cycles.max_bounces = 3
scene.cycles.use_denoising = True
scene.cycles.seed = 3761
scene.render.threads_mode = 'FIXED'
scene.render.threads = 2
scene.world = bpy.data.worlds.new('Window fill')
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.52, .61, .71, 1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value = .24
furniture.furnish()
props = [batch.mesh(size if i == 0 else 0) for i, batch in enumerate(furniture.sets)]
receiver = props[0]


def area(name, position, target, width, height, power, color):
    light = bpy.data.lights.new(name, type='AREA')
    light.shape = 'RECTANGLE'
    light.size = width
    light.size_y = height
    light.color = color
    light.energy = power
    obj = bpy.data.objects.new(name, light)
    scene.collection.objects.link(obj)
    obj.location = position
    obj.rotation_euler = (Vector(target) - Vector(position)).to_track_quat('-Z', 'Y').to_euler()


area('Sky at the glazing', (0, -.9, 2.73), (0, 3.1, 1.07), 6., 1.81, 185., (.79, .87, 1.))
area('Light below pendants', (-.2, 2.21, 2.204), (0, 2.57, .63), 4.183, .52, 64., (1., .71, .421))
area('Shelf washers', (0, 3.418, 2.831), (0, 4.784, 1.527), 5.561, .66, 88., (1., .78, .592))
scene.render.resolution_x, scene.render.resolution_y = (960, 540)
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = 'Standard'
bpy.ops.object.camera_add(location=(0., -4.2, 1.845))
camera = bpy.context.object
scene.camera = camera
# Same 65 degree vertical FOV, eye height and yaw as the playable window stop.
camera.data.lens = 18 / (math.tan(math.radians(65)/2)*16/9)
camera.rotation_euler = Vector((0., 1., math.tan(.106))).to_track_quat('-Z', 'Y').to_euler()

bpy.ops.object.select_all(action='DESELECT')
receiver.select_set(True)
bpy.context.view_layer.objects.active = receiver
nodes = receiver.data.materials[0].node_tree.nodes
texture = nodes.new('ShaderNodeTexImage')
texture.location = (-525, -180)
image = bpy.data.images.new('Window bounce', width=size, height=size, float_buffer=True)
image.colorspace_settings.name = 'Non-Color'
texture.image = image
nodes.active = texture
scene.render.bake.margin = 3
scene.render.bake.margin_type = 'EXTEND'
print('Baking', size, 'samples', scene.cycles.samples, flush=True)
# No surface color pass. Each receiver uses this irradiance in lieu of the
# runtime sun and hemisphere, while metal and small moving-view props use PBR.
bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, uv_layer='Light')
rgb = np.asarray(image.pixels[:], dtype='float32').reshape(size, size, 4)[::-1, :, :3]
assert np.isfinite(rgb).all() and np.percentile(rgb, 94) > .01
print('Lighting', np.percentile(rgb, (5, 50, 75, 95, 99)), flush=True)
# Fixed linear scale, paired with the multiplier on the receiver in Three.js.
packed = np.clip(rgb * .5, 0, 1)
Image.fromarray(np.rint(packed * 255).astype('uint8')).save(OUT / 'lightmaps' / 'millwork.png')
# Archive only the scene; no file-browser workspace or absolute filenames.
archive_scene.save(scene, texture, OUT)
bpy.data.images.remove(image)

receiver.data.uv_layers.active_index = 0
receiver.data.uv_layers[0].active_render = True
for item in props:
    item.select_set(True)
path = OUT / 'interior.glb'
bpy.ops.export_scene.gltf(
    filepath=str(path), export_format='GLB', export_yup=True, use_selection=True,
    export_materials='EXPORT', export_texcoords=True, export_vertex_color='ACTIVE',
    export_normals=True, export_animations=False, export_cameras=False, export_lights=False,
)
with path.open('rb') as stream:
    header = stream.read(20)
    doc = json.loads(stream.read(struct.unpack_from('<I', header, 12)[0]))
for mesh in doc['meshes']:
    attrs = mesh['primitives'][0]['attributes']
    print(mesh['name'], list(attrs))
    assert 'COLOR_0' in attrs
    if mesh['name'] == 'Millwork':
        assert 'TEXCOORD_1' in attrs
scene.render.filepath = str(REF / ('final.png' if production else 'preview.png'))
bpy.ops.render.render(write_still=True)
archive_scene.verify(OUT)
print('Built', path.name, path.stat().st_size, flush=True)
