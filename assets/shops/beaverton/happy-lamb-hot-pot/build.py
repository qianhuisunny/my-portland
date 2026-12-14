"""Happy Lamb · Canyon Place. Blender 4.3 / bpy, SAMPLES=4 by default.
One metre per unit, +x to the right facing the front door, +y into the dining room.
Rebuild the two GLBs, packed source and indirect+direct diffuse UV1 atlas.
"""
from math import ceil, cos, pi, sin, tau
from pathlib import Path
from random import Random
import os

import numpy as np
import bpy
from mathutils import Vector


out = Path(__file__).resolve().parent
rng = Random(3861)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.render.threads_mode = 'FIXED'
scene.render.threads = 3
scene.cycles.samples = int(os.getenv('SAMPLES', '4'))
scene.cycles.max_bounces = 3
scene.cycles.diffuse_bounces = 2
scene.cycles.sample_clamp_indirect = 2.5
scene.view_settings.view_transform = 'Standard'
scene.world = bpy.data.worlds.new('Lunch')
scene.world.color = (.28, .36, .48)

# Use a small number of vertex-coloured batches for all fixtures.
ink, coal, nickel, glass = '1f292f', '424449', 'c1c9c7', 'bde8ea'
nut, cedar, oak, maple = '683e31', '935539', 'b47446', 'e4a569'
tile, ivory, gold, brass = '386b66', 'fff2cf', 'ffbc69', 'd59751'
red, rose, green, jade = 'bf413a', 'eb7a71', '287357', '9fbf69'
white_light = 'ffebad'
glow = {white_light, 'ffcb67', 'fa3828'}
bone, chili, meat, fat = 'f7dba0', 'c23216', 'e35860', 'ffe3da'
groups = {}
piece = 'front'


def face(color, points):
    kind = 'lamp' if color in glow else 'steel' if color == nickel else 'paint'
    if color == glass:
        kind = 'glass'
    verts, polygons, colors = groups.setdefault((piece, kind), ([], [], []))
    polygons.append(tuple(range(len(verts), len(verts) + len(points))))
    verts.extend(points)
    colors.extend([color] * len(points))


def box(m, x, y, z, w, d, h, a=0):
    c, s = cos(a), sin(a)
    verts = [(x + u*c - v*s, y + v*c + u*s, z + t) for t in (-h/2, h/2)
             for u, v in [(-w/2, -d/2), (w/2, -d/2), (w/2, d/2), (-w/2, d/2)]]
    for f in [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5),
              (2, 3, 7, 6), (3, 0, 4, 7)]:
        face(m, [verts[j] for j in f])


def rod(m, p, q, r, end=None, n=8):
    axis = Vector(q) - Vector(p)
    u = axis.orthogonal().normalized()
    v = axis.cross(u).normalized()
    a, b = [[tuple(Vector(o) + (u*cos(i*tau/n) + v*sin(i*tau/n))*radius)
             for i in range(n)] for o, radius in [(p, r), (q, end or r)]]
    face(m, a[::-1])
    face(m, b)
    for i in range(n):
        face(m, [a[i-1], a[i], b[i], b[i-1]])


def cyl(m, x, y, z, r, h, end=None, n=10):
    rod(m, (x, y, z), (x, y, z+h), r, end, n)


def area(x, y, z, power, size, color=(1, .61, .34), target=None):
    light = bpy.data.lights.new('Pendant', 'AREA')
    light.energy, light.size, light.color = power, size, color
    ob = bpy.data.objects.new(light.name, light)
    scene.collection.objects.link(ob)
    ob.location = (x, y, z)
    if target:
        ob.rotation_euler = (Vector(target) - ob.location).to_track_quat('-Z', 'Y').to_euler()


def lantern(x, y, z, scale=1):
    # Scalloped paper lantern, raised ribs, gilt end caps and silk tassel.
    cyl(ink, x, y, z+.211*scale, .009, 3.175-z-.211*scale, n=6)
    for j in range(8):
        r = .128 + .092*sin(j*pi/8)
        t = .128 + .092*sin((j+1)*pi/8)
        a = z+(j-4)*.051*scale
        cyl('fa3828', x, y, a, r*scale, .051*scale, t*scale, 12)
        if j % 2 == 1:
            cyl(red, x, y, a, (r+.004)*scale, .009*scale, n=12)
    for side in [-1, 1]:
        cyl(nut, x, y, z+(side*.212-.031)*scale, .124*scale, .062*scale)
        cyl(gold, x, y, z+(side*.204-.011)*scale, .133*scale, .022*scale)
    cyl(brass, x, y, z-.302*scale, .016*scale, .083*scale)
    cyl(red, x, y, z-.396*scale, .033*scale, .125*scale, .012*scale)


