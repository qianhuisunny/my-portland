"""Compare the site outline against the city's reference. No reference geometry is exported."""
import json
from math import sin, cos, ceil
from pathlib import Path

import numpy as np
from shapely import Polygon, union_all, geometry
from shapely.affinity import affine_transform


def compare(label, outline, reference, south_limit=190):
    def sample(line):
        for i in range(ceil(line.length)):
            point = line.interpolate(i)
            if point.y < south_limit:
                yield reference.exterior.distance(point)

    distances = np.array(list(sample(outline.exterior)))
    median, p90, p95, worst = np.percentile(distances, [50, 90, 95, 100])
    print(f'{label}: {len(distances)} samples, median {median:.2f}, '
          f'p90 {p90:.2f}, p95 {p95:.2f}, max {worst:.2f} m, '
          f'{np.mean(distances <= 1):.1%} within 1 m')


# Geographic WGS84 input, the same tangent-plane coefficients as build.py.
c, s = cos(.01845), sin(.01845)
tx, tz = 122.807 * 78180 - 2024.03, 45.486 * 111140 - 3978.22
matrix = [78180*c, 111140*s, 78180*s, -111140*c, tx*c-tz*s, tx*s+tz*c]
raw = json.loads(Path('.codex/references/footprints6.json').read_text())
ref = {f['properties']['OBJECTID']: affine_transform(geometry.shape(f['geometry']), matrix).buffer(0)
       for f in raw['features']}
site = json.loads(Path(__file__).with_name('site.json').read_text())
# Reassemble wings before sampling. Close hairline seams at anchor boundaries.
# Include the fenced site only to match the old dataset. Do not sample the south end.
hulls = [Polygon(p).buffer(0) for i, _, _, p in site['blocks']
         if i in (58560974, 58560976, 961737872, 339260421)]
hulls.extend(Polygon(p).buffer(0) for p in site['mall'])
shell = union_all([*hulls, Polygon(site['works'])]).buffer(.25).buffer(-.25)
compare('OSM to city', shell, ref[720235])
compare('City to OSM', ref[720235], shell)
decks = dict(site['decks'])
for osm, city in [(32327242, 722023), (113970042, 728281)]:
    compare(f'Deck {osm} to {city}', Polygon(decks[osm]), ref[city], float('inf'))
