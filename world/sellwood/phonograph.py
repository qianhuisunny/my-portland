"""A 70 cm tabletop phonograph. Local +Z up, front -Y. Run with bpy 4.5."""
from pathlib import Path
import math
import bpy
from mathutils import Vector

out = Path(__file__).resolve().parent
(out / 'references').mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 12
scene.cycles.max_bounces = 3
scene.view_settings.view_transform = 'Standard'
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'


def material(name, color, metal=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (*color, 1)
    bsdf.inputs['Metallic'].default_value = metal
    bsdf.inputs['Roughness'].default_value = .38
    return mat


brass = material('Spun brass', (.79, .37, .08), .39)
walnut = material('Walnut', (.23, .069, .025))
ebony = material('Shellac', (.016, .019, .022))
pieces = []


def finish(mat, bevel=0):
    obj = bpy.context.object
    obj.data.materials.append(mat)
    if bevel:
        mod = obj.modifiers.new('Hand eased edges', 'BEVEL')
        mod.width, mod.segments = bevel, 2
        bpy.ops.object.modifier_apply(modifier=mod.name)
    pieces.append(obj)
    return obj


def disc(x, y, z, r, h, mat):
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=r, depth=h, location=(x, y, z))
    return finish(mat)


def stem(a, b, radius):
    u, v = Vector(a), Vector(b)
    obj = disc(*((u + v) / 2), radius, (u - v).length, brass)
    obj.rotation_euler = (v - u).to_track_quat('Z', 'Y').to_euler()


for x in (-.189, .189):
    for y in (-.129, .129):
        disc(x, y, .018, .021, .036, brass)
for z, w, h, mat in [(.048, .481, .026, walnut), (.069, .45, .018, brass),
                      (.128, .437, .108, walnut), (.194, .473, .025, walnut)]:
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, z))
    bpy.context.object.dimensions = (w, w * .8, h)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    finish(mat, .005)
disc(-.039, 0, .219, .162, .024, brass)
disc(-.039, 0, .236, .155, .01, ebony)
disc(-.039, 0, .243, .045, .004, brass)
disc(-.039, 0, .25, .005, .016, brass)
stem((.17, .13, .2), (.17, .13, .477), .022)
stem((.17, .13, .35), (.069, -.027, .26), .013)
stem((.17, .13, .477), (.148, .08, .49), .025)
# Scalloped flared bell, swept toward the glass.
axis = Vector((-.54, -.78, .35)).normalized()
u = axis.cross(Vector((0, 0, 1))).normalized()
v = axis.cross(u)
verts, faces = [], []
for j in range(11):
    f = j / 10
    for i in range(40):
        a = math.tau * i / 40
        r = .024 + .21 * f**3 * (1 + .061 * math.sin(10 * a))
        verts.append(Vector((.148, .08, .49)) + axis * f * .39 + r * (u * math.cos(a) + v * math.sin(a)))
        k = j * 40 + i
        n = j * 40 + (i + 1) % 40
        if j:
            faces.append((k - 40, n - 40, n, k))
mesh = bpy.data.meshes.new('Bell')
mesh.from_pydata(verts, [], faces)
obj = bpy.data.objects.new('Horn', mesh)
bpy.context.collection.objects.link(obj)
bpy.context.view_layer.objects.active = obj
obj.select_set(True)
obj.modifiers.new('Thickness', 'SOLIDIFY').thickness = .003
bpy.ops.object.modifier_apply(modifier='Thickness')
finish(brass)
bpy.ops.object.select_all(action='DESELECT')
for item in pieces:
    item.select_set(True)
bpy.ops.object.join()
obj.name = 'Phonograph'
# Preserve UV0 and pack all materials together into disjoint UV1 islands.
if not obj.data.uv_layers:
    obj.data.uv_layers.new(name='UVMap')
uv = obj.data.uv_layers.new(name='Light')
obj.data.uv_layers.active = uv
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(island_margin=.004, margin_method='FRACTION')
bpy.ops.object.mode_set(mode='OBJECT')
image = bpy.data.images.new('Warm display lamp', width=512, height=512, float_buffer=True)
for mat in obj.data.materials:
    nodes = mat.node_tree.nodes
    target = nodes.new('ShaderNodeTexImage')
    target.image = image
    nodes.active = target
bpy.ops.object.light_add(type='AREA', location=(0, -.25, 1.23))
lamp = bpy.context.object
lamp.data.energy = 29
lamp.data.size = .49
lamp.data.color = (1, .68, .35)
bpy.ops.object.select_all(action='DESELECT')
obj.select_set(True)
bpy.context.view_layer.objects.active = obj
scene.render.bake.margin = 1
# No duplicated directional sun, environment or albedo in the lamp pass.
bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, uv_layer='Light')
image.save_render(str(out / 'lamp.png'), scene=scene)
image.pack()
bpy.ops.export_scene.gltf(filepath=str(out / 'phonograph.glb'), use_selection=True, export_format='GLB')
bpy.ops.object.camera_add(location=(.7, -1.55, .81))
cam = bpy.context.object
cam.rotation_euler = (Vector((0, 0, .365)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
scene.camera = cam
scene.render.resolution_x = scene.render.resolution_y = 400
scene.render.filepath = str(out / 'references/preview.png')
bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=str(out / 'references/phonograph.blend'), compress=True)
