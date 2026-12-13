"""Blender 4.3 / bpy 4.3.0. Run python shops/lionheart/build.py.
Coordinates in metres: x along 1st, y towards the rear, z up.
Quads on large static surfaces get a dedicated unwrapped irradiance atlas.
"""
import bpy
from mathutils import Vector
from pathlib import Path
from math import pi, sin, cos, atan2, ceil, hypot
from random import Random
import json
import os

out = Path(__file__).resolve().parent
plan = json.loads((out / "interactions.json").read_text())
rand = Random(4590)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = int(os.getenv('SAMPLES', '36'))
scene.cycles.max_bounces = 4
scene.cycles.diffuse_bounces = 3
scene.cycles.sample_clamp_indirect = 2.5
scene.render.threads_mode = 'FIXED'
scene.render.threads = 6
scene.view_settings.view_transform = 'Standard'
scene.world = bpy.data.worlds.new('Overcast')
scene.world.color = (.38, .45, .55)
palette = dict(iron='242427', coal='34363a', steel='bfc2bf', brass='b97a39',
               porcelain='fff9ee', plaster='eee9df', white='fdf9ef', slate='323942',
               brick='aa5034', oak='b86c37', maple='e8b67d', fir='995b31', ash='d9a567',
               stone='6b615b', glass='9ccacc', lamp='fff1cd', coffee='512813', honey='da8a3b',
               moss='557831', fern='344f29', lime='89aa43', wine='883736', sea='386c68',
               espresso='281813', cement='b7ac9e', linen='dad4c4', rubber='161919')
mats = {}
groups = {}
piece = 'front'


def emit(material, pts):
    name = piece, material
    verts, faces = groups.setdefault(name, ([], []))
    faces.append(tuple(range(len(verts), len(verts)+len(pts))))
    verts.extend(pts)


def box(mat,x,y,z,w,d,h,a=0):
    c,s = cos(a),sin(a)
    p = [(x+u*c-v*s,y+v*c+u*s,z+t) for t in (-h/2,h/2)
         for u,v in [(-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)]]
    for f in [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]:
        emit(mat,[p[i] for i in f])


def wall(mat,p,q,lo,hi,d):
    x,y = p
    u,v = q
    box(mat,(x+u)/2,(y+v)/2,(hi+lo)/2,hypot(u-x,v-y)+.004,d,hi-lo,atan2(v-y,u-x))


def rod(mat,p,q,r,t=None,n=10):
    w = Vector(q)-Vector(p)
    u = w.orthogonal().normalized()
    v = w.cross(u).normalized()
    rings = [[tuple(Vector(o)+(u*cos(2*pi*i/n)+v*sin(2*pi*i/n))*k) for i in range(n)]
             for o,k in [(p,r),(q,r if t is None else t)]]
    a,b = rings
    emit(mat,a[::-1])
    emit(mat,b)
    for i in range(n):
        emit(mat,[a[i-1],a[i],b[i],b[i-1]])


def cyl(m,x,y,z,r,h,t=None,n=14):
    rod(m,(x,y,z),(x,y,z+h),r,t,n)


def window(p,q,bays=1):
    wall('brick',p,q,-.32,.70,.25)
    wall('brick',p,q,2.53,2.84,.25)
    wall('iron',p,q,.675,.75,.285)
    wall('iron',p,q,2.465,2.54,.26)
    wall('glass',p,q,.75,2.465,.01)
    for i in range(bays+1):
        x,y = [a+(b-a)*i/bays for a,b in zip(p,q)]
        box('iron',x,y,1.59,.071,.081,1.79)


# Recess at the broken corner of OSM 234684385. Continuous cantilever around the return.
corners = [(0,1.75),(-1.22,1.74),(-2.14,2.06),(-2.74,2.68),(-3.13,3.68),(-3.13,6.29)]
for p,q in zip(corners,corners[1:]):
    window(p,q,2 if q==corners[-1] else 1)
