"""Compile central Portland PBOT geometry in the game's shared metre grid.

The raw municipal responses are kept under ignored references/. Run this
module once with --download, then build.py can run entirely offline.
"""

import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent / "references" / "pbot"


def geo(x, z):
    return (x + 10000) / 78180 - 122.807, 45.486 - (z - 4200) / 111140


def point(p):
    return (
        (math.degrees(p[0] / 6378137) + 122.807) * 78180 - 10000,
        (45.486 - math.degrees(math.atan(math.sinh(p[1] / 6378137)))) * 111140 + 4200,
    )


def bbox(a, b, c, d):
    return ",".join(str(round(k, 7)) for k in [*geo(a, d), *geo(c, b)])


def url(n):
    service = {48: "Property", 1415: "Environment"}.get(n, "Transportation")
    return f"https://www.portlandmaps.com/od/rest/services/COP_OpenData_{service}/MapServer/{n}/query"


def params(area):
    return dict(
        geometry=area,
        geometryType="esriGeometryEnvelope",
        inSR=4326,
        spatialRel="esriSpatialRelIntersects",
        outSR=3857,
        f="json",
        where="1=1",
        outFields="*",
        orderByFields="OBJECTID",
        resultRecordCount=1000,
        returnGeometry="true",
    )


AREA = bbox(-584, -492, 742, 295)
COLUMNS = {
    58: "AssetID",
    62: "AssetID",
    210: "UseCode",
    258: "",
    1290: "BikeParkType,NumberRacks",
    1415: "FUNCTIONAL_TYPE,DIAMETER",
    74: "CurbType,CurbStyle,Width",
    77: "SidewalkType,Material",
    78: "",
    61: "ADAWarnings",
    68: "LOCALID,FULL_NAME,LENGTH",
    201: "LineStyle",
    224: "AssetID,MountType",
    48: "BLDG_ID,BLDG_NAME,BLDG_ADDR,NUM_STORY,AVG_HEIGHT,MAX_HEIGHT,YEAR_BUILT",
}


def download(n, overwrite=False):
    import requests
    from requests.adapters import HTTPAdapter
    from urllib3.util.retry import Retry

    folder = ROOT
    folder.mkdir(exist_ok=True, parents=True)
    file = folder / f"{n}.json"
    if file.exists() and not overwrite:
        return
    s = requests.Session()
    s.mount(
        "https://",
        HTTPAdapter(max_retries=Retry(total=3, backoff_factor=1, status_forcelist=(429, 500, 502, 503, 504))),
    )
    p = params(AREA)
    p.update(outFields=("OBJECTID," + COLUMNS[n]).rstrip(","), resultRecordCount=500)
    fs = []
    while True:
        r = s.get(url(n), params=dict(p, resultOffset=len(fs)), timeout=45)
        r.raise_for_status()
        d = r.json()
        if "features" not in d:
            raise ValueError(str(d)[:180])
        assert d["spatialReference"].get("latestWkid", d["spatialReference"]["wkid"]) == 3857
        fs += d["features"]
        if not d.get("exceededTransferLimit") or not d["features"]:
            break
    ids = [f["attributes"]["OBJECTID"] for f in fs]
    assert ids and ids == sorted(set(ids))
    d["features"] = fs
    file.write_text(json.dumps(d, separators=(",", ":")))
    print(n, len(ids), flush=True)


from shapely import Point, Polygon, LineString, STRtree, union_all, get_parts, make_valid
from shapely.ops import nearest_points
from functools import cache


@cache
def features(layer):
    page = json.loads((ROOT / f"{layer}.json").read_text())
    crs = page["spatialReference"]
    if crs.get("latestWkid", crs["wkid"]) != 3857:
        raise ValueError("Expected Web Mercator")
    result = []
    for f in page["features"]:
        g = f.get("geometry")
        if not g:
            continue
        a = f["attributes"]
        if "x" in g:
            result.append((Point(point((g["x"], g["y"]))), a))
        else:
            for path in g.get("paths", g.get("rings", [])):
                shape = (LineString if "paths" in g else Polygon)(list(map(point, path)))
                if not shape.is_empty:
                    result.append((shape, a))
    return result


# Four adjoining buildings share the store. Keep their common vertices
# and replace each footprint independently, not a bounding rectangle.
FOOTPRINTS = {
    681305114: "1N1E34CB-11500-B1",
    681305113: "1N1E34CB-11600-B1",
    681305112: "1N1E34CB-11700-B1",
    681305111: "1N1E34CB-11800-B1",
    79885565: "1N1E34CB-11400-B1",  # MadeHere
    207232889: "1N1E34CB-11100-B1",  # Dr. Martens
    322429288: "1N1E34CB-40000-B1",  # North side of Couch
    321768746: "1N1E34CC-2000-B2",  # Shake Shack
    321768751: "1N1E34CC-2200-B1",  # Buffalo Exchange
    365949578: "1N1E34CC-2000-B1",  # Union Way, Burnside entrance
}


