"""Project named, street-facing businesses onto world/map.json (OSM, ODbL).
Run from repository root with the matching map.osm and Shapely 2.x.
Tenant areas often describe a suite inside a larger building. Do not turn
those polygons into extra buildings or put a sign on an internal party wall.
"""
import json
from collections import defaultdict
from math import hypot
from pathlib import Path
import xml.etree.ElementTree as ET

from shapely import LineString, Point, Polygon, STRtree

folder = Path("world/city")
world = json.loads(Path("world/map.json").read_text())
ids = json.loads((folder / "district.json").read_text())["blocks"]
polys = [Polygon(p) for k, _, p in world if k == "block"]
assert len(ids) == len(polys)
tree = STRtree(polys)
roads = STRtree([LineString(p) for k, _, p in world if k == "road"])
osm = ET.parse("map.osm").getroot()
nodes = {n.get("id"): ((float(n.get("lon")) + 122.807) * 78180,
                      (45.486 - float(n.get("lat"))) * 111140) for n in osm.findall("node")}

# Normal facing the public street/courtyard, not the parcel centroid.
directions = {
    "W": ["The Whole Bowl", "Ate-Oh-Ate", "UR Mediterranean Restaurant",
          "La Floridita Latin Cafe", "Loyal Legion", "Ava Roasteria", "Petco", "Sola Salons",
          "Flora", "The UPS Store", "Siam Lotus", "Joy Poke"],
    "E": ["Happy Lamb Hot Pot", "Asian Family Market", "Teso Life", "bb.q Chicken",
          "Akira Sushi", "Luke's Noodle House", "Fashion Korea", "GLISS", "CosmoProf",
          "Lazy Days", "Bar June", "Kulfi", "Ranch Pizza", "LoRo Coffee", "Hyatt House Portland/Beaverton"],
    "N": ["Nak Won", "1st Street Pocha", "March's Beauty Shop", "Koya Sushi",
          "Black Hole Body Piercing & Tattoo", "HomeGoods", "Big 5 Sporting Goods",
          "Mingo", "Mio Sushi", "Chen's Dynasty", "Brickhaus Coffee"],
    "S": ["Blutos", "Lionheart Coffee Company", "Breakside Brewery", "Top Burmese Bistro Royale",
          "Hapa Pizza", "Natural Grocers", "Plato's Closet", "Penzeys Spices", "Phin Caphe & Boba",
          "Starbucks", "Ickabods", "Sally Beauty"]
}
facing = {s: d for d, names in directions.items() for s in names}
overrides = {"Rehana": "Chen's Dynasty",
             "General Labor & Industrial Staffing Solutions": "GLISS"}
types = set("restaurant cafe fast_food pub ice_cream bar fuel bank car_wash pharmacy hotel "
            "fitness_centre veterinary dentist brewery shoemaker dance massage signmaker "
            "watch_repair caterer employment_agency".split())
by_edge = defaultdict(list)
carts, fuel, unique = [], [], []
# Centers of short shared frontages where OSM includes the entire suite.
pins = {"Asian Family Market": (564,-632), "Dos Hermanos Bakery": (224,-155),
        "Big 5 Sporting Goods": (483,-473), "Breakside Brewery": (6,-63),
        "Brickhaus Coffee": (-45,-545),"Lionheart Coffee Company": (82, -54), "Blutos": (96, -51),
        "The Whole Bowl": (75, -67), "1st Street Pocha": (87, -32),
        "Nak Won": (79, -33), "Ate-Oh-Ate": (76, -75),
        "March's Beauty Shop": (90, -32), "Koya Sushi": (97, -30)}