window((-3.13,7.12),(-3.13,9.73),2)
for a,b in [(6.29,7.12),(9.73,10.63)]:
    wall('brick',(-3.13,a),(-3.13,b),-.32,2.84,.27)
for a,b in [(1.99,3.63),(5.24,6.22),(8.81,10.93)]:
    wall('brick',(a,0),(b,0),-.32,2.84,.25)
for a,b in [(3.63,5.24),(6.22,8.81)]:
    # Square posts on the 1st St windows extend into the reveal.
    window((a,0),(b,0), 2 if a>4 else 1)
for x in [0,1.98]:
    wall('brick',(x,0),(x,1.76),-.32,2.85,.21)
box('brick',.99,.72,2.67,2,1.78,.36)
box('cement',.99,.68,-.116,2.05,2.6,.226)
# Shallow approach steps and powder-coated rails beside the recessed door.
box('cement',.99,-.778,-.169,2.05,.33,.156)
box('cement',.99,-1.102,-.209,2.05,.33,.088)
for x in [.045,1.947]:
    for y,z in [(.03,.87),(-.609,.87),(-1.239,.685)]:
        cyl('iron',x,y,z-.907,.019,.907)
    for z in [.871,.418]:
        rod('iron',(x,.03,z),(x,-.609,z),.021)
        rod('iron',(x,-.609,z),(x,-1.239,z-.185),.021)
box('steel',.96,1.56,.006,1.38,.16,.013)
box('iron',.99,1.56,2.395,1.96,.14,.21)
for x in [.15,1.77]:
    box('iron',x,1.56,1.16,.34,.14,2.32)
box('rubber',.97,2.19,.007,1.59,1.03,.013)
for i in range(15):
    box('coal',.97,1.74+i*.064,.015,1.55,.023,.004)
# Fascia and ribs of the curved metal marquee.
canopy = [(6.2,-1.21),(-1.31,-1.21)]
canopy += [(-1.31-3.1*sin(pi*i/30),1.89-3.10*cos(pi*i/30)) for i in range(1,16)]
canopy.append((-4.41,10.62))
for p,q in zip(canopy,canopy[1:]):
    wall('coal',p,q,2.825,3.057,.096)
    n = ceil(hypot(q[0]-p[0],q[1]-p[1])/.18)
    for j in range(n):
        x,y = [a+(b-a)*(j+.5)/n for a,b in zip(p,q)]
        a = atan2(q[1]-p[1],q[0]-p[0])
        length = 1.32 if x>0 or y>3.6 else 1.98
        for mat,w,h,z in [('iron',.19,.086,2.978),('coal',.036,.076,2.9)]:
            box(mat,x+sin(a)*length/2,y-cos(a)*length/2,z,w,length,h,a)
box('iron',-1.23,1.46,2.96,2.64,1.06,.1)
box('iron',-2.35,1.84,2.96,1.94,1.62,.1)
for x,y in [(.94,.47),(1,-.65),(-2,-.28),(-3.77,3.3),(-3.77,6.2)]:
    z=2.46 if y==.47 else 2.83
    cyl('coal',x,y,z,.114,.082)
    cyl('lamp',x,y,z-.008,.088,.012)
box('porcelain',-2.61,-.06,3.44,2.17,.18,.74,.38)
for x in [-1.88,-3.34]:
    cyl('coal',x,(x+2.61)*.4-.06,3.02,.035,.211)
# Floor follows the cutout; no rectangular extension hanging over the sidewalk.
piece = 'room'
for a,b,y in [(0,1.97,1.58),(1.97,10.86,0),(-1.22,0,1.75)]:
    box('stone',(a+b)/2,(10.49+y)/2,-.052,b-a,10.49-y,.104)
for p,q in zip(corners[1:4],corners[2:5]):
    emit('stone',[(q[0],q[1],0),(p[0],p[1],0),(p[0],10.49,0),(q[0],10.49,0)])
