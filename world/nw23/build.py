"""Compile NW 23rd city surveys, OSM and terrain. See README.md for sources."""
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
from survey import (LIMITS, Curb, at, centerlines, crossings, layer, markings,
                    outline, pavement, sidewalks, tour, signals, arrows, check_fit)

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
extent = LIMITS
ways = {int(w.get('id')): (tags(w), points(w)) for w in root.findall('way')}
blocks, lots, green, tram, drives, paths = [], [], [], [], [], []
rng = random.Random(2301)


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
    road = t.get('highway')
    if not road or t.get('area'):
        continue
    if road == 'service':
        drives.append(line.buffer(road_width(t)/2, quad_segs=3))
    elif road in ('footway', 'path', 'steps') and t.get('footway') not in ('crossing', 'sidewalk'):
        paths.append(line.buffer(.82, quad_segs=2))

assert not FRONTS.keys() - {b[0] for b in blocks}, 'Check updated OSM way IDs'
stops, legs, axis = centerlines()
asphalt = pavement(axis)
prepare(asphalt)
curb = Curb(asphalt)
route = tour()
trail = LineString(route)
solid = union_all([Polygon(b[4]).buffer(0) for b in blocks])
prepare(solid)
fronts = [Polygon(b[4]).buffer(2.6, quad_segs=2) for b in blocks if b[5]]
walk = sidewalks(asphalt, paths, fronts)
prepare(walk)
assert trail.distance(solid) > .6
assert trail.difference(union_all([walk, asphalt])).length < .05
street, walk_base, ramps, curbs = crossings(asphalt, walk, curb, axis)
check_fit(street)
paint, areas, bars, posts = markings(asphalt)
masts = signals(stops)
drive = union_all(drives)
parking = union_all(lots).difference(union_all([walk, asphalt, solid, drive]))
private = drive.difference(union_all([walk, asphalt, solid, parking]))
prepare(parking)
prepare(drive)
bikes = []
bike_area = []
for a, g in layer(1290):
    if g.distance(axis) > 35:
        continue
    ring = list(g.minimum_rotated_rectangle.exterior.coords)
    u, v = max(zip(ring, ring[1:]), key=lambda pair: math.dist(*pair))
    angle = math.atan2(v[1]-u[1], v[0]-u[0]) % math.pi
    if angle > math.pi/2:
        angle -= math.pi
    bikes.append([g.centroid.x, g.centroid.y, angle, math.dist(u, v),
                  a['NumberRacks'], a['BikeParkType']])
    bike_area.append(g)

trees, lights, bus, markers, keep = [], [], [], [], []


def free(p, spacing):
    xy = p.x, p.y
    return (extent.contains(p) and p.distance(solid) > .45 and p.distance(trail) > .6
            and all(math.dist(xy, q) >= spacing for q in keep))


def add(p, where, *extra):
    keep.append((p.x, p.y))
    where.append([p.x, p.y, *extra])


# Street blades share mounts. Collapse both blades, and any duplicate
# inventory coordinates, to a single pole before building the collision grid.
for a, p in layer(223):
    if a['SignCode'] not in ('G5500', 'G5501') or not free(p, .65):
        continue
    name, x, z = min(stops, key=lambda s: p.distance(Point(s[1:])))
    if p.distance(Point(x, z)) < 18 and asphalt.distance(p) > .14:
        markers.append([name, p.x, p.y, name in ('Burnside', 'Everett', 'Glisan', 'Lovejoy')])
        keep.append((p.x, p.y))

keep.extend([(x, z) for x, z, *_ in masts])
for n in root.findall('node'):
    if tags(n).get('highway') != 'bus_stop':
        continue
    p = Point(nodes[n.get('id')])
    if asphalt.distance(p) < .25 or p.distance(trail) < .65:
        p = Point(at(*curb.frame(p), 0, .61))
    if free(p, .54):
        add(p, bus)