def footprint(osm):
    def record(key):
        return next((g, a) for g, a in features(48) if a["BLDG_ID"] == key)

    shape, attr = record(FOOTPRINTS[osm])
    if osm == 365949578:
        # The passage is a single OSM building but spans two city records.
        tail, _ = record("1N1E34CC-2400-B2")
        shape = shape.union(tail)
    return shape, attr


def sections(data):
    # LOCALID is stable across exports. The three 10th cuts are 14, 35 and
    # 55 m north of the Burnside centreline, perpendicular to 10th.
    profiles = {
        114076: [14, 35, 55],
        138081: [30, 60],
        138004: [19, 44],
        138083: [10],
        138084: [18, 41],
        114080: [61],
        113846: [25, 55],
        138110: [13],
    }
    result = []
    # Skip the short modular median on Burnside but retain the
    # closed pedestrian island at SW 10th (also classed 3130).
    lines = [(g, a) for g, a in features(74) if a["CurbStyle"] != "MODCURB" or g.is_ring]
    index = STRtree([s for s, a in lines])
    for axis, a in features(68):
        key = a["LOCALID"]
        if key not in profiles:
            continue
        length = axis.length
        samples = []
        for dist in profiles[key]:
            p = axis.interpolate(dist)
            q = axis.interpolate(dist + 0.1)
            angle = math.atan2(q.y - p.y, q.x - p.x)
            cut = []
            for k in [-1, 1]:
                ray = LineString(
                    [(p.x, p.y), (p.x - k * math.sin(angle) * 19, p.y + k * math.cos(angle) * 19)]
                )
                hits = []
                for i in index.query(ray, predicate="intersects"):
                    line, attrs = lines[i]
                    hit = nearest_points(p, ray.intersection(line))[1]
                    hits.append((hit.distance(p), attrs["OBJECTID"], hit.x, hit.y))
                if not hits:
                    break
                _, oid, x, z = min(hits)
                cut.append([x, z, oid])
            if len(cut) == 2:
                samples.append([dist, *cut])
        if len(samples) != len(profiles[key]):
            raise ValueError(f"Missing curb pair for {key}")
        result.append([key, a["FULL_NAME"], length, a["LENGTH"] * 0.3048, list(axis.coords), samples])
    assert {record[0] for record in result} == set(profiles)
    data["sections"] = sorted(result)


