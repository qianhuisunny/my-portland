"""Small local fixture workshop. Blender coordinates are right, into shop, up."""
import math
import bpy
from mathutils import Vector


def linear(color):
    def convert(i):
        v = i / 255
        return v / 12.92 if v < .04045 else ((v + .055) / 1.055) ** 2.4
    return tuple(convert((color >> shift) & 255) for shift in (16, 8, 0)) + (1.,)


def uv_rectangles(faces, size):
    """Shelf-pack the receiver quads in their own UV set with 3 px gutters."""
    tiles = []
    for index, face in enumerate(faces):
        a, b, c, d = face
        w = max(math.dist(a, b), math.dist(c, d))
        h = max(math.dist(a, d), math.dist(b, c))
        tiles.append((max(h, w), min(h, w), h > w, index))
    tiles.sort(reverse=True)
    for resolution in range(112, 17, -2):
        x = y = shelf = 0
        result = {}
        for w, h, turn, index in tiles:
            a, b = max(3, math.ceil(w * resolution)), max(3, math.ceil(h * resolution))
            if a + 6 > size:
                break
            if x + a + 6 > size:
                x, y, shelf = 0, y + shelf, 0
            if y + b + 6 > size:
                break
            u, v, r, t = [(p + 3.5) / size for p in (x, y, x + a - 1, y + b - 1)]
            quad = [(u, v), (r, v), (r, t), (u, t)]
            result[index] = quad[1:] + quad[:1] if turn else quad
            x += a + 6
            shelf = max(shelf, b + 6)
        if len(result) == len(faces):
            print('UV islands', len(result), 'px/m', resolution)
            return result
    raise ValueError('Lightmap full')


class Batch:
    def __init__(self, name, roughness=.58, metal=0., glow=0.):
        self.name = name
        self.rough, self.metal, self.glow = roughness, metal, glow
        self.polygons = []
        self.colors = []

    def polygon(self, c, *points):
        self.polygons.append(points)
        self.colors.append(linear(c))

    def box(self, c, x, d, y, width, depth, height, radians=0.):
        u, v = math.cos(radians), math.sin(radians)

        def ring(h):
            return [(x + a * width * u / 2 - b * depth * v / 2,
                     d + a * width * v / 2 + b * depth * u / 2, y + h)
                    for a, b in [(-1, -1), (1, -1), (1, 1), (-1, 1)]]
        bottom, top = ring(-height / 2), ring(height / 2)
        self.polygon(c, *top)
        self.polygon(c, *reversed(bottom))
        self.band(c, bottom, top)

    def band(self, c, a, b):
        for i in range(len(a)):
            self.polygon(c, a[i-1], a[i], b[i], b[i-1])

    def lathe(self, c, x, d, y, profile, sides=16, caps=True):
        def row(radius, z):
            return [(x + radius * math.cos(math.tau * i / sides),
                     d + radius * math.sin(math.tau * i / sides), y + z)
                    for i in range(sides)]
        start = row(*profile[0])
        if caps:
            self.polygon(c, *reversed(start))
        for r, h in profile[1:]:
            end = row(r, h)
            self.band(c, start, end)
            start = end
        if caps:
            self.polygon(c, *start)

    def barrel(self, c, x, d, y, radius, height, sides=12):
        self.lathe(c, x, d, y, [(radius, -height / 2), (radius, height / 2)], sides)

    def pipe(self, c, p, q, r, sides=9):
        n = (Vector(q) - Vector(p)).normalized()
        u = n.orthogonal().normalized()
        v = n.cross(u)
        radial = [r * (math.cos(i * math.tau / sides) * u + math.sin(i * math.tau / sides) * v)
                  for i in range(sides)]
        start = [tuple(Vector(p) + a) for a in radial]
        end = [tuple(Vector(q) + a) for a in radial]
        self.band(c, start, end)
        self.polygon(c, *end)
        self.polygon(c, *reversed(start))

    def round_box(self, c, x, d, y, width, depth, height, radius, bevel=.006, n=4):
        def ring(z, offset):
            points = []
            for j, (u, v) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)]):
                for i in range(n + 1):
                    a = (j + i / n) * math.pi / 2
                    points.append((x + u * (width / 2 - radius) + math.cos(a) * (radius - offset),
                                   d + v * (depth / 2 - radius) + math.sin(a) * (radius - offset), y + z))
            return points
        first = ring(-height / 2, bevel)
        self.polygon(c, *reversed(first))
        for h, offset in [(-height / 2 + bevel, 0), (height / 2 - bevel, 0), (height / 2, bevel)]:
            last = ring(h, offset)
            self.band(c, first, last)
            first = last
        self.polygon(c, *first)

    def mesh(self, size=0):
        vertices, faces, rgb = [], [], []
        for points, col in zip(self.polygons, self.colors):
            begin = len(vertices)
            faces.append(list(range(begin, begin + len(points))))
            vertices.extend(points)
            rgb.extend([col] * len(points))
        data = bpy.data.meshes.new(self.name)
        data.from_pydata(vertices, [], faces)
        data.update()
        obj = bpy.data.objects.new(self.name, data)
        bpy.context.scene.collection.objects.link(obj)
        colors = data.color_attributes.new(name='Color', type='FLOAT_COLOR', domain='POINT')
        colors.data.foreach_set('color', [v for item in rgb for v in item])
        data.color_attributes.active_color = colors
        if size:
            sheets = uv_rectangles(self.polygons, size)
            data.uv_layers.new(name='Surface')
            data.uv_layers.new(name='Light')
            for poly in data.polygons:
                for j, loop in enumerate(poly.loop_indices):
                    data.uv_layers[0].data[loop].uv = [(0, 0), (1, 0), (1, 1), (0, 1)][j]
                    data.uv_layers[1].data[loop].uv = sheets[poly.index][j]
            data.uv_layers.active_index = 1
            data.uv_layers[1].active_render = True
        mat = bpy.data.materials.new(self.name)
        mat.use_nodes = True
        nodes = mat.node_tree.nodes
        bsdf = nodes['Principled BSDF']
        bsdf.inputs['Roughness'].default_value = self.rough
        bsdf.inputs['Metallic'].default_value = self.metal
        vertex = nodes.new('ShaderNodeVertexColor')
        vertex.layer_name = 'Color'
        vertex.location = (-520, 310)
        mat.node_tree.links.new(vertex.outputs['Color'], bsdf.inputs['Base Color'])
        if self.glow:
            bsdf.inputs['Emission Color'].default_value = (1., .69, .35, 1.)
            bsdf.inputs['Emission Strength'].default_value = self.glow
        data.materials.append(mat)
        return obj
