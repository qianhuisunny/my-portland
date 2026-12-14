"""Cycles sky visibility on a metre grid. Creates local source and preview in references/."""
import json
import math
import subprocess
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
REF.mkdir(exist_ok=True)
bpy.context.preferences.filepaths.save_version = 0
scene.render.engine = 'CYCLES'
scene.cycles.samples = 12
scene.render.threads_mode = 'FIXED'
scene.render.threads = 2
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


frontages = json.loads((HERE / 'frontages.json').read_text())
survey = json.loads((HERE / 'survey.json').read_text())
profiles = {**survey['homes'], **frontages}
for ident, _, _, h, p in district['blocks']:
    height = profiles.get(str(ident), [None, h])[1]
    shell(p[:-1], -1, height)
def rect(x, z, angle, w, d, low, high):
    c, s = math.cos(angle), math.sin(angle)
    points = [(x + u*c - v*s, z + u*s + v*c) for u, v in
              [(w/2, d/2), (w/2, -d/2), (-w/2, -d/2), (-w/2, d/2)]]
    shell(points, low, high)


# Use the same placement as the renderer for carts, patios, curbs and seats.
# The two roofs at Prost have independent footprints above the seating.
layout = """
import { courtyards } from './web/mississippi/courts.js'
const list = []
courtyards(() => {}, { rect: (...box) => list.push(box) })
console.log(JSON.stringify(list))
"""
obstacles = json.loads(subprocess.check_output(
    ['node', '--input-type=module', '-e', layout], cwd=HERE.parents[1]))
for x, z, angle, w, d, h in obstacles:
    if w < .33 or d < .33:
        continue
    if h > 2.8 and w > 5:
        rect(x, z, angle, w, d, h-.16, h)
    else:
        rect(x, z, angle, w, d, .07, h)
for x, z, w, d, h in [
        (-58.73, -377.77, 17.903, 5.787, 3.8),
        (-58.73, -373.28, 17.903, 3.75, 4.27),
        (-61.23, -370.31, 12.9, 2.28, 3.94),
        (-56.42, -384.79, 10.17, 5.32, 2.92),
        (-27, 173, 8.14, 7.75, 3.14)]:
    rect(x, z, 0, w, d, h, h+.17)
for i, (x, z, angle) in enumerate(district['cars']):
    if i not in survey['omitCars']:
        rect(x, z, angle, 4.18, 1.78, .27, 1.42)
mesh('Buildings and awnings', (.32,.24,.18))
verts, faces = [], []
trees = survey['trees'] + [district['trees'][i] for i in survey['retain']]
for x, z, fir, *metrics in trees:
    r = (metrics[2] * .45) if metrics else (2.4 if fir else 2.1)
    top = metrics[1] if metrics else (10 if fir else 7)
    avenue = abs(x + 42) < 10 or abs(x - 647) < 11
    diameter = max(.048, metrics[0]/1000) if metrics else .362
    prune = (2.47 if avenue else 2.25) + min(diameter * (4.45 if avenue else 2.46), 1.7)
    base = min(top * (.17 if fir else .545), 1.76 if fir else prune) if metrics else 3
    if metrics and survey['species'][metrics[3]] == 'Acer palmatum' and -49 < x < -47 and -386 < z < -365:
        base = top * .34
    shell([(x+r*math.cos(i*math.pi/3),z+r*math.sin(i*math.pi/3)) for i in range(6)], base, top)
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