# Keep six lanterns under the map's colonnade, shifted outward to clear
# the web sign. Retain the sage panels and walnut slats at the windows.
box(tile, 0, .041, 2.79, 15.41, .198, .82)
box(ink, 0, -.086, 3.144, 15.41, .115, .071)
box(brass, 0, -.11, 2.41, 15.41, .062, .038)
box(brass, 0, -.015, .006, 1.9, .235, .012)
box(ink, 0, .704, .008, 1.837, 1.143, .016)
for side in (-1, 1):
    x = side*4.35
    box(nut, x, .007, .144, 6.7, .203, .29)
    box('628d82', x, .013, .529, 6.7, .125, .514)
    box(ink, x, .015, .822, 6.7, .156, .074)
    box(brass, x, -.089, .856, 6.7, .027, .019)
    box(glass, x, .014, 1.602, 6.7, .014, 1.551)
    box(ink, side*1.026, .016, 1.188, .152, .244, 2.376)
    box(brass, side*1.08, -.104, 1.198, .019, .011, 2.353)
    box(nut, side*7.618, .029, 1.307, .155, .21, 2.58)
    for j in range(1, 6):
        box(ink, side*(.97+1.107*j), .01, 1.608, .053, .114, 1.553)
    for j in range(10):
        box('80462c', side*(5.224+j*.212), -.106, 1.612, .064, .107, 2.654)
    # Both door leaves are held open against the side lights.
    for u in (1.135, 1.961):
        box(ink, side*u, .177, 1.178, .065, .095, 2.361)
    for z in (.085, 1.069, 2.317):
        box(ink, side*1.548, .177, z, .852, .096, .094)
    box(glass, side*1.548, .18, 1.174, .776, .015, 2.235)
    cyl(brass, side*1.821, .294, .836, .019, .626)
    for z in (.862, 1.428):
        rod(brass, (side*1.821, .182, z), (side*1.821, .298, z), .013)
    for u in [3.08, 4.86, 6.58]:
        lantern(side*u, -1.26, 2.581, 1.31)
# The large window reveals a free central aisle and the sauce station.
piece = 'room'
box('d3b791', 0, 5.0, -.061, 15.3, 10.0, .122)
box(ivory, 0, 5.0, 3.133, 15.3, 10.0, .119)
box('e9d5ad', 0, 10.061, 1.545, 15.305, .122, 3.09)
for side in (-1, 1):
    box('deb282', side*7.65, 5.0, 1.545, .103, 10.0, 3.09)
    box(nut, side*2.86, 9.537, .469, 4.687, .769, .938)
    box(ivory, side*2.86, 9.53, .973, 4.754, .84, .069)

piece = 'detail'
for j in range(-8, 9):
    box('987c63', j*.85, 5.0, .0008, .009, 10.0, .001)
for j in range(1, 12):
    box('987c63', 0, j*.85, .0008, 15.279, .009, .001)
for side in (-1, 1):
    box(nut, side*7.555, 5.0, .49, .117, 10.0, .98)
    box(brass, side*7.481, 5.0, .991, .047, 10.0, .039)
    box(nut, side*3.723, 5.0, 2.96, .158, 9.968, .228)
    for j in range(5):
        y = 1.036 + 1.976*j
        box(nut, side*7.431, y-.943, 1.496, .118, .108, 2.992)
        # Horizontal shades, alternating warm light and rows of walnut ribs.
        box('f6d7a3', side*7.526, y, 1.93, .111, 1.743, 1.578)
        for z in [1.224, 1.466, 2.378, 2.633]:
            box(cedar, side*7.438, y, z, .076, 1.789, .04)
        for i in (-1, 1):
            box(cedar, side*7.435, y+i*.471, 1.931, .087, .051, 1.584)
        lantern(side*7.061, y, 2.128, .858)
    for i in range(15):
        box(tile, side*(.707+i*.307), 9.14, .485, .177, .039, .888)
    box(white_light, side*2.864, 9.129, .902, 4.662, .023, .025)
    box(nut, side*3.994, 9.742, 1.833, 2.092, .402, .082)
    for i in range(8):
        x = side*(2.089+.375*i)
        cyl(nickel, x, 9.511, 1.009, .131, .085, .165, 12)
        cyl([green, red, nut, gold][i%4], x, 9.511, 1.095, .151, .005, n=12)
        rod(brass, (x, 9.476, 1.093), (x+.104, 9.533, 1.224), .007)
        if i > 1:
            cyl(nut, x, 9.732, 1.878, .077, .197)
            cyl(tile, x, 9.732, 2.073, .079, .068, .039)
            cyl(brass, x, 9.732, 2.142, .046, .038)
    for i in range(3):
        for j in range(4):
            cyl(ivory, side*(.802+.373*i), 9.47, 1.011+.04*j, .087, .072, .126)
