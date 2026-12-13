"""Compile public OSM semantics and a smoothed Terrarium height field. No imagery at runtime."""
import json, math, random, sys
import xml.etree.ElementTree as ET
from pathlib import Path
from collections import defaultdict
from PIL import Image
import numpy as np
from shapely import Point, LineString, Polygon, box, union_all, prepare
from shapely.ops import substring

HERE = Path(__file__).resolve().parent
WORLD = HERE.parent
sys.path.insert(0, str(WORLD))
from streets import curb_widths, road_width, compact
root = ET.parse(WORLD.parent / 'map.osm').getroot()
nodes = {n.get('id'): [round((float(n.get('lon')) + 122.807)*78180, 2),
                        round((45.486 - float(n.get('lat')))*111140, 2)] for n in root.findall('node')}
def tags(el):
    return {t.get('k'): t.get('v') for t in el.findall('tag')}
def points(w):
    return [nodes[n.get('ref')] for n in w.findall('nd')]
def save(name, obj):
    (HERE/name).write_text(json.dumps(obj, separators=(',', ':')) + '\n')

def dem():
    # z14 Terrarium pixels in Web Mercator. Smooth over ~65 m to retain grades,
    # not the noise of individual embankments and buildings.
    def tile(x, y):
        return np.asarray(Image.open(WORLD.parent/f'references/{x}-{y}.png')).astype(float)
    rgb = np.vstack([np.hstack([tile(x, y) for x in (2602,2603)]) for y in (5861,5862)])
    h = rgb[:,:,0]*256 + rgb[:,:,1] + rgb[:,:,2]/256 - 32768
    def sample(x,z):
        lat = math.radians(45.486-z/111140)
        i = ((-122.807+x/78180+180)/360*16384-2602)*256-.5
        j = ((1-math.asinh(math.tan(lat))/math.pi)*8192-5861)*256-.5
        dx, dz = np.arange(512)-i, np.arange(512)-j
        a, b = np.exp(-dx*dx/180), np.exp(-dz*dz/180)
        return float(b @ h @ a / (a.sum()*b.sum()))
    datum = sample(0,0)
    grid = [[round(sample(x,z)-datum,3) for x in range(-864,1152,96)] for z in range(-1056,576,96)]
    save('grade.json', dict(x=-864,z=-1056,step=96,datum=round(datum,3),grid=grid))
    print('Datum, relative extrema:', datum, np.min(grid), np.max(grid))

if '--dem' in sys.argv:
    dem()
rng = random.Random(9747)
ways = {int(w.get('id')): (tags(w), points(w)) for w in root.findall('way')}
calibration = curb_widths(root,tags,points)
data = json.loads((WORLD/'map.json').read_text())
details = json.loads((WORLD/'detail.json').read_text())
blocks = [p for k,h,p in data if k=='block']
surfaces = {}
for kind in ['pavement','island']:
    surfaces[kind] = union_all([Polygon(r[0],r[1:]).buffer(0) for r in details[kind]])
    prepare(surfaces[kind])
polys = [Polygon(p).buffer(0) for p in blocks]
occupied = union_all(polys)
walls = occupied.buffer(1.45)
prepare(walls)
types = []
streets = []
creek = []
for i,(t,p) in ways.items():
    if len(p)<2: continue
    if t.get('building') not in (None,'roof','carport','no') and p[0]==p[-1] and len(p)>3:
        assert p == blocks[len(types)], 'Rebuild map.json from this snapshot first'
        types.append([i,t['building'],t.get('name',''),t.get('building:levels','')])
    if t.get('waterway')=='stream' and t.get('name')=='Beaverton Creek' and not t.get('tunnel'):
        creek.append(p)
    if t.get('highway') in ('residential','tertiary','secondary','primary','unclassified'):
        width=calibration.get(str(i),road_width(t))
        streets.append((LineString(p),width,t.get('name','')))
assert len(types)==len(blocks)

# Winding order, track connectivity and direction come from OSM. Only the eastbound
# main line is used for the animation. Do not follow turnouts into the WES platform.
rail = []
for i in [30292737,30292720,30292580,30292576,30292496]:
    p=ways[i][1]
    if rail: assert rail[-1]==p[0]
    rail.extend(p[1:] if rail else p)
track=LineString(rail)
rail = list(substring(track,track.project(Point(-880,-930)),track.project(Point(1100,-780))).coords)
tracks = union_all([LineString(p) for k,_,p in data if k=='rail']).buffer(3.1)
prepare(tracks)

bus, trees, foliage = [], [], []
for n in root.findall('node'):
    t=tags(n)
    x,z=nodes[n.get('id')]
    if t.get('highway')=='bus_stop':
        line,w,name=min(streets,key=lambda item:item[0].distance(Point(x,z)))
        s=line.project(Point(x,z))
        a,b=line.interpolate(max(0,s-1)),line.interpolate(s+1)
        theta=math.atan2(b.y-a.y,b.x-a.x)
        if (x-a.x)*math.sin(theta)-(z-a.y)*math.cos(theta)<0: theta+=math.pi
        bus.append([x,z,round(theta,3)])
    if t.get('natural')=='tree':
        trees.append([x,z,int(t.get('leaf_type')=='needleleaved')])
