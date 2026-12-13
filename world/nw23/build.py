"""Compile the local NW 23rd OSM snapshot. See README.md for sources."""
import json
import math
import random
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

import numpy as np
from PIL import Image
from shapely import LineString, Point, Polygon, box, union_all, prepare

from fronts import FRONTS

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from streets import compact, lines, rings, road_width

root = ET.parse(HERE / 'references/map.osm').getroot()
X, Z = 8480, -4480
nodes = {n.get('id'): [round((float(n.get('lon')) + 122.807) * 78180 - X, 2),
                       round((45.486 - float(n.get('lat'))) * 111140 - Z, 2)]
         for n in root.findall('node')}


def tags(el):
    return {t.get('k'): t.get('v') for t in el.findall('tag')}


def points(w):
    return [nodes[n.get('ref')] for n in w.findall('nd')]


def elevation():
    def tile(x, y):
        return np.asarray(Image.open(HERE / f'references/{x}-{y}.png'), dtype=float)

    pixels = np.vstack([np.hstack([tile(x, y) for x in (2607, 2608)]) for y in (5859, 5860)])
    heights = pixels[:, :, 0]*256 + pixels[:, :, 1] + pixels[:, :, 2]/256 - 32768
    datum = json.loads((HERE.parent / 'city/grade.json').read_text())['datum']

    def sample(x, z):
        lat = math.radians(45.486 - (z+Z) / 111140)
        i = ((-122.807 + (x+X)/78180 + 180) / 360 * 16384 - 2607)*256 - .5
        j = ((1 - math.asinh(math.tan(lat))/math.pi)*8192 - 5859)*256 - .5
        a, b = [np.exp(-(np.arange(512)-k)**2/76) for k in (i, j)]
        return round(float(b @ heights @ a / (a.sum()*b.sum())) - datum, 3)

    return dict(step=48, x=-240, z=-576, datum=datum,
                grid=[[sample(x, z) for x in range(-240, 241, 48)] for z in range(-576, 481, 48)])


# Work with whole buildings even if a footprint straddles the scenery boundary.
extent = box(-186, -517, 190, 424)
ways = {int(w.get('id')): (tags(w), points(w)) for w in root.findall('way')}
blocks, lots, green, tram, roads, crossings, paths = [], [], [], [], [], [], []
rng = random.Random(2301)
name23 = 'Northwest 23rd Avenue'
junctions, main = {}, {}


def building(wid, t, p):
    ring = p[:-1]
    poly = Polygon(ring)
    if poly.area < 3 or not poly.intersects(extent):
        return
    small = poly.area < 300 and t['building'] not in ('retail', 'commercial', 'hospital')
    floors = t.get('building:levels', '')
    floors = min(15, int(floors)) if floors.isdigit() else (2 if small else 3 if poly.area < 1500 else 5)
    if poly.area < 48:
        floors = 1
    kind = 'house' if small else 'brick' if wid % 2 else 'stone'
    colors = ['b29e7b', '77867f', 'bbc6b8', '848e9a', 'c3ab94'] if small else [
              'a57a61', 'bba587', 'a8806b', '9b6753', 'bbaf9f']
    floors, kind, color, *fronts = FRONTS.get(wid, (floors, kind, colors[wid % len(colors)]))
    # Straighten only the selected retail spans. The angled intersections,
    # rear yards and adjacent walls keep the rest of the mapped footprint.
    omit, lookup = set(), {}
    for start, end, ids in fronts:
        stop = end if end > start else end+len(ring)
        omit.update(i % len(ring) for i in range(start+1, stop))
        lookup[frozenset((start, end))] = ids
    indices = [i for i in range(len(ring)) if i not in omit]
    if poly.exterior.is_ccw:
        indices.reverse()
    shell = [ring[i] for i in indices]
    faces = []
    for index, (i, j) in enumerate(zip(indices, indices[1:]+indices[:1])):
        ids = lookup.get(frozenset((i, j)))
        if ids is None:
            continue
        x, z = ring[i]
        u, v = ring[j]
        if len(ids) > 1 and (v > z if abs(v-z) > abs(u-x) else u < x):
            ids = ids[::-1]
        faces.append([index, ids])
    assert len(faces) == len(fronts)
    blocks.append([wid, floors, kind, int(color, 16), shell, faces])


