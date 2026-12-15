"""Interpretation of FIELDWORK's original North Williams interiors, in metres.
Furniture positions, joinery, props and art are original approximations.
"""
from math import cos, sin, pi
from random import Random

from workshop import Batch

rng = Random(3761)
room = Batch('Millwork')
ash = Batch('Ash', .57)
metal = Batch('Brass', .29, .46)
china = Batch('Ceramic', .34)
bulbs = Batch('Opal', .21, 0., 2.6)
sets = [room, ash, metal, china, bulbs]
ivory, marble, bone = 0xeaddc5, 0xf9ebd5, 0xd6c0a0
bronze, brass, iron, steel = 0x846547, 0xba905b, 0x35322e, 0xc4c0b6
honey, amber, russet, coffee = 0xbc8b57, 0xcfaa7c, 0x965a32, 0x4b2f25
green, sage, white = 0x556048, 0x7f9074, 0xf1ebe1


def cup(x, d, y, c=white, handle=True):
    china.lathe(c, x, d, y, [(.028, 0), (.037, .012), (.045, .063), (.043, .071), (.039, .072),
                              (.035, .065), (.027, .031)], 12)
    if handle:
        last = (x + .035, d, y + .06)
        for i in range(1, 6):
            a = pi * i / 5
            q = (x + .035 + .026 * sin(a), d, y + .04 + .021 * cos(a))
            china.pipe(c, last, q, .006, 5)
            last = q
        china.barrel(coffee, x, d, y + .058, .034, .005, 12)


def jug(x, d, y):
    china.lathe(0x6f7f75, x, d, y, [(.065, 0), (.094, .091), (.074, .17),
                                     (.033, .21), (.033, .291), (.045, .31)])
    for j in range(7):
        a = j * 2.353
        v = rng.uniform(.46, .72)
        head = (x + cos(a) * .175, d + sin(a) * .153, y + v)
        ash.pipe(green, (x, d, y + .28), head, .003, 4)
        for k in [-1, 1]:
            mid = (x + .12 * cos(a), d + .12 * sin(a), y + .71 * v)
            tip = (mid[0] + k * .105, mid[1] - .035, mid[2] + .069)
            edge = (mid[0] + k * .055, mid[1] - .018, mid[2] + .067)
            ash.polygon(sage if k > 0 else green, mid, tip, edge)
            ash.polygon(green, edge, tip, mid)
        ash.lathe([0xc77c45, 0xe2bc7d, 0x8b4036][j % 3], *head, [(.015, 0), (.039, .02), (.029, .053)], 7)


def pendant(x, d, y, r):
    metal.pipe(bronze, (x, d, y), (x, d, 2.973), .005)
    metal.barrel(brass, x, d, y + r, .039, .078)
    metal.barrel(iron, x, d, 2.955, .056, .025)
    bulbs.lathe(0xffecbe, x, d, y, [(r * cos(i * .297), r * sin(i * .297)) for i in range(-5, 6)], 18)


def picture(x, d, y, w, h, k):
    # Inset framed still lifes, arranged on top of the back counter.
    ash.box(bronze, x, d, y, w, .066, h)
    metal.box(brass, x, d - .035, y, w - .029, .017, h - .029)
    ash.box(0xe6cc9a, x, d - .045, y, w - .056, .013, h - .061)
    ash.box([0x626151, 0x7a5036, 0x706045][k % 3], x, d - .054, y, w * .75, .018, h * .762)
    for j in range(13):
        u, v = rng.uniform(-.195, .195), rng.uniform(-.18, .21)
        p = (x + u * w, d - .071 - .002 * j, y + v * h)
        ash.pipe([0xbda061, sage, green, 0xd59764, 0x4c5846][j % 5], p, (p[0], p[1] + .001, p[2]),
                 rng.uniform(.032, .124) * w, 8)