# Round setting sun and a layered cut-paper mountain frieze.
box(tile, 0, 9.921, 1.997, 5.277, .117, 1.945)
rod('ffcb67', (0, 9.827, 2.117), (0, 9.852, 2.117), .628, n=40)
for j, m in enumerate(['8baca0', '408377', '17514e']):
    y = 9.798-.027*j
    strip = [(-2.607+i*.2895, y, 1.978-j*.273+.263*sin(i*1.217+j*.87)
              +rng.uniform(-.106,.128)) for i in range(19)]
    for a, b in zip(strip, strip[1:]):
        face(m, [(a[0], y, 1.066), (b[0], y, 1.066), b, a])
for z in [1.055, 2.95]:
    box(brass, 0, 9.709, z, 5.289, .043, .041)
for y in [1.401, 5.116, 8.361]:
    box(nut, 0, y, 3.001, 15.192, .16, .145)
    area(0, y, 2.781, 82, 1.619, (1, .83, .61))
    for x in [-5.5, -2.07, 2.07, 5.5]:
        box(white_light, x, y, 2.913, 2.334, .088, .025)


def pot(x, y, hero=False):
    # Split stock and chilli oil at the same .92 m height. Strip vertices
    # match the curved metal baffle, keeping the two liquids coplanar.
    n = 32 if hero else 16
    cyl(ink, x, y, .75, .302, .026, n=n)
    cyl(nickel, x, y, .776, .207, .126, .262, n=n)
    cyl(coal, x, y, .904, .255, .014, n=n)
    radius = .259
    prev = None
    for i in range(n+1):
        angle = pi*i/n
        u, v = x-radius*cos(angle), radius*sin(angle)
        seam = y+.087*sin(2*angle)
        if prev:
            a, b, c = prev
            face(bone, [(a, y-b, .92), (u, y-v, .92), (u, seam, .92), (a, c, .92)])
            face(chili, [(a, c, .92), (u, seam, .92), (u, y+v, .92), (a, y+b, .92)])
            face(nickel, [(a, c-.005, .929), (u, seam-.005, .929),
                          (u, seam+.005, .929), (a, c+.005, .929)])
            for s in (-1, 1):
                face(nickel, [(a, y+b*s, .9), (u, y+v*s, .9), (u, y+v*s, .938), (a, y+b*s, .938)])
                face(nickel, [(a, y+b*s, .938), (u, y+v*s, .938),
                              (x+(u-x)*1.036, y+1.036*v*s, .938), (x+(a-x)*1.036, y+1.036*b*s, .938)])
        prev = (u, v, seam)
    for s in [-1, 1]:
        for i in [-1, 1]:
            rod(nickel, (x+.242*s, y+.067*i, .897), (x+.311*s, y+.067*i, .917), .011, n=5)
        rod(nut, (x+.311*s, y-.072, .917), (x+.311*s, y+.072, .917), .015, n=6)
    for j in range(28 if hero else 11):
        a = 2.4*j
        length = .104+.021*(j%6)
        u, v = x+length*cos(a), y+length*sin(a)
        if j % 4 == 0:
            rod(green, (u-.013, v, .926), (u+.015, v-.023, .926), .009, n=5)
        elif j % 4 == 1:
            cyl(red, u, v, .922, .014, .013, .007, 6)
        elif j % 4 == 2:
            box(ivory, u, v, .924, .033, .029, .019, a)
        else:
            cyl('8b4a29', u, v, .921, .027, .023, .012, 7)
            if hero:
                for t in [-1, 1]:
                    box(bone, u, v, .944, .023, .003, .002, .8*t)


