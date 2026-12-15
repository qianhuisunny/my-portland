"""Derive the Sellwood street model without touching any Beaverton outputs."""
import json
import math
import random
import xml.etree.ElementTree as ET
from collections import defaultdict
from pathlib import Path

import numpy as np
from PIL import Image
from shapely import LineString, Point, Polygon, box, get_parts, orient_polygons, prepare, union_all

HERE = Path(__file__).resolve().parent
CACHE = HERE / 'references'
LON, LAT = -122.6530054, 45.4643211   # OSM 40435855
EXTENT = box(-352, -704, 352, 416)
rng = random.Random(1305)


def local(lon, lat):
    return round((lon - LON) * 78180, 2), round((LAT - lat) * 111140, 2)


def save(file, data):
    (HERE / file).write_text(json.dumps(data, separators=(',', ':'), ensure_ascii=False) + '\n')


def city(layer):
    seen = set()
    i = 0
    while True:
        data = json.loads((CACHE / f'{layer}{i}.json').read_text())
        for f in data['features']:
            assert f['id'] not in seen, 're-download all pages of the inventory'
            seen.add(f['id'])
            yield f['geometry']['coordinates'], f['properties']
        if not data.get('exceededTransferLimit'):
            break
        i += 1


def dem():
    rgb = np.vstack([np.hstack([np.asarray(Image.open(CACHE / f'{x}-{y}.png'), float)
                                for x in (2609, 2610)]) for y in (5863, 5864)])
    heights = rgb[:, :, 0] * 256 + rgb[:, :, 1] + rgb[:, :, 2] / 256 - 32768

    def sample(x, z):
        phi = math.radians(LAT - z / 111140)
        i = ((LON + x / 78180 + 180) / 360 * 16384 - 2609) * 256 - .5
        j = ((1 - math.asinh(math.tan(phi)) / math.pi) * 8192 - 5863) * 256 - .5
        # A Gaussian window like the one used by world/city/build.py.
        a = np.exp(-(np.arange(512) - i)**2 / 150)
        b = np.exp(-(np.arange(512) - j)**2 / 150)
        return float(b @ heights @ a / (a.sum() * b.sum()))

    datum = sample(0, 0)
    grid = [[round(sample(x, z) - datum, 3) for x in range(-384, 385, 64)]
            for z in range(-704, 449, 64)]
    save('grade.json', dict(x=-384, z=-704, step=64, datum=round(datum, 3), grid=grid))


def coords(line):
    return [[round(x, 2), round(z, 2)] for x, z in line.coords]


def rings(geom):
    return [[coords(r)[:-1] for r in [p.exterior, *p.interiors]]
            for p in get_parts(geom.simplify(.045)) if p.geom_type == 'Polygon' and p.area > .08]


def tags(element):
    return {tag.get('k'): tag.get('v') for tag in element.findall('tag')}


root = ET.parse(CACHE / 'map.osm').getroot()
nodes = {n.get('id'): local(float(n.get('lon')), float(n.get('lat'))) for n in root.findall('node')}
assert nodes['40435855'] == (0, 0)
blocks, lots, lawns, streets, paths, asphalt, foot, crossings, transit = [], [], [], [], [], [], [], [], []
junctions = defaultdict(set)
racks = []
# Use pairs of long, parallel city curbs to estimate the centre and width
# separately from the OSM road axis. The other roads keep their OSM alignment.
curbs = [LineString([local(*p) for p in seq]) for raw, _ in city('curbs')
         for seq in (raw if isinstance(raw[0][0], list) else [raw])]


def curb_profile(vertical):
    sides = [[], []]
    for curve in curbs:
        if curve.length < 24:
            continue
        a, b = curve.bounds[::2] if vertical else curve.bounds[1::2]
        c = (a + b) / 2
        if b - a < .9 and 4 < abs(c) < 8:
            sides[int(c > 0)].append(c)
    lo, hi = [float(np.median(s)) for s in sides]
    return round((lo + hi) / 2, 2), round(hi - lo, 2)


avenue, tacoma = curb_profile(True), curb_profile(False)
print('Median centre and width (m)', avenue, tacoma)
for way in root.findall('way'):
    t = tags(way)
    wid = int(way.get('id'))
    pts = [nodes[n.get('ref')] for n in way.findall('nd')]
    if len(pts) < 2:
        continue
    line = LineString(pts)
    if not EXTENT.intersects(line):
        continue
    if line.is_ring and len(pts) >= 4:
        kind = t.get('building')
        polygon = Polygon(pts).buffer(0)
        if kind and kind not in ('no', 'roof', 'carport') and polygon.area > 2:
            levels = int(t.get('building:levels', '0')) if t.get('building:levels', '').isdigit() else 0
            h = t.get('height', '').split(' ')[0]
            height = float(h) if h.replace('.', '', 1).isdigit() else 0
            # Preserve the reference edge order apart from normalising winding.
            if polygon.geom_type == 'Polygon':
                blocks.append([wid, kind, levels, height, coords(orient_polygons(polygon, exterior_cw=True).exterior)])
        elif t.get('amenity') == 'parking' and t.get('parking') not in ('underground', 'multi-storey'):
            lots.append(polygon)
        elif t.get('leisure') in ('park', 'pitch', 'garden') or t.get('landuse') in ('grass', 'forest', 'meadow'):
            lawns.append(polygon)
    road = t.get('highway')
    if not road or t.get('area') or road in ('construction', 'proposed', 'platform'):
        continue
    name = t.get('name', '').replace('Southeast ', 'SE ').replace('Avenue', 'Ave').replace('Street', 'St')
    if road in ('footway', 'path', 'pedestrian', 'cycleway', 'steps'):
        if t.get('footway') != 'crossing':
            paths.append(line.intersection(EXTENT).buffer(1.06, quad_segs=2))
        continue
    w = {'service': 4, 'residential': 8, 'tertiary': 10, 'secondary': 11, 'primary': 13}.get(road, 7)
    if t.get('service') == 'parking_aisle':
        w = 5.6
    if road != 'service' and name:
        for p in pts:
            if EXTENT.contains(Point(p)):
                junctions[p].add(name)
    if name == 'SE 13th Ave':
        centre, w = avenue
        line = LineString([(centre + x * .72 - .16, z) for x, z in pts])
    if name == 'SE Tacoma St':
        centre, w = tacoma
        line = LineString([(x, centre + z * .39) for x, z in pts])
    for seg in get_parts(line.intersection(EXTENT)):
        if seg.length < .2:
            continue
        asphalt.append(seg.buffer(w / 2, quad_segs=4))
        if road != 'service':
            streets.append([name, w, coords(seg)])
            foot.append(seg.buffer(w / 2 + (3.75 if name == 'SE 13th Ave' else 2.75), quad_segs=4))