box('plaster',4.01,10.45,1.69,13.96,.16,3.39)
box('plaster',10.56,5.18,1.69,.19,10.55,3.4)
box('plaster',5.38,5.24,3.45,10.86,10.58,.18)
box('plaster',-1.56,6.16,3.45,3.13,8.91,.18)
box('plaster',-3.01,7.07,3.08,.21,6.9,.59)
box('plaster',5.4,.11,3.08,10.8,.22,.59)
for p,q in zip(corners,corners[1:]):
    wall('plaster',p,q,2.78,3.39,.18)
box('plaster',.98,1.59,3.08,2.14,.15,.6)
box('slate',6.48,7.34,1.46,5.8,.19,2.96)
box('slate',7.62,6.65,1.46,.16,1.52,2.96)
box('plaster',6.07,6.92,3.11,6.07,6.97,.61)
box('white',3.16,3.723,1.95,.184,.184,1.99)
for y in [1.1,3.58,6.42,9.5]:
    box('oak',5.3 if y==1.1 else 3.7,y,3.31,10.4 if y==1.1 else 13.4,.123,.112)
box('fir',.42,5.94,3.165,.25,8.77,.313)
box('fir',8.98,5.2,3.18,.22,10.31,.33)
box('coal',3.78,10.32,.06,13.2,.055,.115)
box('oak',-.6,10.02,.255,4.4,.63,.51)
box('oak',-.6,10.27,.78,4.4,.12,.59)
box('linen',-.6,9.96,.52,4.38,.56,.063)
for x in [-1.75,.27]:
    box('oak',x,9.17,.737,1.13,.71,.055)
    box('iron',x,9.17,.35,.087,.087,.7)
    box('coal',x,9.17,.028,.55,.46,.048)
box('white',2.73,10.31,1.066,.96,.098,2.13)
box('white',9.64,10.31,1.066,.96,.098,2.13)
box('white',-.8,10.22,2.76,1.49,.26,.34)
box('coal',-.8,10.07,2.66,1.33,.061,.04)
# A raised tasting rail and a lower return for pastry + POS.
box('espresso',2.309,7.23,.523,1.18,4.16,1.041)
box('maple',2.21,7.23,1.032,1.32,4.16,.066)
box('porcelain',2.547,7.23,1.067,.65,4.16,.018)

box('ash',5.8,3.91,.473,4.92,.82,.91)
box('maple',5.8,3.88,.928,4.92,1.005,.067)
box('porcelain',5.8,3.88,.963,4.92,.991,.018)
def arc(i,r):
    a = i*pi/48
    return 3.35-r*sin(a),5.15-r*cos(a)
for i in range(24):
    p,q = arc(i,1.603),arc(i+1,1.603)
    wall('espresso',p,q,0,.91,.065)
    # Continuous fan top, with a solid rim.
    a,b,c,d = arc(i,1.78), arc(i,.62),arc(i+1,.62),arc(i+1,1.78)
    emit('maple',[(*m,.972) for m in (a,b,c,d)])
    wall('ash',a,d,.912,.971,.058)
    if i>12:
        rim=[arc(i,1.805),arc(i,.576),arc(i+1,.576),arc(i+1,1.805)]
        emit('maple',[(*m,1.065) for m in rim])
        wall('maple',rim[0],rim[-1],.971,1.064,.04)
        if i==13:
            wall('ash',rim[0],rim[1],.97,1.064,.019)
box('maple',2.758,5.17,1.021,.245,.09,.087)
box('slate',3.064,5.271,.482,.57,1.77,.964)
box('white',3.064,5.271,.961,.599,1.8,.047)
box('iron',5.84,6.82,.45,4.83,.82,.9)
box('white',5.82,6.82,.935,4.92,.85,.07)
box('slate',3.8,8.86,1.4,.23,3.02,2.85)
box('white',3.38,8.53,.47,.68,1.47,.93)
box('slate',10.26,4.4,1.07,.36,3.76,2.14)
for i in range(4):
    box('maple',10.08,4.4,.37+i*.516,.58,3.76,.045)
