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
clad, casing, pine = 'deded3', '314745', '253636'
stone, latte, linen, clay = 'a19c90', 'e0c2a1', 'f5e3cd', 'b55d42'
siding = ['e9e9e5', 'ebece7', 'e3e5df', 'e4e3dc']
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

    # The high timber hall spans only the projecting street bay. Both sides
    # have a glazed lifting door, flanked by a corner window facing Main.
    if index in (0, 1, 11):
        top = 5.34
        def siding_span(lo, hi, z0, z1):
            if hi <= lo or z1 <= z0:
                return
            beam(clad, (lo+hi)/2, (z0+z1)/2, 0, hi-lo, z1-z0, .148)
            for i in range(ceil((z1-z0)/.159)):
                h = min(.159, z1-z0-.159*i)
                beam(rng.choice(siding), (lo+hi)/2, z0+i*.159+h/2, .084, hi-lo, h-.009, .041)

        def window(lo, hi, z0, z1, garage=False):
            width = hi-lo
            mid = (lo+hi)/2
            beam(glass, mid, (z0+z1)/2, 0, width, z1-z0, .018)
            for u in (lo, hi):
                beam(coal, u, (z0+z1)/2, .034, .127, z1-z0+.126, .174)
                beam(clad, u, (z0+z1)/2, .13, .054, z1-z0+.036, .041)
            for z in (z0, z1):
                beam(coal, mid, z, .031, width, .12, .153)
                beam(clad, mid, z, .133, width, .047, .054)
            if garage:
                for i in (1, 2, 3):
                    beam(nickel, mid, z0+(z1-z0)*i/4, 0, width, .076, .131)
                beam(nickel, mid, (z0+z1)/2, 0, .077, z1-z0, .105)
                for u in (lo, hi):
                    beam('7f8489', u, 2.08, -.124, .069, 4.15, .1)
            else:
                beam(coal, mid, z1+.131, .031, width+.31, .077, .206)

        if index == 0:
            for lo, hi in [(0,.28),(3.86,4.761),(5.959,7.06),(9.76,length)]:
                siding_span(lo, hi, 0, 2.61)
            for lo, hi in [(.28,3.86),(7.06,9.76)]:
                siding_span(lo, hi, 0, .449)
                window(lo, hi, .449, 2.61)
            siding_span(4.761, 5.959, 2.403, 2.61)
            siding_span(0, length, 2.61, top)
            for x in (4.761,5.959):
                beam(nut, x, 1.179, .03, .102, 2.386, .207)
            beam(nut, 5.36, 2.36, .025, 1.29, .106, .22)
            beam(coal, 4.42, 1.68, .121, .392, .162, .044)
        elif index == 1:
            siding_span(0, .26, 0, top)
            window(.26, 1.71, .442, 2.61)
            siding_span(.26, 1.71, 0, .442)
            siding_span(.26, 1.71, 2.61, 3.126)
            window(.26, 1.71, 3.126, 4.213)
            siding_span(.26, 1.71, 4.213, top)
            siding_span(1.71, 2.004, 0, top)
            window(2.004, 4.48, .061, 2.862, True)
            siding_span(2.004, 4.48, 2.862, top)
            siding_span(4.48, length, 0, top)
        else:
            window(.145, 2.568, .063, 2.862, True)
            siding_span(0, .145, 0, top)
            siding_span(.145, 2.568, 2.862, top)
            siding_span(2.568, 2.869, 0, top)
            window(2.869, length-.26, .442, 2.61)
            siding_span(2.869, length-.26, 0, .442)
            siding_span(2.869, length-.26, 2.61, 3.126)
            window(2.869, length-.26, 3.126, 4.213)
            siding_span(2.869, length-.26, 4.213, top)
            siding_span(length-.26, length, 0, top)
        if index != 0:
            band(pine, 5.21, 5.36, .255, .079)
        beam(pine, .047, 2.664, .123, .113, 5.322, .112)
        return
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
# Rear offices are taller than the porch eaves.
face(coal, [(x, d, 7.954) for x, d in plan[2:-1]])
face(clad, [(-7.41, 4.67, 7.954), (-4.85, 4.63, 7.954),
            (-4.81, 7.79, 7.954), (-7.3, 8.42, 7.954)])
