"""Render the in-game menu at the same scale as the served items. Requires bpy 4.3."""
from pathlib import Path
import os
from math import pi, sin, cos, sqrt
import sys
import bpy
from mathutils import Vector
import numpy as np

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from bakery import build, MENU, rgb
OUT = HERE / 'cards'
OUT.mkdir(exist_ok=True)
PREVIEW = int(os.getenv('PREVIEW', 0))


def aim(obj, point):
    obj.rotation_euler = (Vector(point)-obj.location).to_track_quat('-Z','Y').to_euler()


def studio():
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples = 8 if PREVIEW else 40
    s.cycles.max_bounces = 8
    s.cycles.use_denoising = True
    s.cycles.sample_clamp_indirect = 4.
    s.render.threads_mode, s.render.threads = 'FIXED', 5
    s.render.film_transparent = True
    s.render.image_settings.file_format = 'PNG' if PREVIEW else 'WEBP'
    s.render.image_settings.color_mode = 'RGBA'
    s.render.image_settings.quality = 92
    s.render.resolution_percentage = 100
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = 'AgX - Medium High Contrast'
    s.world = bpy.data.worlds.new('Window fill')
    s.world.color = (.47,.52,.59)
    bpy.ops.object.camera_add()
    s.camera = bpy.context.object
    s.camera.data.type = 'ORTHO'
    for direction, power, width, height, color in [
        ((-.31,-.28,.42), 6.2,.32,.4,(1,.89,.76)),
        ((.21,.27,.27), 5.8,.17,.43,(1,.93,.79)),
        ((.37,-.34,.21), 2.1,.18,.49,(.78,.9,1)),
        ((-.32,.18,.12), 1.1,.11,.36,(1,.98,.91))]:
        bpy.ops.object.light_add(type='AREA', location=direction)
        light = bpy.context.object
        aim(light, (0,0,.05))
        light.data.shape = 'RECTANGLE'
        light.data.size, light.data.size_y = width,height
        light.data.energy, light.data.color = power,color
    return s


def shoot(s, name, width, height, tilt, resolution):
    s.camera.location = (.23,-.86,tilt)
    s.camera.data.ortho_scale = width
    aim(s.camera, (0,0,height))
    s.render.resolution_x = s.render.resolution_y = resolution
    target = HERE.parents[1]/'references' if PREVIEW else OUT
    s.render.filepath = str(target/(name+('.png' if PREVIEW else '.webp')))
    bpy.ops.render.render(write_still=True)


def bakery():
    items = build()
    s = studio()
    # Micro-roughness makes the porous crumb distinct from the ceramic cups.
    mat = list(items.values())[0].data.materials[0]
    nodes,links = mat.node_tree.nodes,mat.node_tree.links
    noise = nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = 91
    noise.inputs['Detail'].default_value = 3
    bump = nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = .59
    bump.inputs['Distance'].default_value = .0019
    links.new(noise.outputs['Fac'],bump.inputs['Height'])
    links.new(bump.outputs['Normal'],nodes.get('Principled BSDF').inputs['Normal'])
    ramp = nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = .26
    ramp.color_ramp.elements[0].color = (.16,.08,.05,1)
    ramp.color_ramp.elements[1].position = .66
    mix = nodes.new('ShaderNodeMixRGB')
    mix.blend_type = 'MULTIPLY'
    mix.inputs['Fac'].default_value = .81
    shader = nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value = .59
    links.new(noise.outputs['Fac'],ramp.inputs[0])
    links.new(shader.inputs['Base Color'].links[0].from_socket,mix.inputs[1])
    links.new(ramp.outputs[0],mix.inputs[2])
    links.new(mix.outputs[0],shader.inputs['Base Color'])
    for name, (size, h, tilt) in zip(items, [(.204,.022,.59),(.134,.036,.52),(.152,.01,.99)]):
        for n, obj in items.items():
            obj.hide_render = n != name
        shoot(s, name, size, h, tilt, 384)

