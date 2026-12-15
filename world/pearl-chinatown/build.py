"""Compile ODbL map geometry. Save the sources listed in README.md under references/."""

import json
import math
from pathlib import Path
import random
import sys
import xml.etree.ElementTree as ET
from collections import defaultdict

import survey
import numpy as np
from PIL import Image
from shapely import STRtree, Point, Polygon, LineString, box, union_all, prepare
from shapely.geometry.polygon import orient

HERE = Path(__file__).resolve().parent
REF = HERE / "references"
sys.path.insert(0, str(HERE.parent))
from streets import lines, rings, compact, curb_widths, road_width

X0, Z0 = 10000, -4200
bounds = box(-576, -480, 736, 288)
core = box(-440, -338, 555, 151)
rng = random.Random(3898)
data = defaultdict(list)
root = ET.parse(REF / "map.osm").getroot()
nodes = {
    n.get("id"): (
        round((float(n.get("lon")) + 122.807) * 78180 - X0, 2),
        round((45.486 - float(n.get("lat"))) * 111140 - Z0, 2),
    )
    for n in root.findall("node")
}


def tags(el):
    return {t.get("k"): t.get("v") for t in el.findall("tag")}


def points(way):
    return [nodes[n.get("ref")] for n in way.findall("nd")]


def terrain():
    # Same 96 m grid and Gaussian smoothing as world/city/build.py.
    def tile(x, y):
        return np.asarray(Image.open(REF / f"{x}-{y}.png")).astype(float)

    rgb = np.vstack([np.hstack([tile(x, y) for x in (2608, 2609)]) for y in (5859, 5860)])
    h = rgb[:, :, 0] * 256 + rgb[:, :, 1] + rgb[:, :, 2] / 256 - 32768

    def sample(x, z):
        lat = math.radians(45.486 - (Z0 + z) / 111140)
        i = ((-122.807 + (X0 + x) / 78180 + 180) / 360 * 16384 - 2608) * 256 - 0.5
        j = ((1 - math.asinh(math.tan(lat)) / math.pi) * 8192 - 5859) * 256 - 0.5
        dx, dz = np.arange(512) - i, np.arange(512) - j
        a, b = np.exp(-dx * dx / 180), np.exp(-dz * dz / 180)
        return float(b @ h @ a / (a.sum() * b.sum()))

    datum = round(sample(0, 0), 3)
    grid = [[round(sample(x, z) - datum, 3) for x in range(-576, 769, 96)] for z in range(-480, 289, 96)]
    return dict(x=-576, z=-480, step=96, datum=datum, grid=grid)


def short(name):
    for a, b in [
        ("Northwest ", "NW "),
        ("Southwest ", "SW "),
        ("West ", "W "),
        ("Street", "St"),
        ("Avenue", "Ave"),
        ("Boulevard", "Blvd"),
    ]:
        name = name.replace(a, b)
    return name


def save(name, value):
    (HERE / name).write_text(json.dumps(value, separators=(",", ":"), ensure_ascii=False) + "\n")


def clean(poly):
    return list(orient(poly.simplify(0.13), sign=-1).exterior.coords)[:-1]


def width(way, t, name):
    # Do not apply suburban width priors to this one-way grid with curb parking.
    if way in calibrated:
        return calibrated[way]
    if name == "W Burnside St":
        return 13.4 if t.get("lanes") == "4" else 8.5
    if name in ("NW 10th Ave", "NW 11th Ave", "NW Couch St", "NW 3rd Ave"):
        return 10.6
    if name in ("NW 5th Ave", "NW 6th Ave", "NW Everett St", "NW Glisan St"):
        return 11.6
    if name == "NW 4th Ave":
        return 8.6
    if t["highway"] in ("service", "living_street") or t["highway"].endswith("_link"):
        return road_width(t)
    return max(9.2, road_width(t))


