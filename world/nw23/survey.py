"""Compile NW 23rd public street geometry. Raw city responses stay in references/."""
import json
import math
from pathlib import Path

import numpy as np
import shapely as sh
from shapely import LineString, Point, Polygon, box, union_all

HERE = Path(__file__).resolve().parent
LIMITS = box(-186, -517, 190, 424)
AREA = '-122.7011,45.5221,-122.6957,45.5312'
SERVICE = 'https://www.portlandmaps.com/od/rest/services/COP_OpenData_{}/MapServer'
FIELDS = {
    54: 'SignalType', 61: 'ADAWarnings', 68: 'LOCALID,FULL_NAME,LENGTH', 74: 'CurbType',
    77: '', 78: '', 198: 'SymbolStyle,Rotation', 200: 'AreaStyle', 201: 'LineStyle',
    202: 'DelineatorStyle', 210: 'UseCode', 223: 'SignCode', 224: 'AssetID,MountType', 258: '',
    1290: 'BikeParkType,NumberRacks', 1415: 'FUNCTIONAL_TYPE,DIAMETER',
}
# Stable segment keys, listed in travel order. Westover is a T junction.
LEGS = [('Burnside', 150998), ('Westover', 113798), ('Everett', 113420),
        ('Flanders', 113213), ('Glisan', 113040), ('Hoyt', 112894),
        ('Irving', 112759), ('Johnson', 112635), ('Kearney', 112547)]


def source(layer):
    return HERE / f'references/pb-{layer}.json'


def download():
    """Optional online refresh. Build and tests use local data only."""
    import requests
    from requests.adapters import HTTPAdapter
    from urllib3.util.retry import Retry

    session = requests.Session()
    retry = Retry(total=4, backoff_factor=1, status_forcelist=(429, 500, 502, 503, 504))
    session.mount('https://', HTTPAdapter(max_retries=retry))
    source(68).parent.mkdir(exist_ok=True)
    for layer, fields in FIELDS.items():
        api = SERVICE.format('Environment' if layer == 1415 else 'Transportation')
        params = dict(geometry=AREA, geometryType='esriGeometryEnvelope', inSR=4326,
                      spatialRel='esriSpatialRelIntersects', outSR=3857, f='json',
                      where='1=1', outFields=('OBJECTID,' + fields).rstrip(','),
                      orderByFields='OBJECTID', resultRecordCount=200, returnGeometry='true')
        features = []
        while True:
            params['resultOffset'] = len(features)
            r = session.get(f'{api}/{layer}/query', params=params, timeout=45)
            r.raise_for_status()
            page = r.json()
            if 'features' not in page or not page['features']:
                raise ValueError((layer, page.get('error', 'empty response')))
            features.extend(page['features'])
            if not page.get('exceededTransferLimit'):
                break
        ids = [f['attributes']['OBJECTID'] for f in features]
        if ids != sorted(set(ids)):
            raise ValueError(f'Inconsistent pages for layer {layer}')
        page.pop('exceededTransferLimit', None)
        page['features'] = features
        out = source(layer)
        out.with_suffix('.tmp').write_text(json.dumps(page, separators=(',', ':')))
        out.with_suffix('.tmp').replace(out)
        print(layer, len(ids), flush=True)


def project(p):
    # Undo Web Mercator first. Its "metres" are ~1.43x too large at this latitude.
    lon = math.degrees(p[0] / 6378137)
    lat = math.degrees(math.atan(math.sinh(p[1] / 6378137)))
    return (lon + 122.807) * 78180 - 8480, (45.486 - lat) * 111140 + 4480


def layer(number):
    data = json.loads(source(number).read_text())
    crs = data['spatialReference']
    if crs.get('latestWkid', crs['wkid']) != 3857:
        raise ValueError(f'Unexpected projection for layer {number}')
    for feature in data['features']:
        a, g = feature['attributes'], feature['geometry']
        for path in g.get('paths', []):
            yield a, LineString(list(map(project, path)))
        if 'rings' in g:
            # ArcGIS rings can contain holes or disjoint outer rings.
            boundaries = [LineString(list(map(project, r))) for r in g['rings']]
            yield a, sh.build_area(union_all(boundaries))
        for point in g.get('points', []):
            yield a, Point(project(point))
        if 'x' in g:
            yield a, Point(project([g['x'], g['y']]))


