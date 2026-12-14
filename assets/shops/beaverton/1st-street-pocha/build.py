"""1st Street Pocha · evening service. Blender 4.3 / bpy, SAMPLES=6 by default.
One metre per unit, +x toward the right when facing the door, +y into the shop.
Rebuild the two GLBs, packed source and indirect+direct diffuse UV1 atlas.
"""
from math import ceil, cos, pi, sin, tau
from pathlib import Path
from random import Random
import os

import bpy
from mathutils import Vector


out = Path(__file__).resolve().parent
rng = Random(12590)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.render.threads_mode = 'FIXED'
scene.render.threads = 5
scene.cycles.samples = int(os.getenv('SAMPLES', '6'))
scene.cycles.max_bounces = 3
scene.cycles.diffuse_bounces = 2
scene.cycles.sample_clamp_indirect = 2.5
scene.view_settings.view_transform = 'Standard'
scene.world = bpy.data.worlds.new('First Street')
scene.world.color = (.16, .19, .30)

# One colour attribute per batch keeps the condiments, lanterns and kitchen
# utensils cheap to draw. Lightmap only the large surfaces, including the tables.
ink, coal, trim, nickel = '201d25', '353037', '563536', 'b9b6b6'
nut, cedar, oak, maple = '653326', '9b4931', 'b16940', 'e69e59'
tile, ivory, gold, brass = '396568', 'fff2cf', 'ffbe5e', 'cb8a44'
red, chili, green, jade = 'b72126', 'fa512a', '1d6854', '7ebb71'
glow = {'ffebAD', 'ff5259', 'f74332', '62efe4', 'ff92ab'}
white_light, coral = 'ffebAD', 'ff5259'
groups = {}
piece = 'front'


def face(color, points):
    kind = 'lamp' if color in glow else 'steel' if color == nickel else 'paint'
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


def lantern(x, y, z, k=1):
    # Ribbed red paper globe with black lacquer end caps and a silk tassel.
    for j in range(8):
        r = .105 + .078*sin(j*pi/8)
        t = .105 + .078*sin((j+1)*pi/8)
        cyl('f74332', x, y, z + (j-4)*.058*k, r*k, .058*k, t*k, 16)
        cyl(red, x, y, z + (j-4)*.058*k, (r+.003)*k, .008*k, n=16)
    for side in [-1, 1]:
        cyl(ink, x, y, z + (side*.237-.03)*k, .112*k, .06*k)
        cyl(gold, x, y, z + (side*.224-.004)*k, .115*k, .008*k)
    cyl(brass, x, y, z-.32*k, .012*k, .07*k)
    cyl(red, x, y, z-.43*k, .03*k, .12*k, .012*k)


# 2.08 m existing GIS bay. The glass door and the bilingual sign are dynamic.
box(ink, 0, .04, 2.626, 2.08, .22, .748)
box(nickel, 0, .016, .01, 1.38, .17, .02)
for side in [-1, 1]:
    x = .86*side
    box(coal, x, .05, .98, .36, .22, 2.55)
    box(ink, side*.709, -.058, 1.125, .058, .142, 2.25)
    box(brass, side*.738, -.128, 1.134, .014, .012, 2.21)
    for j in range(19):
        for i in range(2):
            box(rng.choice([cedar, nut, 'b66342', '7e3828']),
                side*(.816+.142*i), -.069, .059+.118*j, .133, .043, .109)
    for j in range(4):
        box(ink, side*(.769+.075*j), -.13, .37, .054, .08, .77)
    box(ink, x, -.245, 2.22, .12, .42, .046)
    cyl(brass, x, -.42, 2.084, .014, .155)
    lantern(x, -.42, 1.92, .72)
box(ink, 0, -.075, 2.283, 2.08, .13, .066)
box(white_light, 0, -.125, 2.248, 1.29, .017, .009)

# A dark passage leads to the main room behind the neighboring display cases.
piece = 'room'
box('836459', 0, 1.275, -.06, 2.08, 2.55, .12)
box('765950', 0, 7.175, -.06, 7.2, 9.25, .12)
box(ink, 0, 1.275, 2.915, 2.08, 2.55, .13)
box(coal, 0, 7.175, 2.915, 7.2, 9.25, .13)
box(tile, 0, 11.865, 1.425, 7.2, .13, 2.85)
for side in [-1, 1]:
    box(trim, side*.99, 1.275, 1.425, .1, 2.55, 2.85)
    box(cedar, side*2.27, 2.51, 1.425, 2.66, .08, 2.85)
    box('af6f58', side*3.665, 7.175, 1.425, .13, 9.25, 2.85)
    for y in (4.25, 6.45, 8.65):
        box(oak, side*1.98, y, .715, 1.46, .86, .07)
box(oak, 0, 10.23, .98, 6.72, .61, .08)
box(nut, 0, 10.26, .47, 6.49, .53, .94)

piece = 'detail'
# Floor joins, skirting, salvaged wood paneling and a row of retro photos.
for i in range(1, 18):
    box(trim, -3.6+.40*i, 7.18, .0007, .009, 9.22, .0013)