def shell():
    # Non-overlapping receiver islands only on the room-facing surfaces.
    room.polygon(ivory, (-3.56, 4.894, .171), (3.56, 4.894, .171), (3.56, 4.894, 2.96), (-3.56, 4.894, 2.96))
    room.polygon(0x998675, (-3.56, .067, .174), (3.56, .067, .174), (3.56, 4.894, .174), (-3.56, 4.894, .174))
    room.polygon(0xf1dfc0, (-3.56, 4.894, 2.958), (3.56, 4.894, 2.958), (3.56, .067, 2.958), (-3.56, .067, 2.958))
    for side in [-1, 1]:
        x = side * 3.561
        left, right = (4.894, .067) if side == 1 else (.067, 4.894)
        room.polygon(ivory, (x, left, .174), (x, right, .174), (x, right, 2.96), (x, left, 2.96))
        ash.box(honey, x, 2.421, .258, .056, 4.794, .171)
        ash.box(amber, x, 2.421, 2.844, .112, 4.794, .175)
    for i in range(14):
        ash.box(0x645344, -3.25 + .514 * i, 2.459, .175, .004, 4.755, .002)
    room.box(0xb7906a, 0, 4.56, .654, 6.794, .627, .963)
    room.box(bone, 0, 4.55, 1.168, 6.886, .671, .072)
    for j in range(12):
        x = (j - 5.5) * .554
        ash.box(rng.choice([honey, amber]), x, 4.234, .697, .541, .039, .784)
        metal.box(bronze, x, 4.201, .969, .124, .026, .022)
    for side in [-1, 1]:
        for j in range(2):
            y = 1.78 + .54 * j
            x = 2.13 * side
            room.box(honey, x, 4.693, y, 2.505, .39, .068)
            metal.box(brass, x, 4.491, y, 2.504, .013, .031)
            for k in range(7):
                u = x + (k - 3) * .323
                if (k + j + side) % 3:
                    for i in range(2):
                        cup(u + (i - .5) * .105, 4.634, y + .037, [white, green, coffee][k % 3], False)
                else:
                    china.lathe([bone, green, sage][k % 3], u, 4.68, y + .034, [(.087, 0), (.089, .141),
                                    (.058, .213), (.045, .223), (.052, .244)], 11)
    picture(0, 4.77, 1.973, 1.383, 1.427, 0)
    picture(-1.301, 4.558, 1.452, .368, .481, 1)
    picture(1.51, 4.677, 1.433, .412, .45, 2)
    jug(-2.64, 4.401, 1.206)
    for j in range(6):
        x = 2.002 + j * .173
        ash.box([0x824633, 0xe2ccaa, 0x556953][j % 3], x, 4.432, 1.322, .153, .091, .228)
        ash.box(ivory, x, 4.38, 1.322, .104, .008, .131)
        ash.box(coffee, x, 4.365, 1.358, .062, .011, .01)
        ash.box(0x483a32, x, 4.432, 1.437, .148, .067, .013)


def bar():
    # Softly rounded ash return and a pale stone waterfall slab.
    room.box(0x60402c, -.154, 2.775, .237, 4.656, .668, .157)
    room.box(0x97683e, -.154, 2.775, .722, 4.629, .748, .857)
    room.box(marble, -.154, 2.775, 1.177, 4.64, .855, .071)
    ash.round_box(marble, -.154, 2.775, 1.182, 4.998, .916, .081, .274)
    metal.round_box(brass, -.154, 2.775, 1.132, 4.919, .838, .027, .242)
    for j in range(75):
        x = -.154 + (j - 37) * .058
        c = rng.choice([0xb48454, 0xc6986a, 0xb88e5d, 0xcb996b])
        ash.box(c, x, 2.384, .716, .053, .066, .833)
        ash.box(0x97643b, x + .019, 2.35, .71, .006, .01, .815)
    for s in [-1, 1]:
        x = -.154 + s * 2.17
        for j in range(18):
            a = pi * (j + .5) / 18
            ash.box([honey, amber, 0xbb8859][j % 3], x + s * .218 * sin(a), 2.771 - .397 * cos(a),
                    .714, .067, .064, .835, a * s)
        for k in range(3):
            u = x - s * (.126 + k * .763)
            metal.pipe(bronze, (u, 2.368, .432), (u, 2.146, .432), .018)
    metal.pipe(brass, (-2.257, 2.146, .434), (1.96, 2.146, .434), .021, 14)
    # Subtle mineral seams on the cut face of the stone.
    for n in range(8):
        x = -2.19 + n * .544
        for j in range(5):
            metal.pipe(0xd0bda2, (x + j * .046, 2.316, 1.148 + .011*j),
                       (x + .046 * (j + 1), 2.316, 1.159 + .011*j), .002, 5)
    for x in [-1.984, -.225, 1.525]:
        pendant(x, 2.238, 2.439, .166)