for j in range(10):
    z = 5.43 + j*.184
    w = max(.12, 10.04-1.001*j)
    box(rng.choice(siding), 0, 0, z, w, .154, .181)
for side in [-1,1]:
    sloped(pine, side*2.665, 3.67, 6.164, 5.41, 8.232, .163, -.354*side)
    sloped(coal, side*2.665, -.463, 6.164, 5.41, .103, .29, -.354*side)
    sloped(clad, side*2.665, -.521, 6.219, 5.41, .066, .082, -.354*side)
    x = .96*side
    box(pine, x, -.102, 5.339, 1.584, .109, .987)
    box('6b8286', x, -.17, 5.339, 1.384, .035, .775)
    box(clad, x, -.2, 5.339, .066, .061, .805)
    box(pine, side*5.306, 3.691, 5.181, .227, 8.338, .236)
# Cantilevered canopy with a long white sign at the outer lip and string lights.
box(pine, 0, -.913, 3.085, 10.252, 1.904, .201)
box(clad, 0, -1.882, 3.123, 10.311, .078, .128)
box(clad, 0, -1.73, 3.488, 7.788, .128, .629)
for x in [-4.85,-1.074,1.81,4.85]:
    box(pine, x, -.166, 2.612, .124, .191, .936)
    box(pine, x, -.948, 2.93, .14, 1.724, .143)
    rod(pine, (x, -.18, 2.187), (x, -1.193, 2.94), .079)
    rod(clad, (x, -1.749, 3.775), (x, -2.096, 4.124), .026)
    cyl(clad, x, -2.096, 3.93, .157, .181, .055, 12)
    cyl(white_light, x, -2.096, 3.921, .138, .018)
for i in range(16):
    x = -4.831+.64*i
    bulb(x, -1.721, 2.819)
    cyl(coal, x, -1.721, 2.895, .013, .122)
rod(coal, (-5.09, -.116, 2.32), (-5.09, -1.173, 2.32), .019)
box(clad, -5.088, -.658, 1.856, .057, .789, .838)
# Single wood door held open inwards. Keep the floor threshold passable.
for y in [0, .994]:
    box(nut, .898, y, 1.191, .079, .13, 2.336)
for z,h in [(.238,.459),(1.016,.141),(2.251,.154)]:
    box(nut, .898, .489, z, .085, 1.06, h)
box(glass, .898, .5, 1.369, .027, .94, 1.794)
cyl(brass, .803, .917, .896, .021, .35)
box(nut, .34, -.047, .015, 1.128, .195, .031)
box(coal, .34, -.691, .021, 1.23, .914, .041)
# Timber deck wraps the southern corner.
for i in range(32):
    box(rng.choice(['997458','aa8563','b38b6b']), -5.06+.151*i, -.82, .054, .146, 1.61, .113)
for i in range(15):
    box(rng.choice(['997458','aa8563','b38b6b']), -5.21-.151*i, 1.398, .054, .146, 6.016, .113)
for x in [-4.4, -3.25, -2.1, -.95]:
    for i in range(-3,4):
        u = x+.083*i
        rod('80604c', (u,-.49,.399), (u,-.18,1.09-.018*i*i), .038, n=6)
        box('946f53', u, -.718, .451, .074, .655, .06)
    for s in [-1,1]:
        rod(nut, (x+.301*s,-.42,.113), (x+.301*s,-.977,.522), .045)
        box(cedar, x+.325*s, -.934,.372,.071,.076,.538)
        box('836048', x+.332*s, -.737,.646,.129,.76,.058)
for y in [-.58, 1.885, 3.839]:
    cyl(ink, -6.25, y, .119, .043, .676)
    cyl(coal, -6.25, y, .789, .431, .052, n=20)
    for s in [-1,1]:
        x = -6.25+s*.613
        box(coal, x, y, .562, .399, .384, .035)
        for k in [-1,1]:
            box(ink,x+s*.158,y+.162*k,.558,.027,.022,.879)
            box(ink,x-s*.158,y+.162*k,.331,.027,.022,.437)
        box(coal,x+s*.158,y,.93,.051,.351,.131)