def centerlines():
    streets = {a['LOCALID']: (a, g) for a, g in layer(68)}
    stops, legs, path = [], [], []
    for name, key in LEGS:
        a, g = streets[key]
        points = list(g.coords)
        if points[0][1] < points[-1][1]:
            points.reverse()
        length = a['LENGTH'] * .3048
        assert a['FULL_NAME'] == 'NW 23RD AVE'
        assert not path or math.dist(path[-1], points[0]) < .005
        assert abs(g.length - length) < .025
        stops.append([name, *points[0]])
        legs.append([key, length, points])
        path.extend(points if not path else points[1:])
    stops.append(['Lovejoy', *path[-1]])
    return stops, legs, LineString(path)


def pavement(axis):
    # Close only mutually nearest ends. 3150 is a parking block, not a street edge.
    edges = [g for a, g in layer(74) if a['CurbType'] in (3110, 3120, 3130, 3140)]
    pts = np.array([g.coords[i] for g in edges for i in (0, -1)])
    dist = np.linalg.norm(pts[:, None] - pts[None, :], axis=2)
    np.fill_diagonal(dist, np.inf)
    nearest = dist.argmin(1)
    links = [LineString([pts[i], pts[j]]) for i, j in enumerate(nearest)
             if i < j and nearest[j] == i and 0 < dist[i, j] < 3.1]
    mesh = union_all([*edges, *links, LIMITS.boundary], grid_size=.001).intersection(LIMITS)
    faces = sh.polygonize(sh.get_parts(mesh))
    road = next(p for p in faces.geoms if p.contains(axis.interpolate(.5, normalized=True)))
    # A missed curb can flood a whole block with asphalt. Keep islands as holes.
    assert road.covers(axis) and 69000 < road.area < 73500
    assert not road.contains(Point(4, 300))
    print('Curb joins > 10 cm:', [(round(line.centroid.x, 1), round(line.centroid.y, 1),
                                   round(line.length, 3)) for line in links if line.length > .1
                                  and line.intersects(LIMITS)])
    return sh.set_precision(road.simplify(.017), .001)


def sidewalks(road, paths, shopfronts):
    # Keep entrances and private footpaths behind the curb. Never let a driveway
    # cut right across the public sidewalk into the intersection.
    mapped = [g.simplify(.025) for i in (77, 78) for a, g in layer(i)]
    # Two small closed curb loops are the Burnside and Everett refuge islands.
    islands = [Polygon(r) for r in road.interiors if Polygon(r).area < 200]
    joined = union_all([*islands, *mapped, *paths, *shopfronts, road.buffer(.16)], grid_size=.005)
    apron = joined.buffer(.027, quad_segs=2).buffer(-.027, quad_segs=2)
    walk = apron.intersection(LIMITS).simplify(.035).difference(road)
    return sh.set_precision(walk, .001)


def outline(geometry, min_area=.015):
    return [[list(r.coords)[:-1] for r in [p.exterior, *p.interiors]]
            for p in sh.get_parts(geometry) if p.geom_type == 'Polygon' and p.area > min_area]


def at(x, z, angle, t, d):
    """t follows the curb, positive d goes towards the sidewalk."""
    c, s = math.cos(angle), math.sin(angle)
    return x + c*t - s*d, z + s*t + c*d


class Curb:
    def __init__(self, road):
        self.road = road
        self.tree = sh.STRtree(sh.get_parts(road.boundary))

    def frame(self, point):
        edge = self.tree.geometries[self.tree.nearest(point)]
        t = edge.project(point)
        q = edge.interpolate(t)
        u = edge.interpolate(max(0, t - .33))
        v = edge.interpolate(min(edge.length, t + .33))
        a = math.atan2(v.y - u.y, v.x - u.x)
        if self.road.covers(Point(at(q.x, q.y, a, 0, .2))):
            a += math.pi
        return q.x, q.y, a


