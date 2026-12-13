"""Cycles sky visibility on a metre grid. Creates local source and preview in references/."""
import json
import math
from pathlib import Path

import bpy
from mathutils import Vector
import numpy as np
from PIL import Image, ImageFilter

HERE = Path(__file__).resolve().parent
REF = HERE.parents[1] / 'references'
terrain = json.loads((HERE / 'grade.json').read_text())
district = json.loads((HERE / 'district.json').read_text())
grid = terrain['grid']
x0, z0, step = terrain['x'], terrain['z'], terrain['step']
n = len(grid) - 1
extent = n * step


def y_at(x, z):
    u = max(0, min(n, (x-x0)/step))
    v = max(0, min(n, (z-z0)/step))
    i, j = min(n-1, int(u)), min(n-1, int(v))
    a, b = u-i, v-j
    return (grid[j][i]*(1-max(a,b)) + grid[j+1][i+1]*min(a,b)
            + (grid[j][i+1] if a>b else grid[j+1][i])*abs(a-b))


bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 8
scene.cycles.max_bounces = 2
scene.world = bpy.data.worlds.new('North Portland sky')
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.66, .776, .91, 1)
verts, faces = [], []


def mesh(name, color):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*color, 1)
    data.materials.append(mat)
    return obj


def shell(ring, low, high):
    if sum(x*b-z*a for (x,z),(a,b) in zip(ring,ring[1:]+ring[:1])) > 0:
        ring = ring[::-1]
    k, m = len(verts), len(ring)
    verts.extend((x,-z,y_at(x,z)+h) for h in [low,high] for x,z in ring)
    faces.extend((k+i,k+(i+1)%m,k+(i+1)%m+m,k+i+m) for i in range(m))
    faces.append(tuple(range(k+m,k+2*m)))


for _, _, _, h, p in district['blocks']:
    shell(p[:-1], -1, h)
# Open-sided shelters cast shadows into the two accessible courts.
for x,z,w,d,h in [(-58.7,-374.9,17,11.6,3.6), (-27,173,7.8,7.4,3.2)]:
    shell([(x+i*w/2,z+j*d/2) for i,j in [(1,1),(1,-1),(-1,-1),(-1,1)]], h, h+.17)
mesh('Buildings and awnings', (.32,.24,.18))
verts, faces = [], []
for x,z,fir in district['trees']:
    r = 2.4 if fir else 2.1
    shell([(x+r*math.cos(i*math.pi/3),z+r*math.sin(i*math.pi/3)) for i in range(6)],3,10 if fir else 7)
mesh('Canopy', (.105,.16,.072))
verts = [(x0+i*step,-z0-j*step,grid[j][i]+.05) for j in range(n+1) for i in range(n+1)]
faces = []
for j in range(n):
    for i in range(n):
        k = i+(n+1)*j
        faces.extend([(k,k+n+1,k+n+2),(k,k+n+2,k+1)])
floor = mesh('Sky receiver', (.23,.215,.19))
uv = floor.data.uv_layers.new(name='Sky')
for loop in floor.data.loops:
    x,y,_ = verts[loop.vertex_index]
    uv.data[loop.index].uv = ((x-x0)/extent,1+(y+z0)/extent)
floor.select_set(True)
bpy.context.view_layer.objects.active = floor
nodes = floor.data.materials[0].node_tree.nodes
target = nodes.new('ShaderNodeTexImage')
image = bpy.data.images.new('Visibility',width=extent,height=extent,float_buffer=True)
target.image = image
nodes.active = target
scene.render.bake.margin = 1
bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'})
light = np.asarray(image.pixels[:]).reshape(extent,extent,4)[::-1,:,1]
assert np.isfinite(light).all() and np.percentile(light,95) > .05
value = np.clip(light/np.percentile(light,95),0,1)
Image.fromarray(np.round(value*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.9)).quantize(32).save(HERE/'sky.png')
image.pack()
bpy.ops.object.camera_add(location=(-40,48,y_at(-40,-48)+1.695))
scene.camera = bpy.context.object
scene.camera.data.lens = 18/(math.tan(math.radians(65)/2)*16/9)
scene.camera.rotation_euler = Vector((-1,.1,.04)).to_track_quat('-Z','Y').to_euler()
scene.render.resolution_x, scene.render.resolution_y = 960, 540
scene.render.resolution_percentage = 100
scene.render.filepath = str(REF/'mississippi.png')
bpy.ops.wm.save_as_mainfile(filepath=str(REF/'mississippi.blend'), compress=True)
bpy.ops.render.render(write_still=True)