plant(-5.37, -1.086, .109, 1.59)
plant(2.09, -.411, .017, 1.36)
plant(4.7, -.573, .017, 1.83)

piece = 'room'
# Large surfaces alone receive the second UV set. The bar is at the plaza side,
# with a return toward the back and round handoff at its open end.
box('8c7970', .098, 3.84, -.068, 10.108, 7.68, .136)
for side in [-1,1]:
    sloped('e2b34d', side*2.59, 3.844, 6.061, 5.216, 7.728, .067, -side*.354)
box('ad9984', .077, 7.628, 3.56, 10.76, .111, 7.12)
box('ac9885', -4.849, 6.107, 2.83, .103, 3.056, 5.66)
box(oak, 2.933, 4.902, .513, 4.483, .782, 1.026)
box('c38b52', 2.933, 4.902, 1.034, 4.544, .845, .096)
box(oak, 1.13, 5.735, .53, .865, 1.041, 1.06)
box('ad713d', 1.13, 5.735, 1.071, .912, 1.06, .066)
box(coal, 3.022, 7.118, .475, 4.267, .69, .95)
box(ink, 3.022, 7.118, .98, 4.277, .737, .069)
for side in [-1,1]:
    box('c79765', side*2.62, .729, .714, 1.236, .741, .072)

piece = 'detail'
# Staggered grey-brown planks and grain marks over the baked base.
for j in range(-22,24):
    x = .216*j
    box('473a35', x, 3.791, .001, .006, 7.58, .002)
    for k in range(4):
        y = .17 + (j%3)*.599 + k*1.93
        box('6b5b52', x+.108, y, .0016, .216, .006, .003)
        for i in range(2):
            y1 = y + rng.uniform(.039,1.142)
            if y1 < 7.15:
                box(rng.choice(['7c6962','978275','75635b']), x+rng.uniform(.018,.191),
                    y1, .0015, rng.uniform(.004,.028), rng.uniform(.214,.732), .001)
# Exposed silver-blue trusses, knee braces, plates and fasteners.
steel = '89959a'
for y in [.209, 1.844, 4.613, 7.349]:
    box(steel,.061,y,4.914,10.241,.156,.224)
    box('aab3b0',.061,y,4.815,10.254,.194,.052)
    box(steel,0,y,5.834,.143,.136,1.913)
    for s in [-1,1]:
        sloped(steel,2.523*s,y,5.862,5.133,.175,.201,-s*.354)
        sloped('b8c4c3',2.523*s,y,5.765,5.14,.192,.054,-s*.354)
        rod(steel, (s*.055,y,4.91), (s*2.676,y,5.793), .081, n=6)
        x = (4.858 if s<0 else 4.953+.051*y)*s
        box(steel,x,y,2.5,.153,.157,5.015)
        box('b0b6b8',x,y,4.826,.215,.183,.543)
        for i in range(3):
            rod(coal, (x,y-.09,4.684+.131*i), (x,y-.119,4.684+.131*i),.021)
for x in [-2.64,0,2.64]:
    box(steel,x,3.761,6.764-abs(x)*.354,.138,7.531,.126)
for i in range(6):
    x = -2.819 + i*1.25
    box(nut,x,7.547,4.717,1.01,.085,1.578)
    box('383c41',x,7.473,4.717,.877,.049,1.451)
    box(coal,x,7.431,4.717,.036,.041,1.451)
# Glazed meeting-room partition at the far left.
box('c2aa91',-3.899,6.534,1.583,2.048,2.01,3.166)
box('695d54',-3.913,5.481,1.436,1.644,.062,2.117)
box('99b2b3',-3.913,5.42,1.447,1.479,.044,1.946)
for z in [.445,1.368,2.438]:
    box(ivory,-3.913,5.398,z,1.612,.077,.047)
for x in [-4.71,-3.915,-3.119]:
    box(ivory,x,5.392,1.449,.051,.066,2.031)
