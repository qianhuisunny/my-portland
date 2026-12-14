"""Symposium Coffee · Tigard. Blender 4.3 / bpy, SAMPLES=12 by default.
One metre per unit, +x to the right facing the Main Street entrance, +y into the cafe.
Rebuild the two GLBs, packed source and direct+indirect diffuse UV1 atlas.
Footprints from OpenStreetMap ways 456654794 & 354091084, rounded to 1 cm
in the project grid. © OpenStreetMap contributors, ODbL 1.0
https://www.openstreetmap.org/copyright. Facade subdivision, window and
door positions, roof pitch, furnishing and interior layout are estimates.
"""
from math import atan2, ceil, cos, hypot, pi, sin, tau
from pathlib import Path
from random import Random
import os

import numpy as np
import bpy
from mathutils import Vector


out = Path(__file__).resolve().parent
rng = Random(12345)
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
scene.world = bpy.data.worlds.new('Morning')
scene.world.color = (.28, .36, .48)

# Use a small number of vertex-coloured batches for all fixtures.
ink, coal, nickel, glass = '1f292f', '424449', 'c1c9c7', 'bde8ea'
nut, cedar, oak, maple = '683e31', '935539', 'b47446', 'e4a569'
tile, ivory, gold, brass = '386b66', 'fff2cf', 'ffbc69', 'd59751'
red, rose, green, jade = 'bf413a', 'eb7a71', '287357', '9fbf69'
white_light = 'ffebad'
glow = {white_light, 'ffcb67', 'c0fff7'}
clad, casing, pine = 'deded3', '2f6059', '264544'
stone, latte, linen, clay = 'a19c90', 'e0c2a1', 'f5e3cd', 'b55d42'
siding = ['d6d7cb', 'd1d3ca', 'dad9ce', 'd9dad1']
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
    for j in range(12):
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
    for i in range(5):
        u, v = x+.197*k*cos(i*2.4), y+.197*k*sin(i*2.4)
        h = z+k*rng.uniform(.566, .789)
        rod(green, (x, y, z+.32*k), (u, v, h), .007*k, n=5)
        cyl(rose if i%3 else red, u, v, h, .012*k, .047*k, .041*k, 6)
        cyl(gold, u, v, h+.048*k, .017*k, .009*k, n=6)


def bulb(x, y, z):
    cyl(ink, x, y, z+.049, .032, .047)
    cyl(white_light, x, y, z-.02, .047, .071, .027)
    cyl(white_light, x, y, z-.049, .023, .031, .047)


# Main Street, the plaza face and the attached Chamber of Commerce volume.
# The projected x,d coordinates use a single origin at the front wall midpoint.
plan = [(-5.02, 0), (5.02, 0), (5.42, 7.78), (5.95, 20.42),
        (1.17, 20.73), (1.25, 22.58), (-1.43, 22.70), (-1.50, 20.93),
        (-6.79, 21.16), (-7.32, 8.38), (-7.47, 4.73), (-4.88, 4.61)]


