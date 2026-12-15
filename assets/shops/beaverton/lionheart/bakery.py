"""Procedural Watson bakery. Run with bpy 4.3. Geometry in millimetres until export."""
from pathlib import Path
from math import pi, sin, cos, sqrt, exp
from random import Random
import json

import bpy
from mathutils import Vector

OUT = Path(__file__).resolve().parent
MENU = json.loads((OUT / 'menu.json').read_text())
TAU = 2 * pi
rng = Random(4590)
rand = rng.uniform


def rgb(hexcode):
    return tuple((x / 255) ** 2.2 for x in bytes.fromhex(hexcode))


def tone(color, value):
    return tuple(min(1., x * max(.05, value)) for x in color)


def mix(a, b, t):
    t = min(1., max(0., t))
    return tuple(x + (y - x) * t for x, y in zip(a, b))


def signed(x, exponent):
    return (1 if x >= 0 else -1) * abs(x) ** exponent


# Each product is one indexed mesh. Share it across the case and table settings.
class Pastry:
    def __init__(self):
        self.points, self.colors, self.faces = [], [], []

    def loft(self, rings):
        prev = None
        for ring in rings:
            indices = []
            for xyz, color in ring:
                indices.append(len(self.points))
                self.points.append(tuple(p * .001 for p in xyz))
                self.colors.append((*color, 1.))
            if prev is not None:
                for i in range(len(indices)):
                    self.faces.append((prev[i-1], prev[i], indices[i], indices[i-1]))
            prev = indices

    def crumb(self, center, radii, color, spin=0, profile=.87, segments=6, lean=0):
        a, b, c = radii
        def vertex(t, h):
            x = a * signed(cos(t), profile) * signed(cos(h), profile)
            y = b * signed(sin(t), profile) * signed(cos(h), profile)
            z = c * signed(sin(h), profile) + lean * x
            return (center[0]+x*cos(spin)-y*sin(spin), center[1]+x*sin(spin)+y*cos(spin),
                    center[2]+z), tone(color, rand(.8, 1.12) * (1 + .26 * sin(h)))
        self.loft([[vertex(i * TAU / segments, h) for i in range(segments)]
                   for h in [-1.566, -.4, .55, 1.566]])

    def thread(self, points, radii, color, n=6):
        def rings():
            for i, p in enumerate(points):
                direction = Vector(points[min(i+1, len(points)-1)]) - Vector(points[max(i-1, 0)])
                side = direction.cross(Vector((0, 0, 1))).normalized()
                up = direction.normalized().cross(side)
                radius = radii[i]
                yield [(Vector(p) + radius * (cos(j*TAU/n)*side + sin(j*TAU/n)*up),
                        tone(color, .92 + .15*cos(j*TAU/n))) for j in range(n)]
        self.loft(rings())

    def object(self, name, mat):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.points, [], self.faces)
        mesh.update()
        pigment = mesh.color_attributes.new(name='Crust', type='BYTE_COLOR', domain='POINT')
        for v, color in zip(pigment.data, self.colors):
            v.color = color
        for poly in mesh.polygons:
            poly.use_smooth = True
        obj = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(obj)
        obj.data.materials.append(mat)
        return obj


honey, toast, flour, fudge = map(rgb, ('ed922e', '7e2a0c', 'ffda89', '371709'))


def croissant(dough):
    # A bent, rolled viennoiserie. Ridges follow the winding of the dough,
    # including its overlapping triangular outer flap. Deep seams expose pale layers.
    def shape(t, a):
        v = abs(t)
        u = max(0, 1-v**1.72)
        center_y = 13 - 39*t*t
        center_z = 8 + 18*u
        k = t*4.1 + .043*sin(4*a+7*t) + .048*sin(a*7-18*t)
        phase = k + (.24 * cos(a) + .14*sin(a)) * (1 if t >= 0 else -1) * min(1, 5*v)
        gap = abs((phase % 1) - .5)
        ridge = 1 - exp(-39*gap*gap)
        fine = sin(phase*TAU*8+sin(7*a+6*t))
        r = (.75 + .25*ridge + .028*fine) * (1+.025*sin(7*a+10*t)+.018*cos(3*a-31*t))
        y = center_y + (9 + 27*u)*r*signed(cos(a), .91)
        z = max(.55, center_z + (8 + 30*u)*r*signed(sin(a), .93))
        x = 83*t + (y-center_y)*.64*t
        top = max(0, sin(a))
        crust = mix(honey, toast, .19 + .61*top + .15*sin(5*a+t*8))
        shade = mix(flour, crust, (gap+.009)*7.48)
        return (x, y, z), tone(shade, (1+.27*fine)*rand(.53, .98)*min(1, .48 + z*.045))
    def rings():
        for i in range(161):
            t = i/80 - 1
            yield [shape(t, j*TAU/32) for j in range(32)]
    dough.loft(rings())
    for side in (-1, 1):
        dough.crumb((side*82, -26, 8), (5, 9.5, 8), flour, .15*side, .87, 10)
        dough.crumb((side*84, -28, 7), (6, 6, 6), fudge, .3*side, .6, 9)
        for i in range(4):
            pts = [shape(side*(.085+.22*i+.007*j/18), .08+j*.145)[0] for j in range(21)]
            dough.thread(pts, [rand(.46, .82) for _ in pts], rgb('edaf4f'), 5)
    # A fine zig-zag ribbon of bittersweet chocolate across the crown.
    for i in range(10):
        cx = (i-4.5)*.128 + .017*sin(5*i)
        pts = []
        for j in range(23):
            a = .53+j*.101 + .06*sin(i)
            t = cx+.078*cos(a)+.018*sin(i*9+a*2)
            (x, y, z), _ = shape(t, a)
            pts.append((x, y, z+.63))
        dough.thread(pts, [rand(1.03, 1.79)*min(1, .35+.43*min(j,22-j))
                           for j in range(23)], fudge)
    for i in range(89):
        (x, y, z), color = shape(rand(-.94,.94), rand(.16, 3.1))
        dough.crumb((x,y,z), (rand(.75, 2.7), rand(.7, 1.4), .63),
                    mix(color, flour, rand(.07, .41)), rand(0, 3), .62, 4, rand(-.4,.4))