def street_edges(data, walls, pavement, asphalt, rail, route):
    """Use actual curb occupancy around Powell's, including the two opposing bike bays."""

    def couch(p):
        return -233.3 < p.x < -169 and 2.7 < p.y < 19.2

    def tenth(p):
        return -168.2 < p.x < -151.6 and 19.3 < p.y < 79

    def eleventh(p):
        return -244 < p.x < -231 and 21 < p.y < 80

    def patio(p):
        return -209 < p.x < -164 and 97.6 < p.y < 124

    def mapped(p):
        return couch(p) or eleventh(p) or tenth(p) or patio(p)

    # Remove old estimated parked cars protruding into the travelled
    # lanes on the neighbouring approaches along Couch.
    def encroaches(x, z, _angle):
        return -350 < x < -15 and abs(z - (10.44 - (x + 161.471) * 0.024)) < 3.64

    data["cars"] = [c for c in data["cars"] if not mapped(Point(c[:2])) and not encroaches(*c)]
    data["trees"] = [c for c in data["trees"] if not mapped(Point(c[:2]))]
    data["fixtures"] = [c for c in data["fixtures"] if c[2] != "lamp" or not mapped(Point(c[:2]))]
    # Rotation follows the street axis. Keep the model footprint off rails,
    # platforms and curb returns even where the inventory uses older bays.
    for p, a in features(210):
        if not (couch(p) or tenth(p) or eleventh(p)) or a["UseCode"] not in ("M", "D"):
            continue
        if couch(p):
            angle = -0.026 + (math.pi if p.y < 11 else 0)
        elif tenth(p):
            angle = -math.pi / 2 - 0.024
        else:
            angle = math.pi / 2 - 0.028
        x, z = p.coords[0]
        dx, dz = math.cos(angle) * 2.18, math.sin(angle) * 2.18
        body = LineString([(x - dx, z - dz), (x + dx, z + dz)]).buffer(0.96, cap_style="flat")
        if asphalt.contains(body) and body.distance(rail) > 1.36 and body.distance(route) > 0.46:
            data["cars"].append([x, z, angle])

    # PPR records diameter in inches. Store trunk diameter in metres. A
    # missing or conflicting point never displaces a wall or a walking line.
    for p, a in features(1415):
        if not mapped(p) or not pavement.contains(p) or walls.distance(p) < 0.52:
            continue
        diameter = max(0.05, (a["DIAMETER"] or 3) * 0.0254)
        if route.distance(p) < 0.35 + diameter / 2:
            continue
        angle = -0.026 if couch(p) else (0.357 if patio(p) else 1.545)
        data["trees"].append([p.x, p.y, 0, diameter, angle])

    for layer, kind in [(258, "twin"), (58, "meter")]:
        for p, _ in features(layer):
            if (
                not mapped(p)
                or not pavement.contains(p)
                or walls.distance(p) < 0.4
                or route.distance(p) < 0.46
            ):
                continue
            if min(p.distance(Point(q[:2])) for q in data["corners"]) < 1.15:
                continue
            angle = -0.026 if couch(p) or patio(p) else 1.545
            data["fixtures"].append([p.x, p.y, kind, angle])

    # GBFS points to the station, near its eastern end. Layer 1290 gives
    # its full footprint in the parking lane. The ordinary racks opposite
    # have individual point records in 62, unlike the orange docking row.
    bays = {}
    for g, a in features(1290):
        if couch(g.centroid):
            ring = list(g.exterior.coords)[:-1]
            edge = max(zip(ring, ring[1:] + ring[:1]), key=lambda e: math.dist(*e))
            (x, z), (u, v) = sorted(edge)
            length = math.hypot(u - x, v - z)
            bays[a["BikeParkType"]] = [
                g.centroid.x,
                g.centroid.y,
                math.atan2(v - z, u - x),
                length,
                g.area / length,
                a["NumberRacks"],
            ]
    racks = sorted([p.x, p.y] for p, _ in features(62) if couch(p) and 15 < p.y < 17 and p.x < -213.7)
    assert len(racks) == bays["CORRAL"][5] == 12 and bays["BSHARE"][5] == 18
    data["bikeBays"] = dict(share=bays["BSHARE"], corral=bays["CORRAL"], racks=racks)
    # Mark the former SW Oak slip as pedestrian space, not a fifth traffic
    # lane. Keep the depression between the two surviving municipal curbs.
    throat = Polygon([(-198.9, 97.46), (-166.28, 96.67), (-165.06, 113.76), (-198.9, 101.27)])
    return throat.intersection(asphalt).buffer(0).simplify(0.035)


# Asset IDs survive changes to the service's OBJECTIDs. Both street
# blades share the signal pole. Names and orientations follow the grid.
def corner_signs():
    poles = {a["AssetID"]: p for p, a in features(224)}
    for asset, angle, direction in [
        ("1160-0002694", -0.024, "NW"),
        ("1160-0002695", math.pi - 0.024, "NW"),
        ("1160-0002535", math.pi - 0.024, "SW"),
        ("1160-0010302", -0.024, "SW"),
    ]:
        p = poles[asset]
        yield p.x, p.y, angle, "W Burnside St", direction + " 10th Ave"

    # PBOT 54 describes an intersection, not individual signal poles.
    # Use the closest inventoried light posts (258) as approximate anchors
    # on these eight corners. The heads and their reaches are estimates.
    lights = [p for p, a in features(258)]
    for street, anchors in [
        ("NW 11th Ave", [(-249.73, 6.39), (-229.71, 6.09), (-228.19, 18.77), (-250.26, 19.05)]),
        ("NW 10th Ave", [(-167.32, -0.47), (-153.91, 0.07), (-153.42, 18.97), (-167.73, 19.64)]),
    ]:
        for i, xy in enumerate(anchors):
            control = Point(xy)
            p = min(lights, key=lambda q: q.distance(control))
            assert p.distance(control) < 0.45
            yield p.x, p.y, (math.pi if i in (1, 2) else 0) - 0.026, "NW Couch St", street


