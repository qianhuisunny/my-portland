"""Small-shop Cycles kit. One unit is one metre. Positive Y is shop depth.

Run a shop's build.py from the repository root with Blender 4.3's bpy.
The source plan and fixtures are shared with rooms.js. Fine stock, glass,
screen artwork and relief letters are added by the real-time renderer.
"""
import json
import math
from pathlib import Path

import bpy
import numpy as np
from PIL import Image, ImageFilter

FACES = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4),
         (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]


class Shop:
    def __init__(self, script):
        self.out = Path(script).resolve().parent
        self.plan = json.loads((self.out / 'floor.json').read_text())
        for directory in ('lightmaps', 'textures', 'references'):
            (self.out / directory).mkdir(exist_ok=True)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        sc = self.scene = bpy.context.scene
        sc.render.engine = 'CYCLES'
        sc.cycles.samples = 12
        sc.cycles.max_bounces = 4
        sc.view_settings.view_transform = 'Standard'
        sc.render.image_settings.file_format = 'PNG'
        sc.render.image_settings.color_mode = 'RGB'
        sc.render.resolution_x, sc.render.resolution_y = 960, 540
        sc.render.resolution_percentage = 100
        sc.render.threads_mode, sc.render.threads = 'FIXED', 2
        self.materials = {}
        self.meshes = {}
        self.panels = []
        self.uv_size = 768
        self.height = self.plan['height']
        self.sections = self.plan['sections']
        self.depth = self.sections[-1][0]
        self.fixtures = self.plan['fixtures']
        self.material('Aluminium', 0xbabdc1, .33, .31)
        self.material('Graphite', 0x292a2c, .32, .22)
        self.material('Ivory', 0xf8f4ec, .42)
        self.material('Softbox', 0xfff5e3, .29, glow=1.54)
        self.material('Cool', 0xf8faff, .41, glow=1.26)
        self.material('Brass', 0xd9b888, .3, .38)
        self.material('Walnut', 0x70432e, .45)
        self.material('Maple', 0xd6aa75, .38)
        self.material('Stone', 0xdad7d3, .43)
        self.material('Backdrop', 0xe9e7e3, .53)

    def material(self, name, color, roughness=.43, metal=0, glow=0):
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        shader = mat.node_tree.nodes.get('Principled BSDF')
        rgb = tuple(((color >> n & 255) / 255) ** 2.2 for n in (16, 8, 0))
        shader.inputs['Base Color'].default_value = (*rgb, 1)
        shader.inputs['Roughness'].default_value = roughness
        shader.inputs['Metallic'].default_value = metal
        if glow:
            shader.inputs['Emission Color'].default_value = (*rgb, 1)
            shader.inputs['Emission Strength'].default_value = glow
        self.materials[name] = mat

    def floor_finish(self, kind):
        """Tileable, metre-scaled material. No photography or online textures."""
        rng = np.random.default_rng(self.plan['id'])
        size = 512
        y, x = (np.arange(size) + .5)[:, None] / size, (np.arange(size) + .5)[None, :] / size
        tau = 2 * np.pi
        fine = rng.standard_normal((size, size))
        # Integer-frequency waves keep the texture continuous at every repeat.
        def noise(bands):
            layer = np.zeros_like(fine)
            for _ in range(16):
                a, b = rng.integers(-bands, bands+1, size=2)
                layer += np.sin(tau * (x*a + y*b + rng.random()))
            return layer / 3
        slow = noise(3)
        speck = noise(17)
        if kind == 'boards':
            width = 12
            row = np.floor(x*width).astype(int)
            offset = (y*2+row*.411) % 1
            joint = ((x*width % 1 < .024) | (offset < .004))
            lumber = rng.uniform(.76, 1.15, (width, 2))
            gain = lumber[row, (y*2 + row*.411).astype(int) % 2]
            grain = np.sin(tau * (x*93 + .38*slow + .36*speck))
            base = np.array([148, 109, 79])
            value = gain + .022*slow + .022*speck + .042*fine + .03*grain - .19*joint
            self.period = 2.88
        else:
            base = np.array({'limestone': [204, 202, 201], 'marble': [218, 211, 198],
                             'slate': [164, 156, 146]}[kind])
            tiles = rng.uniform(.94, 1.035, (4, 4))
            gain = tiles[(x*4).astype(int), (y*4).astype(int)]
            joint = (np.minimum(x*4 % 1, y*4 % 1) < .007)
            vein = np.exp(-np.abs(np.sin(tau*(3*x+2*y+.145*slow+.019*speck)))*12)
            amount = .115 if kind == 'marble' else .012
            value = gain + .011*slow+.009*speck+.013*fine - vein*amount - .175*joint
            self.period = 2.44
        pixels = np.clip(np.rint(base * value[:, :, None]), 0, 255).astype('uint8')
        path = self.out / 'textures' / 'surface.png'
        Image.fromarray(pixels).save(path, optimize=True)
        self.material('Paving', 0xffffff, .32)
        mat = self.materials['Paving']
        # UV0 carries repeating finish. The UV1 target is bound only for baking.
        tex = mat.node_tree.nodes.new('ShaderNodeTexImage')
        tex.image = bpy.data.images.load(str(path))
        tex.image.pack()
        mat.node_tree.links.new(tex.outputs['Color'], mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])

    def box(self, material, x, d, z, w, length, h, bevel=0):
        assert min(w, h, length) > 0, material
        v, f, colors = self.meshes.setdefault(bevel, ([], [], []))
        i = len(v)
        for dz in (-1, 1):
            for dx, dy in [(-1, -1), (1, -1), (1, 1), (-1, 1)]:
                v.append((x+dx*w/2, d+dy*length/2, z+dz*h/2))
        for face in FACES:
            f.append(tuple(i+j for j in face))
            colors.append(material)

    def mesh(self, name, vertices, faces, colors):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(vertices, [], faces)
        mesh.update()
        obj = bpy.data.objects.new(name, mesh)
        self.scene.collection.objects.link(obj)
        names = list(dict.fromkeys(colors))
        for color in names:
            mesh.materials.append(self.materials[color])
        for i, color in enumerate(colors):
            mesh.polygons[i].material_index = names.index(color)
        return obj

    def shell(self, finish, ceiling='Ivory', wall='Backdrop', open_side=0):
        """Use disjoint rectangular floor and wall quads around window returns."""
        self.floor_finish(finish)
        start, height = 0, self.height
        prev = None
        for end, l, r in self.sections:
            h, w, d = height, r-l, end-start
            self.box(ceiling, (l+r)/2, (start+end)/2, h+.064, w, d, .128)
            self.panels.append(('Paving', [(l,start,.026),(r,start,.026),(r,end,.026),(l,end,.026)]))
            if end > open_side:
                a = max(open_side, start)
                self.panels.append((wall, [(l,a,.025),(l,end,.025),(l,end,h),(l,a,h)]))
            self.panels.append((wall, [(r,end,.025),(r,start,.025),(r,start,h),(r,end,h)]))
            if prev:
                for now, old in zip((l, r), prev):
                    if abs(now-old) > .01:
                        self.box(wall, (old+now)/2, start, h/2, abs(now-old)+.02, .088, h)
            start, prev = end, (l, r)
        self.panels.append((wall, [(l,end,.025),(r,end,.025),(r,end,h),(l,end,h)]))

    def lamp(self, x, d, size=2.3, power=114, color=(1, .91, .79), z=None):
        data = bpy.data.lights.new('Bounce source', type='AREA')
        data.energy, data.shape, data.size, data.color = power, 'SQUARE', size, color
        obj = bpy.data.objects.new('Diffuse source', data)
        self.scene.collection.objects.link(obj)
        obj.location = (x, d, self.height-.19 if z is None else z)

    def receiver(self):
        # First-fit decreasing by height, adjusting pixels per metre until all
        # quads fit, leaving at least 6 px of gutter on each side.
        dims = [(math.dist(v[0],v[1]),math.dist(v[1],v[2])) for _,v in self.panels]
        order = sorted(range(len(dims)), key=lambda i: -min(dims[i]))
        size, gap = self.uv_size, 6
        for ppm in range(44, 4, -1):
            x = y = row = gap
            islands = {}
            for i in order:
                w, h = dims[i]
                a, b = math.ceil(max(w,h)*ppm), math.ceil(min(w,h)*ppm)
                if x + a > size-gap:
                    y += row+gap*2
                    x, row = gap, 0
                if y+b > size-gap or x+a > size-gap:
                    break
                layout = [(0,0),(a,0),(a,b),(0,b)] if w>=h else [(a,0),(a,b),(0,b),(0,0)]
                islands[i] = [((x+u)/size,(y+v)/size) for u,v in layout]
                row = max(b,row)
                x += a+gap*2
            if len(islands) == len(dims):
                break
        assert len(islands) == len(dims)
        print('Bake sampling', ppm, 'px/m;', len(islands), 'UV islands')
        obj = self.mesh('Receiver',[p for _,v in self.panels for p in v],
                        [list(range(i*4, i*4+4)) for i in range(len(dims))],
                        [m for m,_ in self.panels])
        mesh = obj.data
        for name in ['Surface', 'Bounce']:
            layer = mesh.uv_layers.new(name=name)
            for i, (_, v) in enumerate(self.panels):
                coords = islands[i] if name=='Bounce' else [(x/self.period,d/self.period) for x,d,_ in v]
                for j, uv in enumerate(coords):
                    layer.data[i*4+j].uv = uv
        mesh.uv_layers.active_index = 1
        mesh.uv_layers[0].active_render = True
        return obj

    def export(self, name, receiver=None):
        bpy.ops.object.select_all(action='DESELECT')
        for radius, buffers in self.meshes.items():
            obj = self.mesh(name.title(), *buffers)
            obj.select_set(True)
            bpy.context.view_layer.objects.active = obj
            if radius:
                bevel = obj.modifiers.new('Softened arris', 'BEVEL')
                bevel.width, bevel.segments = radius, 3
                bevel.harden_normals = True
                bpy.ops.object.modifier_apply(modifier=bevel.name)
        if receiver:
            receiver.select_set(True)
        # Keep the floor finish separate so the WebGL loader can tile UV0,
        # adjust anisotropy and release it along with this shop's light map.
        bpy.ops.export_scene.gltf(filepath=str(self.out / (name+'.glb')), use_selection=True,
                                  export_yup=True, export_texcoords=True, export_materials='EXPORT',
                                  export_image_format='NONE', export_cameras=False, export_lights=False)
        self.meshes.clear()

    def contacts(self, obj, surface):
        """Pack short-range Cycles occlusion in alpha, using the same islands.

        An explicit radius matters indoors. AO against the entire building
        would darken the whole floor. Only nearby fixtures should shade it.
        """
        size = self.uv_size
        target = bpy.data.images.new('Contact', width=size, height=size, float_buffer=True)
        old = []
        for mat in obj.data.materials:
            tree = mat.node_tree
            output = tree.nodes.get('Material Output').inputs['Surface']
            prev = output.links[0].from_socket
            emit = tree.nodes.new('ShaderNodeEmission')
            occ = tree.nodes.new('ShaderNodeAmbientOcclusion')
            occ.inputs['Distance'].default_value = 1.52
            occ.samples = 12
            tree.links.new(occ.outputs['AO'], emit.inputs['Color'])
            tree.links.new(emit.outputs[0], output)
            image_node = tree.nodes.new('ShaderNodeTexImage')
            image_node.image = target
            tree.nodes.active = image_node
            old.append((tree, output, prev, emit, occ, image_node))
        self.scene.cycles.samples = 6
        bpy.ops.object.bake(type='EMIT', uv_layer='Bounce')
        for tree, output, prev, emit, occ, node in old:
            tree.links.new(prev, output)
            for item in (emit, occ, node):
                tree.nodes.remove(item)
        buf = np.empty(size * size * 4, dtype=np.float32)
        target.pixels.foreach_get(buf)
        ao = buf.reshape((size, size, 4))[::-1,:,0]
        alpha = Image.fromarray(np.clip(ao*255+.5, 0, 255).astype('uint8'))
        alpha = alpha.filter(ImageFilter.GaussianBlur(radius=.77))
        with Image.open(surface) as image:
            rgb = image.convert('RGB')
        rgb.putalpha(alpha)
        rgb.save(surface, optimize=True)
        print('Linear contact opacity range:', alpha.getextrema())
        target.pack()

    def finish(self):
        sc = self.scene
        obj = self.receiver()
        self.export('interior', obj)
        x, d, aim, height, fov = self.plan['cam']
        bpy.ops.object.camera_add(location=(x,d,height), rotation=(math.pi/2,0,math.atan2(x-aim,abs(d))))
        sc.camera = bpy.context.object
        sc.camera.data.sensor_fit = 'VERTICAL'
        sc.camera.data.lens = sc.camera.data.sensor_height / (2*math.tan(math.radians(fov/2)))
        sc.render.filepath = str(self.out/'references'/'cycles.png')
        bpy.ops.render.render(write_still=True)
        bpy.ops.object.select_all(action='DESELECT')
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        image = bpy.data.images.new('Bounce atlas', width=self.uv_size, height=self.uv_size, float_buffer=True)
        for mat in obj.data.materials:
            nodes = mat.node_tree.nodes
            target = nodes.new('ShaderNodeTexImage')
            target.image = image
            nodes.active = target
        sc.render.bake.margin = 4
        sc.cycles.samples = 24
        bpy.ops.object.bake(type='DIFFUSE', pass_filter={'INDIRECT'}, uv_layer='Bounce')
        path = self.out/'lightmaps'/'bounce.png'
        image.save_render(str(path), scene=sc)
        image.pack()
        self.contacts(obj, path)
        sc.cycles.samples = 12
        sc.render.filepath = '//references/cycles.png'
        bpy.ops.wm.save_as_mainfile(filepath=str(self.out / 'source.blend'), compress=True)
