"""Reusable Cycles diffuse receiver for a 3 m display bay. Local units in metres.
Front faces -Y in Blender (+Z in Three). Extra contribution of the lamps only.
"""
from pathlib import Path
import bpy

out = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 48
scene.cycles.max_bounces = 4
scene.view_settings.view_transform = 'Standard'
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'
for location, dimensions in [
        ((0, -1.3, -.05), (3, 2.6, .1)),
        ((0, -1.3, 3.05), (3, 2.6, .1)),
        ((-1.55, -1.3, 1.5), (.1, 2.6, 3)),
        ((1.55, -1.3, 1.5), (.1, 2.6, 3))]:
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    bpy.context.object.dimensions = dimensions
for x, y, z, power, r in [(0, -1.1, 2.13, 51, .135), (0, -.43, 2.66, 26, .27)]:
    bpy.ops.object.light_add(type='POINT', location=(x, y, z))
    lamp = bpy.context.object.data
    lamp.energy = power
    lamp.shadow_soft_size = r
    lamp.color = (1, .515, .189)

bpy.ops.object.select_all(action='DESELECT')
bpy.ops.mesh.primitive_plane_add(size=3, location=(0, 0, 1.5), rotation=(1.570796327, 0, 0))
wall = bpy.context.object
wall.name = 'Single UV receiver'
wall.data.uv_layers.active.name = 'Light'
mat = bpy.data.materials.new('Bounce')
mat.use_nodes = True
wall.data.materials.append(mat)
nodes = mat.node_tree.nodes
target = nodes.new('ShaderNodeTexImage')
target.image = bpy.data.images.new('Showcase', width=128, height=128, float_buffer=True)
nodes.active = target
scene.render.bake.margin = 0
bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'})
target.image.save_render(str(out / 'display.png'), scene=scene)
target.image.pack()
bpy.ops.wm.save_as_mainfile(filepath=str(out / 'display.blend'), compress=True)
