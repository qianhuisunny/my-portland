"""Yuzu · SW 117th Avenue. Blender 4.3 / bpy, SAMPLES=12 by default.
One metre per unit, +x to the right facing the doorway, +y into the restaurant.
Rebuild the two GLBs, packed source and indirect+direct diffuse UV1 atlas.
"""
from math import ceil, cos, pi, sin, tau
from pathlib import Path
from random import Random
import os
import json

import numpy as np
import bpy
from mathutils import Vector


out = Path(__file__).resolve().parent
layout = json.loads((out / 'interactions.json').read_text())['layout']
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
scene.world.color = (.16, .18, .23)

# Use a small number of vertex-coloured batches for all fixtures.
ink, coal, nickel, glass = '1e1b1e', '424449', 'c1c9c7', 'bde8ea'
nut, cedar, oak, maple = '583425', '78452f', 'b47446', 'e4a569'
tile, ivory, gold, brass = '386b66', 'fff2cf', 'ffbc69', 'd59751'
red, rose, green, jade = 'bf413a', 'eb7a71', '287357', '9fbf69'
white_light = 'ffebad'
glow = {white_light, 'ffcb67', 'c0fff7'}
indigo, paper, rice, peach = '213044', 'e6cc9c', 'f4eedb', 'fa9765'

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


# Black storefront mullions, unlettered rose stucco fascia and two bands of tile.
# The service door is hinged by Three.js. Its clear opening is centred on x = 0.
bronze, ebony, espresso, amber = '302b2b', '211f21', '51392d', 'f7dda8'
for u, w in [(-3.865, 1.0), (3.865, 1.0)]:
    box('b99484', u, .001, 1.489, w, .247, 3.002)
    box('977468', u, -.049, .381, w, .213, .76)
    box('664237', u, -.14, .767, w, .053, .031)
box('e6c3b2', 0, -.461, 3.724, 8.728, 1.149, 1.958)
box('efd7b7', 0, -.523, 2.755, 8.724, 1.118, .062)
for z in [2.952, 4.529]:
    box('d89a8e', 0, -1.041, z, 8.73, .055, .379)
    for j in range(44):
        for t in [-1, 1]:
            box(rng.choice(['8e4252', '944956', '924457']), (j-21.5)*.198, -1.08,
                z+.089*t, .193, .046, .174)
    for t in [-1, 1]:
        box('f5ddb5',0,-1.064,z+t*.19,8.728,.107,.028)
for x in [-2.67, .54, 2.98]:
    cyl(bronze,x,-.669,2.716,.102,.017,n=15)
    cyl(white_light,x,-.669,2.712,.076,.009,n=15)
edge = [-3.375, -2.221, -1.078, -.499, .499, 1.945, 3.375]
for x in edge:
    box(bronze, x, .021, 1.375, .054, .137, 2.749)
for i, (a, b) in enumerate(zip(edge, edge[1:])):
    x, w = (a+b)/2, b-a
    transom = i == 3
    for z in ([2.164, 2.68] if transom else [.031, .787, 2.68]):
        box(bronze, x, .015, z, w, .116, .063)
    box(glass, x, .029, 2.418 if transom else 1.35, w-.044, .009, .475 if transom else 2.624)
    if not transom:
        rod(bronze, (a, .158, 2.619), (b, .158, 2.619), .031)
        box('413d40', x, .168, 2.511, w-.075, .024, .223)
        box('21191c', x, .167, 2.404, w-.065, .028, .018)
        for u in [a+.049, b-.049]:
            cyl('af9f84',u,.187,1.774,.002,.628,n=4)
box(nickel,0,.04,.008,1.008,.168,.016)
box(ebony,0,.58,.005,1.102,.936,.011)

# Room: single run of dining tables, offset passage and the kitchen on the right.
# Keep solid room pieces separate from fine detail for diffuse light-map UVs.
piece = 'room'
blond = 'e8c88c'
bar_top = layout['bowl'][2]
box('d7bd99', 0, 5.812, -.055, 6.829, 11.624, .11)
box('75685d', 0, 5.812, 2.847, 6.829, 11.624, .118)
box('655047', 0, 11.578, 1.395, 6.834, .112, 2.79)
for side in [-1, 1]:
    box('644c43', side*3.426, 5.804, 1.39, .119, 11.588, 2.78)
for x, d in layout['tables']:
    box('78513f', x, d, .725, 1.432, .84, .05)