def facade(p, q, index):
    dx, dy = q[0]-p[0], q[1]-p[1]
    length, angle = hypot(dx, dy), atan2(dy, dx)
    c, s = cos(angle), sin(angle)

    def beam(m, u, z, outward, w, h, d):
        box(m, p[0]+c*u+s*outward, p[1]+s*u-c*outward, z, w, d, h, angle)

    def band(m, lo, hi, d=.152, outward=0):
        beam(m, length/2, (lo+hi)/2, outward, length+.004, hi-lo, d)

    def office(u, z, width, h):
        # Moulded sashes and deep recessed glass on the Chamber shell.
        for m, inc, out in [(pine, .22, .138), (clad, .094, .155), ('455c5f', 0, .179)]:
            beam(m, u, z, out, width+inc, h+inc, .054)
        for a in [-1, 1]:
            beam('596f70', u+a*width*.245, z+.091, .21, width*.437, h-.259, .018)
        beam(casing, u, z, .226, .068, h, .043)
        beam(casing, u, z+.161, .226, width, .047, .04)
        beam(pine, u, z-h/2-.051, .201, width+.31, .117, .23)
        beam(clad, u, z+h/2+.172, .21, width+.347, .095, .232)

    # The street elevation and the first 7.78 m of the plaza wall are open.
    if index in (0, 1):
        if index == 0:
            for side in (-1, 1):
                u = length/2+side*2.993
                beam(casing, u, .199, 0, 4.046, .481, .19)
                beam(glass, u, 1.596, -.003, 3.879, 2.282, .014)
                for x in [1.04, 2.961, 4.934]:
                    beam(pine, length/2+side*x, 1.373, 0, .18, 2.761, .247)
                    beam(casing, length/2+side*x, 1.373, .118, .09, 2.728, .039)
                for z in [.479, 2.272, 2.703]:
                    beam(pine, u, z, .023, 3.972, .082, .179)
                for z in [.386, .443]:
                    beam(clad, u, z, .096, 3.726, .028, .036)
                for j in range(4):
                    beam(pine, length/2+side*(1.52+.96*j), 2.472, .034, .039, .384, .092)
            beam(casing, length/2, 2.662, 0, 2.02, .284, .191)
            band(clad, 2.751, 4.168, .207)
        else:
            band(casing, -.071, .469)
            band(glass, .469, 2.868, .014)
            band(clad, 2.868, 4.168)
            for i in range(5):
                beam(pine, .094+i*(length-.188)/4, 1.641, 0, .184, 2.506, .24)
            for z in [.503, 2.384, 2.846]:
                beam(pine, length/2, z, -.008, length, .084, .228)
                beam(clad, length/2, z-.045, .112, length, .027, .033)
    else:
        band(clad, -.084, 4.185)
        band(pine, -.02, .418, .189)
        if index in (2, 8, 9):
            n = 4 if index != 9 else 1
            for j in range(n):
                office((j+.5)*length/n, 1.913, 1.673, 1.934)
        elif index == 5:
            beam(pine, length/2, 1.229, .148, 1.914, 2.458, .168)
            for side in (-1, 1):
                beam('475e5e', length/2+.45*side, 1.416, .252, .806, 1.914, .05)
                beam(brass, length/2+.166*side, 1.138, .294, .05, .456, .057)
    band(clad, 4.14, 7.981)
    for j in range(18):
        beam(rng.choice(siding), length/2, 4.234+j*.205, .078, length, .193, .061)
    for z, h, d, m in [(3.988, .147, .26, casing), (4.111, .108, .221, pine),
                        (7.79, .175, .312, casing), (7.933, .138, .364, pine)]:
        band(m, z-h/2, z+h/2, d, .088)
    beam(casing, .044, 5.952, .086, .142, 3.677, .11)
    n = 2 if index == 0 else round(length/3.153) if length > 2.57 else 0
    for j in range(n):
        office((j+.5)*length/n, 5.911, 2.144 if index == 0 else 1.512, 1.968)


for i, p in enumerate(plan):
    facade(p, plan[(i+1)%len(plan)], i)
face(coal, [(x, d, 7.954) for x, d in plan])
# Shallow gable on the street-facing bay, with a small louvred vent.
for d, x, w in [(-.085, 0, 5.02), (7.81, .398, 5.02)]:
    face(clad, [(x-w, d, 7.888), (x+w, d, 7.888), (x, d, 9.519)])
for s in [-1, 1]:
    face(pine, [(0, -.297, 9.58), (s*5.266, -.297, 7.94),
                (.4+s*5.266, 7.853, 7.94), (.4, 7.853, 9.58)])
    sloped(casing, s*2.626, -.275, 8.716, 5.258, .103, .129, -.311*s)
    sloped(clad, s*2.626, -.274, 8.604, 5.258, .106, .061, -.311*s)
rod(casing, (0, -.119, 8.598), (0, -.177, 8.598), .411, n=24)
rod(pine, (0, -.181, 8.598), (0, -.228, 8.598), .326, n=24)
for j in range(-2, 3):
    box(clad, 0, -.238, 8.598+.103*j, .612-.071*abs(j), .052, .042)

# Sign board. Its lettering, menu type and interactive cup live in the browser.
box(pine, 0, -.139, 3.314, 6.307, .212, 1.126)
for z in [2.796, 3.823]:
    box(brass, 0, -.249, z, 6.238, .025, .027)
for x in [-2.328, 0, 2.328]:
    rod(ink, (x, -.213, 3.866), (x, -.456, 4.109), .026)
    rod(ink, (x, -.456, 4.109), (x, -.787, 4.109), .026)
    cyl(ink, x, -.787, 3.993, .026, .142)
    cyl(pine, x, -.787, 3.852, .212, .16, .066, 16)
    cyl(white_light, x, -.787, 3.836, .168, .021, n=14)
