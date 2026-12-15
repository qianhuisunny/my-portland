"""Made in Oregon corner shop. Store lettering and stock are rendered in WebGL."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'world' / 'tigard'))
from fitout import Shop

shop = Shop(__file__)
box = shop.box
h = shop.height

shop.material('Juniper', 0x22493b, .46)
shop.material('Alder', 0xb98456, .53)
shop.material('Butternut', 0xe0b37a, .4)
shop.material('Pine', 0x3f6652, .51)
shop.material('Brick', 0x8c503a, .65)
shop.material('Cream', 0xeeddc7, .53)

for k in [-1,1]:
    for x in [k*3.947, k*1.706]:
        box('Juniper',x,.106,1.625,.201,.415,3.25,.009)
        box('Alder',x,.026,.23,.264,.331,.449,.011)
        box('Brass',x,-.102,.442,.266,.106,.046,.008)
    box('Walnut', k*2.808,.1,.22,2.243,.32,.438)
    box('Alder', k*2.808,.1,.44,2.243,.362,.084,.012)
box('Juniper',0,.037,3.636,8.201,.464,1.261,.009)
box('Alder',0,-.167,3.021,8.201,.123,.097,.009)
box('Brass',0,-.198,4.123,8.205,.158,.042)
box('Juniper',-3.997,2.573,3.631,.405,5.152,1.277,.009)
box('Walnut',-3.966,2.564,.22,.298,5.192,.441)
box('Alder',-4.0,2.511,.448,.411,5.217,.077,.011)
box('Alder',-4.133,2.511,3.021,.15,5.158,.093,.009)
for d in [.033,2.562,4.986]:
    box('Juniper',-3.998,d,1.62,.385,.171,3.224,.012)
shop.export('exterior')

shop.shell('slate','Cream','Cream',open_side=5.1)
for kind,t,d,w,span,y in shop.fixtures:
    if kind in ['front','view','barrel','market','wrap']:
        if kind=='barrel':
            continue
        box('Walnut',t,d,.161,w-.066,span-.06,.243,.008)
        box('Juniper' if kind=='wrap' else 'Alder',t,d,y*.5,w-.051,span-.051,y-.075,.015)
        box('Butternut',t,d,y-.038,w,span,.081,.011)
        if kind=='market':
            box('Walnut',t,d,y+.146,w-.234,span-.484,.271,.009)
            box('Butternut',t,d,y+.297,w-.133,span-.365,.069,.008)
    else:
        k = 1 if t>0 else -1
        box('Walnut',t+k*(w/2-.049),d,1.386,.09,span,2.721)
        box('Alder',t,d,.163,w,span,.294,.009)
        for j in range(4):
            box('Alder',t,d+span*(j/3-.5),1.323,w,.069,2.591,.009)
        for j in range(5):
            z=y+.439*j
            box('Butternut',t,d,z,w,span,.051,.007)
            if j>0:
                box('Softbox',t,d,z-.037,w-.198,span-.123,.016)
        box('Juniper',t,d,2.456,w,span,.462)
        box('Butternut',t,d,2.712,w+.022,span+.027,.063,.009)
box('Brick', .932, 17.302, h/2, 6.304, .08, h)
for i in range(5):
    d=1.53+i*3.446
    box('Alder',.94,d,3.409,6.276,.18,.131)
    for k in [-1,1]:
        x=.942+1.777*k
        shop.lamp(x,d,2.53,89,(1,.804,.615),z=3.159)
        if i == 0:
            box('Graphite',x,8.671,3.285,.064,16.862,.052)
shop.finish()
