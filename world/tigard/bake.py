"""Bake one linear irradiance atlas for the two walkable planes.
Usage from repository root: .venv/bin/python world/tigard/bake.py
"""
import json
import subprocess
from math import sin, cos
from pathlib import Path

import bpy
import numpy as np
from PIL import Image, ImageFilter

out = Path(__file__).resolve().parent
plan = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    'import {lights,shops,seats,islands,upper,tables} from "./world/tigard/plan.js";'
    'console.log(JSON.stringify({lights,shops,seats,islands,upper,tables}))'
]))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.render.threads_mode = 'FIXED'
scene.render.threads = 2
scene.cycles.samples = 12
scene.cycles.max_bounces = 2
upper = plan['upper']
verts, faces = [], []


def prism(x, z, w, d, bottom, top, a=0):
    i = len(verts)
    for h in [bottom, top]:
        for u, v in [(-1, 1), (1, 1), (1, -1), (-1, -1)]:
            verts.append((x+(u*w*cos(a)-v*d*sin(a))/2, -z-(v*d*cos(a)+u*w*sin(a))/2, h))
    for edge in range(4):
        j = (edge + 1) % 4
        faces.append((i+edge, i+j, i+j+4, i+edge+4))
    faces.extend([(i+3, i+2, i+1, i), (i+4, i+5, i+6, i+7)])


def object_for(name, vertices, indices):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], indices)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.61, .56, .49, 1)
    mesh.materials.append(mat)
    return obj


def light(x, z, y, r, power):
    lamp = bpy.data.lights.new('Diffuser', type='AREA')
    lamp.energy, lamp.shape, lamp.size = power, 'SQUARE', r
    target = bpy.data.objects.new('Diffuser', lamp)
    scene.collection.objects.link(target)
    target.location = (x, -z, y)


for bay in plan['shops']:
    x, z, a, w = (bay[k] for k in ('x', 'z', 'a', 'w'))
    h = upper * bay['level']
    prism(x+1.9*sin(a), z-1.9*cos(a), w, 3.5, h, h+4.28, a)
    light(x-.8*sin(a), z+.8*cos(a), h+3.53, 2.1, min(w, 15)*21)
for x, z in plan['seats']:
    prism(x, z, 1.6, 2.4, .09, .8)
    for d in [-2, 2]:
        prism(x, z+d, .82, .82, 0, 1.78)
for x, z, _ in plan['islands']:
    prism(x, z, 2.59, 3.65, .02, 1.24)
for x, z in plan['tables']:
    prism(x, z, 1.4, 1.4, upper+.75, upper+.89)
    light(x, z, upper+3, .8, 112)
for x, z, m, n in plan['lights']:
    light(x, z, 9.72, 4.55*min(m, n), 3410*(m*n)**.55)
object_for('Display bays and furniture', verts, faces)
# 768 x 896 covers [-128,160] x [-132,204]. Reserve the far-right strip
# for the dining level, away from the lower hall, without overlapping UVs.
verts, faces, coords = [], [], []
for x, z, w, d, y, left, bottom in [(-128, -132, 288, 336, .005, 0, 0),
                                    (10, -16, 59, 32, upper, 780, 4)]:
    i = len(verts)
    for u, v in [(0, 1), (1, 1), (1, 0), (0, 0)]:
        verts.append((x+w*u, -(z+d*v), y))
        coords.append(((left+w*u*8/3)/952, (bottom+d*(1-v)*8/3)/896))
    faces.append((i, i+1, i+2, i+3))
floor = object_for('Concourse and dining floor', verts, faces)
uv = floor.data.uv_layers.new(name='Irradiance')
for i, point in enumerate(coords):
    uv.data[i].uv = point
floor.select_set(True)
bpy.context.view_layer.objects.active = floor
nodes = floor.data.materials[0].node_tree.nodes
node = nodes.new('ShaderNodeTexImage')
img = bpy.data.images.new('Ceiling and shop lamps', width=952, height=896, float_buffer=True)
node.image = img
nodes.active = node
scene.render.bake.margin = 3
bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'})
value = np.array(img.pixels[:], dtype=np.float32).reshape(896, 952, 4)[::-1, :, 1]
print('Irradiance percentiles', np.percentile(value, [5, 50, 95, 99]))
assert np.isfinite(value).all() and value.max() > .05
linear = np.clip(value/np.percentile(value, 99), 0, 1)
Image.fromarray(np.round(linear*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.3)).save(out/'hall.png')
img.pack()
bpy.ops.wm.save_as_mainfile(filepath=str(out/'concourse.blend'), compress=True)