# Open doors folded against sidelights, with brass pull handles.
for s in [-1, 1]:
    for x in [1.063, 1.935]:
        box(oak, x*s, .222, 1.237, .089, .086, 2.474)
    for z in [.137, .961, 2.417]:
        box(oak, 1.497*s, .222, z, .944, .092, .105 if z>.2 else .274)
    box(glass, 1.497*s, .213, 1.348, .823, .018, 2.196)
    cyl(brass, s*1.809, .342, .831, .021, .549)
    for z in [.872, 1.339]:
        rod(brass, (s*1.809, .245, z), (s*1.809, .345, z), .012)
box(brass, 0, -.028, .009, 1.899, .213, .019)
box(pine, 0, .732, .008, 1.858, 1.068, .016)
for j in range(12):
    box(tile, 0, .271+.081*j, .018, 1.742, .027, .006)

piece = 'room'
box('b38156', .036, 3.757, -.067, 9.843, 7.514, .134)
box('8d754f', .051, 3.768, 4.014, 9.892, 7.528, .123)
box(linen, -.02, 7.557, 1.984, 10.237, .103, 3.969)
box(latte, -4.789, 3.747, 1.973, .178, 7.494, 3.946)
box(pine, 0, 5.502, .497, 6.289, .765, .994)
box('cd8d54', 0, 5.46, .974, 6.4, .84, .092)
box(casing, 0, 7.101, .476, 7.881, .683, .952)
box(oak, 0, 7.097, .968, 7.995, .788, .088)
for s in [-1, 1]:
    box('d29c69', s*2.32, .72, .714, 1.28, .7, .072)

piece = 'detail'
for z, col in [(-.001, oak), (3.955, nut)]:
    face(col, [(4.902, 0, z), (5.007, 0, z), (5.396, 7.51, z), (4.902, 7.51, z)])
for j in range(-17, 18):
    box(nut, .276*j, 3.751, .00051, .005, 7.501, .001)
    for k in range(3):
        box(nut, .276*j+.138, .28+(j%3)*.724+k*2.511, .0006, .272, .007, .001)
for y in [.426, 2.653, 4.684, 6.826]:
    box(nut, .176, y, 3.811, 9.997, .181, .29)
for x in [-3.771, -1.992, -.013, 1.992, 3.771]:
    box('5c5434', x, 3.787, 3.873, .143, 7.505, .151)


def chair(x, y, a=0, color=casing):
    # Faces toward the street in its default orientation.
    def timber(u, v, z, w, d, h, m=nut):
        box(m, x+cos(a)*u-sin(a)*v, y+sin(a)*u+cos(a)*v, z, w, d, h, a)

    timber(0, 0, .393, .472, .441, .058)
    timber(0, 0, .441, .453, .428, .038, color)
    for u in [-.191, .191]:
        timber(u, -.18, .191, .054, .058, .378)
        timber(u, .185, .413, .054, .06, .819)
    for z in [.627, .757, .851]:
        timber(0, .182, z, .468, .051, .071, cedar)


def pendant(x, y, z, k=1):
    cyl(ink, x, y, z+.174*k, .009, 3.937-z-.173*k, n=6)
    cyl(brass, x, y, z+.141*k, .041*k, .156*k)
    cyl(pine, x, y, z, .219*k, .174*k, .061*k, 16)
    cyl(gold, x, y, z-.019*k, .223*k, .022*k, n=16)
    cyl(white_light, x, y, z-.026*k, .211*k, .009*k, n=16)
    bulb(x, y, z-.041*k)
    area(x, y, z-.142*k, 39, .511, (1, .726, .503))


for side in [-1, 1]:
    # Street window pair. The right-hand table is set by the live visit.
    x = 2.32*side
    cyl(ink, x, .72, 0, .254, .047, n=14)
    cyl(pine, x, .72, .047, .073, .636)
    chair(x, 1.45, 0, '307269')
    plant(side*3.892, .757, .009, 1.428)
    pendant(x, .76, 2.351, .83)
    # Little jars of cut flowers. Leave the centre of the tables open.
    cyl(tile, side*2.789, .628, .751, .058, .114, .026)
    for i in [-1, 0, 1]:
        u = side*2.789+.053*i
        rod(green, (side*2.789, .628, .853), (u, .622, 1.057-.014*i), .004, n=5)
        cyl(rose if i else gold, u, .622, 1.053-.014*i, .011, .037, .034, 7)
