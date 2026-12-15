"""Happy Lamb · Canyon Place. Blender 4.3 / bpy, SAMPLES=32 by default.
One metre per unit, +x to the right facing the front door, +y into the dining room.
Rebuild the two GLBs, packed source and indirect+direct diffuse UV1 atlas.
"""
from math import ceil, cos, pi, sin, tau
from pathlib import Path
from random import Random
import json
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
scene.cycles.samples = int(os.getenv('SAMPLES', '32'))
scene.cycles.max_bounces = 3
scene.cycles.diffuse_bounces = 2
scene.cycles.sample_clamp_indirect = 2.5
scene.view_settings.view_transform = 'Standard'
scene.world = bpy.data.worlds.new('Lunch')
scene.world.color = (.28, .36, .48)

# Use a small number of vertex-coloured batches for all fixtures.
ink, coal, nickel, glass = '1f292f', '424449', 'c1c9c7', 'bde8ea'
nut, cedar = '683e31', 'b4653d'
ivory = 'fff2cf'
red, green, jade = 'bf413a', '287357', '9fbf69'
white_light = 'ffebad'
glow = {white_light, 'fffce6'}
bone, chili, meat, fat = 'f7dba0', 'c23216', 'e35860', 'ffe3da'
groups = {}
piece = 'front'
surfaces = {glass: 'glass', '84817c': 'floor', 'ae6338': 'wood', 'cbbf82': 'seat', '514d46': 'stone'}


def face(color, points):
    kind = 'lamp' if color in glow else 'steel' if color == nickel else 'paint'
    kind = surfaces.get(color, kind)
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


# The light-up letters are on the outer face of the covered walkway.
# Its columns and corresponding obstacles belong to the city scene.
wall, shadow, carpet, sage = 'ae6338', '2d2827', '474542', 'cbbf82'
black, cloud, graphite = '202028', 'f4f4ee', '262328'
steel, walnut, baseboard = nickel, '733b25', '302a2c'
beige, top, ash, zinnia = 'c4b9aa', '514d46', '878888', 'ffad41'
layout = json.loads((out/'interactions.json').read_text())['layout']
box(beige, 0, -2.354, 4.80, 15.39, .149, 2.35)
box('d5d1c7', 0, -2.325, 6.064, 15.40, .260, .169)
box(beige, 0, -1.236, 5.92, 15.38, 2.24, .083)
for side in [-1, 1]:
    box(beige, side*7.657, -1.182, 4.667, .08, 2.36, 2.55)
for j in range(23):
    box(white_light, -7.25+j*.66, -2.46, 6.075, .04, .017, .026)
# Ribbed blue-gray panels wrap around the existing canopy.
box('566574', 0, -2.364, 3.386, 15.38, .122, .773)
for j in range(40):
    for z in (3.196, 3.578):
        box('7e92a5', -7.49+j*.384, -2.43, z, .377, .04, .375)
for x in (-7.34, 1.30, 7.34):
    box(beige, x, -2.29, 3.486, .448, .40, .969)
for x in (-5.74, -3.18, -.48, 2.92, 5.72):
    cyl(white_light, x, -1.24, 2.933, .087, .028, n=12)
box(black, 0, 0, 2.844, 15.399, .191, .26)
box(black, 0, 0, 2.162, 15.399, .133, .082)
box('88847b', 0, -.03, .006, 1.9, .294, .012)
box(carpet, 0, .618, .008, 1.885, 1.167, .016)
door = layout['secondaryExit']
for lo, hi, n in [(-7.65, -.93, 5), (.93, door-.52, 3), (door+.52, 7.65, 2)]:
    w = hi-lo
    mid = (lo+hi)/2
    box(glass, mid, .014, 1.416, w, .015, 2.621)
    for z, h in ((.061, .121), (.909, .042)):
        box(black, mid, .002, z, w, .129, h)
    for k in range(n+1):
        box(black, lo+w*k/n, .004, 1.404, .116 if k in [0, n] else .05, .148, 2.806)
for x, w in [(0, 1.82), (door, 1.02)]:
    box(glass, x, .014, 2.447, w, .015, .5)
# Single secondary exit by the right-hand booths. Hold the two main
# leaves open, with matching black kick plates and horizontal push bars.
for x, y, a in [(door, 0, 0), (-.879, .45, pi/2), (.879, .45, pi/2)]:
    box(glass, x, y, 1.086, .832, .018, 2.013, a)
    for side in (-1, 1):
        box(black, x+side*.418*cos(a), y+side*.418*sin(a), 1.082, .058, .083, 2.089, a)
    for z, h in [(.092, .162), (.948, .065), (2.059, .1)]:
        box(black, x, y, z, .893, .102, h, a)
    box(steel, x-.047*sin(a), y+.047*cos(a), .962, .755, .08, .032, a)