for z in [1.93,2.36]:
    box('fir',5.3,4.98,z,3.29,.45,.055)
    box('maple',5.42,7.05,z-.36,3.88,.28,.045)
tx,ty,tw,tl = plan['table']
for i in range(4):
    box('oak' if i%2==0 else 'fir',tx+tw*((i+.5)/4-.5),ty,.739,tw/4-.002,tl,.066)
for y in [4.22,7.06]:
    for x in [-1.938,-1.042]:
        box('iron',x,y,.354,.063,.065,.708)
    box('iron',tx,y,.047,1.04,.082,.074)

piece = 'detail'
for i in range(84):
    box('maple' if i%4 else 'ash',1.671,5.165+i*.0493,.499,.077,.028,.958)
for i in range(51):
    x,y = arc((i+.4)*24/51,1.681)
    box('maple',x,y,.478,.028,.081,.906,-i*pi/102)
for i in range(8):
    box('iron',5.3+(i%4-1.5)*1.08,4.98+(1 if i<4 else -1)*.209,2.358,.026,.026,.916)
for z in (1.926,2.362,2.795):
    for y in (4.77,5.19):
        box('iron',5.3,y,z,3.29,.021,.038)


def chair(x,y,sign=1,high=False,turn=False):
    def pos(dx,dy,z):
        return (x+dy,y+sign*dx,z) if turn else (x+sign*dx,y+dy,z)
    height = .75 if high else .453
    col = 'iron' if high else 'porcelain'
    cyl(col,x,y,height-.038,.212,.041,.223,16)
    for u in [-1,1]:
        for v in [-1,1]:
            rod(col if high else 'maple',pos(.181*u,.181*v,.012),pos(.116*u,.116*v,height),.014,.028,7)
            if high:
                rod('iron',pos(.153*u,-.155,.286),pos(.153*u,.155,.286),.009)
                rod('iron',pos(-.155,.153*v,.286),pos(.155,.153*v,.286),.009)
        rod(col,pos(-.14,u*.12,height),pos(-.205,u*.168,height+.324),.012)
    if high:
        rod(col,pos(-.205,-.168,height+.324),pos(-.205,.168,height+.324),.011)
        box(col,x-.175,y,height+.16,.026,.143,.319)
    else:
        for i in range(10):
            def back(j,h):
                a = (j-5)*.213
                return pos(-.218*cos(a)-h*.132,.225*sin(a),height+h-.013)
            for h in [0,.16]:
                emit(col,[back(i,h),back(i+1,h),back(i+1,h+.168),back(i,h+.168)])


for y in plan['stools']:
    chair(1.255,y,high=True)
for y in [4.32,5.18,6.11,6.97]:
    chair(-.57,y,-1)
    chair(-2.42,y)
chair(-1.49,3.46,turn=True)
for x in [-1.79,.34]:
    chair(x,8.41,turn=True)
for x in [2.73,9.64]:
    for s in [-1,1]:
        box('linen',x+s*.482,10.23,1.071,.066,.062,2.15)
    box('linen',x,10.23,2.15,1.03,.062,.062)
    box('steel',x+.32,10.17,1.035,.137,.078,.04)
for x in [-2.35,-1.64,.57]:
    box('oak',x,10.295,1.827,.56,.045,.7)
    box('linen',x,10.265,1.827,.495,.023,.635)
    for j in range(5):
        box(('moss','wine','honey','fern','sea')[j],x,10.25,1.66+j*.081,.338-j*.039,.013,.077)
# Pastry case, three trays, label stands, baked goods.
for z in [.997,1.327]:
    box('iron',5.03,3.82,z,1.78,.616,.037)
    box('white' if z<1 else 'glass',5.03,3.82,z+.021,1.68,.56,.009)
box('glass',5.03,3.506,1.165,1.72,.012,.31)
for x in [4.16,5.9]:
    box('glass',x,3.82,1.165,.008,.6,.315)
    for y in [3.51,4.11]:
        box('iron',x,y,1.165,.029,.035,.352)