# Book and folded paper on the other table.
box(pine, -2.318, .729, .77, .302, .202, .04, -.19)
box(ivory, -2.318, .729, .79, .285, .188, .021, -.19)
box(clay, -2.318, .729, .807, .302, .202, .013, -.19)
box(brass, -2.313, .718, .814, .137, .063, .005, -.19)

# Plaza windows have a slim laptop bench, brass foot rail and three stools.
box(oak, 4.698, 3.848, .953, .56, 4.767, .092)
for y in [1.796, 3.828, 5.931]:
    box(nut, 4.776, y, .453, .091, .098, .906)
    pendant(4.641, y, 2.623, .694)
rod(brass, (4.634, 1.479, .282), (4.634, 6.09, .282), .022)
for y in [2.435, 3.799, 5.164]:
    cyl(ink, 4.038, y, .019, .211, .041)
    cyl(coal, 4.038, y, .051, .042, .559)
    cyl(cedar, 4.038, y, .61, .216, .044, n=16)
    cyl(clay, 4.038, y, .654, .199, .048, n=16)
# Small reading nook on the west wall.
box(nut, -4.117, 3.416, .222, .947, 3.795, .432)
box(pine, -4.479, 3.416, .66, .236, 3.895, .813)
for i in range(3):
    y = 2.192+1.214*i
    box(tile, -4.032, y, .455, .756, 1.195, .11)
    box('578178', -4.316, y, .799, .209, 1.168, .521)
    box(gold if i != 1 else clay, -4.103, y+.328, .747, .216, .392, .389, .161)
for y in [2.553, 4.241]:
    cyl(ink, -3.181, y, .011, .238, .045)
    cyl(coal, -3.181, y, .053, .043, .494)
    cyl(maple, -3.181, y, .543, .374, .06, n=18)
    chair(-2.413, y, -pi/2, 'b27348')
    pendant(-3.249, y, 2.481, .915)
for i in range(3):
    y = 2.187+1.242*i
    box(nut, -4.66, y, 2.121, .132, .973, 1.247)
    box(ivory, -4.582, y, 2.121, .031, .884, 1.156)
    box(['85a89a', 'ca925e', '617b78'][i], -4.561, y, 2.121, .024, .729, .961)
    rod(gold, (-4.54, y, 2.361), (-4.53, y, 2.361), .121, n=18)
    for j in range(-2, 3):
        cyl(pine, -4.511, y+j*.135, 1.669, .096, .275+.216*cos(i+j), .004, 5)

# Counter fascia in alternating shades, inset kick strip and timber lip.
for j in range(40):
    box(rng.choice([nut, cedar, oak, '8c5335']), -3.008+.154*j, 5.092, .493, .139, .079, .859)
box(brass, 0, 5.036, .912, 6.33, .017, .039)
box(ink, 0, 5.039, .083, 6.19, .049, .136)
for x in [-2.122, 0, 2.122]:
    pendant(x, 5.047, 2.503, 1.081)
for x in [-1.64, 0, 1.64]:
    box(cedar, x, 7.443, 2.669, 1.603, .091, .919)
    box('232826', x, 7.386, 2.67, 1.47, .027, .79)
    box(brass, x, 7.361, 2.794, 1.284, .007, .01)
    for j in range(6):
        z = 2.729-.073*j
        width = rng.uniform(.227, .631)
        box(linen, x-.628+width/2, 7.362, z, width, .009, .017)
        box(latte, x+.543, 7.362, z, .112, .009, .019)