# Procedural crema for both Cycles and the real-time liquid surface. All six
# hot drinks share a single texture. Rows are indexed from the bottom.
def crema(drink, size):
    seed = np.random.default_rng(101+len(drink['id']))
    y,x = np.mgrid[-1:1:complex(size),-1:1:complex(size)]
    radius = np.hypot(x,y)
    a = np.arctan2(y, x)
    r = radius + .008*np.sin(a*9) + .009*np.sin(a*23)
    silk = np.sin(43*r+9*np.cos(3*a+4*r)+.7*np.sin(33*x))
    col = np.zeros((size,size,3)) + rgb(drink['color'][1:])
    white = np.array(rgb('fff1cd'))
    cocoa = np.array(rgb('512311'))
    def wash(color, alpha):
        alpha = np.clip(alpha, 0, 1)[...,None]
        col[:] = col * (1-alpha) + np.array(color)*alpha
    def band(d, w):
        return np.clip((w-abs(d))*size*.7+.5,0,1)
    kind = drink['id']
    wash(rgb('ffc17b'), (.027+.025*silk) * (.15+.86*r))
    if kind == 'americano':
        wash(rgb('32140b'), (1-r)*1.36+.4)
    elif kind == 'espresso':
        wash(rgb('c77c36'), .26+silk*.069+.14*np.cos(6*x-9*y))
        wash(cocoa, np.exp(-((r-.68)*7)**2)*.33)
    else:
        # A stream of steamed milk drags the lobes through a central spine.
        u,v = x+.018*np.sin(5*y)+.006*np.cos(11*y), y-.025*sin(.51)
        u += .007*np.sin(19*v)
        v += .008*np.cos(14*u)
        if kind in ['latte', 'cortado']:
            def heart(dx, dy, w, h, tint):
                hx = (u-dx)/w
                hy = (v-dy)/h - .74*np.abs(hx)**.61
                wash(tint, (1-hx**2-hy**2)*70)
            if kind == 'latte':
                for i in range(8):
                    f = .70-.048*i
                    p = (v+.66-.134*i)-.56*abs(u)**.64+.31*abs(u)**2
                    curved = ((abs(u)-f*.49)/(f*.52))**2+(p/(.075-i*.0023))**2
                    wash(white*(.87+.016*i), (1-curved)*24)
                    wash(rgb('d59054'),band(curved-1.65,.16)*.6)
                heart(0,.525,.217,.174,white)
            else:
                for i in range(5):
                    heart(0,-.07+i*.027,.71-.108*i,.62-.097*i,white if i%2==0 else rgb('b9612a'))
            wash(white, band(u, .029+.024*v)*np.clip((v+.81)*90,0,1)*np.clip((.64-v)*90,0,1))
        elif kind == 'cappuccino':
            wash(white, (.847-r)*86)
            wash(rgb('e5bd86'), .55*band(radius-.77,.007))
            hx, hy = u/.46, (v+.071)/.4-.74*abs(u/.46)**.61
            wash(rgb('612910'), (1-hx*hx-hy*hy+seed.normal(0,.09,x.shape))*19)
            wash(white, seed.uniform(0,1,x.shape)**7 * (radius<.8))
        elif kind == 'mocha':
            wash(white, (.79-r)*43)
            lines = x + .08*np.cos(14*y) + .032*np.cos(28*y)
            mask = np.clip((.79-r)*64,0,1)
            wash(cocoa,band(np.cos(lines*21),.43)*mask)
            wash(cocoa,band(np.sin(14*y),.115)*mask)
            wash(white,band(np.sin(14*y+.23),.12)*mask*.83)
    black = kind in ['espresso','americano']
    wash(rgb('e2a357'), np.exp(-((r-.92)/(.065 if black else .032))**2)*.8)
    wash(cocoa, np.maximum(0,(radius-.957)*14))
    # Tiny glossy bubbles collect against the porcelain.
    for i in range(690):
        a = seed.uniform(0,2*pi)
        rr = seed.uniform(.84,.975) if i%3 else sqrt(seed.random())*.97
        px, py = round((rr*cos(a)+1)*size/2), round((rr*sin(a)+1)*size/2)
        k = seed.choice([1,1,1,2,2,3,4])
        crop = col[py-k:py+k+1,px-k:px+k+1]
        gy,gx = np.mgrid[-k:k+1,-k:k+1]
        if crop.shape[:2] != gx.shape:
            continue
        crop[(gx*gx+gy*gy)<=k*k] *= seed.uniform(.28,.96)
        crop[k+k//2,k-k//2] += .24
    return (col * seed.normal(1,.073,(size,size,1))).clip(0,1)


def atlas(s):
    size = 384
    hot = [item for item in MENU['drinks'] if not item.get('iced')]
    image = bpy.data.images.new('Espresso', width=3*size, height=2*size, float_buffer=True)
    data = np.ones((2*size,3*size,4),np.float32)
    for i, item in enumerate(hot):
        a,b = (i%3)*size,(i//3)*size
        data[b:b+size,a:a+size,:3] = crema(item, size)
    image.pixels.foreach_set(data.ravel())
    s.view_settings.view_transform = 'Standard'
    s.view_settings.look = 'None'
    if not PREVIEW:
        dest = HERE / 'textures'
        dest.mkdir(exist_ok=True)
        image.save_render(str(dest/'crema.webp'),scene=s)
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = 'AgX - Medium High Contrast'
    return image

def glaze(name, color, roughness=.24, glass=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*rgb(color.strip('#')),1)
    shader.inputs['Roughness'].default_value = roughness
    shader.inputs['Transmission Weight'].default_value = glass
    shader.inputs['IOR'].default_value = 1.43 if glass else 1.48
    return mat


def wheel(name, points, mat, smooth=True):
    n = 128
    pts, quads = [], []
    for i, (r,h) in enumerate(points):
        for j in range(n):
            a = 2*pi*j/n
            pts.append((r*cos(a),r*sin(a),h))
            if i:
                k, l = n*i+j,n*i+(j+1)%n
                quads.append((k-n,l-n,l,k))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(pts, [], quads)
    item = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(item)
    item.data.materials.append(mat)
    for face in item.data.polygons:
        face.use_smooth = smooth
    return item


def ring(radius, width, z, mat):
    bpy.ops.mesh.primitive_torus_add(major_radius=radius, minor_radius=width,
                                    major_segments=80, minor_segments=16,
                                    location=(0,0,z))
    obj = bpy.context.object
    obj.data.materials.append(mat)
    bpy.ops.object.shade_smooth()


def porcelain(drink, texture, index):
    ceramic = glaze('Celadon',drink['vessel'])
    stripe = glaze('Stripe',drink['trim'])
    inner = glaze('Inside','fff6e5')
    # Same revolved profile as the game. A glazed foot and a thin hand-painted rim.
    pot = wheel('Cup',[(0,0),(.034,0),(.034,.005),(.044,.009),(.054,.021),(.061,.047),
                       (.065,.086),(.064,.090),(.061,.091),(.059,.089),(.056,.046),
                       (.05,.026),(.041,.017),(.027,.013),(0,.013)],ceramic)
    pot.data.materials.append(inner)
    for face in pot.data.polygons:
        if face.index >= 7*128:
            face.material_index = 1
    handle = bpy.data.curves.new('Ear','CURVE')
    handle.dimensions = '3D'
    handle.bevel_depth = .0064
    handle.bevel_resolution = 5
    line = handle.splines.new('BEZIER')
    shape = [(.062,0,.071),(.086,0,.075),(.095,0,.059),(.084,0,.036),(.055,0,.027)]
    line.bezier_points.add(len(shape)-1)
    for p, point in zip(line.bezier_points,shape):
        p.co = point
        p.handle_left_type = p.handle_right_type = 'AUTO'
    ear = bpy.data.objects.new('Ear',handle)
    bpy.context.collection.objects.link(ear)
    ear.data.materials.append(ceramic)
    ring(.064,.0014,.079,stripe)
    ring(.0634,.00046,.075,stripe)
    ring(.042,.00069,.0084,stripe)
    # Ground the cup on a saucer in the portrait.
    wheel('Saucer', [(0,-.005),(.046,-.005),(.073,-.002),(.091,.004),(.094,.008),
                      (.092,.010),(.084,.0098),(.067,.004),(.041,0),(0,0)], ceramic)
    ring(.085,.001,.0098,stripe)
    ring(.082,.00045,.0092,stripe)
    coffee = glaze('Crema','b1662f',.32)
    tex = coffee.node_tree.nodes.new('ShaderNodeTexImage')
    tex.image = texture
    coffee.node_tree.links.new(tex.outputs['Color'],
                               coffee.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
    liquid = wheel('Surface',[(.06,.084),(.059,.083),(.056,.0826),(0,.0826)],coffee)
    mesh = liquid.data
    uv = mesh.uv_layers.new(name='Foam')
    for loop in mesh.loops:
        x,y,_ = mesh.vertices[loop.vertex_index].co
        uv.data[loop.index].uv = ((index%3 + x/.121+.5)/3,(index//3 + y/.121+.5)/2)


def tall(drink):
    glass = glaze('Glass','effcff',.068,1)
    wheel('Glass',[(0,0),(.034,0),(.036,.003),(.046,.155),(.0455,.156),
                   (.044,.156),(.043,.155),(.033,.011),(.032,.008),(0,.008)],glass)
    ring(.0446,.0017,.155,glass)
    ring(.034,.002,.003,glass)
    mat = glaze('Shaken milk',drink['color'],.33)
    nodes, links = mat.node_tree.nodes,mat.node_tree.links
    shader = nodes.get('Principled BSDF')
    keys = nodes.new('ShaderNodeTexCoord')
    z = nodes.new('ShaderNodeSeparateXYZ')
    links.new(keys.outputs['Generated'],z.inputs[0])
    noise = nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = 3.2
    noise.inputs['Distortion'].default_value = .82
    offset = nodes.new('ShaderNodeMath')
    offset.operation = 'MULTIPLY_ADD'
    offset.inputs[1].default_value = .53
    links.new(noise.outputs['Fac'],offset.inputs[0])
    links.new(z.outputs['Z'],offset.inputs[2])
    ramp = nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.interpolation = 'EASE'
    els = ramp.color_ramp.elements
    els[0].color = (*rgb('f7dba7'),1)
    els[1].color = (*rgb('984419'),1)
    els.new(.45).color = (*rgb('f4ce95'),1)
    els.new(.74).color = (*rgb(drink['color'][1:]),1)
    links.new(offset.outputs[0],ramp.inputs[0])
    links.new(ramp.outputs[0],shader.inputs['Base Color'])
    wheel('Milk',[(0,.009),(.032,.009),(.042,.141),(.042,.143),(0,.143)],mat)
    syrup = drink['id']=='iced-caramel-latte'
    if syrup:
        caramel = glaze('Caramel','9d4815',.23)
        for i in range(3):
            path = bpy.data.curves.new('Syrup','CURVE')
            path.dimensions = '3D'
            path.bevel_depth = .00144
            path.bevel_resolution = 3
            line = path.splines.new('POLY')
            line.points.add(119)
            for j, p in enumerate(line.points):
                t = j/119
                a = 2*pi*t + i*.65
                h = .135-.027*i-.018*t+.002*sin(6*a)-.017*max(0,sin(4*a+1.79*i))**16
                r = .032+h*.07
                p.co = (r*cos(a),r*sin(a),h,1)
            obj = bpy.data.objects.new('Syrup',path)
            bpy.context.collection.objects.link(obj)
            obj.data.materials.append(caramel)
    ice = glaze('Ice','fff8e2',.19,.77)
    foam = glaze('Bubbles','ffe1b3',.42)
    rand = np.random.default_rng(4159)
    for j in range(8):
        a = 2*pi*j/7
        r = .029 if j!=7 else 0
        bpy.ops.mesh.primitive_cube_add(size=.022,location=(r*cos(a),r*sin(a),rand.uniform(.139,.151)),
                                       rotation=rand.uniform(-.62,.62,3))
        obj = bpy.context.object
        obj.data.materials.append(ice)
        bevel = obj.modifiers.new('Melted edges','BEVEL')
        bevel.width,bevel.segments = .004,5
    for j in range(114):
        a = rand.uniform(-pi,0)
        h = rand.uniform(.017,.139)
        r = .036 + h*.065
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=rand.uniform(.0003,.00175),
            location=(r*cos(a),r*sin(a),h) if j<68 else (.041*cos(a),.041*sin(a),.144))
        obj = bpy.context.object
        obj.scale.z = 1.38
        obj.data.materials.append(glass if j<68 else foam)


def drinks():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = studio()
    texture = atlas(s)
    idx = 0
    for item in MENU['drinks']:
        iced = item.get('iced',False)
        if os.getenv('CARDS') and item['id'] not in os.environ['CARDS'].split(','):
            idx += int(not iced)
            continue
        s.view_settings.exposure = .12 if iced else -.74
        if iced:
            tall(item)
        else:
            porcelain(item,texture,idx)
            idx += 1
        shoot(s, item['id'], .202 if iced else .224, .08 if iced else .032,
              .41 if iced else .83, 384 if PREVIEW else 640)
        for obj in list(bpy.context.scene.objects):
            if obj.type in {'MESH','CURVE'}:
                bpy.data.objects.remove(obj,do_unlink=True)


if __name__ == '__main__':
    if not os.getenv('CARDS'):
        bakery()
    drinks()
