"""Build from the North Portland map.osm and four z14 Terrarium tiles. No imagery ships."""
import json
import math
from pathlib import Path
import random
import sys
import xml.etree.ElementTree as ET
from collections import defaultdict

import numpy as np
from PIL import Image
from shapely import LineString, Point, Polygon, box, prepare, union_all
from shapely.ops import linemerge

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE.parent))
import streets

# Grid boundaries are multiples of 96, including the local coordinate origin.
LAT, LON = 45.551, -122.675
BOUNDS = box(-192, -576, 864, 480)
root = ET.parse(ROOT / 'map.osm').getroot()
bounds = root.find('bounds')
assert tuple(float(bounds.get(k)) for k in ('minlon', 'minlat', 'maxlon', 'maxlat')) == (
    -122.679, 45.545, -122.663, 45.559), 'Check source bounds before rebuilding'
nodes = {n.get('id'): (round((float(n.get('lon')) - LON) * 78180, 2),
                       round((LAT - float(n.get('lat'))) * 111140, 2)) for n in root.findall('node')}


def tags(o):
    return {t.get('k'): t.get('v') for t in o.findall('tag')}


def points(w):
    return [nodes[n.get('ref')] for n in w.findall('nd')]


def save(name, data):
    (HERE / name).write_text(json.dumps(data, separators=(',', ':'), ensure_ascii=False) + '\n')


def elevation():
    def tile(x, y):
        return np.asarray(Image.open(ROOT / f'references/{x}-{y}.png'), dtype=float)
    rgb = np.vstack([np.hstack([tile(x, y) for x in (2608, 2609)]) for y in (5857, 5858)])
    heights = rgb[:, :, 0]*256 + rgb[:, :, 1] + rgb[:, :, 2]/256 - 32768
    datum = json.loads((HERE.parent / 'city/grade.json').read_text())['datum']

    def sample(x, z):
        lat = math.radians(LAT - z/111140)
        i = ((LON+x/78180+180)/360*16384-2608)*256-.5
        j = ((1-math.asinh(math.tan(lat))/math.pi)*8192-5857)*256-.5
        a = np.exp(-(np.arange(512)-i)**2/180)
        b = np.exp(-(np.arange(512)-j)**2/180)
        return round(float(b @ heights @ a / (a.sum()*b.sum())) - datum, 3)

    grid = [[sample(x, z) for x in range(-192, 865, 96)] for z in range(-576, 481, 96)]
    save('grade.json', dict(x=-192, z=-576, step=96, datum=datum, grid=grid))


elevation()
ways = {int(w.get('id')): (tags(w), points(w)) for w in root.findall('way')}
# Retain the outer shell of the lofts opposite Prost. The small inner lightwell is not a street.
for rel in root.findall('relation'):
    if tags(rel).get('building'):
        segments = [ways[int(m.get('ref'))][1] for m in rel.findall('member') if m.get('role') == 'outer']
        ring = segments[0] if len(segments) == 1 else list(linemerge(segments).coords)
        ways[-int(rel.get('id'))] = tags(rel), ring

# Heights/layers without measurements based on visible storeys.
floors = {300969729: 2, 529246126: 2, 277756412: 2, 277756413: 2, 40540960: 2, 348438593: 2,
          40540957: 2, 531110144: 2, 531110145: 2, 531110146: 2, 531110148: 2, 40540964: 2,
          40539635: 4, 266956718: 5, 367201950: 4, 367201952: 4, 254456023: 4, 409203857: 4}