# Continuous architectural surfaces receive the Cycles bake and UV1.
piece = 'room'
box('84817c', 0, 7.31, -.063, 15.24, 14.62, .126)
box(shadow, 0, 7.31, 3.103, 15.30, 14.62, .123)
box(wall, 0, 14.662, 1.535, 15.30, .113, 3.07)
for side in (-1, 1):
    box(wall, side*7.607, 7.31, 1.531, .121, 14.62, 3.062)
box(wall, -.407, 4.505, 1.522, 3.293, .182, 3.044)
box(wall, -2.03, 3.348, 1.525, .166, 2.42, 3.05)
box(wall, -4.85, 2.30, 1.53, 5.36, .111, 3.06)
box('69666a', -.323, 3.15, .53, 2.976, .727, 1.06)
for x, d, length in [(-4.99, 6.603, 4.286), (2.165, 5.685, 6.237)]:
    box(wall, x, d, .604, .16, length, 1.208)
for x in (-5.015, 5.015):
    box(wall, x, 10.40, .606, 4.987, .151, 1.212)
    box(wall, x*.487, 12.543, .606, .147, 4.315, 1.212)

piece = 'detail'
for side in (-1, 1):
    box(baseboard, side*7.521, 7.31, .084, .06, 14.60, .168)
    box('ece1c9', side*7.474, 7.31, 2.905, .17, 14.59, .235)
for x in (-5.015, 5.015):
    box(walnut, x, 10.40, 1.226, 5, .18, .05)
    box(walnut, x*.487, 12.54, 1.226, .18, 4.32, .05)
for x, d, w in [(-4.99, 6.603, 4.286), (2.165, 5.685, 6.237)]:
    box(walnut, x, d, 1.229, .199, w, .05)
for j in range(1, 16):
    box('1f1f24', 0, .905*j, 3.038, 15.03, .009, .005)
for j in range(-8, 9):
    box('1f1f24', .905*j, 7.31, 3.038, .009, 14.58, .005)
for x in (-5.5, -1.615, 1.743, 4.747):
    for y in (.742, 2.98, 5.384, 7.687, 9.84, 12.612):
        cyl(nickel, x, y, 3.013, .088, .03)
        cyl(white_light, x, y, 3.009, .072, .008)
        area(x, y, 2.983, 51, .472, (1, .823, .658))
for x in (-5.3, -.75, 4.1):
    area(x, .26, 2.258, 187, 3.11, (.892, .914, 1), (x, 4.59, .9))


def plant(x, d, z, scale):
    cyl(cloud, x, d, z, .135*scale, .313*scale, .19*scale, 12)
    for j in range(4):
        a = j*2.4
        tx = x+.123*scale*cos(a)
        ty = d+.123*scale*sin(a)
        peak = z+(1.46-.129*j)*scale
        rod(nut, (x, d, z+.273*scale), (tx, ty, peak), .017*scale, n=5)
        for k in range(8):
            b = k*2.4
            u, v = cos(b)*scale, sin(b)*scale
            h = peak-.055*k*scale
            face(['719357', '729252', '597548', '8ea364'][k%4],
                 [(tx, ty, h), (tx+.1*u+.047*v, ty+.1*v-.047*u, h+.043*scale),
                  (tx+.228*u, ty+.228*v, h-.1*scale), (tx+.1*u-.047*v, ty+.1*v+.047*u, h+.043*scale)])


def stool(x, d):
    box(zinnia, x, d, .408, .352, .352, .058)
    for i in (-1, 1):
        for j in (-1, 1):
            rod('e59435', (x+.165*i, d+.165*j, 0), (x+.115*i, d+.115*j, .39), .026, .061, 6)
        box(zinnia, x+.153*i, d, .422, .058, .33, .071)


# The waiting enclosure sits beside the glazing. The lattice stands
# in front of a lining, leaving a real cavity and a repeated shadow.
for j in range(13):
    box(ash, -4.82, 2.046, .029+j*.25, 5.44, .134, .058)
for i in range(23):
    box('a8a49a', -7.52+i*.246, 2.046, 1.53, .049, .137, 3.06)
for d in (.385, 1.15, 1.8):
    stool(-7.19, d)