def lamb(x, y, hero):
    # A rolled slice shows alternating lean meat and fat at the open ends.
    box(tile, x, y, .768, .432, .292, .036)
    box(ivory, x, y, .787, .372, .261, .008)
    for j in range(9):
        a = x-.149+.074*(j%5) + (.037 if j>=5 else 0)
        z = .833 if j < 5 else .898
        rod(meat, (a, y-.106, z), (a, y+.106, z), .038, n=9)
        if hero:
            for i in (-1, 1):
                rod(fat, (a, y+.105*i, z), (a, y+.11*i, z), .031, n=9)
                rod(meat, (a, y+.11*i, z), (a, y+.112*i, z), .023, n=8)
                rod(fat, (a, y+.112*i, z), (a, y+.113*i, z), .012, n=7)
                rod(meat, (a, y+.113*i, z), (a, y+.114*i, z), .007, n=6)
            for i in range(3):
                box(fat, a, y-.078+i*.071, z+.035, .022, .051, .004, rng.uniform(-.28,.28))


def greens(x, y, hero):
    cyl(ivory, x, y, .753, .128, .041, .17, 12)
    for j in range(10 if hero else 6):
        a = j*2.4
        u, v = cos(a), sin(a)
        # Bok choy stalk and folded leaf.
        rod('e2dfab', (x+.012*u, y+.014*v, .79), (x+.111*u, y+.111*v, .892), .024, .016, 6)
        for s in (-1, 1):
            face(green if j%2 else jade, [(x+.055*u, y+.055*v, .855),
                                          (x+.119*u+.051*v*s, y+.119*v-.051*u*s, .881),
                                          (x+.176*u, y+.176*v, .933),
                                          (x+.113*u, y+.113*v, .925)])
    if hero:
        for j in range(9):
            a = x-.049+.011*j
            b = y+rng.uniform(-.036,.035)
            z = .937+rng.uniform(-.01,.044)
            cyl(ivory, a, b, .795, .006, z-.791, n=5)
            cyl('cdab78', a, b, z, .015, .014, .007, 6)


def dining(x, y, inner, hero=False):
    cyl(nut, x, y, 0, .376, .059, n=14)
    cyl(tile, x, y, .059, .214, .612, .184)
    cyl(cedar, x, y, .662, .768, .068, n=32)
    cyl(brass, x, y, .725, .777, .014, n=32)
    cyl('ddb98c', x, y, .736, .767, .014, n=32)
    pot(x, y, hero)
    lamb(x, y-.474, hero)
    greens(x, y+.48, hero)
    for j in range(4):
        a = pi/4+j*pi/2
        c, s = cos(a), sin(a)
        # Keep the centre aisle clear, including the tasting position.
        if not inner or x*c > 0:
            u, v = x+c*.989, y+s*.989
            box(nut, u, v, .216, .296, .303, .432, a)
            box(tile, u, v, .449, .427, .421, .077, a)
            box(cedar, u+c*.189, v+s*.189, .64, .062, .414, .493, a)
            box('4b8278', u+c*.154, v+s*.154, .765, .022, .359, .184, a)
        u, v = x+c*.597, y+s*.597
        cyl(ivory, u, v, .75, .054, .062, .096)
        cyl(tile, u, v, .814, .091, .006)
        cyl(nut, u, v, .82, .074, .004)
        for d in [.134, .154]:
            box(nut, u+s*d, v-c*d, .759, .225, .008, .01, a)
        cyl(brass, u-s*.143, v+c*.143, .75, .038, .092, .042, 7)
    cyl(ink, x, y, 2.312, .011, .785, n=6)
    cyl(brass, x, y, 2.253, .049, .111)
    cyl(tile, x, y, 2.178, .219, .132, .064, 14)
    cyl(white_light, x, y, 2.165, .201, .013, n=14)
    area(x, y, 2.136, 63, .516, (1, .754, .483))


for side in (-1, 1):
    for y in (3.55, 6.704):
        dining(side*2.04, y, True, side == -1 and y == 3.55)
    for y in (2.09, 4.823, 7.536):
        dining(side*5.526, y, False)
    area(side*4.062, .23, 2.291, 179, 3.183, (.97, .927, .852), (side*4.09, 4.28, .639))
    area(side*2.97, 9.443, 2.691, 65, 1.51, (1, .727, .438))

