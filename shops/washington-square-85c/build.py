"""Corner bakery shell. Smith Co. documents a sliding wall and two entries.
Bay depths and counter positions are estimates from the public photographs.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'world' / 'tigard'))
from fitout import Shop

shop = Shop(__file__)
box = shop.box
h = shop.height

shop.material('Oak strip', 0x8c6b53, .48)
shop.material('Kiln', 0x9e4829, .74)
shop.material('Countertop', 0x292122, .19)
shop.material('Tile', 0xf4eee6, .27)
shop.material('Roast', 0x50362c, .56)
shop.material('Red', 0xb02232, .4)

# Western end at the cross aisle and north shopfront along the entrance hall.
box('Walnut', 0, .071, 3.707, 7.62, .325, 1.125)
for k in [-1, 1]:
    box('Walnut', k*3.563, .067, 1.617, .489, .317, 3.234)
    box('Aluminium', k*3.304, .01, 1.589, .051, .212, 3.166, .006)
box('Aluminium', 0, -.01, 3.165, 6.627, .211, .058)
box('Walnut', -3.72, 15.69, 3.704, .313, 31.38, 1.131)
for a,b in [(0,.413),(11.62,12.36),(22.58,24.85),(30.905,31.38)]:
    box('Graphite' if a==22.58 else 'Walnut', -3.694, (a+b)/2, 1.608, .294, b-a, 3.215)
for a,b in [(.41,11.62),(24.85,30.91)]:
    box('Walnut', -3.72,(a+b)/2,.319,.305,b-a,.64)
    box('Aluminium', -3.704,(a+b)/2,.639,.329,b-a,.049,.007)
    box('Aluminium', -3.72,(a+b)/2,3.146,.29,b-a,.05)
for d in (12.36,22.58):
    box('Aluminium', -3.63, d, 1.621, .41, .089, 3.24, .008)
box('Aluminium', -3.693, 17.47, 3.144, .334, 10.23, .09, .009)
box('Aluminium', -3.696, 17.47, .031, .273, 10.2, .017)
box('Red', -3.961, 23.715, 2.407, .297, 1.724, 1.78, .018)
shop.export('exterior')

shop.shell('boards','Ivory','Tile',open_side=shop.depth)
box('Graphite', -1.907, 15.49, 3.531, 3.237, 30.956, .086)
box('Ivory', 1.69, 14.897, 3.224, 3.978, 24.523, .589)
box('Walnut', 3.765, 14.07, .544, .075, 27.821, 1.007)
for kind,t,d,w,span,y in shop.fixtures:
    if kind=='hearth':
        # Bakehouse partition with a narrow pass-through toward the trays.
        box('Kiln',t,d+.18,y/2+.021,w,span-.36,y)
        for side in (-1,1):
            box('Kiln', t+side*(w/2-.447),d-span/2+.18,1.487,.894,.359,2.962)
        box('Kiln', t,d-span/2+.18,.498,w,.36,.964)
        box('Graphite',t,d-span/2+.154,1.44,w-1.73,.147,.93)
        box('Kiln',t,d-span/2+.18,2.46,w,.36,1.13)
        box('Aluminium',t,d-span/2+.039,.959,w-1.68,.137,.068,.008)
    elif kind=='service':
        box('Tile',2.788,d,1.53,.172,span,3.062)
        box('Aluminium',2.303,d,.487,.815,span,.89)
        box('Countertop',2.305,d,.933,.861,span,.057,.009)
        box('Tile',4.339,d+span/2,1.622,7.75,.137,3.241)
    elif kind in ['seat','bench']:
        box('Roast',t,d,y/2,w*.9,span-.017,y-.09)
        box('Walnut',t,d,y-.032,w,span,.085,.024)
        box('Roast',t+(w/2-.1)*(1 if t>0 else -1),d,.831,.13,span,.712,.014)
    else:
        stock = kind in ('bread','cake','cooler')
        box('Graphite',t,d,.096,w-.022,span-.018,.157)
        box('Maple' if stock else 'Walnut',t,d,(y+.14)/2,w,span-.014,y-.141,.008)
        box('Countertop',t,d,y-.021,w+.035,span,.057,.009)
        if stock:
            count=round(span/1.411)
            for j in range(count+1):
                for k in [-1,1]:
                    box('Graphite',t+k*(w/2-.024),d+span*(j/count-.5),1.046,.037,.044,1.102)
            for j in range(4):
                z=y+.057+.292*j
                box('Graphite',t,d,z,w-.063,span-.024,.032)
                box('Softbox',t-w/2+.081,d,z-.02,.046,span-.034,.015)
            box('Graphite',t,d,1.629,w,span,.041)
            box('Softbox',t-.105,d,1.602,w-.416,span-.053,.014)
for i in range(12):
    d = 1.18+i*2.506
    shop.lamp(-1.675,d,1.93,92,(1,.767,.56),z=3.18)
    if 10.5 < d < 26:
        shop.lamp(1.35, d, 1.97, 98, z=2.74)
    if i not in [1,2,3]:
        box('Softbox', .18, d, 2.914, .162, .162, .047)
for d in [4.15,6.88,9.355]:
    shop.lamp(-.756,d,1.096,50,(1,.69,.46),z=2.81)
shop.finish()
