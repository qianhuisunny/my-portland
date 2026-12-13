"""Freestanding gelato cabinet, metres. Local +Y points into the shop."""
from pathlib import Path
import math

import bpy
from mathutils import Vector

out = Path(__file__).parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.render.threads_mode = 'FIXED'
scene.render.threads = 2
scene.cycles.samples = 16
scene.cycles.max_bounces = 3
scene.view_settings.view_transform = 'Standard'
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'
scene.render.resolution_x = 720
scene.render.resolution_y = 480
scene.render.resolution_percentage = 100
materials = {}
target = bpy.data.images.new('Cabinet light', width=512, height=512, float_buffer=True)


def part(x, y, z, w, d, h, colour, radius=.008):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z))
    obj = bpy.context.object
    obj.dimensions = w, d, h
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if radius:
        edge = obj.modifiers.new('Round edges', 'BEVEL')
        edge.width, edge.segments = radius, 2
        bpy.ops.object.modifier_apply(modifier=edge.name)
    if colour not in materials:
        mat = bpy.data.materials.new('Finish '+colour)
        mat.use_nodes = True
        nodes = mat.node_tree.nodes
        bsdf = nodes.get('Principled BSDF')
        bsdf.inputs['Base Color'].default_value = [float((int(colour[k:k+2], 16)/255)**2.2) for k in (0, 2, 4)] + [1]
        bsdf.inputs['Roughness'].default_value = .44
        uv = nodes.new('ShaderNodeTexImage')
        uv.image = target
        nodes.active = uv
        materials[colour] = mat
    obj.data.materials.append(materials[colour])


part(0, 0, .37, 1.56, .64, .74, '667675', .035)
part(0, -.335, .41, 1.47, .045, .54, 'e7d3b5')
for j in range(13):
    part((j-6)*.11, -.365, .41, .033, .022, .55, 'ae6848')
part(0, 0, .786, 1.64, .71, .102, 'd6d7ce', .022)
for i, shade in enumerate(['d99969', 'a9bf85', '85422d', 'ffdda7', 'c6757e', 'f4c774']):
    x = (i-2.5)*.25
    part(x, 0, .854, .235, .47, .075, '808889')
    part(x, 0, .893, .205, .44, .058, shade, .026)
    part(x, -.272, .907, .166, .02, .084, 'fcf1d6')
    part(x, -.285, .904, .109, .01, .015, '824837', 0)
for side in (-1, 1):
    part(side*.763, 0, 1.067, .043, .052, .56, 'b48041')
part(0, 0, 1.337, 1.62, .276, .058, 'b48041')

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.join()
obj = bpy.context.object
obj.name = 'Ice cream cabinet'
scene.cursor.location = (0, 0, 0)
bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
obj.data.uv_layers.active.name = 'Light'
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=1.25, island_margin=.003, margin_method='FRACTION')
bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.camera_add(location=(1.84, -3.56, 2.06))
scene.camera = bpy.context.object
scene.camera.rotation_euler = (Vector((0, 0, .66))-scene.camera.location).to_track_quat('-Z', 'Y').to_euler()
for pos, power, size, colour in [((0, 0, 1.238), 7, 1.32, (1, .66, .33)),
                                 ((.35, -1.2, 2.63), 73, 1.13, (1, .74, .5))]:
    bpy.ops.object.light_add(type='AREA', location=pos)
    lamp = bpy.context.object.data
    lamp.energy, lamp.size, lamp.color = power, size, colour
scene.render.filepath = '//references/cabinet.png'
(out/'references').mkdir(exist_ok=True)
bpy.ops.render.render()
bpy.data.images['Render Result'].save_render(str(out/'references/cabinet.png'), scene=scene)
bpy.ops.object.select_all(action='DESELECT')
obj.select_set(True)
bpy.context.view_layer.objects.active = obj
scene.render.bake.margin = 1
bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'})
target.save_render(str(out/'cabinet.png'), scene=scene)
target.pack()
# Export the scene and packed bake, excluding the editor's local file browsers.
bpy.data.libraries.write(str(out/'cabinet.blend'), {scene, target}, fake_user=True, compress=True)
bpy.ops.export_scene.gltf(filepath=str(out/'cabinet.glb'), use_selection=True, export_yup=True,
                          export_texcoords=True, export_materials='EXPORT', export_cameras=False)