calibrated = {int(k): v for k, v in curb_widths(root, tags, points).items()}
buildings, roads, paths, parks, lots, tracks, pads = [], [], [], [], [], [], []
streets = []
junctions = defaultdict(dict)
# Heights at landmarks without a mapped height are facade estimates in metres.
heights = {
    681305111: 12.5,
    681305112: 16,
    681305113: 12,
    681305114: 5.05,
    185399875: 5.7,
    455038448: 5.6,
    678975649: 5.2,
    166904324: 17.4,
}
for w in root.findall("way"):
    t, p, i = tags(w), points(w), int(w.get("id"))
    if len(p) < 2:
        continue
    line = LineString(p)
    if not bounds.intersects(line) or not line.length:
        continue
    name = short(t.get("name", ""))
    if i == 32482549:
        garden = Polygon(p)
        data["garden"] = clean(garden)
    if line.is_ring:
        poly = Polygon(p)
        if i == 139211300:
            data["plaza"] = clean(poly)
        if i == 1510170463:
            data["patio"] = clean(poly)
        if t.get("building") not in (None, "no", "roof", "carport") and poly.area > 7:
            if not poly.is_valid or not bounds.contains(poly.centroid):
                continue
            floors = int(t.get("building:levels", "")) if t.get("building:levels", "").isdigit() else 3
            height = t.get("height", "").replace(" m", "")
            h = float(height) if height.replace(".", "", 1).isdigit() else heights.get(i, 1.6 + floors * 3.43)
            if 249845158 <= i <= 249845167:
                h = 6.9 if i == 249845164 else 3.7
            if i in survey.FOOTPRINTS:
                poly, record = survey.footprint(i)
                h = record["AVG_HEIGHT"] * 0.3048
                floors = record["NUM_STORY"] or max(1, round(h / 4))
            buildings.append(poly)
            data["blocks"].append([i, h, floors, clean(poly)])
        elif t.get("railway") == "platform" and name:
            pads.append(poly)
            data["platforms"].append([name, clean(poly)])
        elif t.get("amenity") == "parking" and t.get("parking") in (None, "surface"):
            lots.append(poly.buffer(0))
        elif t.get("leisure") == "park" or t.get("landuse") == "grass":
            parks.append(poly.buffer(0))
    if t.get("railway") in ("tram", "light_rail"):
        for seg in lines(line.intersection(bounds)):
            tracks.append(seg)
            data["rail"].append([i, t["railway"], list(seg.simplify(0.06).coords)])
    if t.get("area") or t.get("tunnel") or t.get("indoor"):
        continue
    if t.get("highway") in ("footway", "pedestrian", "path"):
        paths.append(line.buffer(1.18, quad_segs=2))
    elif t.get("highway") in (
        "primary",
        "secondary",
        "tertiary",
        "unclassified",
        "residential",
        "service",
        "primary_link",
        "secondary_link",
        "living_street",
    ):
        size = width(i, t, name)
        main = t.get("highway") != "service"
        for seg in lines(line.intersection(bounds)):
            roads.append(seg.buffer(size / 2, quad_segs=4))
            if not main:
                continue
            streets.append((seg, size, name, t))
        if main and name:
            for k, xy in enumerate(p):
                a, b = p[max(k - 1, 0)], p[min(k + 1, len(p) - 1)]
                junctions[xy][name] = (math.atan2(b[1] - a[1], b[0] - a[0]), size)

data["pod"] = nodes["323588255"]
walls = union_all(buildings)
asphalt = union_all(roads).difference(walls).intersection(bounds).simplify(0.075)
asphalt = survey.paving(data, bounds, asphalt, walls)
rail = union_all(tracks)
platform = union_all(pads)
lawn = union_all(parks).difference(union_all(paths)).difference(asphalt).difference(walls)
parking = union_all(lots).difference(walls).difference(asphalt).difference(lawn)
# Continuous pavement right up to the shops. Round curb returns, keep actual park paths.
# Do not simplify the land side a second time. Both surfaces must meet
# the same curb vertices, especially around the tight returns at Pod Plaza.
pavement = bounds.difference(union_all([asphalt, parking, lawn, platform]))