box(coal,-1.841,7.532,1.269,1.191,.137,2.54)
box('a47552',-1.839,7.434,1.228,1.089,.066,2.456)
cyl(nickel,-1.431,7.379,1.041,.023,.248)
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


def crock(x, y, z, tone):
    cyl(tone, x, y, z, .042, .096, .061)
    cyl(nut, x, y, z+.097, .053, .002)
    for h in [.026, .071]:
        rod(tone, (x+.043, y, z+h), (x+.08, y, z+h), .007, n=6)
    cyl(tone, x+.08, y, z+.026, .008, .045, n=6)



def pendant(x, y, z, k=1):
    top = 6.699-abs(x)*.354
    cyl(ink, x, y, z+.132*k, .009, top-z-.132*k, n=6)
    cyl('8a6237', x, y, z+.132*k, .063*k, .061*k)
    cyl(glass, x, y, z-.118*k, .085*k, .211*k, .094*k, n=12)
    cyl(glass, x, y, z+.093*k, .094*k, .053*k, .061*k, n=12)
    for t in [-.11,.129]:
        cyl('cba363',x,y,z+t*k,.091*k,.014*k,n=12)
    for i in range(7):
        u,v=x+.089*k*sin(i*tau/7),y+.089*k*cos(i*tau/7)
        cyl('d0ae67',u,v,z-.106*k,.0027,.213*k,n=5)
    bulb(x,y,z)
    if k>1.25:
        area(x,y,z-.162*k,21,.429,(1,.765,.437))


for i,x in enumerate([-3.971,-2.967,-1.832,-.632,.408,1.687,2.981,4.143]):
    for j,y in enumerate([1.013,3.546,5.926]):
        base = 3.97 if i in (2,3) and j==1 else rng.uniform(2.46,3.966)
        pendant(x, y+rng.uniform(-.317,.32), base, 1.71 if (i+j)%4==0 else 1.118)
for side in [-1,1]:
    x=side*2.62
    cyl(ink,x,.729,0,.254,.047,n=15)
    cyl(coal,x,.729,.047,.064,.636)
    chair(x,1.45,0,'635343')
    chair(x+side*.987,.708,-side*pi/2,'4e565c')
    plant(side*4.274,.625,.009,1.366)
    cyl(tile,x+side*.416,.639,.751,.054,.122,.029)
    for i in [-1,0,1]:
        u=x+side*.416+.053*i
        rod(green,(x+side*.416,.639,.853),(u,.622,1.057-.014*i),.004,n=5)
        cyl(rose if i else gold,u,.622,1.053-.014*i,.011,.037,.034,7)
for y in [2.494,4.257]:
    cyl(ink,-4.161,y,.012,.229,.049)
    cyl(coal,-4.161,y,.058,.039,.637)
    box('bea284',-4.161,y,.719,.812,.767,.063)
    for s in [-1,1]:
        chair(-4.119,y+s*.583,0 if s==1 else pi,'695341')
box(pine,-2.68,.703,.773,.305,.205,.042,-.16)
box(ivory,-2.68,.703,.801,.282,.194,.012,-.16)
box(clay,-2.68,.703,.816,.307,.207,.016,-.16)
# Weathered freestanding ladder. Its three shelves hold mugs, coffee and tees.
lx, ly = -1.724, 3.512
for i in [-1,1]:
    for j in [-1,1]:
        foot=(lx+.72*i,ly+.36*j,.023)
        peak=(lx+.075*i,ly+.31*j,3.249)
        rod('958574',foot,peak,.061,.061,4)
        for k in range(9):
            t=.092+.102*k
            u=lx+i*(.72-.645*t)
            v=ly+j*(.36-.05*t)
            if j==1:
                box('b8a99a',u,ly,t*3.243,.053,.711-.1*t,.048)
            cyl(nickel,u,v,t*3.243,.025,.054)