# Grounded, L-shaped service counter. Raised ledge faces diners.
box('67412f', 1.273, 6.081, .503, .261, 5.386, 1.005)
box('67412f', 2.33, 3.551, .503, 1.856, .326, 1.005)
box(blond, .907, 6.033, bar_top-.027, .496, 5.74, .054)
box(blond, 2.253, 3.28, bar_top-.027, 2.20, .433, .054)
box(blond, 1.258, 6.092, 1.031, .317, 5.505, .052)
box(blond, 2.373, 3.536, 1.031, 1.916, .391, .052)
box('4b3932', 2.374, 6.038, 2.637, 1.992, 5.66, .39)
box('64524a', 2.39, 9.126, 1.39, 1.955, .20, 2.78)
box('796558',-2.252,9.646,1.395,2.23,.14,2.79)
piece = 'detail'

# Staggered plank joints and suspended ceiling tiles.
for j in range(36):
    x = j*.188-3.291
    box('986e4f',x-.094,5.728,.0006,.004,11.464,.001)
    for k in range(6):
        d = .2+1.847*k+.459*(j%4)
        if d<11.38:
            box('a27752',x,d,.0006,.183,.005,.001)
    for k in range(2):
        box('ac8465',x+rng.uniform(-.074,.074),rng.uniform(.51,11.04),
            .0006,.002,rng.uniform(.11,.78),.001)
for j in range(11):
    box('574c45', (j-5)*.606,5.741,2.784,.013,11.43,.012)
for j in range(18):
    box('574c45',0,.539+j*.606,2.784,6.734,.013,.012)
for side in [-1,1]:
    box('3a302f',3.344*side,5.728,.071,.052,11.45,.142)

# The left-hand dining run and the black ladder-back chairs share a seat plan
# with the animated diners. Facing is measured from the front of the store.
def chair(x, d, a):
    def bar(u, v, z, w, h, depth, m=ebony):
        box(m,x+u*cos(a)-v*sin(a),d+v*cos(a)+u*sin(a),z,w,depth,h,a)
    bar(0,0,.398,.463,.051,.435)
    bar(0,0,.438,.454,.048,.426,'332d2b')
    for side in [-1,1]:
        bar(side*.205,-.17,.201,.042,.402,.045)
        bar(side*.213,.182,.457,.041,.914,.047)
        bar(side*.208,0,.243,.03,.031,.362)
    for i in range(4):
        for k in [-1,0,1]:
            bar(k*.137,.19+.019*(1-abs(k)),.579+.099*i,.149,.073,.029)


def meal(u, v, k, x_axis=False):
    z = bar_top if x_axis else .75
    box('4d382e',u,v,z+.005,.289 if x_axis else .38,.38 if x_axis else .289,.01)
    cyl(indigo if k%2 else red,u,v,z+.01,.05,.072,.102,12)
    cyl(ink,u,v,z+.082,.102,.005,n=12)
    cyl(rice if k%2 else 'bf7137',u,v,z+.087,.094,.009,.085)
    for j in range(5):
        a = j*2.4
        box([green,peach,ivory,'a76b39','dd9941'][j],u+.053*cos(a),v+.05*sin(a),
            z+.103,.039,.026,.014,a)
    dx, dy = ((0,.218) if x_axis else (.213,0))
    cyl('ebe5d5',u+dx,v+dy,z,.038,.083,.041,n=8)
    cyl('6c5a2f',u+dx,v+dy,z+.084,.037,.003,n=8)


for j,(x,d) in enumerate(layout['tables']):
    box(espresso,x,d,.686,1.43,.842,.042)
    for s in [-1,1]:
        box(ebony,x+s*.426,d,.363,.087,.094,.666)
        box(ebony,x+s*.426,d,.034,.398,.524,.067)
        for t in [-1,1]:
            chair(x+t*.34,d+s*.73,0 if s>0 else pi)
            meal(x+t*.34,d+s*.197,j+int(s+t*.5))
    box(ink,x-.629,d,.761,.156,.305,.022)
    for s in [-1,1]:
        cyl('522d1f',x-.628,d+s*.068,.772,.037,.099,.028)
        cyl(red if s>0 else coal,x-.628,d+s*.068,.871,.037,.022)
for j,d in enumerate(layout['barSeats']):
    chair(layout['barX'],d,pi/2)
    meal(layout['barX']+.537,d,j,True)
x,d = layout['barEnd']
chair(x,d,pi)
meal(x,d+.485,2,True)
# Front window waiting bench and plant.
box(espresso,2.974,1.125,.226,.74,1.752,.452)
box('885849',2.943,1.125,.47,.774,1.76,.069)
box('875a45',3.249,1.125,.707,.163,1.763,.486)
for j in range(8):
    box('79523f',3.16,.364+j*.215,.708,.028,.013,.48)
