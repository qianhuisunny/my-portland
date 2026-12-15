"""Washington Square Apple. Recessed portal, light ceiling and maple joinery."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'world' / 'tigard'))
from fitout import Shop

shop = Shop(__file__)
box = shop.box
h = shop.height
shop.material('Cool', 0xf8faff, .41, glow=1.31)

shop.material('Limestone', 0xd9d6d0, .5)
shop.material('Satin', 0xd6d5d2, .38, .054)
shop.material('Diffuser', 0xfdfbfa, .54, glow=.046)
shop.material('Lacquer', 0xe3b67f, .33)

# Stone reveal and stainless inner reveal. The centre opening stays empty.
for k in [-1, 1]:
    box('Limestone', k*7.185, .051, 2.137, .83, .451, 4.274, .011)
    box('Satin', k*6.757, .185, 1.913, .065, .662, 3.826, .007)
    box('Graphite', k*6.71, .502, 1.913, .016, .034, 3.826)
box('Limestone', 0, .05, 4.053, 13.543, .451, .434, .009)
box('Aluminium', 0, .196, 3.816, 13.545, .628, .061, .007)
box('Graphite', 0, .496, 3.766, 13.444, .04, .025)
shop.export('exterior')

shop.shell('limestone', 'Diffuser', 'Satin')
lights = shop.plan['ceiling']
for i in range(lights['count']):
    d = lights['start'] + lights['spacing']*i
    box('Aluminium', 0, d, h-.015, 14.644, .092, .028)
    box('Cool', 0, d, h-.037, lights['length'], .083, .022)
for k in [-1, 1]:
    box('Graphite', k*7.291, 11, h-.126, .086, 21.73, .096)
    box('Satin', k*7.396, 11, h-.119, .102, 21.745, .244)
    box('Cool', k*7.377, 11, h-.244, .076, 21.316, .018)
    box('Aluminium', k*7.422, 10.96, .089, .056, 21.91, .118)
    for i in range(1, 16):
        box('Aluminium', k*7.442, i*1.376, 1.844, .018, .01, 3.631)
    for i in range(10):
        box('Ivory', k*7.32, 1.066+i*2.078, h-.237, .148, .061, .091)

for kind, t, d, w, length, y in shop.fixtures:
    if kind == 'avenue':
        box('Lacquer', t, d, y-.044, w, length, .088, .009)
        box('Softbox', t, d, y-.092, w-.126, length-.12, .014)
        for j in range(8):
            box('Satin', t, d+1.61*(j-3.5), .758, w-.073, .034, .23)
    elif kind == 'case':
        box('Satin', t, d, 1.575, .201, length, 2.921)
        box('Ivory', t, d, .308, w, length, .492, .009)
        for j in range(7):
            z = .563+j*.381
            box('Ivory', t, d, z, w-.033, length, .043)
            box('Cool', t, d, z-.025, w-.177, length-.052, .012)
    elif kind == 'support':
        box('Maple', t, d, .485, w, length, .918, .018)
        box('Lacquer', t, d, y-.042, w+.02, length+.019, .084, .011)
        box('Walnut', t, d-length/2-.003, .084, w-.1, .016, .095)
    else:
        box('Lacquer', t, d, y-.042, w, length, .084, .016)
        # Open frames give a real line of sight under every table.
        for i in [-1, 1]:
            for j in [-1, 1]:
                box('Maple', t+i*(w/2-.067), d+j*(length/2-.068), .39, .121, .122, .738, .008)
                box('Graphite', t+i*(w/2-.067), d+j*(length/2-.068), .034, .103, .105, .016)
            box('Maple', t+i*(w/2-.081), d, y-.117, .074, length-.183, .092)
            box('Maple', t, d+i*(length/2-.078), y-.136, w-.132, .071, .113)
        box('Maple', t, d, y-.155, .105, length-.142, .16)
        box('Aluminium', t, d, y-.004, .047, length-.62, .013, .004)
box('Aluminium', 0, 21.826, 2.271, 10.513, .138, 1.87)
box('Cool', 0, 21.746, 2.27, 10.41, .059, 1.777)
for x in [-4.78, 0, 4.78]:
    for d in [1.76, 5.3, 8.89, 12.48, 16.03, 19.66]:
        shop.lamp(x, d, 3.21, 43, (1, .984, .948))
shop.finish()