crossings = survey.markings(data, bounds, asphalt, lines)
intersections = {p: m for p, m in junctions.items() if len(m) >= 2 and bounds.contains(Point(p))}
blank = union_all(
    [
        *(Point(p).buffer(9, quad_segs=3) for p in intersections),
        *(s.buffer(2.4, quad_segs=2) for s in crossings),
    ]
)

route = LineString(json.loads((HERE / "route.json").read_text()))
for i in range(math.ceil(route.length * 5)):
    pt = route.interpolate(i / 5)
    if walls.distance(pt) < 0.37:
        raise ValueError(f"Route hits wall at {pt}")
print("Route metres", round(route.length, 1), "calibrated widths", len(calibrated))

# Keep orientation and model provenance of the gates separate from procedural fixtures.
for n in root.findall("node"):
    t = tags(n)
    if t.get("man_made") == "ceremonial_gate":
        data["gate" if t.get("name") == "Chinatown Gateway" else "gardenArch"] = nodes[n.get("id")]
    if t.get("barrier") == "gate" and garden.boundary.distance(Point(nodes[n.get("id")])) < 0.05:
        data["entrance"] = nodes[n.get("id")]

reserved = [
    Point(x, z)
    for x, z in [(-229, 18.6), (-169, 82), (-165.1, 80.5), (448, -182.4), (365.6, 55.5), (358, 52), (373, 52)]
]
avoid = union_all(
    [
        walls.buffer(0.6),
        rail.buffer(1.6),
        garden,
        platform,
        route.buffer(0.97),
        # Preserve access to the two directed short walks and the curb at the marquee.
        Polygon(data["plaza"]),
        Polygon(data["patio"]),
        LineString([(-122.9, -62.6), (-90.4, -63.5), (-76.93, -64.05), (-75.8, -53)]).buffer(1.05),
        blank.intersection(asphalt),
        *(q.buffer(2.2) for q in reserved),
    ]
)
prepare(avoid)
prepare(pavement)
posts = defaultdict(list)