for wid, (t, p) in ways.items():
    if len(p) < 2 or not LineString(p).intersects(extent):
        continue
    if len(p) > 3 and p[0] == p[-1]:
        if t.get('building') not in (None, 'no', 'roof', 'carport'):
            building(wid, t, p)
        elif t.get('amenity') == 'parking' and t.get('parking') not in ('underground', 'multi-storey'):
            lots.append(Polygon(p).buffer(0))
        elif t.get('landuse') == 'grass' or t.get('leisure') in ('park', 'garden', 'pitch'):
            green.append(Polygon(p).buffer(0))

    line = LineString(p).intersection(extent)
    if t.get('railway') == 'tram':
        tram.extend(list(g.coords) for g in lines(line))
    road, name = t.get('highway'), t.get('name', '')
    if not road or t.get('area'):
        continue
    width = road_width(t)
    if width <= 2:
        if t.get('footway') == 'crossing':
            crossings.extend(list(g.coords) for g in lines(line))
        elif road in ('footway', 'path', 'steps'):
            paths.append(line.buffer(.82, quad_segs=2))
        continue
    if name == name23:
        width = 10.5 if t.get('lanes') == '3' else 10.1
        main.update({z: x for x, z in p})
    elif name == 'West Burnside Street':
        width = 4.6 if t.get('lanes') == '1' else 15.2
    elif road not in ('service', 'primary'):
        width = 10.5 if name.endswith(('Lovejoy Street', 'Glisan Street', 'Everett Street')) else 8.7
    for g in lines(line):
        roads.append((g, width, name, road == 'service'))

assert not FRONTS.keys() - {b[0] for b in blocks}, 'Check updated OSM way IDs'
for line, width, name, service in roads:
    if not name.startswith('Northwest ') or name == name23:
        continue
    for x, z in line.coords:
        if main.get(z) == x and -390 < z < 300:
            junctions[name.split()[1]] = (x, z)
junctions['Burnside'] = (main[316.88], 316.88)
stops = sorted([(k, x, z) for k, (x, z) in junctions.items()], key=lambda a: -a[2])
profile = sorted(main.items())


def axis(z):
    return float(np.interp(z, *zip(*profile)))


route = [[23.7, 306], [19.05, 284], [17.4, 269]]
for z in range(260, -381, -4):
    # The walk crosses to the long brick frontage at Glisan and returns
    # to the porches on the north side of Johnson.
    if z in (0, -236):
        for k in range(6, -7, -2):
            route.append([axis(z) + (k if z == 0 else -k), z])
    route.append([axis(z) + (6.82 if z > 0 or z <= -236 else -6.37 if -224 <= z <= -212 else -6.93), z])
trail = LineString(route)
solid = union_all([Polygon(b[4]).buffer(0) for b in blocks])
prepare(solid)
roadway = union_all([p.buffer(w/2, quad_segs=4) for p, w, _, _ in roads])
curb = union_all([p.buffer(w/2, quad_segs=3) for p, w, _, s in roads if not s])
# Fillet the outer corners, and raise the sidewalk surface wherever it
# meets an entrance. Drive aisles cut through the walks down to street level.
asphalt = roadway.buffer(1.22, quad_segs=3).buffer(-1.22, quad_segs=3)
walk = union_all([curb.buffer(3.55), trail.buffer(.95), *paths,
                  *[Polygon(b[4]).buffer(2.6, quad_segs=2) for b in blocks if b[5]]]).difference(asphalt)
parking = union_all(lots).difference(union_all([walk, asphalt, solid]))

# Mapped crossings are sparse on the avenue. Use crossing nodes for paint
# perpendicular to the avenue, with estimated bars at the side street mouths.
signals, bus, trees, lights, cars, bays, bars = [], [], [], [], [], [], []
markers, lanes = [], []
for n in root.findall('node'):
    x, z = nodes[n.get('id')]
    if not extent.contains(Point(x, z)):
        continue
    t = tags(n)
    if t.get('highway') == 'bus_stop':
        bus.append([x - .72 if trail.distance(Point(x, z)) < .52 else x, z])
    if t.get('natural') == 'tree':
        trees.append([x, z, int(t.get('leaf_type') == 'needleleaved')])
    if t.get('highway') == 'crossing' and abs(x-axis(z)) < .25 and -411 < z < 251:
        bars.append([x, z, -.026, 10.1])
mapped = len(trees)
for name, x, z in stops:
    if name == 'Burnside':
        markers.extend([[name, 25.11, 307.76, True], [name, 12.46, 325.11, True]])
    if name in ('Burnside', 'Westover'):
        continue
    controlled = name in ('Lovejoy', 'Everett', 'Glisan')
    width = 10.5 if controlled else 8.7
    for side in (-1, 1):
        bars.append([x + side*7.12, z - side*.18, 1.545, width])
        markers.append([name, x + side*5.9, z+side*(width/2+1.28), controlled])
    if name in ('Johnson', 'Irving', 'Kearney'):
        for side in (-1, 1):
            signals.append([x + side*4.49, z - side*7.4, side, name])
for q in crossings:
    a, b = q[0], q[-1]
    if 247 < a[1] < 340 or abs(a[0]) > 28:
        bars.append([(a[0]+b[0])/2, (a[1]+b[1])/2,
                     math.atan2(b[1]-a[1], b[0]-a[0]), math.dist(a, b)])

