"""Yuzu · SW 117th Avenue. Blender 4.3 / bpy, SAMPLES=12 by default.
One metre per unit, +x to the right facing the doorway, +y into the restaurant.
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
rng = Random(4130)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.render.threads_mode = 'FIXED'
scene.render.threads = 3
scene.cycles.samples = int(os.getenv('SAMPLES', '12'))
scene.cycles.max_bounces = 3
scene.cycles.diffuse_bounces = 2
scene.cycles.sample_clamp_indirect = 2.5
scene.view_settings.view_transform = 'Standard'
scene.world = bpy.data.worlds.new('Evening')
scene.world.color = (.23, .27, .36)

# Use a small number of vertex-coloured batches for all fixtures.
ink, coal, nickel, glass = '1e1b1e', '424449', 'c1c9c7', 'bde8ea'
nut, cedar, oak, maple = '583425', '78452f', 'b47446', 'e4a569'
tile, ivory, gold, brass = '386b66', 'fff2cf', 'ffbc69', 'd59751'
red, rose, green, jade = 'bf413a', 'eb7a71', '287357', '9fbf69'
white_light = 'ffebad'
glow = {white_light, 'ffcb67', 'c0fff7'}
indigo, paper, rice, peach = '213044', 'e6cc9c', 'f4eedb', 'fa9765'
boards = ['452d24', '51332a', '57342a', '493328']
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


def lantern(x, y, z, k=1, outside=False):
    # Washi diffuser, thread ribs and two lacquered collars.
    cyl(ink, x, y, z+.259*k, .009, (2.622 if outside else 2.943)-z-.259*k, n=6)
    for i in range(6):
        a = z+(i-3)*.084*k
        r, t = [.121+.079*sin(j*pi/6) for j in (i, i+1)]
        cyl('ffcb67' if outside else white_light, x, y, a, r*k, .084*k, t*k, 12)
        cyl(brass, x, y, a, (r+.003)*k, .007*k, n=12)
    for s in [-1, 1]:
        cyl(ink, x, y, z+(s*.258-.026)*k, .124*k, .052*k)
        cyl(brass, x, y, z+(s*.243-.005)*k, .132*k, .01*k)


def leaf(x, y, z, length, a, m):
    for s in [-1, 1]:
        face(m, [(x, y, z),
                 (x+length*(.52*cos(a)-.144*s*sin(a)), y+length*(.52*sin(a)+.144*s*cos(a)), z+.12*length),
                 (x+length*cos(a), y+length*sin(a), z-.165*length),
                 (x+.47*length*cos(a), y+.47*length*sin(a), z+.175*length)])


# Street elevation. Leave clear space on the lintel for the WebGL sign.
box(ink, 0, .039, 2.687, 8.73, .22, .666)
box(cedar, 0, -.072, 2.367, 8.73, .109, .047)
box(nickel, 0, -.007, .006, 1.68, .207, .012)
box(ink, 0, .52, .004, 1.679, .838, .008)
for side in [-1, 1]:
    x = side*2.64
    box(ink, x, .062, .332, 3.448, .208, .669)
    box(ink, x, .069, 2.223, 3.448, .166, .29)
    box(glass, x, .067, 1.391, 3.373, .013, 1.506)
    for i in range(25):
        u = side*(.98+i*.136)
        box(rng.choice(boards), u, -.074, .351, .122, .083, .631)
        if i < 3 or i > 17:
            box(nut, u, -.053, 1.516, .052, .105, 1.821)
    for u in [.938, 2.187, 3.26, 4.272]:
        box(ink, side*u, .013, 1.183, .143, .227, 2.366)
    for z in [.11, .676, 1.894, 2.074]:
        box(ink, x, -.01, z, 3.449, .221, .069)
    for z in [1.218, 1.25]:
        box(paper, x, .039, z, 3.436, .013, .013)
    box(cedar, side*.871, 0, 1.181, .062, .286, 2.361)
    # Eaves are restricted to the window bays, clear of the sign.
    box(ink, side*2.946, -.239, 2.71, 2.807, .603, .124)
    for j in range(17):
        box(coal, side*(1.642+.163*j), -.236, 2.789, .105, .615, .057)
    box(brass, side*2.944, -.539, 2.653, 2.81, .036, .024)
    lantern(side*1.992, -.332, 2.025, 1.258, True)
    lantern(side*3.814, -.332, 2.055, .931, True)
    # Bamboo planters mark either end without narrowing the path.
    box(nut, side*3.67, -.257, .206, 1.091, .402, .432)
    box(cedar, side*3.67, -.257, .422, 1.123, .427, .053)
    box(ink, side*3.67, -.257, .45, 1.03, .346, .01)
    for j in range(6):
        u, y = side*(3.231+.175*j), -.26+rng.uniform(-.085,.085)
        h = rng.uniform(.492, .958)
        cyl('8c944b', u, y, .45, .013, h, n=5)
        for i in range(5):
            leaf(u, y, .453+h*(.42+.136*i), .198, i*2.42+j, jade if i%2 else green)
            cyl(gold, u, y, .442+h*(.42+.136*i), .017, .009, n=5)

# Four individually folded noren curtains and a stylized citrus crest.
rod(nut, (-.973, -.163, 2.349), (.973, -.163, 2.349), .017)
for j in range(4):
    x = (j-1.5)*.418
    for i in range(9):
        points = []
        for k in [i, i+1]:
            t = k/9
            points.append((x+.393*(t-.5), -.168+.02*sin(t*tau), 2.029+.01*cos(t*tau)))
        a, b = points
        face(indigo, [a, b, (*b[:2], 2.342), (*a[:2], 2.342)])
    for dx in [-.152, .152]:
        box(indigo, x+dx, -.167, 2.339, .066, .047, .063)
    rod(ivory, (x, -.195, 2.174), (x, -.198, 2.174), .09, n=20)
    rod(brass, (x, -.199, 2.174), (x, -.201, 2.174), .077, n=20)
    for a in [0, pi/3, 2*pi/3]:
        u, v = cos(a)*.077, sin(a)*.077
        rod(ivory, (x-u, -.204, 2.174-v), (x+u, -.204, 2.174+v), .0039, n=5)
    face(jade, [(x, -.205, 2.266), (x+.041, -.205, 2.302),
                (x+.092, -.205, 2.295), (x+.054, -.205, 2.259)])

piece = 'room'
box('a7734f', 0, 5.75, -.064, 8.625, 11.5, .128)
box('815943', 0, 5.75, 3.006, 8.625, 11.5, .127)
box('d5b784', 0, 11.447, 1.476, 8.63, .124, 2.952)
for side in [-1, 1]:
    box('d8af77', side*4.303, 5.75, 1.478, .124, 11.5, 2.956)
    box(cedar, side*3.034, 9.471, .49, 2.372, .519, .978)
    for y in [3.66, 5.79, 7.92]:
        box('cf8953', side*2.43, y, .716, 1.4, .83, .068)
box('e3a668', 0, 9.42, .902, 3.05, .72, .076)
box('814531', 0, 9.417, .432, 2.957, .57, .864)

piece = 'detail'
for j in range(-15, 16):
    box(nut, j*.274, 5.747, .0005, .006, 11.494, .001)
    for i in range(3):
        box(nut, j*.274+.137, .441+3.519*i+(j%3)*1.079, .0005, .27, .006, .001)
for y in [1.26, 2.557, 4.725, 6.856, 8.985, 10.899]:
    box(nut, 0, y, 2.866, 8.508, .152, .171)
for x in [-3.42, -1.441, 1.441, 3.42]:
    box(nut, x, 5.712, 2.882, .126, 11.406, .146)


def bottle(x, y, z, i):
    m = ['204a40', 'ac5c23', '162f46', '603f26', '658565'][i%5]
    h = .128+.022*(i%4)
    cyl(m, x, y, z, .057, h, n=7)
    cyl(m, x, y, z+h, .057, .06, .023, 7)
    cyl(m, x, y, z+h+.06, .023, .083, n=7)
    cyl([ivory, 'ebca9f', red, 'c8ceb2'][i%4], x, y, z+.035, .058, .104, n=7)
    cyl([red, brass, ivory][i%3], x, y, z+h+.137, .026, .036, n=7)


# Stroke lists for the little wall tags. All coordinates are in a 1x1 grid.
glyph = {
    '川': [[(.26,.85),(.24,.37),(.13,.1)],[(.5,.83),(.5,.24)],[(.815,.9),(.815,.09)]],
    '山': [[(.17,.69),(.17,.18),(.85,.18),(.85,.69)],[(.5,.928),(.5,.19)]],
    '大': [[(.09,.634),(.918,.634)],[(.49,.903),(.471,.498),(.342,.278),(.088,.098)],
          [(.494,.624),(.662,.294),(.91,.112)]],
    '小': [[(.497,.919),(.497,.112),(.357,.163)],[(.241,.642),(.073,.3)],[(.725,.621),(.923,.329)]],
    '月': [[(.1,.095),(.227,.298),(.227,.864),(.784,.864),(.784,.103),(.619,.163)],
          [(.243,.625),(.749,.625)],[(.243,.389),(.749,.389)]],
    '日': [[(.21,.891),(.791,.891),(.791,.11),(.21,.11),(.21,.891)],[(.21,.51),(.771,.51)]],
    '本': [[(.041,.721),(.96,.721)],[(.504,.917),(.504,.071)],[(.088,.238),(.491,.695),(.928,.233)],
          [(.283,.278),(.737,.278)]],
    '木': [[(.041,.687),(.96,.687)],[(.504,.927),(.504,.071)],[(.054,.131),(.487,.667),(.944,.119)]],
}


def tag(s, y, word, i):
    x = s*4.159
    box(ivory if i%3 else maple, x, y, 2.084, .059, .23, .708)
    box(red, s*4.126, y-s*.052, 1.811, .012, .074, .06)
    for j, letter in enumerate(word):
        for stroke in glyph[letter]:
            pts = [(s*4.118, y-s*(u-.5)*.202, 2.141-.219*j+v*.208) for u, v in stroke]
            for p, q in zip(pts, pts[1:]):
                rod(ink, p, q, .009, n=4)


for side in [-1, 1]:
    box(nut, side*4.163, 5.742, .546, .161, 11.459, 1.092)
    box(cedar, side*4.09, 5.742, 1.07, .208, 11.459, .086)
    for j in range(40):
        box(cedar, side*4.066, .198+.281*j, .556, .041, .144, .912)
    for j, y in enumerate([1.481, 3.66, 5.79, 7.92]):
        box(nut, side*4.119, y-1.053, 1.469, .173, .121, 2.944)
        box(oak, side*4.048, y, 1.221, .311, 1.914, .074)
        box(white_light, side*4.005, y, 1.656, .03, 1.851, .025)
        box(nut, side*4.041, y, 1.707, .312, 1.94, .069)
        for i in range(7):
            bottle(side*4.061, y+(i-3)*.243, 1.261, j+i)
        for i, text in enumerate(['山川', '日本', '小山', '山月', '大山']):
            tag(side, y+(i-2)*.314, text, i+j)
        box(cedar, side*4.112, y, 2.494, .235, 1.888, .096)
    area(side*2.491, .306, 1.91, 97, 2.14, (1, .808, .666), (side*2.604, 2.772, .51))
    for y in [1.269, 4.726, 6.857, 8.985]:
        lantern(side*1.414, y, 2.276, .799)


def set_table(x, y, j):
    for side in [-1, 1]:
        box(nut, x+side*.487, y, .345, .138, .488, .687)
        box(nut, x, y+side*.407, .68, 1.412, .063, .099)
        for seat in [-1, 1]:
            u, v = x+.34*seat, y+.73*side
            box(cedar, u, v, .372, .443, .404, .066)
            box(indigo if j%2 else tile, u, v, .433, .435, .407, .054)
            for dx in [-.174, .174]:
                box(nut, u+dx, v-side*.157, .185, .053, .051, .37)
                box(nut, u+dx, v+side*.172, .417, .053, .056, .834)
            box(cedar, u, v+side*.173, .779, .439, .039, .113)
            # Recessed lacquer bowls toward the centre leave the rim clear.
            u, v = x+.337*seat, y+.187*side
            k = int(j+seat+2*side)
            box(nut, u, v, .757, .393, .255, .014)
            cyl(indigo if k%2 else red, u, v, .764, .051, .069, .107, 12)
            cyl(ink, u, v, .834, .099, .004, n=12)
            cyl(rice if k%2 else 'bf7137', u, v, .838, .093, .015, .079)
            for i in range(4):
                a = i*2.4
                box([green, peach, ivory, '7d3925'][i], u+.053*cos(a), v+.05*sin(a),
                    .859, .039, .026, .014, a)
            cyl(ivory, u+.227*seat, v-.043*side, .75, .042, .084, .044)
            cyl('6c5a2f', u+.227*seat, v-.043*side, .835, .038, .003)
            for i in [-1, 1]:
                box(maple, u, v+side*(.119+i*.009), .769, .238, .006, .006)
    # A small shared nigiri plate down the middle.
    box(ivory, x, y, .761, .176, .393, .022)
    for i in range(4):
        box(rice, x, y+(i-1.5)*.085, .791, .091, .048, .038)
        box(peach if i%2 else 'd45044', x, y+(i-1.5)*.085, .817, .118, .052, .014)
    cyl(nut, x+.608, y, .75, .049, .094, .028)
    cyl(red, x+.608, y, .845, .04, .019)
    lantern(x, y, 2.282, 1.078)
    area(x, y, 1.971, 39, .59, (1, .69, .369))


for side in [-1, 1]:
    for j, y in enumerate([3.66, 5.79, 7.92]):
        set_table(side*2.43, y, j+side)
for y in [1.859, 4.013, 6.247, 8.022]:
    area(0, y, 2.689, 41, 1.278, (1, .684, .444))

# Open kitchen. Keep the middle 1.4 m of the pass clear for the actor and
# order bowl. The back line starts at 10.66, leaving a working aisle.
for j in range(24):
    box(cedar, -1.394+.121*j, 9.112, .438, .061, .048, .85)
box(brass, 0, 9.059, .878, 3.052, .012, .016)
box(white_light, 0, 9.093, .845, 2.944, .019, .012)
box(nut, 0, 11.029, .453, 8.446, .694, .911)
box(nickel, 0, 11.022, .939, 8.459, .715, .063)
for side in [-1, 1]:
    for j in range(6):
        x = side*(2.047+j*.38)
        box(tile, x, 9.17, .475, .343, .104, .786)
        box(brass, x, 9.1, .756, .117, .054, .026)
        if j < 4:
            for i in range(4):
                cyl(ivory if j%2 else indigo, x, 9.453, .987+.044*i, .081, .074, .13)
    for i in range(4):
        u = side*(.86+i*.169)
        if i < 2:
            for j in range(3):
                cyl(tile, u, 9.412, .941+.032*j, .047, .047, .073)
        else:
            bottle(u, 9.389, .942, i)
    for i in range(2):
        z = 1.564+.532*i
        box(nut, side*2.909, 11.165, z, 2.34, .406, .068)
        box(white_light, side*2.909, 10.991, z-.043, 2.244, .041, .017)
        for j in range(8):
            u = side*(1.987+j*.272)
            if i:
                box(ink, u, 11.154, z+.219, .184, .196, .371)
                box(ivory if j%2 else red, u, 11.049, z+.228, .154, .013, .173)
                box(brass, u, 11.15, z+.407, .185, .2, .031)
            else:
                bottle(u, 11.117, z+.037, j)
    for i in range(3):
        x = side*(.512+.391*i)
        cyl(ink, x, 10.969, .971, .173, .049, n=14)
        cyl(nickel, x, 10.969, 1.022, .152, .213, .164, 14)
        cyl(nut, x, 10.969, 1.235, .168, .026, n=14)
        cyl(ink, x, 10.969, 1.262, .038, .043)
    box(ink, side*1.691, 9.419, 1.46, .126, .129, 2.924)
    lantern(side*1.242, 9.327, 2.221, 1.019)
    area(side*1.237, 9.298, 1.913, 41, .539)
    area(side*2.89, 10.738, 2.557, 67, 1.395, (1, .774, .478))
# Backsplash, extraction canopy and row of ladles.
box('547470', 0, 11.346, 1.581, 3.357, .062, 1.196)
for x in [-1.411, -.883, -.344, .344, .883, 1.411]:
    box('b2c5b1', x, 11.312, 1.584, .011, .01, 1.199)
for j in range(5):
    box('b2c5b1', 0, 11.312, 1.181+.232*j, 3.354, .01, .011)
box(nickel, 0, 11.006, 2.329, 3.369, .749, .306)
box(ink, 0, 10.604, 2.273, 3.373, .049, .109)
box(white_light, 0, 10.784, 2.163, 3.159, .06, .031)
rod(brass, (-1.437, 11.153, 2.022), (1.437, 11.153, 2.022), .022)
for j in range(8):
    x = -1.317+.376*j
    cyl(nut, x, 11.104, 1.704, .017, .334)
    rod(nickel, (x, 11.081, 1.626), (x, 11.127, 1.626), .096, n=12)
area(0, 10.691, 2.044, 71, 1.022, (1, .795, .553))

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
    kernel = [1, 6, 15, 20, 15, 6, 1]
    rgb[:] = sum(np.roll(rgb, i-3, axis) * w for i, w in enumerate(kernel)) / 64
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
print('Yuzu assets complete', flush=True)