def crossings(road, walk, curb, axis):
    # PBOT locates cuts as points. Depth, flare and pad size are estimates.
    # Node BOTH cuts on a tight corner together. Subtracting the first from
    # the next would leave a T junction between two differently graded faces.
    tactile = union_all([p for a, p in layer(198) if a['SymbolStyle'] == 'TDOM'])
    patches, cuts, edges = [], [], []
    sh.prepare(walk)
    for a, point in layer(61):
        if point.distance(axis) > 25 or point.distance(road.boundary) > 2:
            continue
        x, z, angle = curb.frame(point)

        def area(*corners):
            p = Polygon([at(x, z, angle, t, d) for t, d in corners])
            return sh.set_precision(p, .001)

        cut = area((-1.48, -.6), (1.48, -.6), (1.48, 1.8), (-1.48, 1.8))
        ramp = cut.intersection(walk)
        if ramp.area < 1:
            continue
        # Extend the creases beyond the cut before noding. Rounding a
        # pre-clipped line can otherwise miss a long straight curb by 1 mm.
        edges.append(cut.boundary)
        for s in (-1, 0, 1):
            edges.append(LineString([at(x, z, angle, s*t, d)
                                     for t, d in ((.85, -.75), (.85, 0), (1.55, 2))]))
        warn = (a['ADAWarnings'] == 'Y' or point.distance(tactile) < .1)
        warn = warn and all(ramp.covers(Point(at(x, z, angle, t, d)))
                            for t in (-.68, .68) for d in (.2, .74))
        patches.append([x, z, angle, bool(warn), []])
        cuts.append(cut)
    removed = union_all(cuts)
    # Split the uncut walk and road in this same operation. Independent
    # re-rounding of long edges can create sub-millimetre terrain cracks.
    edges.extend([walk.boundary, road.boundary])
    base, pavement = [], []
    faces = sh.polygonize(sh.get_parts(union_all(edges, grid_size=.001)))
    tree = sh.STRtree(cuts)
    for face in faces.geoms:
        p = face.representative_point()
        if road.covers(p):
            pavement.append(face)
            continue
        if not walk.covers(p):
            continue
        hits = tree.query(p, predicate='intersects')
        if len(hits):
            patches[min(hits)][4].extend(outline(face, .000001))
        else:
            base.append(face)
    remaining, street = union_all(base), union_all(pavement)
    assert abs(street.area-road.area) < .08
    # Only outline actual curb faces, never a raised lip across a ramp.
    edges = road.boundary.difference(removed).difference(LIMITS.boundary.buffer(.04))
    return street, remaining, patches, [list(g.coords) for g in sh.get_parts(edges) if g.length > .05]


def check_fit(street):
    """Measure simplification error against the input lines, not field accuracy."""
    corridor = box(-53, -416, 60, 349)
    curbs = union_all([g for a, g in layer(74) if a['CurbType'] in (3110, 3120, 3130, 3140)])
    measured = curbs.intersection(corridor).segmentize(.25)
    sample = sh.points(sh.get_coordinates(measured))
    delta = sh.distance(sample, street.boundary)
    print(f'Curb fit ({len(delta)} input samples): p95 {np.percentile(delta, 95):.4f} m, '
          f'max {delta.max():.4f} m')
    if delta.max() > .05:
        raise ValueError('Review curb topology or simplification in the walking corridor')


def signals(stops):
    # A mast is a visual estimate using a mapped steel sign support in a
    # signalised intersection. PBOT does not supply the arm or head layout.
    # AssetID suffix: junction, bearing, signed reach, face towards south.
    arms = {
        3417: ('Burnside', -.24, 14.4, 1), 3069: ('Burnside', -.19, -13.4, -1),
        1131: ('Everett', -.03, 9.65, 1), 1132: ('Everett', -.03, 9.5, -1),
        1123: ('Glisan', -.026, 12.6, 1), 13467: ('Glisan', -.026, -11, -1),
        13568: ('Lovejoy', -.026, 13.45, 1), 11595: ('Lovejoy', -.026, 9, -1),
    }
    controlled = [g for a, g in layer(54) if a['SignalType'] == 2510]
    centers = {name: Point(x, z) for name, x, z in stops}
    result = []
    for a, p in layer(224):
        if a['MountType'] != 1160:
            continue
        key = int(a['AssetID'].split('-')[-1])
        if key in arms:
            name, angle, length, facing = arms[key]
            assert min(centers[name].distance(q) for q in controlled) < 8
            assert centers[name].distance(p) < 23
            result.append([p.x, p.y, angle, length, facing, name])
    assert len(result) == len(arms)
    return result


def arrows(axis):
    result = []
    for a, p in layer(198):
        style, rotation = a['SymbolStyle'], a['Rotation']
        if p.distance(axis) > 22 or style not in ('AL', 'AR', 'AF', 'ALR', 'ARF') or rotation is None:
            continue
        result.append([p.x, p.y, -math.radians(rotation), style])
    return result