# Keep infill away from the accessible path and clear of driveways.
keep = [*bus, *[m[1:3] for m in markers], *[p[:2] for p in trees]]
drive = union_all([g.buffer(w/2) for g, w, name, service in roads if service])
prepare(drive)
prepare(walk)


def plant(x, z, fir, spacing=5):
    p = Point(x, z)
    if solid.distance(p) < 1.15 or drive.intersects(p) or trail.distance(p) < .98:
        return
    if any(math.hypot(x-u, z-v) < spacing for u, v in keep):
        return
    keep.append([x, z])
    trees.append([x, z, fir])


for side in (-1, 1):
    for z in range(-397, 270, 4):
        if min(abs(z-j[2]) for j in stops) > 11:
            lanes.append([axis(z), z, 1.545, 4.02, .084, .073*side])
    for i, ((name, _, south), (_, _, north)) in enumerate(zip(stops, stops[1:])):
        if name == 'Burnside':
            continue
        for z in (north+13.8, south-14.2):
            x = axis(z)+5.62*side
            if drive.intersects(Point(x, z)) or any(math.dist((x, z), c) < 2 for c in keep):
                continue
            lights.append([x, z, side])
            keep.append([x, z])
        for z in np.arange(north+10, south-10, 11):
            z = float(z + rng.uniform(-1, 1))
            x = axis(z)+5.62*side
            if walk.contains(Point(x, z)):
                plant(x, z, int(rng.random() < .06), 2.55)
        for z in np.arange(north+17, south-13, 6.5):
            z = float(z)
            x = axis(z)+3.92*side
            if drive.distance(Point(x, z)) < 2.8 or any(math.dist((x, z), c) < 8 for c in bus):
                continue
            bays.append([x, z, 1.545])
            if rng.random() < .61:
                cars.append([x, z, -1.597 if side == 1 else 1.545])

for line, width, name, service in roads:
    if service or name == name23:
        continue
    for side in (-1, 1):
        for d in range(7, int(line.length)-5, 13):
            p, q = line.interpolate(d), line.interpolate(d+1)
            a = math.atan2(q.y-p.y, q.x-p.x)
            r = side*(width/2+.85)
            x, z = p.x-r*math.sin(a), p.y+r*math.cos(a)
            if abs(x-axis(z)) < 17 or not walk.contains(Point(x, z)):
                continue
            plant(x, z, int(rng.random() < .23))
            h = side*(width/2-1.12)
            x, z = p.x-h*math.sin(a), p.y+h*math.cos(a)
            if width >= 8 and not drive.intersects(Point(x, z)) and rng.random() < .46:
                cars.append([x, z, a if side == 1 else a+math.pi])
    if width > 9.6:
        for l in lines(line.difference(union_all([Point(x, z).buffer(10) for _, x, z in stops]))):
            for p, q in zip(l.coords, list(l.coords)[1:]):
                a = math.atan2(q[1]-p[1], q[0]-p[0])
                lanes.append([(p[0]+q[0])/2, (p[1]+q[1])/2, a, math.dist(p, q), .1, 0])

for _ in range(660):
    x, z = rng.uniform(-175, 176), rng.uniform(-480, 405)
    p = Point(x, z)
    if abs(x-axis(z)) > 28 and not any(g.contains(p) for g in (walk, asphalt, parking)):
        plant(x, z, int(rng.random() < .51))

# A few fully contained parking bays in mapped surface lots.
for x in range(-105, 108, 6):
    for z in np.arange(-418, 371, 2.8):
        if parking.contains(box(x-2.6, z-1.36, x+2.6, z+1.36)):
            bays.append([x, float(z), 0])
            if rng.random() < .48:
                cars.append([x, float(z), rng.choice([0, math.pi])])

def loops(geometry):
    return list(rings(geometry.simplify(.065, preserve_topology=True)))

data = dict(offset=[X, Z], grade=elevation(), blocks=blocks, streets=[list(g.coords) for g, w, n, s in roads if not s],
            asphalt=loops(asphalt), walk=loops(walk), parking=loops(parking), green=loops(union_all(green)),
            tracks=tram, trees=trees, mapped=mapped, cars=cars, lights=lights, bus=bus, lanes=lanes,
            bars=bars, markers=markers, bulbs=signals, stops=stops, route=route, bays=bays)
print(stops, 'intersects', solid.intersection(trail))
print('grade', [a[5] for a in data['grade']['grid']])
print({k: len(v) for k, v in data.items() if isinstance(v, list)})
(HERE / 'district.json').write_text(json.dumps({k: compact(v) for k, v in data.items()}, separators=(',', ':')) + '\n')
