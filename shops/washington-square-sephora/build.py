"""Rebuild the Washington Square Sephora preview with bpy 4.3 from the repo root.
Threshold is Y=0, positive Y goes into the store. Dimensions in metres.
Only material and fixture observations are used. No photographs are imported.
"""
import json
import math
from pathlib import Path
import subprocess

import bpy


out = Path(__file__).resolve().parent
for directory in ['lightmaps', 'textures', 'references']:
    (out / directory).mkdir(exist_ok=True)
floor = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    'import * as floor from "./shops/washington-square-sephora/floor.js";'
    'console.log(JSON.stringify(floor))'
]))
depth = floor['depth']
entry = floor['halfEntry']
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
scene.render.threads = 2
materials = {}


def material(name, rgb, roughness=.41, glow=0, metal=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    rgba = (*rgb, 1)
    shader.inputs['Base Color'].default_value = rgba
    shader.inputs['Roughness'].default_value = roughness
    shader.inputs['Metallic'].default_value = metal
    if glow:
        shader.inputs['Emission Color'].default_value = rgba
        shader.inputs['Emission Strength'].default_value = glow
    materials[name] = mat


material('Paper', (.91, .90, .87))
material('Receiver', (.84, .83, .79))
material('Ink', (.012, .012, .016), .25)
material('Bezel', (.025, .027, .032), .35)
material('Silver', (.51, .55, .57), .32, metal=.27)
material('Card', (.42, .41, .41), .34)
material('Diffuser', (.98, .97, .99), .48, 1.7)
material('Silk', (.95, .73, .64), .58, .71)
material('LCD', (.18, .48, .58), .17, .52)
material('Rubine', (.68, .018, .048), .33)
# Fast batched construction. Only casework has radiused corners. Fine glass,
# stock, extruded labels and mirrored details are drawn by the web renderer.
vertices, faces, paint = [], [], []
sides = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4),
         (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]


def box(color, x, y, z, w, d, h):
    start = len(vertices)
    for c in [-1, 1]:
        for a, b in [(-1, -1), (1, -1), (1, 1), (-1, 1)]:
            vertices.append((x+a*w/2, y+b*d/2, z+c*h/2))
    for ids in sides:
        faces.append(tuple(start+i for i in ids))
        paint.append(color)


def build(name, bevel=0):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    names = list(dict.fromkeys(paint))
    for color in names:
        mesh.materials.append(materials[color])
    for p, color in zip(mesh.polygons, paint):
        p.material_index = names.index(color)
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    if bevel:
        mod = obj.modifiers.new('Eased joinery', 'BEVEL')
        mod.width, mod.segments = bevel, 2
        mod.harden_normals = True
    vertices.clear()
    faces.clear()
    paint.clear()
    return obj


def export(name, objects):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.export_scene.gltf(filepath=str(out / (name+'.glb')), use_selection=True,
                              export_yup=True, export_apply=True,
                              export_texcoords=True, export_materials='EXPORT')


for sign in [-1, 1]:
    for i in range(13):
        box('Ink' if i % 2 == 0 else 'Paper', sign*7.045, .13, (i+.5)*.294,
            .91, .52, .294)
    box('Ink', sign*entry, .06, 1.91, .071, .235, 3.82)
    box('Ink', sign*(entry+6.61)*.5, .035, .077, 6.61-entry, .13, .154)
box('Ink', 0, .075, 4.347, 15, .54, 1.066)
box('Diffuser', 0, .106, 3.78, 13.18, .045, .025)
export('exterior', [build('Entry', .005)])

# Each face has a disjoint UV1 region in the bake. West wall has a clipped
# end panel because the outside windows are offset from the mall entrance.
islands = [
    ([(-7.42, 0, .036), (7.42, 0, .036), (7.42, depth, .036), (-7.42, depth, .036)],
     (.016, .016, .49, .984)),
    ([(-7.42, 0, .036), (-7.42, depth, .036), (-7.42, depth, 3.81), (-7.42, 0, 3.81)],
     (.522, .016, .758, .984)),
    ([(7.42, depth, .036), (7.42, 0, .036), (7.42, 0, 3.81), (7.42, depth, 3.81)],
     (.79, .016, .954, .812)),
    ([(-7.42, depth, .036), (-3.56, depth, .036), (-3.56, depth, 3.81), (-7.42, depth, 3.81)],
     (.79, .844, .93, .984))
]
mesh = bpy.data.meshes.new('Beauty floor and walls')
mesh.from_pydata([v for vs, _ in islands for v in vs], [],
                 [list(range(i*4, i*4+4)) for i in range(4)])
receiver = bpy.data.objects.new('Receiver', mesh)
scene.collection.objects.link(receiver)
mesh.materials.append(materials['Receiver'])
for layer in ['Surface', 'Bounce']:
    uv = mesh.uv_layers.new(name=layer)
    for i, (_, rect) in enumerate(islands):
        l, b, r, t = rect if layer == 'Bounce' else (0, 0, 1, 1)
        for j, pair in enumerate([(l, b), (r, b), (r, t), (l, t)]):
            uv.data[4*i+j].uv = pair
mesh.uv_layers.active_index = 1
mesh.uv_layers[0].active_render = True