for i in range(1, 10):
    box(trim, 0, 2.55+.935*i, .0007, 7.2, .009, .0013)
box(ink, 0, .49, .007, 1.29, .81, .014)
for j in range(10):
    box(coal, 0, .14+j*.077, .016, 1.26, .027, .007)
for side in [-1, 1]:
    x = side*3.57
    box(ink, side*.912, 1.29, .119, .049, 2.58, .238)
    box(brass, side*.909, 1.29, 1.09, .042, 2.58, .066)
    box(coral, side*.903, 1.29, 2.48, .022, 2.58, .025)
    for i in range(4):
        y = .45 + .548*i
        box(ink, side*.913, y, 1.7, .04, .424, .622)
        box(ivory, side*.89, y, 1.7, .01, .373, .565)
        box((tile, red, brass, green)[i], side*.88, y, 1.726, .012, .328, .448)
        for j in range(4):
            box(ivory, side*.872, y-.118+.079*j, 1.64, .012, .047, .155+.051*(j%3))
        rod(gold, (side*.875, y, 1.841), (side*.856, y, 1.841), .066, n=12)
    for i in range(52):
        box(rng.choice([nut, cedar, '883827']), x, 2.64+.176*i, .53, .044, .166, 1.06)
    box(ink, x, 7.17, .076, .10, 9.27, .15)
    box(nut, x, 7.17, 1.042, .146, 9.27, .087)
    box(brass, x, 7.17, 1.10, .119, 9.27, .016)
    box(ink, x, 6.45, 1.95, .09, 1.825, 1.065)
    for y in [4.25, 8.65]:
        # Timber lattice over a warm translucent back panel.
        box(gold, x, y, 1.81, .045, 1.878, 1.39)
        for j in range(11):
            box(nut, x-.038*side, y+.183*(j-5), 1.81, .084, .039, 1.434)
        for z in [1.13, 1.27, 1.67, 2.19, 2.36, 2.51]:
            box(nut, x-.042*side, y, z, .083, 1.89, .041)
    for y in [3.135, 5.35, 7.55, 9.75]:
        box(trim, side*3.489, y, 1.42, .178, .174, 2.84)
        box(coal, 0, y, 2.738, 7.2, .15, .22)
        lantern(side*3.15, y, 2.12, .76)
        cyl(ink, side*3.15, y, 2.29, .009, .39)
    for z in (2.59, 2.65):
        box(coral if side == -1 else '62efe4', side*3.37, 6.48, z, .02, 7.22, .018)
    area(side*3.32, 6.45, 2.48, 42, 1.66,
         (1, .065, .16) if side < 0 else (.05, .62, 1), (side*1.0, 6.45, 1.2))
for y in [.73, 2.02]:
    cyl(white_light, 0, y, 2.79, .102, .037)
    area(0, y, 2.75, 24, .51, (1, .4, .19))
area(0, -.5, 1.68, 45, 1.1, (.53, .68, 1), (0, 1.9, .57))


def bottle(x, y, z, m=green):
    cyl(m, x, y, z, .037, .145, n=8)
    cyl(m, x, y, z+.145, .037, .04, .015, 8)
    cyl(m, x, y, z+.185, .015, .065, n=8)
    cyl(ivory, x, y, z+.036, .038, .074, n=8)
    cyl(gold if m == green else red, x, y, z+.244, .017, .021, n=8)