for i in range(3):
    x = 4.47+.56*i
    box('porcelain',x,3.82,1.035,.528,.487,.029)
    box('linen',x,3.565,1.153,.14,.01,.089)
    cyl('brass',x,3.569,1.05,.004,.08)
    for j in range(6):
        u,v = x-.15+(j%3)*.151,3.76+(j//3)*.169
        if i==0:
            cyl('coffee',u,v,1.045,.043,.075,.062,9)
            cyl('espresso',u,v,1.119,.071,.041,.047,10)
            cyl('coffee',u,v,1.159,.047,.019,.02,9)
        elif i==1:
            cyl('honey',u,v,1.052,.068,.03,.057,11)
            for k in range(6):
                cyl('coffee',u+rand.uniform(-.035,.035),v+rand.uniform(-.032,.032),1.08,.006,.006,n=5)
        else:
            for k in range(-2,3):
                cyl('honey' if k%2 else 'oak',u+.027*k,v-.012*k*k,1.05,.032,.081-.016*abs(k),.018,8)
# POS and bean bags.
box('iron',6.354,3.86,.996,.466,.287,.047)
box('iron',6.354,3.86,1.107,.127,.108,.246)
box('coal',6.354,3.804,1.253,.44,.041,.281)
box('rubber',6.354,3.78,1.253,.412,.02,.257)
for i in range(4):
    for j in range(11):
        y=2.834+j*.31
        z=.393+i*.516
        box(('linen','wine','sea','maple')[(i+j//3)%4],9.989,y,z+.143,.135,.193,.286)
        box('porcelain',9.918,y,z+.151,.014,.141,.097)
        box('iron',9.964,y,z+.287,.052,.202,.019)
# Espresso machine, two grinders, chrome tap tower and dishes.
box('steel',2.452,6.595,1.113,.636,1.324,.097)
box('white',2.275,6.595,1.306,.329,1.324,.4)
box('porcelain',2.4,6.595,1.499,.585,1.328,.137)
box('steel',2.4,6.595,1.569,.543,1.284,.035)
box('iron',2.101,6.595,1.357,.023,1.026,.052)
for y in [6.16,6.58,7.0]:
    cyl('steel',2.583,y,1.355,.098,.084)
    rod('iron',(2.58,y,1.364),(2.925,y+.077,1.364),.027)
for y in [5.33,5.72]:
    cyl('coal',2.447,y,1.078,.138,.355)
    cyl('steel',2.447,y,1.413,.154,.056)
    cyl('coffee',2.447,y,1.468,.089,.181,.137)
    cyl('glass',2.447,y,1.462,.107,.273,.158)
    cyl('iron',2.447,y,1.72,.157,.027)
    box('coal',2.606,y,1.425,.111,.208,.147)
for x in [4.03,4.82]:
    cyl('steel',x,5.846,.951,.051,.43)
rod('steel',(4.03,5.846,1.38),(4.82,5.846,1.38),.049)
box('porcelain',4.432,5.846,.93,1.15,.55,.092)
for j in range(5):
    x=4.09+j*.166
    cyl('fir',x,5.8,1.401,.029,.265,.047,8)
    rod('steel',(x,5.84,1.39),(x,5.69,1.328),.021)
for i in range(3):
    x=6.21+.454*i
    cyl('steel',x,6.45,.972,.151,.048)
    cyl('coal',x,6.45,1.02,.133,.444,.142)
    cyl('steel',x,6.45,1.464,.147,.054,.117)
    cyl('rubber',x,6.45,1.518,.054,.026)
    box('iron',x,6.283,1.172,.091,.112,.051)
    cyl('steel',x,6.222,1.108,.019,.068)
for i in range(5):
    x=6.33+i*.172
    cyl('coal',x,6.67,.969,.069,.205)
    cyl('brass',x,6.67,1.174,.069,.066,.022)
    cyl('white',x,6.67,1.24,.022,.09)
    box('porcelain',x,6.67,1.334,.092,.026,.019)


def mug(x,y,z,m):
    cyl(m,x,y,z,.041,.099,.056)
    cyl('coffee',x,y,z+.0992,.046,.001)
    rod(m,(x+.059,y,z+.077),(x+.059,y,z+.03),.012)
    for h in [.077,.03]:
        rod(m,(x+.033,y,z+h),(x+.069,y,z+h),.008)


for i in range(8):
    mug(2.37,6.089+i*.146,1.586,'white' if i%3 else 'wine')
for i in range(18):
    for z in (1.963,2.397):
        x=3.913+i*.165
        if i%6<4:
            mug(x,4.942,z,('white','white','sea','linen')[i%4])
            mug(x,4.942,z+.097,'white')
        else:
            cyl('coffee',x,4.952,z,.059,.21)
            cyl('coffee',x,4.952,z+.21,.059,.105,.025)
            cyl('linen',x,4.952,z+.06,.061,.1)
            cyl('brass',x,4.952,z+.313,.026,.03)
    mug(3.851+i*.153,6.986,1.595,'porcelain')


def plant(x,y,z,k=1):
    cyl('porcelain',x,y,z,.114*k,.277*k,.159*k)
    cyl('coffee',x,y,z+.275*k,.152*k,.004)
    for i in range(24):
        a = i*2.399
        r = rand.uniform(.12,.399)
        h = rand.uniform(.395,.997)-r*.41
        m = rand.choice(['moss','fern','lime','fern'])
        def leaf(t,s):
            w = sin(t*pi)*.059*s
            return (x+k*(r*t*cos(a)-w*sin(a)), y+k*(r*t*sin(a)+w*cos(a)),
                    z+k*(.266+h*t+.187*sin(t*2.71)+.021*abs(s)*sin(t*pi)))
        for j in range(5):
            for s in [-1,1]:
                emit(m,[leaf(j/5,0),leaf(j/5,s),leaf((j+1)/5,s),leaf((j+1)/5,0)])


for p in [(-2.41,2.986,0,1.76),(-1.56,2.288,0,1.31),(-2.59,8.19,0,1.09),
          (3.951,3.839,.973,.654),(7.948,3.865,.973,.821),
          (9.848,2.074,0,1.43),(-1.51,5.68,.772,.484),(.961,9.847,.56,.621)]:
    plant(*p)
# Black spun metal pendants and recessed fixtures.
def area(p,power,size,color=(1,.773,.561),target=None):
    lamp=bpy.data.lights.new('Softbox','AREA')
    lamp.energy,lamp.size,lamp.color=power,size,color
    obj=bpy.data.objects.new('Light',lamp)
    scene.collection.objects.link(obj)
    obj.location=p
    if target:
        obj.rotation_euler=(Vector(target)-Vector(p)).to_track_quat('-Z','Y').to_euler()


for y in [4.26,5.64,7.02]:
    x=-1.49
    cyl('iron',x,y,2.52,.008,.86)
    cyl('coal',x,y,2.364,.184,.145,.152,28)
    cyl('iron',x,y,2.508,.154,.055,.052,28)
    cyl('lamp',x,y,2.355,.165,.009,n=28)
    area((x,y,2.34),21,.32)
for x,y in [(1.21,2.41),(1.49,5.1),(1.49,8.45),(4.22,2.47),(4.66,6.39),
            (7.41,2.47),(7.41,5.93),(9.47,4.68),(9.47,8.8),(-1.49,9.02)]:
    z=2.79 if 3<x<8.95 and y>3.5 else 3.348
    cyl('lamp',x,y,z,.086,.03)
    area((x,y,z-.036),39,.385)
area((-3,5.71,1.87),232,3.69,(.87,.915,1),(.6,5.96,.6))
area((.91,1.86,1.82),113,1.97,(1,.768,.46),(2,6,.46))
area((5.4,.32,1.69),221,2.82,(1,.762,.533),(5.54,5,.8))
area((5,3.26,2.45),49,2.97)

# The first UV layer measures metres. Pack the second with gutters in texels,
# including separate islands for both sides of each join and for each slat cap.
size = 1536
patches, parts = [], {}
for (part,m),(verts,faces) in groups.items():
    name = part+'_'+m
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    obj=bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(obj)
    obj.hide_render = m=='glass'
    parts.setdefault(part,[]).append(obj)
    if m not in mats:
        mat=bpy.data.materials.new(m)
        mat.use_nodes=True
        mat.use_backface_culling=False
        shader=mat.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Base Color'].default_value=tuple((i/255)**2.2 for i in bytes.fromhex(palette[m]))+(1,)
        shader.inputs['Roughness'].default_value=.37 if m in ['porcelain','steel','stone'] else .62
        mats[m]=mat
    mesh.materials.append(mats[m])
    if part=='room':
        mesh.uv_layers.new(name='Metres')
        mesh.uv_layers.new(name='Irradiance')
        for poly in mesh.polygons:
            p,q,r,s=[Vector(verts[v]) for v in poly.vertices]
            u=(q-p).normalized()
            v=poly.normal.cross(u)
            pts=[((a-p).dot(u),(a-p).dot(v)) for a in [p,q,r,s]]
            w,h=[max(k)-min(k) for k in zip(*pts)]
            patches.append((mesh,list(poly.loop_indices),pts,w,h))
        mesh.uv_layers.active_index=1
patches.sort(key=lambda p:-p[-1])
for density in range(64,20,-1):
    x=y=row=0
    coords=[]
    for mesh,ids,pts,w,h in patches:
        W,H = ceil(density*w)+9,ceil(density*h)+9
        if x+W>size:
            x,y,row=0,y+row,0
        coords.append((x+4.5,y+4.5))
        x+=W
        row=max(row,H)
    if y+row<=size:
        break
else:
    raise RuntimeError('Increase lightmap size')
print('Irradiance density:',density,'texels per metre',flush=True)
for (mesh,ids,pts,w,h),(x,y) in zip(patches,coords):
    u0,v0 = [min(k) for k in zip(*pts)]
    for i,(u,v) in zip(ids,pts):
        mesh.uv_layers[0].data[i].uv=(u,v)
        mesh.uv_layers[1].data[i].uv=((x+(u-u0)*density)/size,(y+(v-v0)*density)/size)


def select(names):
    bpy.ops.object.select_all(action='DESELECT')
    for name in names:
        for obj in parts[name]:
            obj.select_set(True)
    bpy.context.view_layer.objects.active=parts[names[0]][0]


image = bpy.data.images.new('Watson daylight', width=size, height=size, float_buffer=True)
for m in mats.values():
    nodes=m.node_tree.nodes
    tex=nodes.new('ShaderNodeTexImage')
    tex.image=image
    nodes.active=tex
select(['room'])
scene.render.bake.margin=4
scene.render.bake.margin_type='EXTEND'
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGB'
scene.view_settings.exposure=-1.15
(out/'lightmaps').mkdir(exist_ok=True)
bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},uv_layer='Irradiance')
image.save_render(str(out/'lightmaps'/'daylight.png'),scene=scene)
image.pack()
scene.view_settings.exposure=0
for obj in parts['room']:
    obj.data.uv_layers.active_index=0
    obj.data.uv_layers[0].active_render=True
bpy.ops.wm.save_as_mainfile(filepath=str(out/'source.blend'),compress=True)
for m in mats.values():
    nodes=m.node_tree.nodes
    nodes.remove(nodes.active)
for filename,names in [('exterior',['front']),('interior',['room','detail'])]:
    select(names)
    bpy.ops.export_scene.gltf(filepath=str(out/(filename+'.glb')), export_format='GLB',
                              use_selection=True,export_yup=True,export_texcoords=True,
                              export_animations=False,export_cameras=False,export_lights=False)