for x, y, w, d, kind in floor['shelving']:
    if kind == 'service':
        box('Paper', x, y, .565, w, d, 1.045)
        box('Ink', x, y, 1.102, w+.05, d+.035, .05)
        box('Silk', x, y, 2.77, 2.62, 1.17, .86)
    elif kind == 'minis':
        box('Ink', x, y, .326, w, d, .57)
        box('Paper', x, y, .611, w-.01, d, .06)
        box('Ink', x, y, .973, w, .215, .695)
        box('Bezel', x, y, 1.274, w, d, .131)
    else:
        box('Ink', x, y, .219, w-.07, d-.06, .35)
        box('Ink', x, y, .93, w, .18, 1.20)
        box('Ink', x, y, 1.43, w, d-.068, .21)
        if kind == 'feature':
            box('Rubine', x, y, 1.77, w-.42, .055, .47)
casework = build('Cabinetry', .014)
# Retail tracks, continuous perimeter wash, ceiling vents, side-wall ribbons,
# narrow shelf lips, shared checkouts and the daylight opening.
box('Paper', 0, depth/2, 3.93, 15, depth, .24)
for x in [-5.9, -3.3, 0, 3.3, 5.9]:
    box('Silver', x, depth/2, 3.696, .041, depth-.62, .055)
    for i in range(15):
        y = 1+i*1.94
        box('Paper', x, y, 3.61, .113, .106, .138)
        box('Diffuser', x, y, 3.536, .104, .104, .015)
for sign in [-1, 1]:
    for y in [2.7, 10, 16.8, 25]:
        box('Card', sign*4.4, y, 3.805, .39, .52, .021)
    box('Diffuser', sign*7.18, depth/2, 3.715, .15, depth-.02, .045)
    for j in range(3):
        box('Ink', sign*7.39, 16.94, 2.431+j*.423, .035, 24.1, .197)
    box('Paper', sign*7.33, 2.44, 2.02, .12, 4.77, 3.78)
    for i in range(10):
        y = 5.95+i*2.41
        box('Ink', sign*7.13, y, .22, .52, 2.405, .39)
        box('Bezel', sign*7.08, y, 1.994, .62, 2.405, .209)
        for j in range(5):
            z = .418+j*.306
            box('Paper', sign*7.042, y, z, .657, 2.3, .041)
            box('Diffuser', sign*6.833, y, z+.039, .045, 2.25, .032)
    for j in range(2):
        x = sign*(.59+1.25*j)
        box('Silver', x, 9.535, 1.206, .148, .113, .202)
        box('Bezel', x, 9.54, 1.365, .48, .083, .338)
        box('LCD', x, 9.494, 1.368, .425, .009, .29)
        box('Paper', x+.24, 9.165, 1.182, .279, .195, .109)
        box('Card', x+.24, 9.131, 1.243, .232, .112, .011)
    box('Silver', sign*.81, 9.4, 3.49, .024, .024, .618)
    for j in range(4):
        box('Paper', 0, 4.4+sign*(.41-.082*j), .668+.122*j, 3.86, .278, .043)
box('Ink', 0, 4.4, 1.342, 3.88, 1.12, .026)
for x, y, w, d, kind in floor['shelving']:
    if kind not in ('service', 'minis'):
        for k in range(4):
            box('Paper', x, y, .411+.238*k, w, d, .03)
        box('Diffuser', x, y, 1.306, w-.04, d-.189, .039)
        for sign in [-1, 1]:
            box('Ink', x+sign*(w/2-.023), y, .852, .043, d, 1.02)
for j in range(6):
    box('Bezel', -3.56+j*2.19, depth, 1.94, .092, .18, 3.87)
box('Bezel', 1.92, depth, 3.51, 11, .18, .59)
box('Bezel', 1.92, depth, .125, 11, .18, .19)
box('Bezel', 1.92, depth, 2.72, 11, .18, .105)
for j in range(6):
    box('Paper' if j % 2 == 0 else 'Ink', -2.37, 28.25, .32+.64*j, .768, .772, .64)
export('interior', [casework, build('Track lighting and millwork'), receiver])
for x in [-4.73, 0, 4.73]:
    for y in [2.2, 6.31, 12, 17, 22, 27]:
        bpy.ops.object.light_add(type='AREA', location=(x, y, 3.39))
        lamp = bpy.context.object.data
        lamp.energy, lamp.shape, lamp.size, lamp.size_y = 158, 'RECTANGLE', 4, 2.75
bpy.ops.object.light_add(type='AREA', location=(1.91, depth+.83, 2.18),
                         rotation=(-math.pi/2, 0, 0))
window = bpy.context.object.data
window.energy, window.shape, window.size, window.size_y = 720, 'RECTANGLE', 10, 3.8
window.color = (.76, .87, 1)
bpy.ops.object.camera_add(location=(.89, 2.26, 1.65),
                          rotation=(math.pi/2, 0, math.atan2(.89, 7.14)))
scene.camera = bpy.context.object
scene.camera.data.sensor_fit = 'VERTICAL'
scene.camera.data.lens = scene.camera.data.sensor_height / (2*math.tan(math.radians(65/2)))
scene.render.filepath = str(out / 'references' / 'cycles.png')
bpy.ops.render.render(write_still=True)
bpy.ops.object.select_all(action='DESELECT')
receiver.select_set(True)
bpy.context.view_layer.objects.active = receiver
nodes = materials['Receiver'].node_tree.nodes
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
