"""Coffee.Cup at SW 116th Ave & Choban Ln. Blender 4.3, optional SAMPLES=12.
+X north along the customer side, +Y into the stand, +Z up, metres.
Origin on the ground at the drive-through service opening. After GLB export
the same axes are right, -Z and up in Three.js. See README.md for sources.
The Google Maps door close-up and overview photos show different finishes.
Use the blue two-part overview, with the stair and panel layout of the close-up.
Artwork, text, barista and order are separate browser layers.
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
scene.cycles.samples = int(os.getenv('SAMPLES', '12'))
scene.cycles.max_bounces = 3
scene.cycles.diffuse_bounces = 2
scene.cycles.sample_clamp_indirect = 2.5
scene.view_settings.view_transform = 'Standard'
scene.world = bpy.data.worlds.new('Cloudbreak')
scene.world.color = (.23, .27, .36)

# Use a small number of vertex-coloured batches for all fixtures.
ink, coal, nickel, glass = '1e1b1e', '424449', 'c1c9c7', 'bde8ea'
nut, cedar, oak, maple = '583425', '78452f', 'b47446', 'e4a569'
tile, ivory, gold, brass = '386b66', 'fff2cf', 'ffbc69', 'd59751'
red, rose, green, jade = 'bf413a', 'eb7a71', '287357', '9fbf69'
white_light = 'ffebad'
glow = {white_light, 'ffcb67', 'c0fff7'}
indigo, paper, rice, peach = '152437', 'e6cc9c', 'f4eedb', 'fa9765'
boards = ['526985', '546d90', '536f94', '5c7291', '567394']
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


# The wall finishes and roof lines change at x=-2.75. The short end of
# the taller blue section faces the restaurant patio. The serving face
# runs along the east side of both sections.
white, edge, sill = 'f1f0e9', 'cecfc9', '8796a2'
panel, skirt, pale, navy = 'edc28f', '464345', '9eb8d8', '1d293b'
roof, seam, iron = '494e56', '676e77', '343941'
sage = '74976f'


def sloping(m, x, y, z, width, depth, height, dx=0, dy=0):
    corners = [(x+u, y+v, z+u*dx+v*dy+t) for t in [-height/2, height/2]
               for u, v in [(-width/2, -depth/2), (width/2, -depth/2),
                            (width/2, depth/2), (-width/2, depth/2)]]
    for f in [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5),
              (2, 3, 7, 6), (3, 0, 4, 7)]:
        face(m, [corners[i] for i in f])


def standing_seams(x, y, z, w, d, slope, count, m):
    sloping(m, x, y, z, w, d, .07, dy=slope)
    for j in range(count+1):
        sloping(seam, x+w*(j/count-.5), y, z+.046, .021, d, .028, dy=slope)


def siding(x0, x1, z0, z1, y=.026, side=False):
    # 8 inch tongue-and-groove boards over a continuous darker plinth.
    n = max(1, round((x1-x0)/.19))
    step = (x1-x0)/n
    h, z = z1-z0, (z1+z0)/2
    for j in range(n):
        u = x0+step*(j+.5)
        if side:
            box(rng.choice(boards), -6.44, u, z, .037, step-.006, h)
        else:
            box(rng.choice(boards), u, y, z, step-.006, .067, h)


def trim(x, y, z, width, depth, height, side=False):
    # White sliding-window frame with a deeper sill and dark gasket.
    def bar(m, u, v, w, h, thick):
        if side:
            box(m, x, y+u, z+v, thick, w, h)
        else:
            box(m, x+u, y, z+v, w, thick, h)
    for s in [-1, 1]:
        bar(white, 0, s*height/2, width+.048, .043, depth)
        bar(white, s*width/2, 0, .043, height, depth)
        bar(iron, s*(width/2-.026), 0, .012, height-.045, depth*.73)
        bar(edge, 0, s*(height/2-.023), width-.045, .012, depth*.72)
    bar(white, 0, 0, .047, height-.023, depth*.94)


def post(m, x, y, bottom, top, w=.074):
    box(m, x, y, (bottom+top)/2, w, w, top-bottom)


# Taller annex: open side window, high transom and separate six-panel door.
# Frame around the three physical openings, including the transom.
box(skirt, -6.383, 1.35, .292, .121, 2.70, .584)
for i in range(30):
    box(coal, -6.447, .047+.09*i, .281, .021, .018, .551)
box(coal, -6.365, 1.873, 1.026, .116, 1.653, .906)
for y in [1.082, 2.637]:
    post(sage, -6.444, y, .573, 1.476)
for z in [.611, 1.465]:
    box(sage, -6.451, 1.853, z, .087, 1.627, .087)
for i in range(14):
    post(ink, -6.455, 1.155+i*.107, .64, 1.434, .019)
box(navy, -6.373, 1.886, 1.60, .107, 1.616, .236)
siding(1.08, 2.69, 1.507, 1.725, side=True)
for a, b in [(1.08, 1.424), (2.339, 2.70)]:
    box(navy, -6.369, (a+b)/2, 2.035, .113, b-a, .661)
    siding(a, b, 1.721, 2.357, side=True)
box(navy, -6.369, 1.89, 2.513, .113, 1.62, .324)
siding(1.08, 2.7, 2.351, 2.683, side=True)
trim(-6.45, 1.881, 2.031, .901, .078, .628, True)
box(glass, -6.42, 1.882, 2.03, .01, .881, .614)
box(indigo, -6.482, 1.88, 1.48, .038, .665, .482)
for a, b in [(0, .108), (1.082, 1.139)]:
    box(navy, -6.393, (a+b)/2, 1.606, .116, b-a, 2.145)
    siding(a, b, .581, 2.681, side=True)
box(edge, -6.405, .6, 1.612, .083, .944, 2.06)
box(white, -6.451, .6, 1.612, .026, .892, 2.044)
for j in [-1, 1]:
    y = .6+j*.204
    box(white, -6.461, .60+j*.462, 1.621, .104, .056, 2.106)
    for z, h in [(.965,.481), (1.774,.792), (2.384,.179)]:
        box('b3babc', -6.466, y, z, .011, .304, h)
        box(edge, -6.474, y, z, .008, .27, h-.031)
        box('e4e7e4', -6.479, y, z, .005, .236, h-.066)
box(white, -6.445, .6, 2.652, .129, .978, .062)
box(iron, -6.461, .6, .59, .11, .973, .018)
for z in [1.535,1.653]:
    rod(coal, (-6.458,.219,z), (-6.489,.219,z), .037, n=16)
    rod(brass, (-6.49,.219,z), (-6.531,.219,z), .025, .034, 16)
# Three stained steps with nosings over cross-grain risers.
for i in range(3):
    x, z = -6.988+.211*i, .194*(i+1)
    box(cedar, x, .6, (z-.029)/2, .211, 1.004, z-.029)
    box('ae6238', x-.1, .6, z-.111, .021, .97, .16)
    box(oak, x-.01, .6, z-.022, .228, 1.012, .044)
    for j in range(3):
        box('cc874f', x-.122, .60, z-.029-.033*j, .007, .997, .006)
    for y in [.17, 1.03]:
        rod(iron, (x-.12,y,z-.083), (x-.109,y,z-.083), .008)

# End-gable box sign, timber edge rail, fluorescent OPEN behind glazing.
for a, b in [(0,.401), (2.296,2.70)]:
    box('304868', -6.389, (a+b)/2, 2.991, .121, b-a, .636)
    siding(a, b, 2.675, 3.311, side=True)
box(glass, -6.394, 1.348, 2.989, .015, 1.895, .651)
box(ink, -6.433, 1.35, 3.022, .073, .591, .296)
for y in [1.09,1.61]:
    post(iron,-6.429,y,3.157,3.336,.013)
box('a69682', -6.51, 1.35, 3.742, .304, 2.758, .926)
box(indigo, -6.66, 1.35, 3.735, .041, 1.963, .604)
for y in [.326,2.374]:
    box('c1ad94',-6.669,y,3.736,.062,.086,.694)
for z in [3.323,4.132]:
    box('b19982',-6.656,1.35,z,.103,2.8,.117)
    for j in [0,1]:
        box('988169',-6.71,1.35,z+(j-.5)*.043,.007,2.76,.007)

# The east wall has an oversized COFFEE wordmark and a second, closed
# white slider. Vertical steel pickets and a weathered sage frame below.
box(skirt, -4.6, .062, .286, 3.7, .124, .572)
for i in range(41):
    box(coal, -6.397+i*.09, -.003, .286, .015, .016, .551)
box(coal, -4.6, .096, 1.05, 3.7, .103, .976)
for z in [.599,1.489]:
    box(sage,-4.6,.007,z,3.7,.066,.086)
for i in range(3):
    post(sage,-6.40+i*1.8,.002,.559,1.519,.089)
for j in range(2):
    for i in range(16):
        post(ink,-6.285+j*1.8+i*.104,-.002,.628,1.45,.017)
for x0, x1 in [(-6.45,-6.157),(-4.849,-2.75)]:
    box(navy,(x0+x1)/2,.065,2.099,x1-x0,.108,1.131)
    siding(x0,x1,1.533,2.665)
box(navy,-4.60,.061,2.982,3.7,.116,.642)
siding(-6.45,-2.75,2.659,3.309)
trim(-5.503,-.019,2.09,1.304,.083,1.128)
box(glass,-5.503,.022,2.09,1.278,.015,1.113)
for x in [-6.413,-2.796]:
    post('7e92a3',x,-.012,.033,3.348,.081)
for side in (0,2.7):
    box(iron,-4.60,side,3.682,3.7,.061,.778)
    for i in range(9):
        box('626c74',-4.60,side-.038,3.373+i*.076,3.65,.049,.038)
    for i in range(5):
        box(sill,-6.402+.901*i,side-.059,3.698,.061,.086,.788)
    for z in [3.309,4.042]:
        box(sill,-4.60,side-.062,z,3.722,.069,.073)
box(boards[1],-4.6,2.656,1.663,3.696,.086,3.326)
box(boards[1],-2.803,1.35,2.042,.098,2.696,4.084)
for j in range(8):
    box('a97c4e',-6.287+j*.48,1.35,4.063,.071,4.014,.134)
box('bf935c',-4.6,1.35,4.137,3.776,4.016,.05)
standing_seams(-4.6,1.35,4.213,3.819,4.03,0,19,'a75947')

# Adjacent lower bay. Two-tone paint with a wide white band, folded
# grey metal roof, end fin and the projecting triangular menu canopy.
box(skirt,-.38,.063,.115,4.74,.126,.23)
box(pale,-.38,.055,.614,4.74,.11,.771)
box(white,-.38,.022,.973,4.74,.072,.071)
for a,b in [(-2.75,-1.343),(.56,1.99)]:
    width, mid = b-a,(a+b)/2
    box(panel,mid,.059,1.918,width,.118,1.463)
    box(pale,mid,.051,1.175,width,.103,.372)
    box(white,mid,.013,1.415,width,.076,.119)
box(panel,-.39,.065,2.445,1.908,.13,.424)
box(edge,-.38,.013,2.555,4.74,.121,.144)
box(white,-.38,-.048,2.594,4.79,.121,.063)
# Offset panes overlap at the left. An actual opening remains for service.
for x in [-1.344,-.558,.558]:
    box(white,x,.012,1.644,.041,.108,1.24)
    box(edge,x+.015,.039,1.64,.021,.139,1.209)
for z in [1.033,2.227]:
    box(white,-.39,.023,z,1.955,.147,.052)
    box(iron,-.39,.014,z,1.926,.11,.008)
box(glass,-.948,.037,1.64,.746,.017,1.138)
box(white,-.969,.029,2.338,1.794,.104,.171)
# Fixed menu panels. Only the large board carries legible text in the UI.
box(indigo,1.12,-.044,1.639,.87,.052,1.237)
for z in [1.019,2.259]:
    box(white,1.12,-.061,z,.885,.018,.019)
for x in [.682,1.558]:
    box(white,x,-.061,1.639,.014,.018,1.254)
box('704b30',-2.11,-.04,1.58,.496,.064,.664)
box('3d484c',-2.11,-.073,1.58,.436,.009,.582)
for i in range(6):
    box(rng.choice([white,ivory,paper]),-2.11,-.082,1.793-.076*i,
        rng.uniform(.196,.371),.012,.017)
# A continuous counter from behind the slider to the customer side.
box(iron,0,.051,1.012,1.314,.975,.035)
box('dfbb85',0,.053,1.041,1.34,1.006,.038)
box('a36c3e',0,-.451,1.032,1.347,.014,.049)
for x in [-.48,.48]:
    rod(iron,(x,.017,.723),(x,-.35,.998),.022)
    post(iron,x,.005,.71,1.002,.04)

# Cream gable and cornice. The siding and rainwater details behind it
# remain visible on the left and right from the ends of the queue.
for side in [-1,1]:
    x = -.38+side*2.321
    box(panel,x,1.425,2.055,.098,2.85,1.188)
    box(pale,x,1.425,.771,.098,2.85,1.318)
    box(white,x,1.425,1.415,.105,2.85,.118)
    box(skirt,x,1.425,.091,.108,2.85,.181)
    post(white,x,.024,.025,2.632,.119)
    post(white,x,2.801,.025,2.632,.119)
    gutter=x-side*.116
    cyl(white,gutter,-.078,.15,.054,2.201,n=12)
    rod(white,(gutter,-.078,2.351),(gutter,-.204,2.472),.056,n=12)
    cyl(white,gutter,-.204,2.47,.055,.155,n=12)
    rod(edge,(gutter,-.078,.163),(gutter,-.153,.081),.054,n=10)
    for h in [.266,1.346,2.201]:
        cyl(edge,gutter,-.078,h,.059,.033,n=12)
box(panel,-.38,2.808,2.017,4.72,.085,1.254)
box(pale,-.38,2.808,.703,4.72,.085,1.398)
box(white,-.38,2.838,1.416,4.74,.086,.111)
for i in range(4):
    box(edge,-2.684+i*.068,2.023,2.968,.022,1.299,.682)
standing_seams(-.38,.6,2.815,4.87,1.89,.228,18,roof)
standing_seams(-.38,2.273,2.815,4.87,1.45,-.298,18,roof)
box(seam,-.38,1.546,3.043,4.88,.129,.058)
box(white,-.38,-.28,2.561,4.885,.184,.089)
box(white,-.38,2.957,2.56,4.82,.127,.083)
box(navy,1.92,1.418,3.015,.129,2.858,.855)
box(iron,1.913,1.419,3.458,.189,2.89,.052)
# Short, recessed vent slots at the remote end.
for y in [.579,1.73]:
    box('818489',2.00,y,1.861,.063,.794,.404)
    for i in range(6):
        box(edge,2.036,y,1.704+.06*i,.03,.765,.03)
for side in [-1,1]:
    for offset, depth in [(0,.127),(.064,.035)]:
        sloping(white,side*.754,-.378,3.078+offset,1.562,.105,depth,
                dx=-side*.474)
    sloping(roof,side*.759,.282,3.154,1.594,1.435,.066,dx=-side*.474)
    for j in range(6):
        x=side*(.045+j*.301)
        box(seam,x,.277,3.566-.474*abs(x),.016,1.447,.044)
    box(white,side*1.441,-.341,2.679,.091,.172,.196)
    rod(white,(side*1.372,-.013,2.329),(side*1.372,-.358,2.564),.048)
for y in [-.357,-.405]:
    face(ink,[(-1.503,y,2.709),(1.503,y,2.709),(0,y,3.433)])
box(white,0,-.357,2.666,3.041,.148,.098)
box('cfc3a8',0,.241,2.596,2.989,1.173,.079)
box(white_light,-.02,-.228,2.546,1.252,.081,.025)

# Interior. Room boxes receive their own baked UV1. Everything mounted on
# them is vertex-coloured detail, with metal and glass lit in real time.
piece = 'room'
box('c49766',-4.60,1.35,.54,3.47,2.48,.087)
box('b9a588',-4.60,1.35,3.262,3.47,2.6,.087)
box('e6d4b5',-4.60,2.53,1.919,3.45,.073,2.671)
box('75503a',-5.526,.431,1.266,1.723,.472,.552)
box(maple,-5.526,.431,1.55,1.766,.479,.053)
box('c9ac8f',-.399,1.429,.118,4.517,2.629,.113)
box(ivory,-.399,1.429,2.542,4.517,2.655,.108)
box('a8babc',-.399,2.73,1.317,4.513,.064,2.326)
box(ivory,-2.604,1.429,1.317,.074,2.534,2.326)
box(ivory,1.841,1.429,1.317,.076,2.534,2.326)
box('384e56',-.393,2.342,.583,4.323,.652,.846)
box('e4d4b9',-.393,2.334,1.034,4.355,.701,.056)
box('533f39',-.385,.414,.577,4.354,.578,.857)
box(oak,-.385,.42,1.012,4.345,.603,.033)
piece = 'detail'


def syrup(x, y, z, colour):
    cyl(colour,x,y,z,.044,.189,n=9)
    cyl(colour,x,y,z+.189,.044,.031,.02,9)
    cyl(colour,x,y,z+.219,.02,.042,n=8)
    cyl(paper,x,y,z+.046,.045,.105,n=9)
    cyl('dbc49e',x,y,z+.081,.046,.053,n=9)
    cyl(coal,x,y,z+.25,.022,.025,n=9)
    cyl(white,x,y,z+.274,.01,.032,n=7)
    box(white,x-.027,y,z+.306,.072,.018,.011)


def cups(x, y, z, count):
    cyl(white,x,y,z,.041,.119,.054,10)
    for i in range(count):
        h = z+.114+.011*i
        cyl('ece2cf',x,y,h,.052,.011,n=11)
        cyl(white,x,y,h+.006,.056,.005,n=11)


for x in [-5.93,-5.3,-4.69]:
    for z in [1.627,2.121,2.624]:
        box(oak,x,2.33,z,.601,.256,.046)
        for k in range(3):
            box(rng.choice(['997353','c79a6a','5a6d7e']),x+.163*(k-1),2.315,z+.132,.133,.128,.221)
            box(paper,x+.163*(k-1),2.24,z+.141,.076,.014,.079)
for j in range(4):
    cups(-5.98+j*.239,.481,1.579,3+2*(j%3))
area(-5.23,1.139,2.989,86,1.2,(1,.85,.66))
area(-3.79,1.689,2.995,40,.91,(1,.88,.79))

# Metal worktop, espresso group heads, catches, small instruments and hoppers.
for i in range(7):
    x = -2.241+.625*i
    box('527077',x,2.003,.602,.607,.053,.719)
    box(iron,x,1.958,.866,.208,.074,.029)
box('525c60',-.64,2.322,1.318,1.164,.535,.496)
box(nickel,-.64,2.041,1.126,1.199,.288,.071)
box(ink,-.64,2.014,1.162,1.145,.237,.023)
box(nickel,-.64,2.018,1.517,1.212,.251,.161)
box(coal,-.64,1.889,1.542,1.142,.023,.072)
for x in [-1.011,-.64,-.269]:
    cyl(ink,x,1.995,1.37,.091,.097,n=13)
    cyl(nickel,x,1.995,1.34,.079,.053,n=13)
    rod(ink,(x,1.995,1.369),(x+.113,1.798,1.365),.019,.024)
    cyl(white,x,2.014,1.175,.051,.093,.065,14)
    for j in range(4):
        rod(white_light,(x+.052*(j-1.5),1.871,1.54),
            (x+.052*(j-1.5),1.886,1.54),.011,n=8)
for i in range(9):
    box(nickel,-1.14+.123*i,2.333,1.587,.026,.468,.015)
for x in [-.96,-.805,-.63]:
    cyl(white,x,2.247,1.592,.062,.088,.046,12)
for x in [.188,.516]:
    cyl(iron,x,2.172,1.067,.136,.044,n=14)
    cyl('697880',x,2.213,1.104,.103,.359,n=13)
    cyl(coal,x,2.213,1.46,.091,.031,n=12)
    cyl('65492e',x,2.213,1.487,.062,.166,.136,12)
    cyl(glass,x,2.213,1.484,.068,.199,.149,12)
    cyl(ink,x,2.213,1.683,.152,.021,n=13)
    rod(nickel,(x,2.186,1.317),(x,2.036,1.283),.044,.031,n=9)
    cyl(nickel,x,2.03,1.111,.044,.139,.058,9)

# Syrup pumps and retail bags as seen through the open slider.
for h in [1.776,2.132]:
    box(nut,-.37,2.513,h,4.202,.337,.043)
    box('d7be92',-.37,2.351,h,4.226,.032,.037)
for i in range(19):
    syrup(-2.274+.204*i,2.495,1.799,rng.choice([green,'743229','c27720',ink,'864633']))
for i in range(14):
    x=-2.275+.28*i
    box(rng.choice(['805537','9c7045','be834f','ca9b6b']),x,2.503,2.284,.187,.135,.26)
    box(ivory,x,2.432,2.284,.097,.016,.104)
    box(cedar,x,2.516,2.398,.205,.139,.023)
for i in range(5):
    cups(.879+i*.166,2.187,1.063,5+2*(i%4))
for i in range(3):
    cups(-1.167+i*.163,.527,1.039,7+i)
# Cooler with three shelves of cans, bottles and paper-wrapped pastries.
box(navy,-1.878,2.337,1.717,.886,.648,1.302)
box(white,-1.878,2.009,1.716,.822,.047,1.228)
for j in range(3):
    z=1.133+j*.392
    box(edge,-1.878,1.953,z,.813,.253,.023)
    for i in range(6):
        x=-2.196+.126*i
        if j==0:
            cyl(nut,x,1.928,z+.017,.054,.066,.061,9)
            cyl(oak,x,1.928,z+.081,.061,.046,.043,9)
        else:
            cyl(['457f87','cee2ca','c88339','3a5089','933434','d9a041'][i],
                x,1.942,z+.016,.051,.199,n=9)
            cyl(nickel,x,1.942,z+.214,.05,.014,n=9)
            cyl(white,x,1.942,z+.087,.0515,.048,n=9)
box(glass,-1.878,1.823,1.719,.842,.014,1.224)
for x in [-2.289,-1.467]:
    post(iron,x,1.816,1.107,2.333,.051)
for x in [-1.461,.789]:
    box(edge,x,1.216,2.46,.819,.219,.071)
    box(white_light,x,1.216,2.417,.769,.177,.035)
    area(x,1.216,2.368,58,.83,(1,.842,.67))
area(-.283,-.774,2.107,132,1.676,(.87,.931,1),(-.298,1.797,1.197))
area(-.283,1.752,2.39,31,1.17,(1,.87,.679))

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
print('Coffee.Cup assets complete', flush=True)