# Infill at plausible curb offsets. Preserve real trees and reject conflicts with
# structures, tracks, parking bays, crossings, plaza installations and street props.
blocked=union_all([surfaces['pavement'].buffer(.45), walls, tracks,
    *[LineString(p).buffer(3) for _,p in details['cross']],
    *[Polygon(p).buffer(0) for k,_,p in data if k=='lot'],
    Polygon(ways[915322801][1]).buffer(1),box(30,-100,135,-8),
    box(-60,-526,48,-469),box(95,236,133,263),box(143,212,156,226),box(415,-627,495,-545)])
prepare(blocked)
buckets=defaultdict(list)
def reserve(x,z):
    buckets[(int(x//8),int(z//8))].append((x,z))
for x,z,_ in trees: reserve(x,z)
for _,x,z,*_ in details['prop']: reserve(x,z)
for x,z,_ in bus: reserve(x,z)
def plant(x,z,fir,space=6):
    if not (-778<x<1012 and -994<z<439) or blocked.contains(Point(x,z)): return
    for i in range(int(x//8)-1,int(x//8)+2):
        for j in range(int(z//8)-1,int(z//8)+2):
            if any((x-a)**2+(z-b)**2<space**2 for a,b in buckets[(i,j)]):return
    reserve(x,z)
    foliage.append([round(x,2),round(z,2),int(fir)])
for line,width,name in streets:
    for side in [-1,1]:
        d = rng.uniform(6,12)
        while d<line.length-5:
            p,q=line.interpolate(d),line.interpolate(d+1)
            a=math.atan2(q.y-p.y,q.x-p.x)
            r=side*(width/2+rng.uniform(.91,1.45))
            if rng.random()<.83:plant(p.x-r*math.sin(a),p.y+r*math.cos(a),rng.random()<.14)
            d+=rng.uniform(10,18)
for p in creek:
    line=LineString(p)
    for d in range(3,int(line.length),5):
        u=line.interpolate(d)
        plant(u.x+rng.uniform(-8,8),u.y+rng.uniform(-8,8),rng.random()<.67,4)
for i in (23226226,23226227):
    outline=LineString(ways[i][1])
    for d in range(4,int(outline.length),8):
        p=outline.interpolate(d)
        plant(p.x,p.y,rng.random()<.32,5)
for _ in range(5000):
    x,z=rng.uniform(-779,1013),rng.uniform(-995,440)
    if z>62 or z< -710 or x< -375 or x>780:plant(x,z,rng.random()<.43)

# Vehicles are centred in existing stalls, never on the market's Saturday layout.
market=Polygon(ways[23226231][1]).buffer(2)
cars=[]
for x,z,u,v,s in details['stall']:
    if rng.random()>.34: continue
    x,z=x+u*1.35-s*v*2.6,z+v*1.35+s*u*2.6
    p=Point(x,z)
    if market.contains(p) or walls.contains(p) or tracks.contains(p):continue
    if any(surfaces[k].intersects(p.buffer(.96)) for k in surfaces): continue
    cars.append([round(x,2),round(z,2),round(math.atan2(s*u,-s*v)+rng.choice([0,math.pi]),4)])
# The older base omitted pedestrian areas and bus bays. Subtract the roads so
# new walks cannot erase drive aisles. Do not overlap already meshed sidewalks.
from shapely import get_parts
platforms = [Polygon(ways[i][1]).buffer(0) for i in (126734499,126734515,891106659,891135307,1215147409)]
for (i,kind,name,floors),poly in zip(types,polys):
    x,z=poly.centroid.coords[0]
    if 475<x<740 and -695<z<-407: platforms.append(poly.buffer(3.14,quad_segs=2))
plazas=union_all(platforms).difference(union_all([occupied,surfaces['pavement'],surfaces['island'],
    *[Polygon(r[0],r[1:]).buffer(0) for r in details['walk']]]))
from streets import rings
extra=compact(list(rings(plazas)))
# Keep aisle markings and vehicles in the west strip of Canyon Place. OSM
# supplies the lot and aisles here, not individual bays. Full rectangle checks.
stalls=[]
def bay(x,z,a):
    u,v=math.cos(a),math.sin(a)
    rect=Polygon([(x+i*u-j*v,z+i*v+j*u) for i,j in [(-2.5,-1.31),(2.5,-1.31),(2.5,1.31),(-2.5,1.31)]])
    if not surfaces['pavement'].intersects(rect) and not walls.intersects(rect):
        stalls.append([x,z,a])
        if len(stalls)%3!=1: cars.append([x,z,round(a,4)])
for k in range(14):
    bay(571,-617+2.76*k,math.pi)
    bay(577,-617+2.76*k,0)
# Parallel kerb parking on Broadway outside crossing approaches.
for x,z in [(146,-156.33),(153,-156.34),(170,-156.4),(180,-156.42),(201,-157.12),(220,-160.53)]:
    cars.append([x,z,round(-.18 if x>190 else 0,3)])
print('plazas and added parking',len(extra),len(stalls))
print('blocks, trees, infill, cars, bus stops, creek:',len(types),len(trees),len(foliage),len(cars),len(bus),len(creek))
save('district.json',dict(plazas=extra,bays=compact(stalls),blocks=types,trees=trees+foliage,mappedTrees=len(trees),cars=cars,
                          bus=bus,track=compact(rail),creek=creek,cartel=ways[915322801][1],
                          fountain=ways[32286097][1],market=ways[23226231][1]))
