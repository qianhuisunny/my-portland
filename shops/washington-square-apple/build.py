"""Rebuild the Washington Square Apple sample with bpy 4.3. Units are metres.
Shop origin = threshold, interior towards Blender +Y (Three -Z), Z up.
"""
from pathlib import Path
import math
import bpy

out = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 12
scene.cycles.max_bounces = 4
scene.view_settings.view_transform = 'Standard'
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'
scene.render.resolution_x = 960
scene.render.resolution_y = 540
scene.render.resolution_percentage = 100
scene.render.threads_mode = 'FIXED'
scene.render.threads = 4
materials = {}
pieces = []


def material(name, value, glow=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    rgba = (*value, 1)
    shader.inputs['Base Color'].default_value = rgba
    shader.inputs['Roughness'].default_value = .43
    if glow:
        shader.inputs['Emission Color'].default_value = rgba
        shader.inputs['Emission Strength'].default_value = glow
    materials[name] = mat


material('Limestone', (.71, .68, .64))
material('Satin aluminum', (.61, .62, .63))
material('Maple', (.68, .39, .19))
material('Diffuser', (.95, .95, 1), 1.25)
material('Screen', (.054, .15, .235), .6)
material('Graphite', (.034, .035, .045))
material('Porcelain', (.68, .67, .65))


def block(name, loc, size, radius=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    m = bpy.context.object
    m.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if radius:
        bevel = m.modifiers.new('Eased edges', 'BEVEL')
        bevel.width, bevel.segments = radius, 2
        bpy.ops.object.modifier_apply(modifier=bevel.name)
    m.data.materials.append(materials[name])
    pieces.append(m)
    return m


def export(name):
    bpy.ops.object.select_all(action='DESELECT')
    for m in pieces:
        m.select_set(True)
    bpy.context.view_layer.objects.active = pieces[0]
    bpy.ops.object.join()
    bpy.context.object.name = name
    if name == 'interior':
        receiver.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(out / (name+'.glb')), use_selection=True,
                              export_yup=True, export_texcoords=True, export_materials='EXPORT')
    pieces.clear()


for side in [-1, 1]:
    block('Limestone', (6.11*side, .06, 2.14), (.78, .48, 4.28), .025)
    block('Satin aluminum', (5.7*side, .15, 1.76), (.075, .58, 3.52), .008)
block('Limestone', (0, .07, 3.91), (11.51, .49, .74), .018)
block('Satin aluminum', (0, .15, 3.51), (11.4, .58, .07))
export('exterior')
# Single-sided receivers. Each face has a dedicated secondary UV island with
# an eight pixel gutter at 512 px. UV0 remains available for surface maps.
faces = [
    ([(-6.35, 0, .025), (6.35, 0, .025), (6.35, 14, .025), (-6.35, 14, .025)], (.02, .02, .57, .63)),
    ([(-6.35, 0, .025), (-6.35, 14, .025), (-6.35, 14, 3.55), (-6.35, 0, 3.55)], (.02, .67, .61, .81)),
    ([(6.35, 14, .025), (6.35, 0, .025), (6.35, 0, 3.55), (6.35, 14, 3.55)], (.02, .84, .61, .98)),
    ([(-6.35, 14, .025), (6.35, 14, .025), (6.35, 14, 3.55), (-6.35, 14, 3.55)], (.63, .67, .98, .8))
]
mesh = bpy.data.meshes.new('Studio receiver')
mesh.from_pydata([v for vs, _ in faces for v in vs], [], [list(range(i*4, i*4+4)) for i in range(4)])
receiver = bpy.data.objects.new('Receiver', mesh)
scene.collection.objects.link(receiver)
mesh.materials.append(materials['Porcelain'])
for layer in ['Surface', 'Bounce']:
    uv = mesh.uv_layers.new(name=layer)
    for i, (_, rect) in enumerate(faces):
        u, v, x, y = rect if layer == 'Bounce' else (0, 0, 1, 1)
        for j, pair in enumerate([(u, v), (x, v), (x, y), (u, y)]):
            uv.data[4*i+j].uv = pair
mesh.uv_layers.active_index = 1
mesh.uv_layers[0].active_render = True
block('Porcelain', (0, 7, 3.63), (12.72, 14, .16))
for i in range(10):
    block('Diffuser', (0, .67+1.39*i, 3.536), (12.46, .064, .025))
for side in [-1, 1]:
    block('Maple', (6*side, 7, .91), (.65, 11, .07), .012)
    for i in range(13):
        block('Graphite', (5.9*side, 2+i*.8, 1.05), (.04, .13, .21))
for x in [-4.22, -1.46, 1.46, 4.22]:
    for y in [3, 6.45, 9.9]:
        block('Maple', (x, y, .82), (1.36, 2.24, .09), .02)
        for end in [-1, 1]:
            block('Maple', (x, y+end*1.045, .405), (1.31, .108, .78), .014)
        for side in [-1, 1]:
            for j in [-1, 0, 1]:
                a, b = x+side*.38, y+j*.65
                block('Satin aluminum', (a, b, .886), (.23, .31, .028), .009)
                block('Screen', (a-side*.095, b, .999), (.018, .306, .207)).rotation_euler.y = -side*.19
block('Maple', (0, 13.58, .51), (10.6, .79, .97), .022)
export('interior')
for x in [-3.3, 3.3]:
    for y in [2, 6.9, 11.7]:
        bpy.ops.object.light_add(type='AREA', location=(x, y, 3.42))
        lamp = bpy.context.object.data
        lamp.energy, lamp.shape, lamp.size, lamp.size_y = 170, 'RECTANGLE', 5.2, 3
bpy.ops.object.camera_add(location=(0, -7.25, 1.65), rotation=(math.pi/2, 0, 0))
scene.camera = bpy.context.object
scene.camera.data.sensor_fit = 'VERTICAL'
scene.camera.data.lens = scene.camera.data.sensor_height / (2*math.tan(math.radians(65/2)))
reference = out/'references'
reference.mkdir(exist_ok=True)
scene.render.filepath = str(reference/'cycles.png')
bpy.ops.render.render(write_still=True)
bpy.ops.object.select_all(action='DESELECT')
receiver.select_set(True)
bpy.context.view_layer.objects.active = receiver
nodes = materials['Porcelain'].node_tree.nodes
target = nodes.new('ShaderNodeTexImage')
target.image = bpy.data.images.new('Diffuse bounce only', width=512, height=512, float_buffer=True)
nodes.active = target
scene.render.bake.margin = 4
scene.cycles.samples = 24
bpy.ops.object.bake(type='DIFFUSE', pass_filter={'INDIRECT'}, uv_layer='Bounce')
target.image.save_render(str(out / 'lightmaps' / 'bounce.png'), scene=scene)
target.image.pack()
scene.render.filepath = '//references/cycles.png'
bpy.ops.wm.save_as_mainfile(filepath=str(out / 'source.blend'), compress=True)
