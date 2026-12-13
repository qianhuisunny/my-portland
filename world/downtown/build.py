"""Generate the Pioneer–PSU–South Waterfront district with the shared street builder."""
from collections import defaultdict
import json
import math
import random
import sys

import numpy as np
from PIL import Image
from shapely import LineString, Point, Polygon, box, get_parts, prepare, union_all
from shapely.ops import linemerge

from source import HERE, REF, LAT, LON, read, tags

sys.path.insert(0, str(HERE.parent))
import streets

EXTENT = [-960, -1632, 960, 1632]
bounds = box(*EXTENT)
root, nodes, points = read()
ways = {int(w.get('id')): (tags(w), points(w)) for w in root.findall('way')}


def save(filename, data):
    (HERE / filename).write_text(json.dumps(data, separators=(',', ':'), ensure_ascii=False) + '\n')


def outer(rel):
    parts = [ways.get(int(m.get('ref'))) for m in rel.findall('member') if m.get('role') == 'outer']
    if not parts or None in parts:
        return []
    return [list(g.coords) for g in get_parts(linemerge([p for _, p in parts])) if g.is_ring]


# West bank from the two adjoining outer ways of Willamette relation 215160.
# The east bank falls outside the playable district. Close the far edge offshore.
bank = linemerge([ways[k][1] for k in (254043870, 254043856)])
assert bank.geom_type == 'LineString'
shore = list(bank.coords)
river = Polygon(shore + [(1600, shore[-1][1]), (1600, shore[0][1])]).buffer(0).intersection(bounds)
land = bounds.difference(river)
prepare(land)
water = [list(g.exterior.coords) for g in get_parts(river.simplify(.12)) if g.area > 2]


def elevation():
    def tile(x, y):
        return np.asarray(Image.open(REF / f'{x}-{y}.png'), dtype=float)
    rgb = np.vstack([np.hstack([tile(x, y) for x in (2608, 2609)]) for y in range(5859, 5863)])
    heights = rgb[:, :, 0]*256 + rgb[:, :, 1] + rgb[:, :, 2]/256 - 32768
    datum = json.loads((HERE.parent / 'city/grade.json').read_text())['datum']

    def sample(x, z):
        lat = math.radians(LAT - z/111140)
        i = ((LON+x/78180+180)/360*16384-2608)*256-.5
        j = ((1-math.asinh(math.tan(lat))/math.pi)*8192-5859)*256-.5
        a = np.exp(-(np.arange(512)-i)**2/180)
        b = np.exp(-(np.arange(1024)-j)**2/180)
        return round(float(b @ heights @ a / (a.sum()*b.sum())) - datum, 3)

    x0, z0, x1, z1 = EXTENT
    grid = [[sample(x, z) for x in range(x0, x1+1, 96)] for z in range(z0, z1+1, 96)]
    save('grade.json', dict(x=x0, z=z0, step=96, datum=datum, grid=grid))


elevation()
for rel in root.findall('relation'):
    t = tags(rel)
    if t.get('building') or rel.get('id') in ('11590670', '5597727'):
        rings = outer(rel)
        if rings:
            ways[-int(rel.get('id'))] = t, max(rings, key=lambda p: Polygon(p).area)


def above_ground(t):
    return (t.get('bridge') not in (None, 'no') or t.get('tunnel') == 'yes'
            or t.get('indoor') == 'yes' or t.get('location') in ('underground', 'indoor'))


def short(name):
    return (name.replace('Southwest ', 'SW ').replace('South ', 'S ').replace('Avenue', 'Ave')
            .replace('Street', 'St').replace('Boulevard', 'Blvd').replace('Parkway', 'Pkwy'))


# Keep elevated bridge decks, skybridges and underground walks off street level.
for w in root.findall('way'):
    t, p = ways[int(w.get('id'))]
    if above_ground(t) or not p or not land.intersects(LineString(p)) or t.get('man_made') == 'pier':
        root.remove(w)
widths = streets.curb_widths(root, tags, points)
blocks, greens, lots, tracks, plazas = [], [], [], [], []
roads, streetsides = defaultdict(list), []
fixed = {31732583: (3, 14), 326788630: (1, 6.4), 39453286: (1, 4.2)}
for k, (t, p) in ways.items():
    if len(p) < 2 or above_ground(t) or not land.intersects(LineString(p)):
        continue
    if len(p) >= 4 and p[0] == p[-1]:
        poly = Polygon(p).buffer(0)
        if poly.geom_type != 'Polygon' or poly.area < 1:
            continue
        kind = t.get('building')
        if kind and kind not in ('roof', 'carport', 'no', 'bridge', 'construction') and k != 75733977:
            if t.get('building:min_level', '0') not in ('0', '0.0') or not land.contains(poly.representative_point()):
                continue
            raw = t.get('height', '').split(' ')[0]
            height = float(raw) if raw.replace('.', '', 1).isdigit() else 0
            levels = t.get('building:levels', '')
            default = 1 if poly.area < 250 else 3 if poly.area < 1300 else 5
            count = max(1, int(levels) if levels.isdigit() else round(height/3.6) if height else default)
            count, h = fixed.get(k, (count, height or count*3.45 + 1.2))
            blocks.append([k, kind, count, round(max(2.5, h), 2), list(poly.simplify(.12).exterior.coords)])
        elif t.get('amenity') == 'parking' and t.get('parking') not in ('underground', 'multi-storey'):
            lots.append(p)
        elif t.get('leisure') in ('park', 'pitch', 'garden') or t.get('landuse') == 'grass':
            for g in get_parts(poly.intersection(land)):
                if g.geom_type == 'Polygon' and g.area > 2:
                    greens.append(list(g.exterior.coords))
        elif k == -11590670 or t.get('highway') == 'pedestrian' or t.get('place') == 'square':
            plazas.append(poly)
    if t.get('railway') in ('tram', 'light_rail', 'rail'):
        tracks.extend(list(seg.coords) for seg in streets.lines(LineString(p).intersection(land)))
    if t.get('highway') not in ('residential', 'secondary', 'tertiary', 'primary', 'unclassified', 'living_street'):
        continue
    name = short(t.get('name', ''))
    if not name:
        continue
    width = widths.get(str(k), streets.road_width(t))
    for line in streets.lines(LineString(p).intersection(land)):
        roads[name].append(list(line.coords))
        streetsides.append((line, width))

