"""Watson × 1st look-dev. Local axes are east, south and height in metres."""
from pathlib import Path
import json
import math
import random

HERE = Path(__file__).resolve().parent
WORLD = HERE.parent
blocks = json.loads((WORLD / 'map.json').read_text())
props = json.loads((WORLD / 'detail.json').read_text())['prop']
fronts = []
parts = []
signs = []
windows = []
trees = []
lamps = []
pi = math.pi
rng = random.Random(131)

# Frontage endpoints follow wall segments of the OSM footprints. The trim, colours
# and generic business types are art direction, not a survey of existing tenants.
styles = [
    ('#234748', '#b86c47', '#fff1cf', 'COFFEE'),
    ('#4b3630', '#945438', '#bc916d', 'CAFE'),
    ('#26443e', '#d3b486', '#ead29c', 'BOOKS'),
    ('#353638', '#ad7357', '#e6cea2', 'MARKET'),
    ('#345467', '#ccb48d', '#e4c994', 'STUDIO'),
]

def box(x,z,y,w,d,h,a,color):
    parts.append([round(n,4) for n in (x,z,y,w,d,h,a)] + [color])

def frontage(start,end,height,index,feature=False):
    x,z=start
    dx,dz=end[0]-x,end[1]-z
    a=math.atan2(dz,dx)
    length=math.hypot(dx,dz)
    u,v=dx/length,dz/length
    frame,wall,trim,label=styles[index]
    def pt(t,s):
        return x+u*t-v*s,z+v*t+u*s
    def bar(t,s,y,w,d,h,c):
        box(*pt(t,s),y,w,d,h,a,c)
    # Projected decorative frieze, masonry sill, metal cornice and edge moulding.
    for h,w,d,c in [(.36,.35,.09,'#5e5143'),(3.25,.18,.19,frame),
                    (height-.31,.15,.23,trim),(height-.16,.12,.33,frame),
                    (height-.04,.08,.38,trim)]:
        bar(length/2,d/2,h,length,d,w,c)
    if length<2.25: return
    n=max(1,round(length/3.15))
    span=(length-.44)/n
    for i in range(n):
        t=.22+(i+.5)*span
        size=span-.23
        door=i==n//2 and n>=2
        bottom=.21 if door else .58
        mid=(bottom+2.86)/2
        bar(t,.054,mid,size,.11,2.86-bottom,frame)
        windows.append([*pt(t,.116),mid,size-.14,2.75-bottom,a, rng.randrange(5)])
        for offset in [0,-size/2,size/2]:
            bar(t+offset,.12,mid,.075,.11,2.86-bottom,frame)
        bar(t,.12,2.43,size,.12,.07,frame)
        bar(t,.125,bottom,size+.18,.21,.11,trim)
        if door:
            for side in [-1,1]:
                bar(t+.14*side,.224,1.23,.033,.07,.52,'#c49050')
        if height>6:
            bar(t,.04,5.27,1.5,.1,1.82,frame)
            bar(t,.12,5.25,1.3,.06,1.65,'#364649')
            bar(t,.17,5.25,.066,.08,1.67,trim)
            bar(t,.17,4.43,1.67,.24,.13,trim)
    if feature and length>3:
        bar(length/2,.2,3.53,length-.22,.23,.63,frame)
        signs.append([*pt(length/2,.33),3.53,min(length-.5,5.3),.53,a,label,frame,trim])
        # Metal posts separate the glass bays. Individual canvas strips give real shade.
        for i in range(n):
            t=.22+(i+.5)*span
            count=1
            for j in range(count):
                c=trim if j%2 else frame
                bar(t+((j+.5)/count-.5)*span,.58,3.055,span/count,1.15,.105,c)
                bar(t+((j+.5)/count-.5)*span,1.126,2.91,span/count,.065,.26,c)
            bar(t,1.12,2.76,span,.075,.032,trim)
            bar(t,.6,2.97,.042,1,.034,'#423830')

def layout():
    ids = iter(json.loads((WORLD/'city/district.json').read_text())['blocks'])
    for kind,h,p in blocks:
        if kind=='block': ident=next(ids)[0]
        if kind!='block' or min(math.hypot(x-68,z+46) for x,z in p)>65: continue
        # Choose the outside of each winding in the east / south plane.
        area=sum(x*b-z*a for (x,z),(a,b) in zip(p,p[1:]))
        for a,b in zip(p,p[1:]):
            if area>0:a,b=b,a
            dx,dz=b[0]-a[0],b[1]-a[1]
            L=math.hypot(dx,dz)
            if L<.2:continue
            X,Z=(a[0]+b[0])/2,(a[1]+b[1])/2
            # Dress only the street-facing walls, never the back of a shop.
            focus=(64 if abs(Z+46)>11 else min(105,max(40,X)),-46+.149*(X-64))
            if (-dz*(focus[0]-X)+dx*(focus[1]-Z))/L<1:continue
            if abs(X-65)>55 or abs(Z+46)>61:continue
            feature=(abs(X-65)<43 and abs(Z+46)<32)
            if Z < -48:
                palette=(1 if X<56 else 0) if X<72 else (1 if X<87 else 2)
                if Z < -70:palette=3
            else:
                palette=0 if X>65 else 4
                if X>88:palette=3
            if ident==234684388: continue  # bank is its own landmark
            fronts.append([ident,round(X,2),round(Z,2)])
            if ident==234665782:palette=3
            if ident==234684385:palette=1
            frontage(a,b,h,palette,feature)
    # Only label storefronts with local business or map evidence.
    labels=[]
    for sign in signs:
        x,z=sign[:2]
        label=next((s for X,Z,s in [(79.8,-33.8,'NAK WON'),(68.5,-24.6,'NAK WON'),
                     (82.2,-53.4,'LIONHEART COFFEE'),(74.4,-62.1,'LIONHEART'),
                     (57.6,-65.6,'BAR JUNE'),(28.2,-42.8,'SYNDICATE')]
                    if math.hypot(X-x,Z-z)<.45),None)
        if label: labels.append([*sign[:6],label,*sign[7:]])
    for k,x,z,*_ in props:
        if math.hypot(x-68,z+46)>55:continue
        if k=='lamp':lamps.append([x,z])
        if k=='planter':trees.append([x,z,4.85])
    # Extra street trees are sample landscaping. Keep pedestrian crossings clear.
    trees.extend([[55,-56,7.7],[47,-54,7],[35,-56,6.5],[59,-68,6.3],[62.7,-86,8.7],
                  [73,-60,7.4],[75.1,-73.6,8.5],[68,-25,6],[51,-40,7.8],
                  [38,-42,6.1],[55,-20,6.2],[70,-33.8,5.35],[102,-50,7.4]])
    info=dict(boxes=parts,windows=windows,signs=labels,fronts=fronts,lamps=lamps,trees=trees)
    (HERE/'facades.json').write_text(json.dumps(info,separators=(',',':')))
    print({k:len(v) for k,v in info.items()})

if __name__=='__main__':layout()