for side in [-1, 1]:
    for z in [1.549, 2.117, 2.656]:
        box(cedar, 3.417*side, 7.318, z, 1.78, .318, .078)
        box(white_light, 3.417*side, 7.228, z-.042, 1.702, .05, .009)
        for j in range(7):
            x = (2.673+.247*j)*side
            if z>2.6 and j == 5:
                plant(x, 7.32, z+.04, .493)
                continue
            bag = [tile, gold, clay, latte][j//2]
            box(bag, x, 7.337, z+.193, .178, .14, .301)
            box(linen, x, 7.261, z+.191, .136, .018, .098)
            box(ink, x, 7.247, z+.199, .071, .01, .012)
            box(nut, x, 7.337, z+.35, .181, .097, .027)


def crock(x, y, z, tone):
    cyl(tone, x, y, z, .042, .096, .061)
    cyl(nut, x, y, z+.097, .053, .002)
    for h in [.026, .071]:
        rod(tone, (x+.043, y, z+h), (x+.08, y, z+h), .007, n=6)
    cyl(tone, x+.08, y, z+.026, .008, .045, n=6)


# Three-group espresso machine on the west. The centre remains free for pickup.
x = -1.76
box(ink, x, 5.45, 1.077, 1.339, .597, .112)
box(tile, x, 5.31, 1.293, 1.315, .316, .437)
box(nickel, x, 5.46, 1.514, 1.361, .573, .21)
box(nut, x, 5.167, 1.424, 1.354, .035, .172)
box(brass, x, 5.149, 1.421, .588, .012, .034)
box(pine, x, 5.473, 1.632, 1.359, .546, .048)
for j in [-1, 0, 1]:
    u = x+j*.357
    cyl(nickel, u, 5.647, 1.349, .087, .076)
    rod(ink, (u, 5.681, 1.364), (u-.086, 5.861, 1.364), .022)
for j in range(7):
    crock(x-.552+j*.179, 5.476, 1.661, [ivory, clay, maple][j%3])
for x in [-2.921, -2.613]:
    box(ink, x, 5.451, 1.071, .272, .379, .093)
    cyl(coal, x, 5.42, 1.103, .127, .269)
    cyl(nickel, x, 5.42, 1.374, .131, .052)
    cyl(nut, x, 5.42, 1.429, .079, .226, .15)
    cyl(coal, x, 5.42, 1.654, .152, .043)
# Pastry vitrine: brass-edged clear panels, two trays of pastries.
box(nut, 2.014, 5.419, 1.052, 1.659, .616, .064)
box(glass, 2.014, 5.128, 1.337, 1.649, .011, .504)
box(glass, 2.014, 5.419, 1.596, 1.648, .579, .014)
for x in [1.205, 2.822]:
    box(glass, x, 5.419, 1.348, .012, .575, .506)
    for y in [5.133, 5.706]:
        box(brass, x, y, 1.336, .022, .022, .527)
for z in [1.082, 1.337, 1.589]:
    box(brass, 2.014, 5.122, z, 1.637, .027, .021)
    if z>1.5:
        continue
    box(white_light, 2.014, 5.208, z+.209, 1.537, .029, .012)
    box(linen, 2.014, 5.442, z+.013, 1.564, .481, .026)
    for j in range(7):
        x = 1.339+j*.226
        for k in range(2):
            y = 5.339+.19*k
            if z<1.2:
                cyl(clay, x, y, z+.028, .049, .073, .073, 8)
                cyl(maple, x, y, z+.101, .077, .046, .032, 10)
            else:
                cyl('bb7535', x, y, z+.029, .082, .031)
                for i in range(3):
                    cyl(nut, x+.041*sin(i*2), y+.039*cos(i*2), z+.059, .013, .009, n=6)

# Service wall: pump bottles and carafes, plus a glazed tile backsplash.
for j in range(4):
    for i in range(18):
        box([ivory, 'dfdbc7', 'd7ccb4'][(i+j)%3], -2.253+i*.265,
            7.48, 1.134+j*.185, .253, .057, .172)
for i in range(13):
    x = -2.138+.191*i
    cyl([clay, nut, green, 'c27b29'][i%4], x, 7.133, 1.013, .057, .199)
    cyl(ivory, x, 7.133, 1.091, .058, .09)
    cyl(brass, x, 7.133, 1.213, .058, .062, .026)
    cyl(ink, x, 7.133, 1.275, .014, .083)
    box(ink, x-.034, 7.133, 1.357, .089, .02, .021)
for i in range(4):
    x = 1.111+.34*i
    cyl(nickel, x, 7.096, 1.013, .115, .311)
    cyl(ink, x, 7.096, 1.328, .119, .058, .052)
    rod(ink, (x, 7.096, 1.376), (x, 6.929, 1.368), .023)
for y in [1.603, 3.637, 6.613]:
    area(0, y, 3.493, 89, 1.391, (1, .748, .491))
for x in [-2.61, 2.61]:
    area(x, .221, 1.949, 119, 2.089, (.964, .902, .802), (x, 3.917, .52))
    area(x, 6.462, 3.417, 53, 1.03, (1, .734, .527))
area(4.936, 3.811, 2.124, 218, 3.011, (1, .938, .83), (1.07, 3.583, 1.215))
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
print('Symposium Coffee assets complete', flush=True)