def place(key, x, z, *values, gap=2, mapped=False):
    pt = Point(x, z)
    if not bounds.contains(pt) or avoid.intersects(pt) or asphalt.contains(pt):
        return False
    if not mapped and not pavement.contains(pt):
        return False
    a, b = int(x // 9), int(z // 9)
    if any(
        math.hypot(x - u, z - v) < gap
        for k in range(a - 1, a + 2)
        for j in range(b - 1, b + 2)
        for u, v in posts[k, j]
    ):
        return False
    posts[a, b].append((x, z))
    data[key].append([x, z, *values])
    return True


# Keep the street blades on their inventoried poles even in areas
# reserved from procedural street furniture.
for x, z, a, one, two in survey.corner_signs():
    data["corners"].append([x, z, a, one, two])
    posts[int(x // 9), int(z // 9)].append((x, z))

for node in root.findall("node"):
    t = tags(node)
    if t.get("natural") == "tree":
        place("trees", *nodes[node.get("id")], int(t.get("leaf_type") == "needleleaved"), mapped=True)
data["mappedTrees"] = len(data["trees"])
for (x, z), m in intersections.items():
    (first, (a, w)), (second, (b, h)) = list(m.items())[:2]
    if min(math.hypot(x - u, z - v) for u, v in [(-159.39, 89.27), (-161.31, 10.51), (-239.31, 13.07)]) < 12:
        continue
    if abs(math.sin(a - b)) < 0.7:
        continue
    for u, v in [(1, 1), (-1, -1), (-1, 1), (1, -1)]:
        X = x + u * math.cos(a) * (h / 2 + 1.15) + v * math.cos(b) * (w / 2 + 1.15)
        Z = z + u * math.sin(a) * (h / 2 + 1.15) + v * math.sin(b) * (w / 2 + 1.15)
        if Z < 70 and "W Burnside St" in (first, second):
            first, second = first.replace("SW ", "NW "), second.replace("SW ", "NW ")
        if place("corners", X, Z, a, first, second):
            break

for node in root.findall("node"):
    t = tags(node)
    for k, v, kind in [
        ("amenity", "bench", "bench"),
        ("amenity", "waste_basket", "bin"),
        ("emergency", "fire_hydrant", "hydrant"),
        ("highway", "street_lamp", "lamp"),
    ]:
        if t.get(k) == v:
            place("fixtures", *nodes[node.get("id")], kind, 0, gap=1.4)

# Estimated curb trees, lamps and parked cars. Never fill an intersection, track or route.
excluded = union_all(
    [
        blank,
        route.buffer(1),
        LineString([(-122.9, -62.6), (-90.4, -63.5), (-76.93, -64.05), (-75.8, -53)]).buffer(1.05),
        walls,
        platform,
        rail.buffer(1.7),
        box(309, 0, 323, 7),
        box(-242, -51, -230, -34),
        box(352, 42, 382, 73),
        box(-179, 65, -140, 103),
    ]
)
prepare(excluded)
for line, size, name, t in streets:
    if not name or size < 7 or line.length < 13:
        continue
    for side in [-1, 1]:
        for j in range(6, int(line.length) - 3, 10):
            p, q = line.interpolate(j), line.interpolate(j + 1)
            a = math.atan2(q.y - p.y, q.x - p.x)
            dx, dz = -math.sin(a) * side, math.cos(a) * side
            x, z = p.x + dx * (size / 2 + 0.85), p.y + dz * (size / 2 + 0.85)
            if not blank.intersects(p) and rng.random() < 0.8 and not (-247 < x < -140 and 0 < z < 122):
                if j % 60 == 16:
                    place("fixtures", x, z, "lamp", a, gap=2.5)
                else:
                    place("trees", x, z, int(rng.random() < 0.055), gap=5.5)
            if rng.random() < 0.29 and size > 8.1 and "Burnside" not in name:
                X, Z = p.x + dx * (size / 2 - 1.24), p.y + dz * (size / 2 - 1.24)
                span = LineString([(X - dz * 2.2, Z + dx * 2.2), (X + dz * 2.2, Z - dx * 2.2)]).buffer(
                    1.03, cap_style="flat"
                )
                if asphalt.contains(span) and not excluded.intersects(span):
                    data["cars"].append([X, Z, a if side > 0 else a + math.pi])

# Distinctive twin globes on 4th. Keep the walk clear of their bases.
for x, z in [
    (359.5, 18),
    (370.7, 27),
    (358.2, -16),
    (370.9, -30),
    (356.5, -59),
    (355.7, -106),
    (368.6, -117),
    (446.7, -174.6),
    (434.5, -53),
]:
    place("fixtures", x, z, "lamp", 0, gap=1.05)

for z in range(-290, 82, 13):
    for x in (16, 26):
        X, Z = x + 0.025 * z + rng.uniform(-2, 2), z + rng.uniform(-2, 2)
        if lawn.contains(Point(X, Z)):
            place("trees", X, Z, int(rng.random() < 0.24), mapped=True, gap=6)

# Only fit rectangular parking bays inside mapped lots, without crossing their service aisles.
for poly in rings(parking):
    area = Polygon(poly[0], poly[1:])
    x0, z0, x1, z1 = area.bounds
    for k in range(int((x1 - x0) / 2.75)):
        for j in range(int((z1 - z0 + 5) / 11)):
            x, z = x0 + 1.47 + k * 2.75, z0 + 2.9 + j * 11
            slot = box(x - 1.34, z - 2.6, x + 1.34, z + 2.6)
            if area.contains(slot) and not excluded.intersects(slot):
                data["stalls"].append([x, z])
                if rng.random() < 0.42:
                    data["cars"].append([x, z, math.pi / 2])

pocket = survey.street_edges(data, walls, pavement, asphalt, rail, route)
data["podWalk"] = list(rings(pocket))
data["bikeBays"] = {key: compact(value) for key, value in data["bikeBays"].items()}

# Fit an estimated curb ramp only on a long, unobstructed straight return.
# Store the two unit axes' components directly to keep the kerb cut aligned.
curbs = []
for poly in rings(pavement):
    for ring in poly:
        for start, end in zip(ring, ring[1:] + ring[:1]):
            edge = LineString([start, end])
            if edge.length >= 3.32:
                curbs.append(edge)
curb_index = STRtree(curbs)
fixtures = STRtree([Point(x, z) for group in posts.values() for x, z in group])
cuts = survey.corner_aprons(data, pavement, asphalt)
prepare(asphalt)
ramp_survey = STRtree([p for p, _ in survey.features(61)])
for _, a, b in data["cross"]:
    for start, end in [(a, b), (b, a)]:
        origin = Point(start)
        if origin.distance(Point(-159.39, 89.27)) < 15:
            continue
        surveyed = ramp_survey.geometries[ramp_survey.nearest(origin)]
        if surveyed.distance(origin) < 2.7:
            origin = surveyed
        edge = curbs[curb_index.nearest(origin)]
        if edge.distance(origin) > 1.65:
            continue
        base = edge.interpolate(max(1.66, min(edge.length - 1.66, edge.project(origin))))
        if base.distance(origin) > 1.85:
            continue
        (x0, z0), (x1, z1) = edge.coords
        u, v = (z1 - z0) / edge.length, (x0 - x1) / edge.length
        dx, dz = start[0] - end[0], start[1] - end[1]
        if u * dx + v * dz < 0:
            u, v = -u, -v
        if u * dx + v * dz < 0.84 * math.hypot(dx, dz):
            continue

        def point(t, s):
            return (base.x + t * u - s * v, base.y + t * v + s * u)

        def panel(t):
            return Polygon([point(t, -1.65), point(t, 1.65), point(1.8, 1.65), point(1.8, -1.65)])

        cut = panel(-0.02)
        if not pavement.contains(panel(0.01)) or not asphalt.contains(Point(point(-0.1, 0))):
            continue
        if walls.intersects(cut) or len(fixtures.query(cut, predicate="intersects")):
            continue
        if any(cut.intersects(other) for other in cuts):
            continue
        data["ramps"].append([base.x, base.y, round(u, 6), round(v, 6)])
        cuts.append(cut)
pavement = pavement.difference(union_all(cuts))
for key, shape in [("asphalt", asphalt), ("walk", pavement), ("green", lawn), ("lot", parking)]:
    for x in range(-576, 736, 192):
        for z in range(-480, 288, 192):
            data[key].extend(rings(shape.intersection(box(x, z, x + 192, z + 192))))


# Identify public-facing edges. Avoid windows facing a neighbouring party wall.
faces = []
prepare(walls)
for i, h, floors, ring in data["blocks"]:
    visible = []
    for j, (x, z) in enumerate(ring):
        u, v = ring[(j + 1) % len(ring)]
        length = math.hypot(u - x, v - z)
        if length < 2:
            continue
        cx, cz = (x + u) / 2, (z + v) / 2
        dx, dz = (z - v) / length, (u - x) / length
        if not walls.intersects(LineString([(cx + dx * 0.3, cz + dz * 0.3), (cx + dx * 3.4, cz + dz * 3.4)])):
            visible.append(j)
    faces.append(visible)
data["exposed"] = faces
data["offset"] = [X0, Z0]
data["limits"] = list(core.bounds)
print({k: len(v) if isinstance(v, list) else v for k, v in data.items()})
save("map.json", {k: compact(v) for k, v in data.items()})
save("grade.json", terrain())