widths = streets.curb_widths(root, tags, points)
print('Curb calibration', len(widths))
roadways, roads, blocks, lots, greens = [], defaultdict(list), {}, [], []
for key, (t, p) in ways.items():
    if len(p) < 2 or not BOUNDS.intersects(LineString(p)):
        continue
    if len(p) >= 4 and p[0] == p[-1]:
        poly = Polygon(p).buffer(0)
        if poly.geom_type != 'Polygon' or poly.area < 1:
            continue
        kind = t.get('building')
        if kind and kind not in ('roof', 'carport', 'no', 'construction'):
            level = floors.get(key, int(t['building:levels']) if t.get('building:levels','').isdigit() else 1)
            h = t.get('height','').split(' ')[0]
            height = float(h) if h.replace('.', '', 1).isdigit() else level*3.15 + 1.45
            if kind in ('garage', 'shed'):
                height = min(height, 3.4)
            ring = list(poly.simplify(.035).exterior.coords)
            blocks[key] = [key, kind, level, round(max(2.5, height), 2), ring]
        elif t.get('amenity') == 'parking' and t.get('parking') not in ('underground', 'multi-storey'):
            lots.append(p)
        elif t.get('leisure') in ('park', 'pitch', 'garden') or t.get('landuse') == 'grass':
            greens.append(p)
    if t.get('highway') not in ('residential','secondary','tertiary','unclassified','primary'):
        continue
    name = t.get('name', '').replace('Northeast ', 'NE ').replace('North ', 'N ').replace('Street','St').replace('Avenue','Ave')
    # Two parking lanes as well as travel lanes. 34' and 39' are tagged on two Williams segments.
    if name == 'N Mississippi Ave' and t.get('oneway') != 'yes':
        widths.setdefault(str(key), 10.6)
    if name in ('N Williams Ave', 'N Vancouver Ave'):
        widths.setdefault(str(key), 10.36 if t.get('cycleway') == 'shared_lane' else 11.89)
    if name in ('N Skidmore St', 'N Fremont St'):
        widths.setdefault(str(key), 10.7)
    w = widths.get(str(key), streets.road_width(t))
    for line in streets.lines(LineString(p).intersection(BOUNDS)):
        roads[name].append(list(line.coords))
        roadways.append((line, w, name, t))

features = [('block', h, p) for _, _, _, h, p in blocks.values()] + [('lot', 0, p) for p in lots]
detail, _, _ = streets.layout(root, nodes, tags, points, features, widths, BOUNDS)
for prop in detail['prop']:
    prop[-1] = prop[-1].replace('Northeast ', 'NE ').replace('North ', 'N ')
for k in ('ramp','cross','paint','stall','platform'):
    detail.setdefault(k, [])
curb = union_all([Polygon(p[0], p[1:]).buffer(0) for p in detail['pavement']])
walk = union_all([Polygon(p[0], p[1:]).buffer(0) for p in detail['walk']])
walls = union_all([Polygon(b[-1]) for b in blocks.values()])
courts = [Polygon(ways[1189992811][1]), box(-36, 166, -19, 182), box(-66, 86, -50, 117),
          box(-62, -69, -49, -60), box(-34, -221, -14, -192), box(-36, -46, -26, -7),
          box(-74, 312, -52, 332)]
# Pave the gap to set-back windows, but respect the cuts for mapped ramps.
aprons = [box(x-10.5, -406, x+10.5, 356) for x in (-42, 647)]
aprons += [box(635, 155, 661, 329), box(632, -385, 660, -263)]
plazas = union_all(courts + aprons).difference(union_all([walls, curb, walk]))
for x,z,u,v in detail['ramp']:
    plazas = plazas.difference(LineString([(x,z),(x+2*u,z+2*v)]).buffer(1.21))
detail['plazas'] = list(streets.rings(plazas.simplify(.035)))
# Buffer left of the northbound one-way, only on OSM lane segments.
for line, w, name, t in roadways:
    if name == 'N Williams Ave' and t.get('cycleway:left') == 'lane':
        for seg in streets.lines(line.offset_curve(-w/2+3.55)):
            detail['paint'].append(['edge', list(seg.coords)])

rng = random.Random(3901)
trees, cars, transit = [], [], []
clearance = union_all([walls.buffer(1.45), curb.buffer(.3), *courts, *[Polygon(p) for p in lots],
                       box(-55,-71,-41,-41),box(651,28,660,45),box(-52,-383,-41,-360),
                       *[LineString(p).buffer(2) for _,p in detail['cross']]])
prepare(clearance)
used = defaultdict(list)


