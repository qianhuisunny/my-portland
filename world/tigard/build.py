"""Build the playable Tigard extract from OSM XML. See README.md for provenance."""
from pathlib import Path
from math import cos, sin, atan2, dist
from random import Random
import json
import xml.etree.ElementTree as ET

from shapely import LineString, Polygon, Point, box, union_all, prepare, get_parts

out = Path(__file__).resolve().parent
osm = ET.parse('.codex/references/map.osm').getroot()
random = Random(217)
angle = .01845
c, s = cos(angle), sin(angle)


def project(node):
    x = (float(node.get('lon')) + 122.807) * 78180 - 2024.03
    z = (45.486 - float(node.get('lat'))) * 111140 - 3978.22
    return round(x*c - z*s, 2), round(x*s + z*c, 2)


def tags(n):
    return {t.get('k'): t.get('v') for t in n.findall('tag')}


def coords(seq):
    return [[round(x, 2), round(z, 2)] for x, z in seq]


nodes = {node.get('id'): project(node) for node in osm.findall('node')}
bounds = box(-339, -432, 470, 445)
mall, decks, blocks, lots, roads, lawns, trees, parks, walks = [], [], [], [], [], [], [], [], []
aisles, lanes, reserved = [], [], []
anchors = {58560974: 16, 58560976: 14.3, 961737872: 18.4, 339260421: 13.5}
widths = {'motorway': 14, 'motorway_link': 6, 'primary': 15, 'secondary': 13,
          'tertiary': 9, 'residential': 7, 'service': 6.4, 'unclassified': 7.5,
          'footway': 2.1, 'path': 2.3, 'pedestrian': 3.6, 'cycleway': 2}
for way in osm.findall('way'):
    i = int(way.get('id'))
    p = [nodes[n.get('ref')] for n in way.findall('nd')]
    g = tags(way).get
    if len(p) < 2:
        continue
    if i == 58561004:
        works = p  # former Sears, excluded from occupied floor space
    if i in [58560973, 961737871]:
        mall.append(p)
    elif i in anchors:
        blocks.append([i, anchors[i], g('name'), p])
    elif g('parking') == 'multi-storey' and i in (32327242, 98746752, 113970042):
        decks.append([i, p])
    elif i == 339260422:
        transit = p
    elif p[0] == p[-1] and len(p) > 3:
        area = Polygon(p).buffer(0)
        if not bounds.intersects(area):
            continue
        if g('building') and g('building') not in ['roof', 'carport', 'no']:
            height = g('height', '')
            h = float(height) if height.replace('.', '', 1).isdigit() else 3.5 * float(g('building:levels', 2))
            blocks.append([i, h, g('name', ''), p])
        elif g('amenity') == 'parking' and not g('parking') == 'multi-storey':
            lots.append(p)
        elif g('landuse') in ('grass', 'forest', 'meadow', 'cemetery') or g('natural') == 'wood':
            lawns.append(p)
    if i in range(970261129, 970261140) or i in (970261144, 1329974445, 1329974446):
        walks.append([i, p])
    kind = g('highway')
    if kind not in widths and not g('railway') == 'rail':
        continue
    if g('area') or g('indoor') or g('level') in ('1', '2') or g('bridge') == 'yes' and g('access') == 'private':
        continue
    w = widths.get(kind, 3.3)
    if g('service') == 'parking_aisle':
        w = 5.8
    if g('footway') == 'crossing':
        w = 3.1
    for line in get_parts(LineString(p).intersection(bounds.buffer(60))):
        if line.length < .05:
            continue
        path = coords(line.coords)
        layer = 'rail' if not kind else 'crossing' if g('footway') == 'crossing' else 'walk' if w < 4 else 'road'
        roads.append([layer, w, path])
        lanes.append(line.buffer(w*.5, quad_segs=2))
        if g('service') == 'parking_aisle':
            aisles.append(path)
# Walkable strip from the end of the marked transit crossing to the north door.
# Its missing intermediate section is inferred, not a surveyed sidewalk.
link = [[163.32, -200.55], [160.5, -196], [160, -163], [150.5, -148], [150.74, -133.14]]
roads.append(['walk', 2.7, link])
lanes.append(LineString(link).buffer(1.65))
for p in mall + [works, transit] + [r[-1] for r in blocks]:
    reserved.append(Polygon(p).buffer(.75))
reserved += [box(-155, -3.3, -95, 3.3), box(-128, -5, -95, 5)]
allowed = union_all([Polygon(p).buffer(0) for p in lots + [r[1] for r in decks]])
space = allowed.difference(union_all(reserved + lanes))
prepare(space)
centres = []
# Respect each individual, often diagonal, mapped parking aisle. Don't revive
# a stall across a junction, footway, neighboring bay or a building.
for path in aisles:
    for (x, z), (u, v) in zip(path, path[1:]):
        length = dist((x, z), (u, v))
        n = int(length / 2.83)
        a = atan2(v-z, u-x)
        for j in range(n):
            for side in [-1, 1]:
                d = (j+.5)*length/n
                X = x + d*cos(a) - side*5.34*sin(a)
                Z = z + d*sin(a) + side*5.34*cos(a)
                if not space.contains(Point(X, Z)):
                    continue
                if any(not space.contains(Point(X+dx*cos(a)-dz*sin(a), Z+dx*sin(a)+dz*cos(a)))
                       for dx in [-1.06, 1.06] for dz in [-2.18, 2.18]):
                    continue
                if any(abs(X-k)<2.65 and abs(Z-l)<2.65 and (X-k)**2+(Z-l)**2 < 6.95 for k,l in centres):
                    continue
                centres.append((X, Z))
                style = random.randrange(1, 90) if random.random() < .54 else 0
                if j == 0 and n > 6 and random.random() < .72:
                    style = -1
                parks.append([round(X, 2), round(Z, 2), round(a, 4), style])
# Supplement the untagged verge and the east approach with trees.
exclude = union_all(reserved + lanes + [allowed])
prepare(exclude)
for node in osm.findall('node'):
    if tags(node).get('natural') == 'tree':
        trees.append(nodes[node.get('id')])
for layer, w, path in roads:
    if layer != 'road' or w < 8:
        continue
    line = LineString(path)
    for d in range(0, int(line.length), 15):
        q = line.interpolate(d)
        t = line.interpolate(d+.1)
        a = atan2(t.y-q.y, t.x-q.x)
        for side in [-1, 1]:
            k = (w/2+random.uniform(2, 6))*side
            p = (round(q.x-k*sin(a), 2), round(q.y+k*cos(a), 2))
            if not exclude.contains(Point(p)) and all(dist(p, q)>5 for q in trees):
                trees.append(p)
# Door center, normal as a heading measured from +z towards -x, clear bay.
doors = [[*nodes[str(i)], a, w] for i,a,w in [
    (8896188570, 90, 13.6), (5818644358, -90, 10), (5818589519, -90, 11.4),
    (5818589520, 0, 10.9), (5818589521, 180, 5.2), (8896188569, 135, 10.5),
    (5818644357, 90, 5.25)]]
assert len(mall) == 2 and len(decks) == 3 and len(walks) == 14
site = dict(mall=mall, decks=decks, blocks=blocks, lots=lots, roads=roads, transit=transit,
            lawns=lawns, trees=trees, parks=parks, walks=walks, doors=doors, works=works)
print({key:len(val) for key,val in site.items()}, doors)
(out/'site.json').write_text(json.dumps(site, separators=(',', ':'))+'\n')
