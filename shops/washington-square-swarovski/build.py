"""Narrow rear bay behind the Swarovski corner. Estimated display fit-out."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'world' / 'tigard'))
from fitout import Shop

shop = Shop(__file__)
box = shop.box
h = shop.height

shop.material('Shell', 0xe8dacb, .24)
shop.material('Silk', 0xf5dcd8, .39)
shop.material('Petal', 0xe5bdb5, .52)
shop.material('Vein', 0x93806b, .34, .21)
shop.material('Inlay', 0xb59263, .32, .45)
shop.material('Plush', 0x8e5e6b, .86)
shop.material('Alabaster', 0xf3ece6, .27)

box('Shell', 0, .082, 3.736, 7.504, .397, 1.067, .017)
box('Shell', -3.676, 2.541, 3.736, .364, 5.118, 1.067, .012)
for k in [-1, 1]:
    box('Inlay', k*3.606, .096, 1.622, .293, .357, 3.244, .009)
    box('Brass', k*1.497, .11, 1.619, .059, .273, 3.212, .006)
    box('Inlay', k*2.522, .094, .099, 2.055, .248, .164)
    box('Softbox', k*2.511, .147, 3.191, 1.938, .074, .051)
box('Brass', -3.673, 4.992, 1.614, .339, .214, 3.232, .009)
box('Inlay', -3.663, 2.561, .099, .241, 5.035, .164)
box('Brass', -3.733, 2.543, 3.165, .312, 5.052, .074)
box('Brass', 0, .026, 3.165, 7.465, .321, .074)
shop.export('exterior')

shop.shell('marble', 'Alabaster', 'Silk', open_side=5.1)
for kind,t,d,w,span,y in shop.fixtures:
    if kind == 'stage':
        box('Vein',t,d,.127,w-.154,span-.138,.203,.018)
        box('Alabaster',t,d,.273,w,span,.214,.029)
        box('Brass',t,d,y-.016,w+.005,span+.005,.033,.009)
    elif kind == 'wall':
        k = 1 if t>0 else -1
        box('Petal', t+k*(w-.065)/2,d,1.83,.063,span,3.532)
        box('Alabaster',t,d,.439,w-.061,span-.052,.646,.015)
        box('Brass',t,d,.122,w-.105,span-.101,.179,.004)
        for z in [y,1.399,2.027]:
            box('Brass',t,d,z,w,span,.037,.005)
            box('Softbox', t,d,z-.028,w-.101,span-.046,.016)
        box('Petal', t,d,2.819,w,span,1.55)
    elif kind == 'salon':
        box('Plush',t,d,.31,w,span,.325,.038)
        box('Brass',t,d,.093,w-.088,span-.089,.149,.021)
        box('Plush',t-.287,d,.73,.121,span,.691,.04)
    else:
        box('Brass',t,d,.109,w-.137,span-.134,.174,.014)
        box('Petal',t,d,y/2+.038,w-.069,span-.069,y-.102,.042)
        box('Inlay',t,d,y-.029,w,span,.076,.016)
        box('Alabaster',t,d,y+.017,w-.035,span-.037,.023,.008)
for k in [-1,1]:
    box('Brass', k*2.474, 2.556, h-.021, .087, 4.781,.041)
    box('Softbox',k*2.474,2.556,h-.043,.036,4.763,.014)
    box('Brass', 1.27+k*1.796,9.416,h-.021,.084,8.782,.046)
    box('Softbox',1.27+k*1.796,9.416,h-.046,.034,8.767,.016)
    shop.lamp(k*1.979,2.29,2.76,73,(1,.904,.836))
for d in (5.15,8.32,11.91):
    shop.lamp(1.224,d,2.446,61,(1,.902,.89))
box('Petal',1.27,13.958,1.801,4.723,.176,3.533,.024)
shop.finish()
