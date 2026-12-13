"""Street geometry derived from the same OSM extract and metre grid as map.json."""
import json
from collections import defaultdict
from math import atan2, cos, sin, hypot
from shapely import STRtree, LineString, Point, Polygon, box, union_all, prepare, get_parts


BOUNDS = box(-783,-1002,1018,447)

def road_width(t):
    road = t.get('highway')
    if road == 'service':
        return {'parking_aisle': 6, 'driveway': 4, 'drive-through': 3.6}.get(t.get('service'), 5)
    width = {'motorway':12, 'trunk':12, 'primary':15, 'secondary':12,
             'tertiary':10, 'residential':8, 'unclassified':7, 'living_street':6}.get(
                 road, 6 if road and road.endswith('_link') else 2)
    if width <= 2:
        return 2
    if t.get('lanes','').isdigit():
        width = max(3.9, 3.2 * int(t['lanes']) + .7)
    elif t.get('oneway') == 'yes':
        width = max(4, width * .65)
    if t.get('cycleway:right') == 'lane':
        width += 1.6
    return round(width,2)

def curb_widths(root,tags,points):
    '''Project each compatible mapped curb pair onto the normal of its own road.'''
    from statistics import median
    lowered={n.get('id') for n in root.findall('node')
             if tags(n).get('kerb') in ('lowered','flush')}
    pairs=defaultdict(list)
    for way in root.findall('way'):
        if tags(way).get('footway')!='crossing': continue
        refs=[nd.get('ref') for nd in way.findall('nd')]
        if len(refs)<3 or refs[0] not in lowered or refs[-1] not in lowered: continue
        p=points(way)
        for ref in refs[1:-1]:
            pairs[ref].append((p[0],p[-1]))
    calibrated={}
    for way in root.findall('way'):
        t=tags(way)
        if not t.get('highway') or road_width(t)<4: continue
        ps=points(way)
        prior=road_width(t)
        widths=[]
        for i,nd in enumerate(way.findall('nd')):
            for a,b in pairs.get(nd.get('ref'),[]):
                x,z=ps[i]
                left=ps[max(i-1,0)]
                right=ps[min(i+1,len(ps)-1)]
                dx,dz=right[0]-left[0],right[1]-left[1]
                if not hypot(dx,dz): continue
                u,v=dx/hypot(dx,dz),dz/hypot(dx,dz)
                offsets=[(p[0]-x)*v-(p[1]-z)*u for p in (a,b)]
                width=abs(offsets[0]-offsets[1])
                # Reject oblique crossings, skewed centres and pairs spanning divided roads.
                if (min(offsets)<0<max(offsets) and abs(sum(offsets))<.22*width
                        and width>.89*hypot(a[0]-b[0],a[1]-b[1])
                        and .7*prior<width<1.45*prior):
                    widths.append(width)
        if widths:
            calibrated[way.get('id')]=round(median(widths),2)
    return calibrated

def lines(geo):
    return [g for g in get_parts(geo) if g.geom_type == 'LineString' and g.length > .1]

def rings(geo):
    for p in get_parts(geo):
        if p.geom_type=='Polygon' and p.area>.08:
            yield [list(r.coords)[:-1] for r in [p.exterior,*p.interiors]]

def compact(obj):
    if isinstance(obj, (list,tuple)): return [compact(n) for n in obj]
    if isinstance(obj, float): return round(obj,3)
    return obj