# Exclude conflicting observations, including trees in the carriageway.
# No uniformly spaced infill on the curb; reserve infill for distant yards.
for a, p in layer(1415):
    if not a['FUNCTIONAL_TYPE'] or not extent.contains(p) or asphalt.distance(p) < .2:
        continue
    if free(p, .81) and solid.distance(p) > .89:
        add(p, trees, int(a['FUNCTIONAL_TYPE'].startswith('Coniferous')))
city_trees = len(trees)
for n in root.findall('node'):
    t = tags(n)
    if t.get('natural') == 'tree':
        p = Point(nodes[n.get('id')])
        if free(p, 2.35) and asphalt.distance(p) > .3:
            add(p, trees, int(t.get('leaf_type') == 'needleleaved'))
mapped = len(trees)

for a, p in layer(258):
    if p.distance(axis) < 110 and asphalt.distance(p) > .21 and free(p, 1.04):
        add(p, lights, curb.frame(p)[2])

for _ in range(660):
    p = Point(rng.uniform(-175, 176), rng.uniform(-480, 405))
    if (axis.distance(p) > 28 and asphalt.distance(p) > 4 and solid.distance(p) > 1.4
            and not any(g.covers(p) for g in (walk, drive, parking)) and free(p, 5)):
        add(p, trees, int(rng.random() < .51))

# A model car is 4.29 x 1.86 m. Its whole envelope has to fit in the street.
# Only regular metered spaces are populated. Keep track, corral, zebra,
# curb-extension and driveway conflicts out of the eligible pool.
exclusions = union_all([*bike_area, *(p.buffer(2.36) for _, p in layer(61)), *(LineString(t).buffer(1.45) for t in tram),
                        *(Polygon(r[0], r[1:]) for _, r in areas),
                        *(Point(p[:2]).buffer(.5) for p in posts),
                        *(LineString([at(x, z, a, t*w/2, 0) for t in (-1, 1)]).buffer(1.7)
                          for x, z, a, w, code in bars), trail.buffer(.56)])
prepare(exclusions)
cars, bays = [], []
for attr, p in layer(210):
    if attr['UseCode'] != 'M' or not asphalt.covers(p) or rng.random() > .53:
        continue
    x, z = p.coords[0]
    a = curb.frame(p)[2]
    footprint = Polygon([at(x, z, a, t, d) for t, d in
                         [(-2.19, -1.01), (-2.19, 1.01), (2.19, 1.01), (2.19, -1.01)]])
    if not asphalt.contains(footprint) or exclusions.intersects(footprint):
        continue
    if any(math.hypot(cx-x, cz-z) < 4.85 for cx, cz, _ in cars):
        continue
    cars.append([x, z, a])
on_street = len(cars)

# A few fully contained parking bays in mapped surface lots.
for x in range(-105, 108, 6):
    for z in np.arange(-418, 371, 2.8):
        if parking.contains(box(x-2.6, z-1.36, x+2.6, z+1.36)) and not any(
                math.hypot(tx-x, tz-z) < 3 for tx, tz in keep):
            bays.append([x, float(z), 0])
            if rng.random() < .48:
                cars.append([x, float(z), rng.choice([0, math.pi])])


def loops(geometry):
    return list(rings(geometry.simplify(.045, preserve_topology=True)))


data = dict(offset=[X, Z], grade=elevation(), blocks=blocks, stops=stops, legs=legs, route=route,
            asphalt=outline(street), walk=outline(walk_base), ramps=ramps, curbs=curbs,
            parking=loops(parking), drives=loops(private), green=loops(union_all(green)),
            tracks=tram, trees=trees, mapped=mapped, cars=cars, lights=lights, bus=bus,
            paint=paint, areas=areas, bars=bars, markers=markers, masts=masts, arrows=arrows(axis), posts=posts, bays=bays, bikes=bikes)
print('Axis / walk:', axis.length, trail.length, 'm. Municipal tree points:', city_trees,
      'Mapped:', mapped, 'Street cars:', on_street)
print({k: len(v) for k, v in data.items() if isinstance(v, list)})
(HERE / 'district.json').write_text(json.dumps({k: compact(v) for k, v in data.items()}, separators=(',', ':')) + '\n')