for x in (-6.534, -5.892, -5.25, -4.608, -3.966, -3.324):
    stool(x, .391)
    if x < -4.0:
        stool(x, 1.739)
box(black, -7.422, 1.071, 2.017, .123, 1.489, .882)
box('28353b', -7.353, 1.071, 2.017, .017, 1.429, .819)
plant(-2.437, 1.799, 0, 1.24)
# Host desk, POS, waitlist and round sign.
rx, ry = layout['register']
box(black, rx, ry, .076, 3.10, .81, .152)
box(black, rx, ry, .975, 3.149, .823, .219)
box('454040', rx, ry, 1.086, 3.16, .828, .01)
box(cloud, rx, ry-.195, 1.098, .581, .328, .01)
for i in range(6):
    box(ash, rx, ry-.294+.041*i, 1.106, .412, .005, .002)
box(black, rx+.997, ry+.044, 1.117, .263, .203, .043)
box(black, rx+.997, ry+.065, 1.222, .041, .042, .212)
box(graphite, rx+.997, ry+.052, 1.33, .427, .072, .251)
box('37424b', rx+.997, ry+.008, 1.335, .35, .035, .162)
plant(rx-1.133, ry, 1.097, .405)
rod('4f5c62', (rx, 4.404, 2.087), (rx, 4.331, 2.087), .542, n=36)
area(rx, 3.81, 2.85, 52, .64, (1, .741, .508), (rx, 4.399, 1.88))
# Backed service line, low chiller and stacked stone surround.
box(baseboard, -4.84, 2.965, .483, 4.93, 1.041, .966)
box(steel, -4.84, 2.985, .966, 5, 1.113, .058)
box(steel, -4.84, 2.656, 1.067, 4.993, .454, .218)
for z in range(11):
    for i in range(10):
        box(rng.choice(['b3a894','827564','b1b1a7','786b5e']), -7.12+i*.508,
            2.401, 1.244+.148*z, .506, rng.uniform(.058,.112), .147)
for i in range(15):
    x = -7.112+.32*i
    flavor = [green, chili, 'e8b961', jade, '72362b'][i%5]
    for j in (0, 1):
        y = 3.042+.312*j
        cyl(steel, x, y, .996, .131, .028, .139)
        cyl(flavor, x, y, 1.028, .117, .004)
        rod(steel, (x, y, 1.034), (x+.134, y-.06, 1.139), .006, n=5)
    box(ink, x, 2.663, 1.187, .297, .348, .021)
    box(flavor, x, 2.663, 1.197, .274, .325, .009)
for i in range(3):
    area(-6.41+1.56*i, 2.984, 2.58, 39, .864)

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
            rod(nickel, (x+.242*s, y+.067*i, .897), (x+.291*s, y+.067*i, .917), .011, n=5)
        rod(nut, (x+.291*s, y-.072, .917), (x+.291*s, y+.072, .917), .015, n=6)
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
    box('bb8b5a', x, y, .768, .35, .278, .036)
    box(ivory, x, y, .787, .329, .261, .008)
    for j in range(9):
        a = x-.129+.064*(j%5) + (.032 if j>=5 else 0)
        z = .833 if j < 5 else .898
        rod(meat, (a, y-.106, z), (a, y+.106, z), .034, n=9)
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


def hood(x, y, large=False):
    if large:
        for j in range(6):
            cyl(cedar, x, y, 2.489+.099*j, .719, .074, n=18)
            cyl(nut, x, y, 2.473+.099*j, .706, .018, n=18)
        cyl(steel, x, y, 2.214, .735, .266, n=24)
        cyl(black, x, y, 2.196, .681, .018, n=24)
    else:
        for j in range(6):
            box(cedar, x, y, 2.476+j*.104, 1.051, .603, .071)
            box('473329', x, y, 2.516+j*.104, .996, .547, .05)
        for s in (-1, 1):
            for t in (-1, 1):
                box(nut, x+.497*s, y+.28*t, 2.74, .048, .049, .612)
        box(steel, x, y, 2.282, 1.058, .614, .318)
        box('ada69d', x, y, 2.132, 1.061, .619, .021)
        box(graphite, x, y, 2.115, .991, .55, .019)
    z = 2.204 if large else 2.118
    cyl(black, x, y, z-.075, .134, .076, .097, 12)
    cyl('fffce6', x, y, z-.083, .118, .011, n=16)
    area(x, y, z-.113, 39, .291, (1, .865, .744))