for node in root.findall('node'):
    x, z = nodes[node.get('id')]
    if not EXTENT.contains(Point(x, z)):
        continue
    t = tags(node)
    if t.get('amenity') == 'bicycle_parking':
        racks.append([x, z])
    if t.get('highway') == 'bus_stop':
        transit.append([x, z])
    if t.get('highway') != 'crossing' or t.get('crossing') == 'unmarked' or t.get('crossing:markings') == 'no':
        continue
    if abs(z) < 2:
        crossings.append([x, tacoma[0], tacoma[1], True])
    elif abs(x) < 2:
        crossings.append([avenue[0], z, avenue[1], False])


def line_parts(g):
    return [s for s in get_parts(g) if s.geom_type == 'LineString' and s.length > .15]


buildings = union_all([Polygon(b[-1]) for b in blocks])
pavement = union_all(asphalt).buffer(1.5, quad_segs=3).buffer(-1.5, quad_segs=3).intersection(EXTENT)
# Paved setbacks on both shopping streets and inside Old Sellwood Square.
foot.extend([box(-12.4, -188, -7, -166), box(-35, 133.7, -7, 138.5), box(7, 97, 19.5, 110)])
walk = union_all(foot + paths).difference(pavement).difference(buildings).intersection(EXTENT)
walk = union_all([p for p in get_parts(walk) if p.geom_type == 'Polygon'])
kerb = walk.boundary.intersection(pavement.buffer(.015))
junctions = [[*p, sorted(names)] for p, names in junctions.items() if len(names) > 1]
paint, cars, stalls = [], [], []
omit = union_all([Point(x, z).buffer(8.6) for x, z, _ in junctions] +
                 [Point(x, z).buffer(2) for x, z, *_ in crossings])
no_parking = omit.buffer(5).union(union_all([Point(x, z).buffer(8) for x, z in transit]))
prepare(no_parking)
for name, w, p in streets:
    line = LineString(p)
    if name in ('SE 13th Ave', 'SE Tacoma St'):
        for piece in line_parts(line.difference(omit)):
            paint.append([name == 'SE Tacoma St', coords(piece)])
    if name == 'SE Tacoma St' or w < 7.5:
        continue
    for side in (-1, 1):
        offset = line.offset_curve(side * (w / 2 - 1.15))
        d = rng.uniform(12, 21)
        while d < offset.length - 10:
            a, b = offset.interpolate(d), offset.interpolate(d + 1)
            if not no_parking.intersects(a) and rng.random() < .69:
                cars.append([*coords(LineString([a, b]))[0], round(math.atan2(b.y - a.y, b.x - a.x)
                             + (math.pi if side < 0 else 0), 4)])
            d += rng.uniform(9, 19)

for lot in lots:
    x0, z0, x1, z1 = lot.bounds
    for x in np.arange(x0 + 1.7, x1 - 1.4, 2.7):
        z = z0 + 3.2
        if lot.contains(box(x - 1.29, z - 2.55, x + 1.29, z + 2.55)) and not pavement.intersects(box(x-1, z-2, x+1, z+2)):
            stalls.append([round(float(x), 2), round(z, 2)])
            if rng.random() < .5:
                cars.append([*stalls[-1], 1.5708])

trees = [[*local(*pt), int('conifer' in (t['FUNCTIONAL_TYPE'] or '').lower()),
          round(t['DIAMETER'] or 4, 1)] for pt, t in city('trees')]
save('trees.json', trees)
save('map.json', dict(blocks=blocks, streets=streets, asphalt=rings(pavement), pavement=rings(walk),
                      curbs=[coords(p) for p in line_parts(kerb.simplify(.045))],
                      lots=rings(union_all(lots)), green=rings(union_all(lawns)),
                      junctions=junctions, paint=paint, crossings=crossings, stops=transit, racks=[p for p in racks if walk.contains(Point(p))],
                      cars=cars, stalls=stalls))
dem()
print('Blocks, streets, junctions, cars, trees', len(blocks), len(streets), len(junctions), len(cars), len(trees))
