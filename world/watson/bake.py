"""Cycles preview bake for one isolated receiver. Run from repo root with .venv/bin/python."""
import bpy
import math
from mathutils import Vector
from layout import HERE, blocks, layout, parts, windows, lamps, trees

layout()
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=16
scene.cycles.max_bounces=3
scene.cycles.use_denoising=True
scene.world=bpy.data.worlds.new('Cloud cover')
scene.world.use_nodes=True
bg=scene.world.node_tree.nodes['Background']
bg.inputs[0].default_value=(.58,.715,.91,1)
bg.inputs[1].default_value=.63
scene.render.resolution_percentage=100
scene.view_settings.view_transform='Standard'
materials={}
def material(key):
    if key not in materials:
        m=bpy.data.materials.new(key)
        rgba=[(int(key[i:i+2],16)/255)**2.2 for i in (1,3,5)]+[1]
        m.diffuse_color=rgba
        m.use_nodes=True
        m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=rgba
        materials[key]=m
    return materials[key]

def obj(name,vertices,faces,color):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],faces)
    mesh.update()
    ob=bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(ob)
    ob.data.materials.append(material(color))
    return ob

def prism(points,low,high,color):
    n=len(points)
    vertices=[(x,-z,h) for h in (low,high) for x,z in points]
    if sum(x*b-z*a for (x,z),(a,b) in zip(points,points[1:]+points[:1]))>0:
        return prism(points[::-1],low,high,color)
    faces=[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    faces.append(tuple(range(n,n*2)))
    return obj('Architectural proxy',vertices,faces,color)

for k,h,p in blocks:
    if k=='block' and min(math.hypot(x-68,z+46) for x,z in p)<70:
        prism(p[:-1],-.2,h,'#ad7257')
for x,z,y,w,d,h,a,c in parts:
    if w<.05 or d<.05: continue
    u,v=math.cos(a),math.sin(a)
    prism([(x+i*w*u-j*d*v,z+i*w*v+j*d*u) for i,j in [(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)]],y-h/2,y+h/2,c)

def light(x,z,height,power,radius):
    lamp=bpy.data.lights.new('Window bounce','POINT')
    lamp.energy=power
    lamp.shadow_soft_size=radius
    lamp.color=(1,.46,.135)
    ob=bpy.data.objects.new('Warm spill',lamp)
    scene.collection.objects.link(ob)
    ob.location=(x,-z,height)

for x,z,y,w,h,a,_ in windows:
    light(x-.66*math.sin(a),z+.66*math.cos(a),1.55,54,.54)
for x,z in lamps:
    light(x,z,5.59,360,.31)
    prism([(x-.08,z-.08),(x+.08,z-.08),(x+.08,z+.08),(x-.08,z+.08)],0,5.3,'#334443')
for x,z,h in trees:
    prism([(x-.14,z-.14),(x+.14,z-.14),(x+.14,z+.14),(x-.14,z+.14)],0,h*.66,'#624937')
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=h*.26,location=(x,-z,h*.73))
    bpy.context.object.data.materials.append(material('#d68131'))

# UV origin (20, 2), upper right (116, -94). Direct sunlight remains dynamic.
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.mesh.primitive_plane_add(size=96,location=(68,46,.04))
receiver=bpy.context.object
receiver.name='Watson street irradiance'
mat=material('#a8a69f')
receiver.data.materials.append(mat)
node=mat.node_tree.nodes.new('ShaderNodeTexImage')
image=bpy.data.images.new('Watson light',width=512,height=512,float_buffer=True)
node.image=image
mat.node_tree.nodes.active=node
scene.render.bake.use_clear=True
scene.render.bake.margin=1
bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'})
# Compress the HDR range with a square-root encoding, decode in linear space in Three.js.
import numpy as np
from PIL import Image, ImageFilter
pixels=np.asarray(image.pixels[:]).reshape(512,512,4)[::-1,:,:3]
print('irradiance',np.percentile(pixels,[10,50,95,100]))
assert np.isfinite(pixels).all() and pixels.max()>.01
Image.fromarray((np.sqrt(np.clip(pixels/3,0,1))*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.25)).save(HERE/'light.png')
# A local reference for checking broad shadows and bounce, not the final web materials.
bpy.ops.object.camera_add(location=(58.9,42.65,1.845))
cam=bpy.context.object
cam.data.lens=19.5
cam.rotation_euler=Vector((1,.33,-.025)).to_track_quat('-Z','Y').to_euler()
scene.camera=cam
bpy.ops.object.light_add(type='SUN')
sun=bpy.context.object
sun.data.energy=2.2
sun.data.color=(1,.69,.42)
sun.data.angle=.14
sun.rotation_euler=Vector((.65,1,-.52)).to_track_quat('-Z','Y').to_euler()
scene.render.resolution_x=800
scene.render.resolution_y=450
scene.render.filepath=str(HERE/'reference.png')
bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'watson.blend'))
bpy.ops.render.render(write_still=True)