def place_setting(x, y, side):
    cyl(ink, x, y, .753, .093, .019, .109, 9)
    cyl('96bdbf', x, y, .772, .098, .004, n=9)
    cyl('465a60', x, y, .777, .035, .047, .067, 9)
    cyl('b6cbd0', x, y, .824, .064, .003, n=9)
    box(cloud, x+.133*side, y, .756, .057, .229, .009)
    for d in (.124, .142):
        box(nut, x+d*side, y, .763, .008, .212, .009)


def burner(x, y, hot, hero=False):
    box(steel, x, y, .748, .472, .472, .012)
    box(graphite, x, y, .755, .453, .453, .007)
    if hot:
        pot(x, y, hero)
    else:
        for m, r, h in [(ash, .189, .76), (black, .181, .761), (ash, .107, .762), (graphite, .097, .763)]:
            cyl(m, x, y, h, r, .001, n=18)


def booth(x, y):
    hot = [x, y] in layout['simmering']
    hero = [x, y] == layout['simmering'][0]
    # Back-to-back cushions with a thin welt and recessed charcoal plinth.
    for sign in (-1, 1):
        by = y+sign*.753
        box(black, x, by, .122, 1.479, .45, .244)
        box('a49c6d', x, by, .336, 1.565, .513, .212)
        box('e5d89b', x, by, .429, 1.57, .515, .018)
        box(sage, x, by, .45, 1.563, .503, .036)
        box(sage, x, y+sign*.958, .862, 1.573, .135, .873)
        box('e2d6a0', x, y+sign*.959, 1.301, 1.563, .131, .024)
        cyl(baseboard, x+sign*.561, y, .03, .042, .669)
        cyl(graphite, x+sign*.561, y, 0, .092, .032)
        box(ink, x+sign*.713, y, .606, .079, .223, .169)
        box(steel, x+sign*.756, y, .61, .009, .218, .149)
        rod(ink, (x+sign*.759, y, .61), (x+sign*.771, y, .61), .051)
        rod(steel, (x+sign*.77, y, .61), (x+sign*.781, y, .61), .029)
        if not hot:
            for side in (-1, 1):
                place_setting(x+.421*side, y+.273*sign, sign)
        else:
            place_setting(x+.496*sign, y+.297*sign, sign)
    box(top, x, y, .717, 1.553, .883, .062)
    burner(x, y, hot, hero)
    if hot:
        lamb(x-.484, y+.064, hero)
        greens(x+.474, y-.077, hero)
    hood(x, y)


def large_table(x, y):
    cyl(graphite, x, y, 0, .461, .706, .344, 12)
    cyl(top, x, y, .688, 1.149, .06, n=32)
    for s in (-1, 1):
        burner(x, y+s*.366, False)
    for j in range(10):
        a = j*pi/5
        c, s = cos(a), sin(a)
        u, v = x+c*1.455, y+s*1.455
        cyl(graphite, u, v, .013, .142, .426, .091)
        box('bda796', u, v, .458, .485, .479, .087, a)
        box('c4b1a1', u+.207*c, v+.207*s, .709, .08, .464, .556, a)
        place_setting(x+c*.987, y+s*.987, 1 if c < 0 else -1)
    hood(x, y, True)


for x, y in layout['booths']:
    booth(x, y)
for x, y in layout['largeTables']:
    large_table(x, y)

# A folded restaurant tray stand by the end cushion.
x, y = layout['rack']
for j in (-1, 1):
    rod('ac402a', (x-.034, y+j*.232, 0), (x+.074, y+j*.232, .897), .022, n=6)
    rod('983728', (x+.03, y+j*.192, 0), (x+.07, y+j*.192, .91), .019, n=6)
    rod(steel, (x, y+j*.196, .37), (x, y+j*.243, .37), .014, n=6)
for z in (.227, .847):
    box('842718', x-.041+.116*z, y, z, .053, .474, .047)

# Batch by material. Bake diffuse illuminance only into non-overlapping UV1
# charts padded by four pixels on each side, independent of the metre UVs.
size = 1024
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
    if part == 'room' or kind in ('seat', 'stone', 'steel'):
        uv = mesh.uv_layers.new(name='Metres')
        for f in mesh.polygons:
            drop = max(range(3), key=lambda k: abs(f.normal[k]))
            for i, vi in zip(f.loop_indices, f.vertices):
                x, y, z = verts[vi]
                uv.data[i].uv = (x if drop != 0 else y, y if drop == 2 else z)
    if part == 'room':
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
for obj in parts['room']:
    nodes = obj.active_material.node_tree.nodes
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
scene.view_settings.exposure = -.85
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