def paving(data, bounds, old, walls):
    # The city records curb sections and corner arcs as separate features.
    # Close sub-decimetre seam gaps with a narrow offset, then undo it on
    # the land side. Use short sidewalk outlines at incomplete blocks.
    lines = [s for s, a in features(74)]
    shells = union_all(lines).buffer(0.06, quad_segs=2, join_style="mitre")
    cells = [
        Polygon(r).buffer(0.06, quad_segs=2, join_style="mitre")
        for g in get_parts(shells)
        for r in g.interiors
        if Polygon(r).area > 4
    ]
    land = union_all(cells)
    coverage = land.buffer(0.25, quad_segs=2)
    aprons = [
        make_valid(g)
        for layer in (77, 78)
        for g, a in features(layer)
        if not coverage.contains(g.representative_point())
    ]
    edges = union_all([land, *aprons]).intersection(bounds)
    # Rebuild adjacent carriageways to the actual curb instead of drawing
    # a constant-width strip through curb extensions and boarding platforms.
    # Preserve off-street driveways and service lanes in the block interior.
    links = union_all([l for l, a in features(68) if a["FULL_NAME"]])
    corridor = links.buffer(11, quad_segs=4)
    # OSM no longer routes vehicles through the closed slip at Pod Plaza.
    # Retain the depressed bed between its two PBOT curbs all the way
    # across, including the middle beyond the reach of an active road.
    pocket = Polygon([(-201.1, 96), (-164.65, 96), (-164.65, 114.8), (-201.1, 101.2)])
    reach = old.buffer(4.5, quad_segs=3).union(pocket)
    extension = edges.buffer(5.5, quad_segs=3).difference(edges)
    road = old.difference(edges.intersection(corridor)).union(
        extension.intersection(reach).intersection(corridor)
    )
    road = road.intersection(bounds).difference(walls).buffer(0.035).buffer(-0.035).simplify(0.026)
    sections(data)
    print("Closed curb loops", len(cells), "surveyed street cuts", sum(len(i[-1]) for i in data["sections"]))
    return road


def corner_aprons(data, pavement, asphalt):
    # Four paint lines meet six surveyed ramps at the two 10th corners
    # and the plaza. The ends on the east share diagonal curb returns.
    # Fit the sloping surface to the existing arcs; PBOT gives points
    # only, so the side flares and longitudinal slopes are estimates.
    from shapely import MultiPoint, delaunay_triangles

    focus = Point(-159.39, 89.27)
    points = [p for p, _ in features(61) if focus.distance(p) < 15]
    if len(points) != 6:
        raise ValueError("Recheck the Burnside curb ramp inventory")
    cuts = []
    for p in points:
        area = p.buffer(1.42, quad_segs=6).intersection(pavement)
        if area.geom_type != "Polygon" or area.distance(asphalt) > 0.01:
            raise ValueError(f"Unconnected corner at {p}")
        # Small triangular patches are shared by the camera floor and mesh.
        cloud = list(area.segmentize(0.26).exterior.coords)
        cloud.extend(
            (p.x + i * 0.29, p.y + j * 0.29)
            for i in range(-4, 5)
            for j in range(-4, 5)
            if area.contains(Point(p.x + i * 0.29, p.y + j * 0.29))
        )
        tris = []
        for tri in get_parts(delaunay_triangles(MultiPoint(cloud))):
            if not area.covers(tri.representative_point()):
                continue
            pts = []
            for x, z in list(tri.exterior.coords)[:3]:
                q = Point(x, z)
                offset = asphalt.distance(q)
                fraction = min(1, max(offset / 1.82, (p.distance(q) - 0.92) / 0.48))
                pts.append((x, z, fraction))
            r = tri.centroid
            warning = 0.14 < asphalt.distance(r) < 0.71 and p.distance(r) < 0.91
            tris.append([int(warning), *pts])
        data["aprons"].append([p.x, p.y, tris])
        cuts.append(area)
    return cuts


def markings(data, bounds, asphalt, lines):
    # PBOT 201 is the *paint* inventory. Keep its lengths separate from
    # distances between curb faces. Clip lane lines to the actual pavement.
    crossings = []
    for stroke, a in features(201):
        kind = a["LineStyle"] or ""
        if kind in ("CWP", "CWC", "CB"):
            if not bounds.contains(stroke.centroid) or stroke.length < 1.5:
                continue
            crossings.append(stroke)
            data["cross"].append([kind, stroke.coords[0], stroke.coords[-1]])
        elif kind.startswith(("SSW", "SSY", "DSY", "SKW", "SDW", "SDY")) or kind in ("SBS", "PW"):
            for seg in lines(stroke.intersection(asphalt)):
                if seg.length > 0.24:
                    data["paint"].append([kind, list(seg.simplify(0.06).coords)])
    return crossings


if __name__ == "__main__":
    import argparse

    flags = argparse.ArgumentParser()
    flags.add_argument("--download", action="store_true")
    if flags.parse_args().download:
        for n in COLUMNS:
            download(n, True)