def muffin(dough):
    # Folded brown paper, a baked spice dome, pepitas and toasted streusel.
    paper = rgb('754328')
    def fold(i, k):
        a = TAU*i/80
        r = [1, 31, 32, 39, 40, 38][k] + (i % 2)*1.7
        z = [0, .3, 2, 39, 48+cos(4*a)*2.4, 47][k]
        return (r*cos(a), r*sin(a), z), tone(paper, (.52 + (i%2)*.77)*(.63+.01*z))
    dough.loft([[fold(i, k) for i in range(80)] for k in range(6)])
    def top(u,a):
        r = 48*u
        x, y = r*cos(a), r*sin(a)
        fissure = abs(sin(3*a+u*4+sin(a*4+u*7)*.55))
        crack = max(0, 1 - 6*fissure)
        z = 82 - 26 * u**2 + 2.4*sin(x/6+y/8) + 1.4*sin(y/3-x/8) - 3*crack*u
        tint = mix(rgb('9b4211'), rgb('f8ab49'), .07 + .76*crack + .21*sin(5*a+9*u))
        return (x, y, z), tint
    def rings():
        for r,z in [(1,9), (31,10), (39,45), (48,50)]:
            yield [((r*cos(a),r*sin(a),z),tone(toast,.76)) for a in (TAU*i/64 for i in range(64))]
        for j in range(21):
            ring = []
            for i in range(64):
                a = TAU*i/64
                (x,y,z), color = top(1-j/20,a)
                ring.append(((x+rand(-1,1)*(j!=20), y+rand(-1,1)*(j!=20), z+rand(-1.35,1.35)*(j!=20)), tone(color,rand(.48,1.06))))
            yield ring
    dough.loft(rings())
    for j in range(99):
        u, a = sqrt(rand(.001,.94)), rand(0,TAU)
        point, col = top(u,a)
        if j < 17:
            point = (*point[:2], point[2]+2)
            dough.crumb(point, (6.5, 3.25, 1.68), rng.choice([rgb('8c8a3d'), rgb('626127')]), a+1.57, .92, 8)
        else:
            r = rand(1.25,3.85)
            dough.crumb(point, (r, r*.82, r*.86), mix(col, honey, rand(.15,.86)), a, .55, 5)


def cookie(dough):
    base = rgb('ce7d31')
    def crumb(x,y):
        r = min(1, sqrt(x*x+y*y)/62)
        z = 23-9*r*r+1.1*cos(x*.37+y*.27)+.96*sin(y*.42+x*.15)+1.15*cos(x*.16-y*.21)
        return z, tone(mix(base,toast,.69*r**5),.86+.19*sin(x*.22+y*.14))
    def rings():
        for r,z in [(1,.1),(49,.2),(57,1),(61,3),(62,8),(61,12)]+[(59-2*i,None) for i in range(30)]:
            ring = []
            for j in range(72):
                a = TAU*j/72
                u = r*(1+.021*sin(5*a)+.025*cos(7*a)+.018*sin(15*a)) + rand(-.89,.89) * min(1,r/3)
                x, y = u*cos(a), u*sin(a)
                h, col = crumb(x,y)
                ring.append(((x,y,z if z else h+rand(-1.99,1.99)*min(1,r/4)),tone(col,rand(.54,1.14))))
            yield ring
        yield [((0,0,crumb(0,0)[0]),base) for _ in range(72)]
    dough.loft(rings())
    chips = []
    for j in range(128):
        a, r = rand(0,TAU), 57*sqrt(rand(.02,1.))
        x,y = r*cos(a),r*sin(a)
        h,col = crumb(x,y)
        if j < 46:
            if any((x-u)**2+(y-v)**2<124 for u,v in chips):
                continue
            chips.append((x,y))
            s = rand(3.5, 9.8)
            h -= rand(.93, 2.76)
            dough.crumb((x,y,h), (s*1.26,s*.81,3.7), mix(col,toast,.96), a, .65, 7)
            dough.crumb((x,y,h), (s,s*rand(.45,.94),rand(4.3,6.4)), tone(fudge,rand(.51,1.18)), a, .49, 7, rand(-.32,.36))
        elif j < 79:
            dough.crumb((x,y,h+1.6), (1.76,.96,1.35), rgb('fff4dc'), a, .48, 4)
        else:
            dough.crumb((x,y,h), (2.27,1.84,1.73), mix(col,flour,.091), a, .7, 5)


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mat = bpy.data.materials.new('Baked crust')
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    shader = nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value = .47
    colors = nodes.new('ShaderNodeVertexColor')
    colors.layer_name = 'Crust'
    links.new(colors.outputs['Color'], shader.inputs['Base Color'])
    result = {}
    for product, form in zip(MENU['pastries'], (croissant, muffin, cookie)):
        d = Pastry()
        form(d)
        obj = d.object(product['id'], mat)
        result[obj.name] = obj
    return result


if __name__ == '__main__':
    build()
    bpy.ops.export_scene.gltf(filepath=str(OUT/'bakery.glb'), export_format='GLB',
                              export_yup=True, export_animations=False,
                              export_vertex_color='MATERIAL', export_texcoords=False)