cyl('99745b',2.345,.556,.01,.135,.265,.184,n=12)
for j in range(15):
    a = j*2.409
    rod(jade if j%3 else green,(2.345,.556,.275),
        (2.345+.22*cos(a),.556+.22*sin(a),rng.uniform(.54,.932)),.034,.004,5)

def bottle(x, y, z, i):
    m = ['204a40', 'ac5c23', '162f46', '603f26', '658565'][i%5]
    h = .128+.022*(i%4)
    cyl(m, x, y, z, .057, h, n=7)
    cyl(m, x, y, z+h, .057, .06, .023, 7)
    cyl(m, x, y, z+h+.06, .023, .083, n=7)
    cyl([ivory, 'ebca9f', red, 'c8ceb2'][i%4], x, y, z+.035, .058, .104, n=7)
    cyl([red, brass, ivory][i%3], x, y, z+h+.137, .026, .036, n=7)



# Walnut-veneer bar with metal shelf brackets, flasks, sake cups and a lucky cat.
for j in range(5):
    d=3.463+j*1.302
    box(amber,1.139,d,.522,.009,.011,.968)
    box(ebony,.981,d,.714,.326,.031,.031)
    rod(ebony,(1.117,d,.446),(.811,d,.715),.012,n=5)
box(ebony,1.12,6.117,.059,.04,5.37,.117)
box(ebony,2.278,3.37,.059,1.917,.048,.117)
for d in [3.351,3.557,3.781,8.22]:
    cyl(nickel,1.251,d,1.057,.086,.348,n=13)
    cyl(ebony,1.251,d,1.061,.091,.034)
    cyl(ebony,1.251,d,1.404,.089,.049,.065)
    box(ebony,1.194,d,1.453,.142,.079,.037)
    box(rice,1.162,d,1.283,.009,.082,.054)
box(ebony,1.243,4.085,1.13,.22,.347,.146)
for d in [3.988,4.092,4.191]:
    for j in range(5):
        cyl(rice,1.217,d,1.209+j*.015,.035,.031,.044,n=9)
for d in [4.299,5.145,6.621,7.57]:
    for s in [-1,1]:
        cyl('462420',1.021,d+s*.054,bar_top,.044,.122,.034,n=8)
        cyl(red if s>0 else ebony,1.021,d+s*.054,bar_top+.122,.042,.033,n=8)


def round_form(m,x,d,z,r,h):
    for i in range(5):
        rr,rt=[r*(.115+.885*sin(j*pi/5)) for j in (i,i+1)]
        cyl(m,x,d,z-h+i*.4*h,rr,.402*h,rt,n=10)


x,y=1.607,3.505
round_form(rice,x,y,1.186,.122,.132)
round_form(rice,x,y,1.335,.116,.103)
for s in [-1,1]:
    cyl(rice,x+.072*s,y,1.389,.042,.095,.006,7)
    cyl(red,x+.072*s,y-.015,1.405,.024,.064,.004,6)
    round_form(ink,x+.048*s,y-.091,1.357,.009,.015)
    round_form(rose,x+.064*s,y-.084,1.328,.018,.01)
    round_form(rice,x+.068*s,y-.074,1.084,.043,.031)
cyl(red,x,y,1.25,.112,.035,n=14)
round_form(gold,x,y-.114,1.244,.027,.027)
round_form(rice,x-.124,y-.016,1.267,.044,.089)
round_form(rice,x-.126,y-.017,1.36,.051,.046)
round_form(ink,x,y-.114,1.335,.009,.006)

# The open kitchen runs parallel to the left-hand tables. Maintain a clear
# slot behind both of the chef's saucepans and an opening above his head.
box('575658',1.664,6.049,.47,.515,4.697,.89)
box(nickel,1.665,6.049,.919,.517,4.705,.041)
box('475053',3.061,6.387,.467,.573,4.887,.878)
box(nickel,3.041,6.387,.906,.627,4.904,.042)
box('484649',3.311,6.387,1.544,.077,4.905,1.524)
box(nickel,3.021,4.398,1.522,.573,.976,1.198)
box(coal,2.729,4.421,1.538,.021,.024,1.18)
for j in [-1,1]:
    box(ink,2.703,4.417+j*.072,1.561,.048,.027,.366)
for j in range(5):
    d=5.286+j*.759
    box('7d8787',2.764,d,.472,.036,.739,.856)
    box(ink,2.718,d,.747,.062,.248,.053)
    cyl(nickel,3.033,d,.929,.147,.183,.161)
    cyl(ink,3.033,d,1.109,.137,.006)
    rod(ink,(3.105,d,1.102),(3.223,d+.077,1.412),.017)