box(coal,lx,ly,3.251,.226,.762,.049)
for i in range(3):
    z = .728 + i*.425
    box('a46b41',lx,ly,z,1.735,.56,.046)
    for j in range(7):
        x=lx-.683+j*.222
        if i == 2:
            cyl(glass,x,ly,z+.026,.047,.169,.063,12)
            cyl('96765a',x,ly,z+.192,.067,.024,n=12)
        elif i==1:
            crock(x,ly,z+.024, [ivory,nut,'454041'][j%3])
        else:
            box(ink,x,ly,z+.171,.199,.177,.297)
            box(ivory,x,ly-.094,z+.168,.147,.014,.181)
            rod(coal,(x,ly-.101,z+.207),(x,ly-.111,z+.207),.047,n=14)
            box(coal,x,ly-.118,z+.115,.097,.012,.019)
box('363638',lx-.6,ly+.11,2.108,.466,.108,.842)
for s in [-1,1]:
    box('363638',lx-.6+s*.246,ly+.11,2.346,.153,.103,.316,s*.157)
    rod('98806b',(lx-.6,ly+.11,2.615),(lx-.6+s*.289,ly+.11,2.469),.013)
rod('b29d82',(lx-.6,ly+.11,2.609),(lx-.476,ly+.11,2.703),.019)

# Front POS, slatted oak sides, La Marzocco and round handoff facing left.
for j in range(8):
    z=.124+j*.119
    w=1.232+(j%3)*.483
    box(rng.choice(['ad7447','c8884f','b67f4c']),.687+w/2,4.492,z,w,.041,.118)
    box(rng.choice(['bc804b','cc9158','b88051']),2.935+w/2,4.492,z,4.471-w,.041,.118)
    box(rng.choice(['b7804e','c98848','b67f4c']),.674,5.363,z,.043,1.777,.118)
    for k in range(19):
        x = 1.021+k*.208
        box(rng.choice(['b9814b','c1854d','b97944']),x,4.469,z+rng.uniform(-.047,.047),
            rng.uniform(.126,.486),.005,rng.uniform(.002,.012))
        if k%3 == 1:
            box('aa723d',.647,4.642+.078*k,z+.017,.004,.273,.009)
box(ink,2.929,4.489,.053,4.55,.068,.107)
box(ink,.673,5.399,.053,.068,1.813,.107)
box(ink,2.583,4.82,1.123,.39,.286,.071)
box(ink,2.583,4.842,1.28,.362,.063,.247)
box('61747b',2.583,4.8,1.298,.308,.024,.179)
for i in range(3):
    cyl(ivory,1.885+.134*i,4.834,1.084,.052,.394+.067*i,.061,12)
    for j in range(8):
        cyl(latte,1.885+.134*i,4.834,1.235+.067*i+.031*j,.061,.009,n=12)
cyl(ink,.737,6.518,.003,.426,1.003,.592,n=32)
cyl('c18e5e',.737,6.518,.977,.618,.044,n=32)
box('a43227',.431,6.118,1.184,.038,.261,.341)
box(nickel,1.047,5.347,1.208,.532,1.226,.243)
box(ink,1.019,5.347,1.428,.598,1.196,.269)
box(nickel,.706,5.347,1.474,.044,1.205,.124)
box(coal,1.012,5.347,1.632,.616,1.237,.132)
box(nickel,.723,5.347,1.688,.084,1.233,.047)
for j in range(5):
    crock(.989,4.92+.206*j,1.711,nut if j%2 else ivory)
for i in [0,1]:
    x=1.545+.31*i
    cyl(ink,x,5.094,1.087,.138,.398)
    cyl(nickel,x,5.094,1.432,.143,.057)
    cyl('564439',x,5.094,1.487,.072,.287,.146)
    cyl(coal,x,5.094,1.773,.153,.039)