def project(name, kind, address, pt, building=None):
    x, z = pt.coords[0]
    if not (-780 < x < 1014 and -998 < z < 443):
        return
    if any(name == n and pt.distance(p) < 18 for n, p in unique):
        return
    unique.append((name, pt))
    record = [name, kind, address]
    if kind == "fuel":
        fuel.append([round(x, 2), round(z, 2), *record])
        return
    if -125 < x < -50 and -410 < z < -330:
        carts.append([round(x, 2), round(z, 2), *record])
        return
    candidates = [i for i in tree.query(pt.buffer(45))
                  if polys[i].area >= 10 and ids[i][1] not in ("shed", "garage", "garages")]
    i = min(candidates, key=lambda i: (-int(ids[i][0] == building), polys[i].distance(pt), polys[i].area))
    poly = polys[i]
    if poly.distance(pt) > 12:
        print("Check detached premises:", name, round(poly.distance(pt)), ids[i][0])
    target = Point(pins.get(name, (x, z)))
    side = "N" if "Broadway" in address and -163 < z < -130 else facing.get(name)
    sides = {"W": (-1, 0), "E": (1, 0), "N": (0, -1), "S": (0, 1)}
    options = []
    ring = poly.exterior
    for j, (a, b) in enumerate(zip(ring.coords, list(ring.coords)[1:])):
        if ring.is_ccw:
            a, b = b, a
        edge = LineString([a, b])
        w = edge.length
        if w < 1.8:
            continue
        u, v = (b[0]-a[0])/w, (b[1]-a[1])/w
        t = edge.project(target)
        center = edge.interpolate(max(.15*w, min(.85*w, t)))
        outer = Point(center.x - 1.25*v, center.y + 1.25*u)
        blocked = any(polys[k].area > 5 for k in tree.query(outer, predicate="within"))
        score = edge.distance(target) + max(0, 5-w) * 1.8 + (48 if blocked else 0)
        if side:
            dx, dz = sides[side]
            score += 25*(1 + dx*v - dz*u)
        else:
            score += min(24, roads.geometries[roads.nearest(outer)].distance(outer)) * .39
        if name in pins:
            score = edge.distance(target)*4 + abs(t-w/2)*.1
        options.append((score, j, w, t))
    _, j, width, at = min(options)
    by_edge[ids[i][0], j, width].append((at, record))


for item in osm:
    if item.tag not in ("way", "node"):
        continue
    t = {a.get("k"): a.get("v") for a in item.findall("tag")}
    name = t.get("name")
    kind = next((t[k] for k in ("shop", "amenity", "craft", "leisure", "tourism", "office") if k in t), "")
    if not name or (not t.get("shop") and kind not in types) or kind == "vacant":
        continue
    if item.tag == "node":
        pt = Point(nodes[item.get("id")])
    else:
        coords = [nodes[a.get("ref")] for a in item.findall("nd")]
        pt = (Polygon(coords) if len(coords) >= 3 else LineString(coords)).centroid
    address = (t.get("addr:housenumber", "") + " " + t.get("addr:street", "")).strip()
    if name == "Lionheart Coffee Company":
        address = "4590 SW Watson Avenue"
    if name == "Clockwork Rose Tea Emporium":
        address = "12412 SW Broadway"
    project(overrides.get(name, name), kind, address.replace("Southwest ", "SW "), pt, int(item.get("id")))

project("Kulfi", "ice_cream", "12695 SW Crescent Street", Point(-48, -574), 1027654721)
project("Ranch Pizza", "restaurant", "4815 SW Lombard Avenue", Point(503, 109), 915331282)
project("LoRo Coffee", "cafe", "4815 SW Lombard Avenue", Point(503, 103), 915331282)

# Partition a shared edge in tangent order, with a guaranteed minimum bay.
fronts = []
for (building, index, w), tenants in sorted(by_edge.items()):
    tenants.sort()
    last = 0
    minimum = min(3.35, w / len(tenants))
    for k, (at, record) in enumerate(tenants):
        remaining = len(tenants)-k-1
        end = w if not remaining else min(w-remaining*minimum,
                  max(last+minimum, (at+tenants[k+1][0])/2))
        fronts.append([building, index, round((last+end-w)/2, 3), round(end-last, 3), *record])
        last = end
assert len(unique) == len(fronts)+len(carts)+len(fuel)
print(len(fuel), "forecourts,", len(fronts), "shopfronts,", len(carts), "cart names")
with (folder / "storefronts.json").open("w") as out:
    json.dump({"fronts": fronts, "carts": sorted(carts), "fuel": sorted(fuel)}, out, ensure_ascii=False, separators=(",", ":"))
    out.write("\n")
