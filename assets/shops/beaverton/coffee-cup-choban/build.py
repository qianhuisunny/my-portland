"""Coffee.Cup · Choban Lane. Blender 4.3 / bpy, SAMPLES=4 by default.
One metre per unit, +x to the right facing the pickup window, +y into the kiosk.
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
rng = Random(11525)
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
scene.world = bpy.data.worlds.new('Morning')
scene.world.color = (.28, .36, .48)

# Use a small number of vertex-coloured batches for all fixtures.
ink, coal, nickel, glass = '1f292f', '424449', 'c1c9c7', 'bde8ea'
nut, cedar, oak, maple = '683e31', '935539', 'b47446', 'e4a569'
tile, ivory, gold, brass = '386b66', 'fff2cf', 'ffbc69', 'd59751'
red, rose, green, jade = 'bf413a', 'eb7a71', '287357', '9fbf69'
white_light = 'ffebad'
glow = {white_light, 'ffcb67', 'c0fff7'}
boards = ['26776e', '287c76', '217269', '307e74']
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


def planks(x, y, z, length, height, side=False):
    # Alternating narrow lap boards above a dark reveal.
    n = round(height/.132)
    step = height/n
    for j in range(n):
        box(rng.choice(boards), x, y, z+(j+.5)*step, length, .058, step-.007, pi/2 if side else 0)


def sloped(m, x, y, z, width, depth, height, slope):
    corners = [(x+u, y+v, z+u*slope+t) for t in [-height/2, height/2]
               for u, v in [(-width/2, -depth/2), (width/2, -depth/2),
                            (width/2, depth/2), (-width/2, depth/2)]]
    for f in [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5),
              (2, 3, 7, 6), (3, 0, 4, 7)]:
        face(m, [corners[i] for i in f])


def plant(x, y, z, k=1):
    cyl('b04b33', x, y, z, .152*k, .324*k, .217*k, 14)
    cyl('de7643', x, y, z+.287*k, .232*k, .067*k, n=14)
    cyl(nut, x, y, z+.356*k, .214*k, .003*k, n=14)
    for j in range(20):
        a = j*2.4
        length = rng.uniform(.156, .347)
        height = rng.uniform(.38, .84) - length
        color = rng.choice([jade, green, '66884c', '87ae62'])
        def leaf(t, w):
            u = length*t
            v = sin(pi*t)*w*.054
            return (x+k*(u*cos(a)-v*sin(a)), y+k*(u*sin(a)+v*cos(a)),
                    z+k*(.35+t*height+.22*sin(t*2.8)+abs(v)*.33))
        for i in range(3):
            for s in [-1, 1]:
                face(color, [leaf(i/3, 0), leaf(i/3, s), leaf((i+1)/3, s), leaf((i+1)/3, 0)])
    for i in range(8):
        u, v = x+.197*k*cos(i*2.4), y+.197*k*sin(i*2.4)
        h = z+k*rng.uniform(.566, .789)
        rod(green, (x, y, z+.32*k), (u, v, h), .007*k, n=5)
        cyl(rose if i%3 else red, u, v, h, .012*k, .047*k, .041*k, 6)
        cyl(gold, u, v, h+.048*k, .017*k, .009*k, n=6)


def bulb(x, y, z):
    cyl(ink, x, y, z+.049, .032, .047)
    cyl(white_light, x, y, z-.02, .047, .071, .027)
    cyl(white_light, x, y, z-.049, .023, .031, .047)


# The serving opening is 3.10 m wide. Keep the live pastry case and the
# order hand-off surface free of static props. Web lettering sits at y=-.15.
box(ink, 0, 1.8, -.052, 4.22, 3.62, .136)
box(tile, 0, .074, .494, 4.17, .148, .975)
planks(0, -.017, .011, 4.14, .937)
box(tile, 0, .074, 2.723, 4.17, .148, .665)
planks(0, -.017, 2.421, 4.14, .631)
box(ivory, 0, -.012, 2.399, 3.31, .19, .058)
box(brass, 0, -.067, 2.371, 3.162, .061, .012)
box(oak, 0, -.025, .978, 3.4, .35, .084)
box(maple, 0, -.203, .984, 3.4, .014, .069)
box(brass, 0, -.211, .958, 3.4, .007, .009)

# Pitched standing-seam metal roof, trimmed gables and recessed slat vent.
for side in [-1, 1]:
    u = side*1.21
    sloped(ink, u, 1.716, 3.534, 2.42, 4.468, .133, -side*.423)
    for j in range(9):
        rod('425a59', (u*2, j*.546-.481, 3.108), (0, j*.546-.481, 4.128), .023, n=6)
    for y in [-.51, 3.94]:
        sloped(ivory, u, y, 3.522, 2.43, .073, .167, -side*.423)
        sloped(oak, u, y, 3.424, 2.43, .061, .037, -side*.423)
    for y in [-.018, 3.618]:
        face(tile, [(-2.1, y, 3.0), (2.1, y, 3.0), (0, y, 4.015)])
        for j in range(10):
            box(rng.choice(boards), side*(.1+j*.209), y, 3.47-j*.045,
                .196, .059, .941-j*.088)
    box(ivory, side*2.396, 1.72, 3.018, .077, 4.502, .169)
    for y in [.04, 1.76, 3.56]:
        rod(cedar, (side*2.09, y, 2.637), (side*2.377, y, 2.971), .046, n=6)
    # Frosted front lamps and wood braces for the counter.
    x = side*1.845
    box(tile, x, .074, 1.72, .48, .148, 1.561)
    planks(x, -.017, .952, .484, 1.497)
    box(ivory, side*1.59, .005, 1.721, .08, .181, 1.407)
    box(brass, side*1.554, -.087, 1.706, .013, .008, 1.348)
    rod(oak, (side*1.32, -.046, .637), (side*1.32, -.182, .938), .038, n=6)
    box(ink, x, -.081, 2.164, .131, .07, .283)
    rod(ink, (x, -.098, 2.22), (x, -.368, 2.22), .019)
    cyl(ink, x, -.368, 2.117, .042, .117)
    cyl(brass, x, -.368, 2.044, .148, .092, .045, 18)
    cyl(white_light, x, -.368, 1.852, .079, .189, .088, 12)
    cyl(ink, x, -.368, 1.827, .094, .032)
    for i in [-1, 1]:
        cyl(ink, x+.077*i, -.368, 1.843, .009, .219, n=6)
    plant(x, -.37, .008)
    for y in [.018, 3.579]:
        box(ivory, side*2.053, y, 1.52, .146, .169, 3.058)
    box(ink, side*2.07, 1.8, .074, .104, 3.564, .134)
    box(ivory, side*2.069, 1.8, 2.973, .117, 3.564, .136)
rod(ink, (0, -.53, 4.063), (0, 3.962, 4.063), .089, n=12)
rod(ivory, (0, -.057, 3.491), (0, -.105, 3.491), .284, n=24)
rod(ink, (0, -.106, 3.491), (0, -.114, 3.491), .224, n=24)
for j in range(-2, 3):
    box(oak, 0, -.127, 3.49+j*.071, .41-.041*abs(j), .038, .046)
# The light strand follows both gable slopes above the sign.
for side in [-1, 1]:
    prev = (0, -.551, 3.934)
    for j in range(1, 9):
        t = j/8
        p = (side*2.326*t, -.551, 3.934-.971*t-.099*sin(t*pi))
        rod(ink, prev, p, .008, n=5)
        bulb(p[0], p[1], p[2]-.086)
        prev = p

# West window with a striped canvas visor and window box.
planks(-2.086, 1.8, .1, 3.554, 1.021, True)
planks(-2.086, 1.8, 2.298, 3.554, .645, True)
for y, length in [(.445, .848), (3.045, 1.062)]:
    planks(-2.086, y, 1.114, length, 1.184, True)
box(glass, -2.076, 1.69, 1.708, .012, 1.659, 1.204)
for y in [.863, 1.692, 2.519]:
    box(ivory, -2.067, y, 1.716, .154, .074, 1.227)
for z in [1.121, 2.302]:
    box(ivory, -2.067, 1.692, z, .157, 1.713, .091)
for j in range(10):
    m = ivory if j%2 else '257e72'
    sloped(m, -2.279, .845+j*.188, 2.444, .432, .188, .038, .388)
    box(m, -2.48, .845+j*.188, 2.302, .045, .188, .136)
box(cedar, -2.227, 1.692, .88, .281, 1.655, .26)
box(maple, -2.231, 1.692, 1.007, .317, 1.694, .052)
for i in range(5):
    plant(-2.221, 1.048+.319*i, .887, .414)

# East delivery door with glazed transom, brass lever and exterior step.
planks(2.086, 1.8, 2.317, 3.554, .607, True)
planks(2.086, 2.653, .11, 1.873, 2.204, True)
planks(2.086, .329, .11, .628, 2.204, True)
for y in [.65, 1.708]:
    box(ivory, 2.097, y, 1.176, .147, .087, 2.37)
box(ivory, 2.097, 1.179, 2.345, .147, 1.155, .092)
box(oak, 2.084, 1.179, .59, .101, .997, 1.154)
for y in [.758, 1.6]:
    box(oak, 2.085, y, 1.715, .104, .141, 1.169)
for z in [1.146, 2.238]:
    box(oak, 2.085, 1.179, z, .104, .982, .142)
box(glass, 2.077, 1.179, 1.699, .018, .703, .963)
for j in range(5):
    box(cedar, 2.14, .877+j*.153, .594, .028, .136, .799)
rod(brass, (2.125, 1.549, 1.028), (2.22, 1.549, 1.028), .023)
rod(brass, (2.22, 1.549, 1.028), (2.22, 1.398, 1.028), .017)
box(coal, 2.267, 1.179, .029, .407, 1.229, .078)
planks(0, 3.614, .006, 4.096, 3.015)
for x in [-1.33, 1.33]:
    box(ink, x, 3.67, 1.298, .942, .056, .654)
    for j in range(9):
        box(tile, x, 3.708, 1.049+.063*j, .87, .07, .037)

# Interior surfaces behind the original 4.2 by 3.6 m envelope.
piece = 'room'
box('b97d53', 0, 1.8, -.008, 4.087, 3.412, .056)
box(oak, 0, 1.8, 2.992, 4.114, 3.523, .114)
box('f4d6a4', 0, 3.53, 1.499, 4.059, .102, 2.981)
box(tile, -2.008, 1.8, .556, .102, 3.54, 1.095)
box(ivory, -2.008, 1.8, 2.618, .102, 3.54, .649)
for y, depth in [(.452, .811), (3.021, 1.027)]:
    box(ivory, -2.008, y, 1.696, .102, depth, 1.193)
box(ivory, 2.008, 1.8, 2.619, .102, 3.54, .644)
for y, depth in [(.343, .625), (2.649, 1.89)]:
    box('b9d7c5', 2.008, y, 1.159, .102, depth, 2.296)
box(tile, 0, 3.096, .475, 3.887, .768, .911)
box(oak, 0, 3.076, .971, 3.889, .805, .081)
box(tile, 1.697, 2.259, .475, .505, .886, .912)
box(oak, 1.682, 2.254, .971, .534, .887, .081)
piece = 'detail'


def cup(x, y, z, color, k=1):
    cyl(ivory, x, y, z, .036*k, .122*k, .05*k)
    cyl(color, x, y, z+.029*k, .042*k, .055*k, .048*k)
    cyl(ink, x, y, z+.12*k, .053*k, .013*k, .048*k)


def syrup(x, y, z, color):
    cyl(color, x, y, z, .043, .174)
    cyl(ivory, x, y, z+.057, .045, .066)
    cyl(color, x, y, z+.175, .043, .055, .016)
    cyl(gold, x, y, z+.228, .017, .048)
    cyl(ink, x, y, z+.266, .009, .061)
    box(ink, x-.031, y, z+.328, .076, .014, .012)


# Shaker cabinet fronts and a tiled backsplash.
for i in range(8):
    x = -1.689+i*.482
    box('1d5f57', x, 2.702, .496, .468, .034, .814)
    box('317f78', x, 2.675, .514, .385, .026, .695)
    box(brass, x, 2.647, .769, .152, .035, .018)
for j in range(6):
    for i in range(17):
        box(rng.choice([ivory, 'ffe6c0', 'f4dcb6']), -1.82+.227*i, 3.457,
            1.08+.129*j, .218, .057, .12)
for z in [1.844, 2.315]:
    box(nut, 0, 3.302, z, 3.71, .341, .062)
    box(maple, 0, 3.119, z, 3.753, .037, .063)
    box(white_light, 0, 3.183, z-.039, 3.582, .053, .014)
    for x in [-1.613, -.61, .61, 1.613]:
        box(ink, x, 3.429, z-.117, .032, .038, .236)
        rod(ink, (x, 3.431, z-.197), (x, 3.197, z-.032), .012)
# Gusseted bags of coffee, cream tins and stacked paper cups.
for j in range(14):
    x = -1.68+.219*j
    m = [tile, red, 'd48251', 'efc384'][j//3%4]
    box(m, x, 3.28, 2.485, .166, .134, .275)
    box(ivory, x, 3.208, 2.49, .102, .012, .099)
    box(ink, x, 3.192, 2.499, .072, .011, .014)
    box(nut, x, 3.28, 2.634, .168, .073, .027)
plant(1.54, 3.294, 2.348, .57)
for i in range(12):
    x = -1.66+.153*i
    cyl([maple, ivory, tile][i%3], x, 3.29, 1.878, .061, .207, n=12)
    cyl(brass, x, 3.29, 2.082, .063, .026, n=12)
    box(ivory if i%3 != 1 else tile, x, 3.229, 1.982, .071, .017, .063)
for i in range(7):
    for j in range(3+i%3):
        cup(.337+.209*i, 3.29, 1.876+.048*j, [tile, red, oak][i%3])

# Two-group espresso machine, brass feet, pressure dial and steam wand.
x = -1.195
box(ink, x, 3.013, 1.071, 1.068, .565, .112)
box(nickel, x, 2.846, 1.134, .954, .29, .027)
for j in range(18):
    box(ink, x-.436+.0513*j, 2.862, 1.149, .016, .219, .007)
box('206059', x, 3.115, 1.302, 1.035, .312, .451)
box(nickel, x, 3.003, 1.519, 1.129, .536, .172)
box(tile, x, 3.003, 1.618, 1.126, .535, .037)
box(brass, x, 2.725, 1.597, 1.101, .026, .021)
rod(brass, (x, 2.741, 1.514), (x, 2.71, 1.514), .067, n=18)
rod(ivory, (x, 2.71, 1.514), (x, 2.705, 1.514), .052, n=18)
rod(ink, (x, 2.699, 1.514), (x+.024, 2.699, 1.546), .005)
for s in [-1, 1]:
    u = x+.236*s
    for i in range(4):
        box(ink, u-.092+i*.06, 2.724, 1.52, .043, .024, .036)
    cyl(nickel, u, 2.843, 1.359, .081, .098)
    cyl(ink, u, 2.843, 1.347, .084, .026)
    rod(ink, (u, 2.804, 1.357), (u+.123*s, 2.616, 1.348), .019, .027)
    cup(u, 2.839, 1.15, 'b78254', .895)
    rod(brass, (x+s*.462, 2.812, 1.464), (x+s*.472, 2.691, 1.215), .013)
for i in range(6):
    cup(-1.58+.151*i, 3.017, 1.638, ivory, .92)
# Grinder, two carafes and a row of flavour pumps.
box(ink, -.389, 2.949, 1.057, .307, .352, .093)
cyl(tile, -.389, 3.01, 1.101, .123, .315)
cyl(brass, -.389, 3.01, 1.413, .14, .034)
cyl(nut, -.389, 3.01, 1.451, .079, .25, .162, 16)
cyl(ink, -.389, 3.01, 1.698, .166, .034, n=16)
box(nickel, -.389, 2.837, 1.323, .102, .16, .073)
for x in [.055, .316]:
    cyl(nickel, x, 2.976, 1.011, .087, .282, .103)
    cyl(ink, x, 2.976, 1.293, .114, .043, .062)
    rod(ink, (x, 2.976, 1.332), (x, 2.819, 1.332), .021)
    cyl(ink, x, 2.819, 1.285, .016, .046)
for i in range(8):
    syrup(.605+.131*i, 2.954, 1.012, [red, 'f3893b', nut, '936e41'][i%4])
for i in range(3):
    for j in range(6):
        cup(1.636, 1.953+.224*i, 1.012+.038*j, tile)

for x in [-1.196, 1.196]:
    cyl(ink, x, .877, 2.305, .009, .67)
    cyl(brass, x, .877, 2.27, .041, .117)
    cyl(tile, x, .877, 2.182, .181, .116, .046, 16)
    cyl(gold, x, .877, 2.163, .19, .021, n=16)
    cyl(white_light, x, .877, 2.154, .158, .011, n=16)
    area(x, .877, 2.112, 26, .44)
    area(x, 2.876, 2.762, 32, .76, (1, .73, .46))
area(0, .289, 1.974, 117, 1.894, (1, .8, .65), (0, 3.11, 1.04))
area(-1.826, 1.682, 1.815, 52, 1.064, (.81, .87, 1), (.68, 2.95, .955))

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
print('Coffee.Cup assets complete', flush=True)