def tabletop(x, y, j):
    for s in [-1, 1]:
        for i in [-1, 1]:
            u, v = x + s*.37, y + i*.74
            # Bent-frame seats, cushion tops at .44 m.
            box(ink, u, v, .377, .432, .42, .04)
            box('993436', u, v, .417, .426, .412, .046)
            for side in [-1, 1]:
                for back in [-1, 1]:
                    cyl(ink, u+side*.18, v+back*i*.18, .009, .018, .35 if back < 0 else .84, n=6)
            box(nut, u, v+i*.188, .799, .402, .046, .169)
            box(brass, u, v+i*.189, .859, .41, .05, .009)
            if j == 0 and s == 1 and i == -1:
                continue  # The user's cover is set as the meal arrives.
            v = y + i*.289
            cyl(ivory, u, v, .75, .066, .059, .094)
            cyl(rng.choice([ivory, chili, 'e2995b']), u, v, .81, .087, .012, .054)
            cyl(nickel, u+s*.192, v, .75, .039, .118, .043)
            cyl(trim, u+s*.192, v, .869, .037, .002)
            for a in [-.009, .009]:
                box(brass, u+s*.131+a, v, .756, .007, .225, .008, .136)
    for side in [-1, 1]:
        box(ink, x+.5*side, y, .343, .112, .48, .676)
        box(brass, x+.5*side, y, .033, .22, .581, .053)
        box(brass, x, y+side*.428, .698, 1.466, .006, .014)
        # Ceramic banchan dishes with contrasting kimchi and pickled radish.
        u = x + side*.326
        cyl(tile, u, y, .75, .083, .041, .113)
        cyl(ivory, u, y, .792, .101, .003)
        for i in range(7):
            box(chili if side == 1 else gold, u+.054*cos(i), y+.056*sin(i),
                .808+.014*(i%2), .036, .051, .027, 2.05*i)
    bottle(x-.625, y, .75)
    bottle(x-.536, y+.034, .75, '783823')
    box(nut, x+.614, y+.008, .83, .151, .111, .157)
    for i in range(7):
        box(maple, x+.553+.018*i, y+.01, .979+.013*(i%3), .011, .011, .21)
    if j % 2:
        # Hot pan and handles over a small burner.
        box(coal, x, y, .787, .38, .34, .073)
        cyl(ink, x, y, .826, .157, .112, .205, 20)
        cyl(chili, x, y, .939, .196, .005, n=20)
        for s in (-1, 1):
            box(ink, x+.211*s, y, .925, .101, .07, .025)
        for i in range(16):
            a = i*2.4
            r = .041+.102*(i%5)/4
            cyl(ivory if i%3 else jade, x+r*cos(a), y+r*sin(a), .942, .022, .023, n=7)
    else:
        cyl(ink, x, y, .753, .143, .066, .201, 16)
        box(ivory, x, y, .818, .327, .32, .009, .42)
        for i in range(16):
            a = i*2.4
            u, v = x+.124*cos(a), y+.108*sin(a)
            if i >= 10:
                u, v = x+.057*cos(a), y+.065*sin(a)
            z = .849+.026*(i%3)+.044*(i>=10)
            m = 'ce5524' if i%2 else 'f29d31'
            rod(m, (u-.036, v, z), (u+.038, v+.014, z+.016), .034, .051, 6)
            box(jade if i%3 else ivory, u, v, z+.049, .021, .009, .008, a)
    # Brass-edged pendant and a matte reflector.
    cyl(ink, x, y, 2.321, .011, .532)
    cyl(brass, x, y, 2.205, .062, .144, .037)
    cyl(ink, x, y, 2.062, .257, .176, .071, 20)
    cyl(brass, x, y, 2.049, .263, .019, n=20)
    cyl(white_light, x, y, 2.043, .244, .009, n=20)
    area(x, y, 2.03, 48, .43)


for side in [-1, 1]:
    for j, depth in enumerate([4.25, 6.45, 8.65]):
        tabletop(side*1.98, depth, j + (3 if side > 0 else 0))
for depth in [3.49, 6.45, 9.41]:
    area(0, depth, 2.56, 34, 1.39, (1, .51, .38))

# Open kitchen pass with a soft amber task light, utensil rail and bottle shelves.
box(ink, 0, 11.728, 2.12, 2.47, .13, .93)
for i in range(57):
    box(cedar if i % 3 else oak, -3.136+i*.112, 9.981, .464, .07, .046, .916)
box(brass, 0, 9.926, .165, 6.45, .061, .045)
box(coral, 0, 9.945, .897, 6.45, .027, .028)
box(nickel, 0, 11.55, .908, 6.68, .408, .121)
box(ink, 0, 11.55, .434, 6.52, .375, .869)
box(nickel, 0, 11.45, 1.61, 2.38, .035, .035)
for i in range(7):
    x = -.9+.30*i
    cyl(nickel, x, 11.435, 1.36, .013, .24)
    rod(ink if i%2 else nickel, (x, 11.44, 1.261), (x, 11.38, 1.261), .108, n=12)
for side in [-1, 1]:
    for i in range(3):
        z = 1.08+.445*i
        box(nut, 2.36*side, 11.628, z, 1.934, .281, .062)
        box(white_light, side*2.36, 11.53, z-.042, 1.791, .014, .021)
        for k in range(10):
            bottle(side*(1.532+.179*k), 11.576, z+.031, [green, '894323', tile][(k+i)%3])
    for i in range(4):
        x = side*(.51+.247*i)
        for j in range(5):
            cyl(ivory if i % 2 else tile, x, 10.23, 1.02+.024*j, .062, .044, .10)
    for j in range(4):
        x = side*(1.815+.379*j)
        cyl(nickel, x, 10.22, 1.02, .118, .188, n=12)
        cyl(ink, x, 10.22, 1.211, .115, .008)
        for i in range(5):
            cyl(maple, x-.063+.028*i, 10.23, 1.205, .008, .13+.016*(i%3), n=6)
    lantern(side*1.53, 10.21, 2.121)
    cyl(ink, side*1.53, 10.21, 2.337, .009, .53)
    area(side*2.25, 10.78, 2.53, 62, .95)
area(0, 10.71, 2.41, 56, .88, (1, .36, .25))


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
image = bpy.data.images.new('Evening', width=size, height=size, float_buffer=True)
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
image.save_render(str(out/'lightmaps'/'night.png'), scene=scene)
image.pack()
scene.view_settings.exposure = 0
for obj in parts['room']:
    obj.data.uv_layers.active_index = 0
    obj.data.uv_layers[0].active_render = True
scene.render.use_file_extension = True
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'source.blend'), compress=True)
print('Pocha assets complete', flush=True)