def machine():
    x = -1.191
    metal.round_box(iron, x, 2.772, 1.285, .978, .638, .099, .061)
    china.round_box(0x41504a, x, 2.837, 1.519, .952, .392, .444, .064)
    metal.round_box(brass, x, 2.817, 1.76, 1.017, .521, .073, .069)
    metal.round_box(steel, x, 2.671, 1.644, .914, .364, .167, .042)
    metal.box(0x272724, x, 2.482, 1.639, .841, .016, .091)
    for j in range(29):
        metal.box(steel, x + .031*(j-14), 2.556, 1.34, .014, .148, .014)
    for j in range(-1, 2):
        u = x + j * .268
        metal.barrel(bronze, u, 2.577, 1.529, .066, .087)
        metal.barrel(steel, u, 2.578, 1.49, .06, .029)
        metal.pipe(iron, (u, 2.565, 1.506), (u - .056, 2.39, 1.522), .019)
        for k in [-1, 0, 1]:
            metal.box(brass, u + k * .053, 2.466, 1.641, .033, .018, .023)
        cup(u, 2.547, 1.35)
    for j in range(6):
        cup(x + (j - 2.5) * .149, 2.697, 1.798, white, False)
    for side in [-1, 1]:
        u = x + side * .47
        metal.pipe(steel, (u, 2.668, 1.615), (u + .037 * side, 2.442, 1.374), .012)
        u = x + side * .793
        metal.round_box(iron, u, 2.724, 1.277, .272, .367, .102, .038)
        metal.lathe(iron, u, 2.833, 1.311, [(.109, 0), (.119, .156), (.096, .303), (.112, .35)])
        metal.box(brass, u, 2.757, 1.616, .163, .226, .082)
        china.lathe(coffee, u, 2.826, 1.65, [(.052, 0), (.118, .097), (.128, .247)])
        metal.barrel(iron, u, 2.826, 1.908, .132, .03)
    # Cake case with an open front; its actual glass is added on the web.
    for x in [.667, 1.765]:
        for d in [2.506, 2.97]:
            metal.barrel(brass, x, d, 1.48, .012, .506)
    for height in [1.242, 1.454, 1.731]:
        metal.round_box(brass, 1.214, 2.731, height, 1.123, .493, .022, .025, .004, 2)
        if height > 1.6:
            continue
        for i in range(5):
            x = .825 + .192*i
            china.lathe(white, x, 2.646, height + .015, [(.071, 0), (.085, .008), (.083, .016)])
            for k in range(4):
                a = pi * (.18 + .215*k)
                ash.lathe([0xd8994b, 0xb97536][k % 2], x + .043*cos(a), 2.646 - .029*sin(a),
                          height + .031, [(.02, 0), (.041, .02), (.029, .046), (.014, .057)], 7)
    jug(2.025, 2.665, 1.225)
    for j in range(4):
        china.lathe(white, .081 + j*.127, 2.609, 1.225,
                    [(.036, 0), (.054, .173), (.055, .328), (.06, .337)], 11)


def tables():
    for side in [-1, 1]:
        x = side * 2.343
        metal.lathe(iron, x, .976, .177, [(.257, 0), (.279, .033), (.047, .084), (.042, .696)])
        china.lathe(marble, x, .976, .868, [(.429, 0), (.452, .028), (.444, .061)], 24)
        cup(x + .231, 1., .93)
        cup(x - .196, .93, .93)
        for s in [-1, 1]:
            u = x + .672 * s
            ash.round_box(honey, u, .977, .622, .447, .436, .057, .136)
            for i in [-1, 1]:
                for j in [-1, 1]:
                    ash.pipe(russet, (u+.192*i, .977+.197*j, .172), (u+.157*i, .977+.157*j, .62), .021)
            for j in range(5):
                ash.pipe(honey, (u+s*.172, .977+.087*(j-2), .624),
                         (u+s*.215, .977+.086*(j-2), 1.032), .012)
            ash.box(amber, u+s*.216, .977, 1.021, .073, .421, .062)


def furnish():
    shell()
    bar()
    machine()
    tables()