def markings(road):
    # Crosswalk records describe the crossing axis. Their lengths are NOT the
    # curb-to-curb street width. Two locations already have continental paint
    # in the city's winter aerial, despite the parallel code in the inventory.
    paint, areas, crossings = [], [], []
    for a, path in layer(201):
        code = a['LineStyle']
        if code in ('CWP', 'CWC', 'CB'):
            if code == 'CWP' and any(path.distance(p) < 17 for p in (Point(19, 315), Point(8, 168))):
                code = 'CWC'
            if not path.centroid.within(LIMITS):
                continue
            x, z = path.coords[0]
            u, v = path.coords[-1]
            crossings.append([(x+u)/2, (z+v)/2, math.atan2(v-z, u-x), math.hypot(u-x, v-z), code])
            continue
        # Blue curb extensions have a surveyed white outline on Irving and
        # Kearney. Close that line along the adjacent curb, not a straight chord.
        if code == 'SSW4' and min(path.distance(Point(-1, -150)), path.distance(Point(-5, -308))) < 12:
            end = Point(path.coords[-1])
            start = Point(path.coords[0])
            edge = min(road.interiors, key=lambda r: r.distance(start))
            if max(edge.distance(start), edge.distance(end)) < .15:
                from shapely.ops import substring
                arc = substring(LineString(edge), edge.project(end), edge.project(start))
                if 0 < arc.length < 18:
                    region = Polygon([*path.coords, *arc.coords]).buffer(0).intersection(road)
                    areas.extend(['blue', p] for p in outline(region.simplify(.03)))
        if code in ('PY', 'RPM'):  # curb paint / raised markers not modelled as stripes
            continue
        for line in sh.get_parts(path.intersection(road)):
            if line.geom_type == 'LineString' and line.length > .15:
                paint.append([code, list(line.simplify(.022).coords)])
    for a, g in layer(200):
        code = a['AreaStyle']
        if code == 'BLDG':
            corners = list(g.minimum_rotated_rectangle.exterior.coords)
            x, z = corners[0]
            u, v = max(corners[1:4:2], key=lambda p: math.dist((x, z), p))
            crossings.append([g.centroid.x, g.centroid.y, math.atan2(v-z, u-x),
                              math.hypot(u-x, v-z), code])
        elif code in ('SW8', 'OTHER'):
            areas.extend([code, p] for p in outline(g.intersection(road).simplify(.025)))
    posts = [[p.x, p.y, a['DelineatorStyle']] for a, p in layer(202) if road.covers(p)]
    return paint, areas, crossings, posts


# Control points follow the curb ramp pairs. Cross to the west at the
# north leg of Glisan and back to the east on Johnson's south crosswalk.
# They are independent of the centerline used for block length measurements.
WAYPOINTS = [
    (24.59, 305.45), (24.43, 303.9), (23.52, 301.25), (18.78, 284.25), (17.78, 277.2),
    (16.84, 250), (16.37, 231), (16.1, 206), (15.32, 179), (15.78, 173.16),
    (14.754, 161.109), (15.11, 160.48), (14.7, 154), (14.11, 135), (13.43, 120), (12.99, 111.6),
    (12.25, 98.5), (13.3, 92.25), (13.114, 91.461), (12.285, 82.861), (13.27, 81.6), (12.59, 76.5), (12.25, 57), (12.47, 48.25),
    (11.25, 28), (11.23, 14.83), (11.37, 2.18), (11.0, 1.08),
    (9.61, .59), (-2.23, .98), (-3.49, .82), (-4.16, .24), (-4.46, -1.4),
    (-5.91, -56), (-6.17, -60), (-7.12, -63.93), (-7.1, -76.64), (-6.5, -83.5),
    (-7.12, -91.55), (-7.02, -104.2), (-6.36, -112), (-6.24, -115.5), (-6.52, -120), (-6.48, -126.25), (-7.69, -132.9), (-8.54, -142.95), (-8.203, -143.84), (-8.65, -154.21), (-9.05, -168.45),
    (-9.88, -205), (-10.24, -212.45), (-10.15, -213.1), (-8.65, -216.1), (-8.58, -220.3),
    (-8.18, -221.32), (-7.4, -221.73), (.94, -221.94), (1.99, -221.454), (3.03, -221.42),
    (4.37, -221.84), (5.06, -222.82), (5.05, -235.7), (4.29, -241.3),
    (3.54, -272), (2.85, -296), (3.26, -303.7), (2.62, -314.84),
    (2.12, -324), (.67, -373.8), (1.1, -381.14),
]


def tour():
    return list(LineString(WAYPOINTS).segmentize(2.5).coords)


if __name__ == '__main__':
    download()