print(len(blocks), 'buildings,', len(tracks), 'rail sections,', len(widths), 'curb pairs used')
features = [('block', h, p) for _, _, _, h, p in blocks] + [('lot', 0, p) for p in lots]
detail, _, _ = streets.layout(root, nodes, tags, points, features, widths, bounds)
for k in ('ramp', 'cross', 'paint', 'stall', 'platform', 'island'):
    detail.setdefault(k, [])
for prop in detail['prop']:
    prop[-1] = short(prop[-1])
walls = union_all([Polygon(p) for *_, p in blocks])
curb = union_all([Polygon(p[0], p[1:]).buffer(0) for p in detail['pavement']])
walk = union_all([Polygon(p[0], p[1:]).buffer(0) for p in detail['walk']])
ramps = [LineString([(x,z), (x+2*u,z+2*v)]).buffer(1.22) for x,z,u,v in detail['ramp']]
platforms = [Polygon(p).buffer(0) for _,p in detail['platform']]
# Small aprons lead across setbacks from the sidewalk to ground-floor windows.
aprons = walls.buffer(3.3, quad_segs=2).intersection(land)
extra = union_all([aprons, *plazas]).difference(union_all([walls, walk, curb, river, *ramps, *platforms]))
detail['plazas'] = list(streets.rings(extra.simplify(.055)))

rng = random.Random(413)
trees, cars, bus = [], [], []
reserved = defaultdict(list)
avoid = union_all([curb.buffer(.22), walls.buffer(1.45), river, *plazas, *platforms,
                   *[Polygon(p).buffer(0) for p in lots], *[LineString(p).buffer(1.82) for p in tracks],
                   *[LineString(p).buffer(2) for _,p in detail['cross']],
                   box(454,849,479,867), box(-211,-676,-129,-599)])
prepare(avoid)
prepare(walk)


def reserve(x, z):
    reserved[int(x//8), int(z//8)].append((x,z))


def plant(x, z, fir, spacing):
    if avoid.intersects(Point(x,z)):
        return
    for i in range(int(x//8)-1, int(x//8)+2):
        for j in range(int(z//8)-1, int(z//8)+2):
            if any((x-a)**2+(z-b)**2 < spacing**2 for a,b in reserved[i,j]):
                return
    reserve(x, z)
    trees.append([round(x,2), round(z,2), int(fir)])


for _,x,z,*_ in detail['prop']:
    reserve(x,z)
for n in root.findall('node'):
    t = tags(n)
    x,z = nodes[n.get('id')]
    if not t or not land.contains(Point(x,z)):
        continue
    if t.get('natural') == 'tree' and not walls.contains(Point(x,z)):
        trees.append([x, z, int(t.get('leaf_type') == 'needleleaved')])
        reserve(x,z)
    elif t.get('highway') == 'bus_stop':
        bus.append([x,z])
        reserve(x,z)
mapped = len(trees)
for line, width in streetsides:
    for side in (-1, 1):
        d = rng.uniform(5, 11)
        while d < line.length-3:
            p,q = line.interpolate(d), line.interpolate(d+1)
            a = math.atan2(q.y-p.y, q.x-p.x)
            d += rng.uniform(10,17)
            offset = side*(width/2+.89)
            plant(p.x-offset*math.sin(a), p.y+offset*math.cos(a), rng.random()<.1, 6)
for p in greens:
    park = Polygon(p).buffer(-2)
    if park.is_empty:
        continue
    x0,z0,x1,z1 = park.bounds
    for _ in range(int((x1-x0)*(z1-z0)/75)):
        x,z = rng.uniform(x0,x1),rng.uniform(z0,z1)
        if park.contains(Point(x,z)) and not walk.contains(Point(x,z)):
            plant(x, z, rng.random()<.22, 7)
for x,z,u,v,side in detail['stall']:
    if rng.random() < .56:
        cars.append([round(x+1.35*u-5.75*side*v,2), round(z+1.35*v+5.75*side*u,2),
                     round(math.atan2(side*u,-side*v),4)])

save('streets.json', {k: streets.compact(v) for k,v in detail.items()})
save('district.json', dict(origin=[LAT,LON], extent=EXTENT, roads={k: streets.compact(v) for k,v in roads.items()}, blocks=blocks, tracks=streets.compact(tracks),
                           lots=lots, greens=streets.compact(greens), water=streets.compact(water),
                           trees=trees, mapped=mapped, cars=cars, bus=bus))
print(mapped, 'mapped trees,',len(trees),'total,',len(cars),'cars,',len(bus),'bus stops')
print({k:len(v) for k,v in detail.items()})