def layout(root,nodes,tags,points,data,calibrated,bounds=BOUNDS):
    result = defaultdict(list)
    roadsides, asphalt, paths, crossings, aisles, streets = [],[],[],[],[],[]
    junctions = defaultdict(dict)
    controls = defaultdict(list)
    pads = []
    for w in root.findall('way'):
        t,p = tags(w),points(w)
        if len(p)<2: continue
        line=LineString(p)
        if not bounds.intersects(line) or not line.length: continue
        if t.get('railway')=='platform' and line.is_ring:
            platform=Polygon(p)
            result['platform'].append([t.get('name','Station'),p])
            pads.append(platform)
        road = t.get('highway')
        if not road or t.get('area') or road in ('construction','proposed','platform'): continue
        width=calibrated.get(w.get('id'),road_width(t))
        if width<=2:
            if t.get('footway')=='crossing':
                crossings.append((line,t))
            elif road not in ('corridor','steps'):
                plaza=road=='pedestrian' and t.get('name')=='Southwest 1st Street'
                paths.append(line.buffer(6 if plaza else 1.05,quad_segs=2))
            continue
        clipped=line.intersection(bounds)
        asphalt.append(clipped.buffer(width/2,quad_segs=3))
        if road=='service':
            if t.get('service')=='parking_aisle': aisles.append(line)
            continue
        if t.get('sidewalk') not in ('no','separate'):
            side=t.get('sidewalk')
            distance=width/2+2.25
            # Positive normal is on the right in east/south coordinates.
            if side in ('right','left'):
                roadsides.append(clipped.buffer(distance if side=='right' else -distance,
                                                 single_sided=True,quad_segs=3))
            else: roadsides.append(clipped.buffer(distance,quad_segs=3))
        name=t.get('name','').replace('Southwest ','').replace('Street','St').replace('Avenue','Ave').replace('Boulevard','Blvd').replace('Road','Rd')
        for i,node in enumerate(w.findall('nd')):
            x,z=p[i]
            a,b=p[max(i-1,0)],p[min(i+1,len(p)-1)]
            theta=atan2(b[1]-a[1],b[0]-a[0])
            controls[node.get('ref')].append((theta,width,name))
            if name: junctions[(x,z)][name]=(theta,width)
        streets.append((line,t,width))
    surface=union_all(asphalt)
    buildings=union_all([Polygon(p).buffer(0) for k,h,p in data if k=='block'])
    lots=union_all([Polygon(p).buffer(0) for k,h,p in data if k=='lot'])
    prepare(lots)
    prepare(surface)
    prepare(buildings)
    crossing_lines=[]
    for line,t in crossings:
        for cut in lines(line.intersection(surface)):
            if cut.length < 1.4: continue
            crossing_lines.append(cut)
            if t.get('crossing') in ('unmarked','no') or t.get('crossing:markings')=='no': continue
            result['cross'].append([t.get('crossing:markings','yes'),list(cut.coords)])
    # Exclude shared intersections and all mapped crosswalks from painted lane lines.
    exclusions=[Point(pt).buffer(max(w for a,w in members.values())/2+2,quad_segs=3)
                for pt,members in junctions.items() if len(members)>1]
    exclusions.extend(c.buffer(2,quad_segs=2) for c in crossing_lines)
    blank=union_all(exclusions)
    for line,t,width in streets:
        if t.get('lane_markings')=='no': continue
        one=t.get('oneway')=='yes'
        n=int(t['lanes']) if t.get('lanes','').isdigit() else (1 if one else 2)
        if 'lanes' not in t and t['highway'] in ('residential','living_street','unclassified'):continue
        bike=1.6 if t.get('cycleway:right')=='lane' else 0
        split=int(t['lanes:backward']) if t.get('lanes:backward','').isdigit() else n//2
        for seg in lines(line.intersection(bounds).difference(blank)):
            if seg.length<2: continue
            for i in range(1,n+int(bool(bike))):
                offset=-width/2+(width-bike)*i/n
                style='edge' if i==n else 'yellow' if not one and i==split else 'dash'
                for part in lines(seg if abs(offset)<1e-6 else seg.offset_curve(offset)):
                    result['paint'].append([style,list(part.coords)])
    # Clip sidewalks at intersections, service drives and building walls.
    walkway=union_all(paths+roadsides).difference(surface).difference(buildings).difference(union_all(pads))
    walkway=walkway.intersection(bounds).simplify(.055)
    ramps=[]
    for cross in crossing_lines:
        for end in [False,True]:
            a = cross.interpolate(cross.length if end else 0)
            b = cross.interpolate(max(0,cross.length-.8) if end else min(cross.length,.8))
            if a.distance(b)<.1: continue
            dx,dz=(a.x-b.x)/a.distance(b),(a.y-b.y)/a.distance(b)
            if not walkway.contains(Point(a.x+dx*.6,a.y+dz*.6)):continue
            shape=LineString([(a.x-.15*dx,a.y-.15*dz),(a.x+1.85*dx,a.y+1.85*dz)]).buffer(1.2,cap_style='flat')
            ramps.append(shape)
            result['ramp'].append([a.x,a.y,dx,dz])
    walkway=walkway.difference(union_all(ramps))
    result['walk']=list(rings(walkway))
    paved=surface.simplify(.05)
    # Preserve the original Beaverton pavement seams when rebuilding that map.
    west,north,east,south=(-800,-1020,1020,450) if bounds is BOUNDS else map(int,bounds.bounds)
    for x in range(west,east,160):
        for z in range(north,south,160):
            result['pavement'].extend(rings(paved.intersection(box(x,z,x+160,z+160))))
    # Infer perpendicular stalls only within mapped parking areas, clear of drive aisles.
    occupied=union_all([surface,buildings,walkway])
    prepare(occupied)
    islands=[]
    parking_grid=defaultdict(list)
    def buckets(slot):
        left,top,right,bottom=slot.bounds
        for i in range(int(left//8),int(right//8)+1):
            for j in range(int(top//8),int(bottom//8)+1):
                yield (i,j)
    for aisle in sorted(aisles,key=lambda a:-a.length):
        for a,b in zip(aisle.coords,list(aisle.coords)[1:]):
            length=hypot(b[0]-a[0],b[1]-a[1])
            if length<11:continue
            u,v=(b[0]-a[0])/length,(b[1]-a[1])/length
            for side in [-1,1]:
                def pt(d,z):
                    return (a[0]+d*u-z*side*v,a[1]+d*v+z*side*u)
                run=[]
                count=int((length-6)//2.7)
                for i in range(count):
                    d=(length-2.7*count)/2+i*2.7
                    slot=Polygon([pt(d,3.15),pt(d+2.7,3.15),pt(d+2.7,8.35),pt(d,8.35)])
                    if not lots.covers(slot) or occupied.intersects(slot):continue
                    # Test the footprint against all previously accepted rows in these cells.
                    core=slot.buffer(-.002)
                    if any(core.intersects(other) for key in buckets(slot) for other in parking_grid[key]):continue
                    run.append((slot,d))
                if len(run)<2:continue
                for i,(slot,d) in enumerate(run):
                    for key in buckets(slot):
                        parking_grid[key].append(slot)
                    if i==0 and len(run)>=9:
                        island=slot.buffer(-.4).buffer(.26,quad_segs=3)
                        islands.append(island)
                        continue
                    result['stall'].append([*pt(d,3.15),u,v,side])
    result['island']=list(rings(union_all(islands)))
    def post(kind,x,z,angle=0,label=''):
        if bounds.contains(Point(x,z)) and not buildings.contains(Point(x,z)):
            result['prop'].append([kind,x,z,angle,label])
    for n in root.findall('node'):
        t=tags(n)
        if not t:continue
        x,z=nodes[n.get('id')]
        for key,val,kind in [('highway','street_lamp','lamp'),('amenity','waste_basket','bin'),
                             ('emergency','fire_hydrant','hydrant'),('power','pole','pole'),
                             ('barrier','bollard','bollard'),('amenity','bench','bench')]:
            if t.get(key)==val: post(kind,x,z)
        if t.get('highway') not in ('stop','traffic_signals'):continue
        members=controls[n.get('id')]
        seen=set()
        for angle,width,name in members:
            if name in seen:continue
            seen.add(name)
            if t.get('direction')=='backward':angle+=3.141593
            u,v=cos(angle),sin(angle)
            signal=t['highway']=='traffic_signals'
            along=width/2+1 if signal else 0
            post('signal' if signal else 'stop',x+along*u-v*(width/2+.52),z+along*v+u*(width/2+.52),angle)
    for (x,z),members in junctions.items():
        if len(members)<2:continue
        (first,(a,w)),(second,(b,h))=list(members.items())[:2]
        if abs(sin(a-b))<.65:continue
        for s,d in [(1,1),(-1,-1),(1,-1),(-1,1)]:
            X=x+s*cos(a)*(h/2+1)+d*cos(b)*(w/2+1)
            Z=z+s*sin(a)*(h/2+1)+d*sin(b)*(w/2+1)
            if walkway.contains(Point(X,Z)):
                post('sign',X,Z,a,first+'|'+second)
                break
    return result,islands,post

def build(root,nodes,tags,points,data,calibrated):
    result,islands,post=layout(root,nodes,tags,points,data,calibrated)
    # First Street becomes pedestrian-only at Watson. Approximate sign locations from the crossing corners.
    post('sign',70.32,-39.55,.148,'1st St|Watson Ave')
    # Indicative corner fixtures and movable furniture, not surveyed locations.
    post('stop',72.4,-49.2,3.29)
    for x,z in [(58,-54),(70,-53),(57,-39),(69,-37.9)]:
        post('lamp',x,z)
    for i in range(4):
        x=79+i*14
        z=-45.96+(x-64.33)*.149
        for side in (-1,1):
            post('planter',x,z+side*4.25,.148)
            post('bench',x+4,z+side*4.25+.6,.148)
        post('lamp',x+6,z-4.3)
    for i in [-2,0,2]:
        post('bollard',73,-44.7+i)
    for island in islands:
        x,z=island.centroid.coords[0]
        if 575<x<661 and -600<z<-390:
            if not any(k=='lamp' and hypot(x-a,z-b)<27 for k,a,b,*_ in result['prop']):
                post('lamp',x,z)
    # Validate generated bays independently, including the rounding used by the web model.
    bays=[]
    for x,z,u,v,s in compact(result['stall']):
        bays.append(Polygon([(x+a*u-b*s*v,z+a*v+b*s*u)
                            for a,b in [(0,0),(2.7,0),(2.7,5.2),(0,5.2)]]).buffer(-.01))
    index=STRtree(bays)
    if any(len(index.query(slot,predicate='intersects'))>1 for slot in bays):
        raise ValueError('Overlapping parking bays')
    with open('world/detail.json','w') as f:
        json.dump({k:compact(v) for k,v in result.items()},f,separators=(',',':'))
    print({k:len(v) for k,v in result.items()})