def reserve(x,z):
    used[int(x//8),int(z//8)].append((x,z))


def vacant(x,z,space):
    return not any((x-a)**2+(z-b)**2 < space**2 for i in range(int(x//8)-1,int(x//8)+2)
                   for j in range(int(z//8)-1,int(z//8)+2) for a,b in used[i,j])


for _, x, z, *_ in detail['prop']:
    reserve(x,z)
for n in root.findall('node'):
    t = tags(n)
    x,z = nodes[n.get('id')]
    if not BOUNDS.contains(Point(x,z)):
        continue
    if t.get('natural') == 'tree' and not walls.contains(Point(x,z)):
        trees.append([x,z,int(t.get('leaf_type') == 'needleleaved')])
        reserve(x,z)
    if t.get('highway') == 'bus_stop':
        transit.append([x,z])
        reserve(x,z)
mapped = len(trees)
junctions = defaultdict(set)
for line,w,name,t in roadways:
    for pt in line.coords:
        junctions[pt].add(name)
corners = union_all([Point(p).buffer(9) for p,n in junctions.items() if len(n)>1])
prepare(corners)
for line,w,name,t in roadways:
    for side in (-1,1):
        d = rng.uniform(5,10)
        while d < line.length-3:
            p,q = line.interpolate(d),line.interpolate(d+1)
            a = math.atan2(q.y-p.y,q.x-p.x)
            d += rng.uniform(9,16)
            for offset, kind in [(w/2+.62, 'tree'), (w/2+.46,'lamp'), (w/2-1.16,'car')]:
                x = round(p.x-side*math.sin(a)*offset,2)
                z = round(p.y+side*math.cos(a)*offset,2)
                pt = Point(x,z)
                if corners.intersects(pt):
                    continue
                if kind == 'car':
                    if rng.random() > .57 or t.get('parking:both') == 'no' or not vacant(x,z,2.6):
                        continue
                    if (-49 < x < -42 and -69 < z < -42) or (648 < x < 655 and 30 < z < 46):
                        continue
                    if side < 0 and t.get('cycleway:left') == 'lane':
                        continue
                    if not curb.covers(pt.buffer(.91)) or walls.distance(pt) < 2.6:
                        continue
                    cars.append([x,z,round(a+(math.pi if side<0 and t.get('oneway')!='yes' else 0),4)])
                elif clearance.intersects(pt) or not vacant(x,z,6):
                    continue
                elif kind == 'lamp':
                    if rng.random() > .66:
                        continue
                    detail['prop'].append(['lamp',x,z,a,''])
                else:
                    if rng.random() > .78:
                        continue
                    trees.append([x,z,int(rng.random()<.12)])
                reserve(x,z)
for _ in range(3800):
    x,z = round(rng.uniform(-190,862),2),round(rng.uniform(-574,478),2)
    pt = Point(x,z)
    if clearance.intersects(pt) or not vacant(x,z,7) or walk.intersects(pt):
        continue
    trees.append([x,z,int(rng.random()<.35)])
    reserve(x,z)
for x,z,u,v,side in detail['stall']:
    if rng.random()<.61:
        cars.append([round(x+1.35*u-5.75*side*v,2),round(z+1.35*v+5.75*side*u,2),
                     round(math.atan2(side*u,-side*v),4)])

# OSM stop controls refer to the centreline. At a four-way stop a lateral
# offset alone would put the sign in the middle of the crossing street.
for prop in detail['prop']:
    kind, x, z, a, label = prop
    if kind != 'stop' or not curb.intersects(Point(x,z)):
        continue
    for distance in np.arange(1., 12., .25):
        u,v = round(x-distance*math.cos(a),2),round(z-distance*math.sin(a),2)
        pole = Point(u,v).buffer(.28)
        if not (curb.intersects(pole) or walls.intersects(pole)) and vacant(u,v,.85):
            prop[1:3] = u,v
            reserve(u,v)
            break

save('streets.json', {k:streets.compact(v) for k,v in detail.items()})
save('district.json', dict(origin=[LAT,LON], roads=dict(roads), blocks=list(blocks.values()),
                           lots=lots, greens=greens, mapped=mapped, trees=trees, cars=cars, bus=transit))
print(len(blocks), 'shells,', mapped, 'mapped trees,',len(trees),'total,',len(cars),'cars,',len(transit),'stops')
print({k:len(v) for k,v in detail.items()})