# Three lit pastry shelves. Keep glass and product layers separate.
px=4.209
box('b7804d',px,4.893,1.105,1.54,.659,.064)
for i in [0,1,2]:
    z=1.171+.28*i
    box(nut,px,4.571,z-.014,1.539,.041,.044)
    box(glass,px,4.566,z+.137,1.539,.015,.272)
    box(linen,px,4.89,z,.033+1.409,.533,.032)
    box(white_light,px,4.622,z+.237,1.419,.058,.017)
    for j in range(6):
        x=px-.556+.223*j
        for y in [4.766,5.009]:
            cyl('b16b38',x,y,z+.021,.073,.061,.087)
            cyl('d08843',x,y,z+.079,.088,.047,.053)
            for k in [0,1,2]:
                cyl(nut,x+.037*cos(2*k),y+.037*sin(2*k),z+.124,.013,.009,n=6)
        if j%2==0:
            box(coal,x+.069,4.622,z+.091,.151,.025,.09)
            box(ivory,x+.069,4.608,z+.091,.114,.012,.014)
for s in [-1,1]:
    box('bd8854',px+.769*s,4.889,1.571,.068,.679,.948)
box('bf8c58',px,4.889,2.038,1.609,.683,.077)
plant(3.804,4.831,2.081,.594)
# Blue service wall rises above the back bar at the plaza end.
face('273842',[(.22,7.422,.047),(5.273,7.422,.047),(5.273,7.422,3.822),
               (3.189,7.422,3.822),(.22,7.422,2.325)])
rod(oak,(.22,7.414,2.325),(3.189,7.414,3.822),.059)
box(oak,4.209,7.43,3.826,2.093,.121,.097)
for z in [2.313,3.119]:
    box(oak,4.17,7.327,z,1.677,.122,.812)
    box('232425',4.17,7.244,z,1.554,.048,.707)
    for j in range(6):
        box('d4c5ad',4.07,7.211,z+.122-.061*j,rng.uniform(.47,1.097),.011,.014)
for z,x,w in [(1.53,3.18,3.87),(1.986,1.62,2.09),(2.368,1.56,1.981)]:
    box(coal,x,7.204,z,w,.376,.049)
    for j in range(int(w/.176)):
        u=x-w/2+.134+j*.176
        col=rng.choice(['563726','a15c22','3b4631','4b2919'])
        cyl(col,u,7.166,z+.028,.055,.201,.056)
        cyl(col,u,7.166,z+.219,.056,.067,.022)
        cyl(col,u,7.166,z+.266,.022,.089)
        cyl(ivory,u,7.166,z+.097,.057,.099)
        cyl(coal,u,7.166,z+.345,.026,.028)
# Recessed spirits rack at the short wall beneath the antlers.
for z in [1.255,1.734,2.213]:
    box(coal,5.126,6.103,z,.308,1.382,.058)
    for j in range(7):
        y=5.555+.179*j
        col=['75351b','493719','9d4b24'][j%3]
        cyl(col,5.085,y,z+.036,.057,.217,.06)
        cyl(ivory,5.085,y,z+.105,.061,.081)
        cyl(col,5.085,y,z+.245,.06,.062,.023)
        cyl(col,5.085,y,z+.296,.022,.094)
        cyl(coal,5.085,y,z+.387,.024,.033)
for j in range(9):
    cyl(glass,3.143+.12*j,6.996,1.016,.041,.148,.047)
# Antlers above the shelves on the right-hand wall.
box(nut,5.207,5.886,2.995,.201,.289,.426)
for s in [-1,1]:
    for i in range(5):
        u,v=5.096-.049*i,5.886+s*(.081+.13*i)
        z=3.067+.144*i
        rod('d3bc94',(u,v,z),(u-.049,v+.13*s,z+.144),.025,.017)
        if 0<i<4:
            rod('d3bc94',(u,v,z),(u-.104,v-.128*s,z+.204),.021,.004)
for y in [1.603,3.637,6.613]:
    area(0,y,4.571,198,2.491,(1,.829,.659))
    area(0,y,4.461,91,2.312,(1,.934,.836),(0,y,6.648))
for x in [-2.61,2.61]:
    area(x,.232,1.962,217,2.237,(.964,.902,.802),(x,3.917,.52))
    area(x,6.462,3.417,88,1.03,(1,.734,.527))
for s in [-1,1]:
    area(4.751*s,3.268,2.124,213,2.362,(1,.938,.83),(s*1.07,3.583,1.215))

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
