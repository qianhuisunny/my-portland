"""Clip city records to the original OSM window. No runtime GIS or imagery requests."""
from collections import Counter
from pathlib import Path
import json
import math
import xml.etree.ElementTree as ET

from shapely import LineString, Point, Polygon, STRtree, box
from shapely.affinity import affine_transform, rotate
from shapely.geometry import shape

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
CACHE = ROOT / 'references'
city = json.loads((HERE / 'district.json').read_text())
streets = json.loads((HERE / 'streets.json').read_text())
fieldwork = json.loads((HERE / 'frontages.json').read_text())
lat, lon = city['origin']
projection = [78180, 0, 0, -111140, -lon * 78180, lat * 111140]
bounds = box(-192, -576, 864, 480)


def records(name):
    data = json.loads((CACHE / f'city-{name}.geojson').read_text())
    for row in data['features']:
        yield affine_transform(shape(row['geometry']), projection), row['properties']


def match_homes():
    """Use Portland's average roof height for unmeasured homes with 1:1 matches only."""
    tagged = {}
    for way in ET.parse(ROOT / 'map.osm').getroot().findall('way'):
        tags = {t.get('k') for t in way.findall('tag')}
        if 'building' in tags:
            tagged[int(way.get('id'))] = tags
    shapes, reports = zip(*records('buildings'))
    polygons = [g.buffer(0) for g in shapes]
    spatial = STRtree(polygons)
    homes = {}
    for key, kind, levels, _, ring in city['blocks']:
        if kind not in ('house', 'detached', 'residential', 'apartments', 'semidetached_house'):
            continue
        if str(key) in fieldwork or key not in tagged or 'height' in tagged[key]:
            continue
        osm = Polygon(ring).buffer(0)
        for i in spatial.query(osm):
            foot = polygons[i]
            if osm.intersection(foot).area < .8 * max(osm.area, foot.area):
                continue
            p = reports[i]
            # PortlandMaps metadata 52413 specifies US survey feet for height.
            height = round((p['AVG_HEIGHT'] or 0) * 1200 / 3937, 2)
            if not 3.25 <= height <= 32 or height < 2.4 * levels:
                continue
            floors = levels if 'building:levels' in tagged[key] else max(1, round((height - .62) / 3.13))
            homes[key] = [floors, height, int(p['ROOF_TYPE'] == 'Pitched')]
            break
    return homes


def car_bounds(x, z, a):
    return rotate(box(x - 2.18, z - .98, x + 2.18, z + .98), a, use_radians=True)


def tree_layer():
    homes = STRtree([Polygon(ring).buffer(0) for *_, ring in city['blocks']])
    roads = STRtree([LineString(line) for road in city['roads'].values() for line in road])
    lamps = STRtree([Point(x, z) for _, x, z, *_ in streets['prop']])
    furniture = STRtree([Point(*p) for p in city['bus']] + [
        box(-47.52, -68, -45.47, -43.5), box(-75, -378, -68, -367),
        box(-67, -381, -49.7, -366), box(-31, 169, -23, 177),
    ])
    vehicles = STRtree([car_bounds(*p) for p in city['cars']])
    removed, keep, measured = Counter(), [], []
    drop_cars, drop_lamps = set(), set()
    taxa = {}
    entries = []
    for point, p in records('trees'):
        x, z = round(point.x, 2), round(point.y, 2)
        size = p['DIAMETER'] or 0
        radius = max(.05, size * .0127)
        if p['Condition'] == 'Dead':
            removed['dead'] += 1
            continue
        if not bounds.contains(point):
            removed['bounds'] += 1
            continue
        if homes.query(point, 'dwithin', radius + .19).size:
            removed['building'] += 1
            continue
        if roads.query(point, 'dwithin', 1.62).size:
            removed['centreline'] += 1
            continue
        if furniture.query(point, 'dwithin', radius + .18).size:
            removed['street furniture'] += 1
            continue
        close = lamps.query(point, 'dwithin', radius + .31)
        if any(streets['prop'][i][0] != 'lamp' for i in close):
            removed['mapped signal etc.'] += 1
            continue
        # Move only illustrative elements out of measured trunk positions.
        drop_cars.update(int(i) for i in vehicles.query(point, 'dwithin', radius + .08))
        drop_lamps.update(map(int, close))
        idx = taxa.setdefault(p['SPECIES'].split(' - ')[0], len(taxa))
        conifer = int(p['FUNCTIONAL_TYPE'].startswith('Coniferous'))
        cls = ['Small', 'Medium', 'Large'].index(p['MATURE_SIZE'])
        # Height and spread are illustrative, not attributes of this inventory.
        # Missing diameters use a slim sapling and remain zero in the export.
        h = min([9.2, 15, 24][cls], 2.95 + (.445 + .07 * cls) * (size or 1.8))
        crown = max(1.17, min(h * (.42 if conifer else .78), .98 + (size or 1.8) * .36))
        # Crown estimates for the low, rounded Japanese maples outside Prost.
        if p['SPECIES'].startswith('Acer palmatum ') and -49 < x < -47 and -386 < z < -365:
            h = 3.39 + size * .094
            crown = 3.63 + size * .108
        entries.append([x, z, conifer, round(size * 25.4), round(h, 2), round(crown, 2),
                        idx, int(p['Site_Type'] == 'Cutout')])
        measured.append(point)
    points = STRtree(measured)
    for i, (x, z, _) in enumerate(city['trees']):
        p = Point(x, z)
        mapped = i < city['mapped']
        if points.query(p, 'dwithin', 2.5 if mapped else 5).size:
            continue
        # Retain mapped trees and seed-grown garden/park canopy. No invented
        # street trees on a surveyed sidewalk in either commercial corridor.
        if not mapped and roads.query(p, 'dwithin', 8.9).size:
            continue
        keep.append(i)
    print(len(entries), 'street trees,', removed, 'retaining', len(keep), 'including',
          sum(i < city['mapped'] for i in keep), 'OSM;', len(drop_cars), 'cars and', len(drop_lamps), 'lamps omitted')
    return dict(species=list(taxa), trees=entries, retain=keep,
                omitCars=sorted(drop_cars), omitLamps=sorted(drop_lamps))


if __name__ == '__main__':
    result = tree_layer()
    result['homes'] = match_homes()
    print(len(result['homes']), 'roof heights')
    (HERE / 'survey.json').write_text(json.dumps(result, separators=(',', ':')) + '\n')