# Batch by material. Bake diffuse illuminance only into non-overlapping UV1
# charts padded by four pixels on each side, independent of the metre UVs.
size = 512
parts, patches, mats = {}, [], {}
linear = {}
for (part, kind), (verts, faces, colors) in groups.items():
    mesh = bpy.data.meshes.new(part + '_' + kind)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(mesh.name, mesh)
    scene.collection.objects.link(obj)
    obj.hide_render = kind == 'glass'
    parts.setdefault(part, []).append(obj)
    for color in set(colors):
        linear[color] = tuple((i/255)**2.2 for i in bytes.fromhex(color)) + (1,)
    attribute = mesh.color_attributes.new('Paint', 'BYTE_COLOR', 'POINT')
    attribute.data.foreach_set('color', [v for c in colors for v in linear[c]])
    if kind not in mats:
        mat = bpy.data.materials.new(kind)
        mat.use_nodes = True
        nodes = mat.node_tree.nodes
        shader = nodes.get('Principled BSDF')
        shader.inputs['Roughness'].default_value = .34 if kind == 'steel' else .62
        shader.inputs['Base Color'].default_value = (1, 1, 1, 1)
        paint = nodes.new('ShaderNodeVertexColor')
        paint.layer_name = 'Paint'
        mat.node_tree.links.new(paint.outputs['Color'], shader.inputs['Base Color'])
        mats[kind] = mat
    mesh.materials.append(mats[kind])
    if part == 'room':
        mesh.uv_layers.new(name='Metres')
        mesh.uv_layers.new(name='Irradiance')
        for f in mesh.polygons:
            p, q, r, s = (Vector(verts[i]) for i in f.vertices)
            w, h = (q-p).length, (s-p).length
            pts = [(0, 0), (w, 0), (w, h), (0, h)]
            if h > w:
                w, h = h, w
                pts = [(v, h-u) for u, v in pts]
            patches.append((mesh, list(f.loop_indices), pts, w, h))
        mesh.uv_layers.active_index = 1

patches.sort(key=lambda p: -p[-1])
for density in range(30, 5, -1):
    x = y = row = 0
    coords = []
    for mesh, ids, pts, w, h in patches:
        W, H = ceil(density*w)+9, ceil(density*h)+9
        if x+W > size:
            x, y, row = 0, y+row, 0
        coords.append((x+4.5, y+4.5))
        x += W
        row = max(row, H)
    if y+row <= size:
        break
else:
    raise ValueError('Need a larger lightmap')
print('Irradiance:', density, 'texels per metre', flush=True)
for (mesh, ids, pts, w, h), (x, y) in zip(patches, coords):
    for i, (u, v) in zip(ids, pts):
        mesh.uv_layers[0].data[i].uv = (u, v)
        mesh.uv_layers[1].data[i].uv = ((x+u*density)/size, (y+v*density)/size)


def select(names):
    bpy.ops.object.select_all(action='DESELECT')
    for name in names:
        for obj in parts[name]:
            obj.select_set(True)
    bpy.context.view_layer.objects.active = parts[names[0]][0]


def export():
    for obj in parts['room']:
        obj.data.uv_layers.active_index = 0
        obj.data.uv_layers[0].active_render = True
    for filename, names in [('exterior', ['front']), ('interior', ['room', 'detail'])]:
        select(names)
        bpy.ops.export_scene.gltf(filepath=str(out/(filename+'.glb')), export_format='GLB',
                                  use_selection=True, export_yup=True, export_texcoords=True,
                                  export_cameras=False, export_animations=False, export_lights=False)


export()
image = bpy.data.images.new('Daylight', width=size, height=size, float_buffer=True)
nodes = mats['paint'].node_tree.nodes
tex = nodes.new('ShaderNodeTexImage')
tex.image = image
nodes.active = tex
select(['room'])
for obj in parts['room']:
    obj.data.uv_layers.active_index = 1
scene.render.bake.margin = 4
scene.render.bake.margin_type = 'EXTEND'
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'
scene.view_settings.exposure = -.65
(out/'lightmaps').mkdir(exist_ok=True)
bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, uv_layer='Irradiance')
# Filter only inside the reserved 4 px of padding for each UV island.
pixels = np.empty(size*size*4, dtype=np.float32)
image.pixels.foreach_get(pixels)
rgb = pixels.reshape(size, size, 4)[:, :, :3]
for axis in (0, 1):
    rgb[:] = sum(np.roll(rgb, i-2, axis) * w for i, w in enumerate([1, 4, 6, 4, 1])) / 16
image.pixels.foreach_set(pixels)
image.update()
image.save_render(str(out/'lightmaps'/'daylight.png'), scene=scene)
image.pack()
scene.view_settings.exposure = 0
for obj in parts['room']:
    obj.data.uv_layers.active_index = 0
    obj.data.uv_layers[0].active_render = True
scene.render.use_file_extension = True
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'source.blend'), compress=True)
print('Happy Lamb assets complete', flush=True)