for x in [1.472,1.867]:
    for d in [7.301,8.587]:
        cyl(nickel,x,d,.938,.017,.916)
for j in range(3):
    z=1.214+j*.282
    box(nickel,1.661,7.951,z,.504,1.31,.037)
    for k in range(3):
        d=7.515+.423*k
        for n in range(3+(k+j)%3):
            cyl('ece2cd',1.675,d,z+.018+n*.026,.119,.036,.162,n=10)
for j in range(12):
    d=4.075+j*.252
    if abs(d-layout['chef'][1])>.687:
        bottle(1.725,d,.943,j)
for j in range(9):
    bottle(3.17,2.242+j*.111,.883,j)
box(espresso,3.174,2.69,.454,.344,1.081,.851)
box('8e714a',3.163,2.694,.857,.406,1.126,.048)
# Stainless extractor, diamond-patterned split curtain and air conditioning.
box('7a7c7f',2.127,6.037,2.186,1.452,4.963,.496)
box(nickel,2.135,6.037,1.936,1.526,5.014,.053)
for j in range(20):
    box('34353a',2.195,3.714+j*.247,1.899,1.13,.047,.026)
for j in range(12):
    d=3.654+j*.403
    h=1.924+.036*sin(j*2.4)
    # Pattern follows the folds. One-sided faces are rendered double-sided.
    def cloth(u,v,offset=0):
        return (1.327+.025*sin(u*tau+j*.437)+offset,d+.397*(u-.5),h+(2.463-h)*v)
    for k in range(6):
        a,b=k/6,(k+1)/6
        face('484d57' if (k+j)%3 else '505562',
             [cloth(a,0),cloth(a,1),cloth(b,1),cloth(b,0)])
        for t in range(6):
            v=(t+.49)/6
            u=(a+b)/2
            face('86848a',[cloth(u-.063,v,-.006),cloth(u,v+.077,-.008),
                           cloth(u+.063,v,-.008),cloth(u,v-.077,-.009)])
            face('3c4350',[cloth(u-.05,v,-.014),cloth(u,v+.057,-.014),
                           cloth(u+.05,v,-.014),cloth(u,v-.057,-.014)])
for d in [4.632,7.373]:
    box('dfd9cb',1.291,d,2.601,.186,.909,.262)
    for z in [2.514,2.545,2.575]:
        box('7e756e',1.19,d,z,.014,.735,.008)
# Subdued rear screen and glimpsed staff passage, no invented circulation beyond.
box('352e2c',-.027,10.354,1.197,1.883,.142,2.389)
for i in range(14):
    box('71523a',-.909+.135*i,10.25,1.197,.077,.077,2.333)
box(espresso,-.024,10.154,2.264,1.941,.195,.093)
for j in range(5):
    box('46404a',-.769+.377*j,10.117,1.953,.359,.021,.537)
box('64262a',3.353,2.605,1.785,.028,.493,.807)
for j in range(5):
    round_form('c4ab65',3.319,2.605,1.524+.14*j,.049,.047)

# Warm short cylinders along dark ceiling tracks. Most of the illumination
# is irradiance in the dedicated atlas; decorative details remain real-time.
for x,ds in [(-2.316,[1.3,3.59,5.88,8.17]),(.821,[3.35,4.531,5.714,6.892,8.071])]:
    box(ebony,x,5.231,2.764,.031,8.754,.034)
    for d in ds:
        cyl(ebony,x,d,2.251,.006,.518,n=5)
        cyl('ffcb67',x,d,2.116,.091,.187,n=14)
        cyl(white_light,x,d,2.107,.083,.023,n=14)
        for z in [2.128,2.294]:
            cyl('c99755',x,d,z,.093,.009,n=14)
        area(x,d,2.064,15,.509,(1,.72,.47))
for j in range(7):
    z=1.828+j*.067
    r,t=[.108+.051*sin(i*pi/7) for i in (j,j+1)]
    cyl('ffcb67',.996,8.687,z,r,.067,t,n=16)
    cyl('c46837',.996,8.687,z,r+.003,.005,n=16)
for z in [1.792,2.296]:
    cyl(ebony,.996,8.687,z,.11,.036)
cyl(ebony,.996,8.687,2.315,.007,.465)
area(-1.519,.27,1.91,47,2.06,(1,.853,.691),(-1.519,2.959,.41))
area(1.514,.27,1.91,47,2.06,(1,.853,.691),(1.514,2.959,.41))
area(2.253,5.96,1.82,22,1.163,(1,.961,.855))
area(-.561,9.26,2.329,18,.764,(1,.795,.606))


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
