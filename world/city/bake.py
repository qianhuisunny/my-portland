"""Cycles sky irradiance for a conforming ground mesh. X east, -Z north in Blender."""
import json, math
from pathlib import Path
import bpy
import numpy as np
from PIL import Image, ImageFilter
from mathutils import Vector
here = Path(__file__).resolve().parent
district=json.loads((here/'district.json').read_text())
grade=json.loads((here/'grade.json').read_text())
grid=grade['grid']
def lift(x,z):
    u=max(0,min(20,(x+864)/96))
    v=max(0,min(16,(z+1056)/96))
    i,j=min(19,int(u)),min(15,int(v))
    a,b=u-i,v-j
    return grid[j][i]*(1-max(a,b))+grid[j+1][i+1]*min(a,b)+(grid[j][i+1] if a>b else grid[j+1][i])*abs(a-b)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=8
scene.cycles.max_bounces=2
scene.world=bpy.data.worlds.new('Maritime sky')
scene.world.use_nodes=True
bg=scene.world.node_tree.nodes['Background']
bg.inputs[0].default_value=(.66,.776,.91,1)
bg.inputs[1].default_value=.73
def model(name,V,F,c):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(V,[],F)
    mesh.update()
    ob=bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(ob)
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*c,1)
    mesh.materials.append(mat)
    return ob
V,F=[],[]
def proxy(p,bottom,top):
    if sum(x*b-z*a for (x,z),(a,b) in zip(p,p[1:]+p[:1]))>0:p=p[::-1]
    k,n=len(V),len(p)
    V.extend((x,-z,lift(x,z)+h) for h in [bottom,top] for x,z in p)
    F.extend((i+k,(i+1)%n+k,(i+1)%n+k+n,i+k+n) for i in range(n))
    F.append(tuple(range(k+n,k+2*n)))
for k,h,p in json.loads((here.parent/'map.json').read_text()):
    if k=='block':proxy(p[:-1],-1,h)
model('OSM massing',V,F,(.34,.23,.16))
V,F=[],[]
for x,z,pine in district['trees']:
    r=2.4 if pine else 2.1
    proxy([(x+r*math.cos(i*math.pi/3),z+r*math.sin(i*math.pi/3)) for i in range(6)],3,10 if pine else 7)
model('Crown occluders',V,F,(.105,.16,.072))
V=[(i*96-864,1056-j*96,grid[j][i]+.05) for j in range(17) for i in range(21)]
F=[]
for j in range(16):
    for i in range(20):
        k=i+21*j
        F.extend([(k,k+21,k+22),(k,k+22,k+1)])
floor=model('Ground bounce',V,F,(.23,.215,.19))
uv=floor.data.uv_layers.new()
for loop in floor.data.loops:
    x,y,_=V[loop.vertex_index]
    uv.data[loop.index].uv=((x+864)/1920,(y+480)/1536)
floor.select_set(True)
bpy.context.view_layer.objects.active=floor
nodes=floor.data.materials[0].node_tree.nodes
node=nodes.new('ShaderNodeTexImage')
img=bpy.data.images.new('City irradiance',width=1600,height=1280,float_buffer=True)
node.image=img
nodes.active=node
scene.render.bake.margin=1
bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'})
rgb=np.asarray(img.pixels[:]).reshape(1280,1600,4)[::-1,:,:3]
assert np.isfinite(rgb).all() and rgb.max()>.05
print('Sky energy',np.percentile(rgb,[5,50,95]))
# Single channel sky visibility. Runtime hemisphere supplies the chroma.
m=np.clip(rgb[:,:,1]/np.percentile(rgb[:,:,1],95),0,1)
Image.fromarray(np.round(m*63).astype('uint8')*4).filter(ImageFilter.GaussianBlur(1)).resize((1200,960)).quantize(32).save(here/'sky.png',optimize=True)
bpy.ops.object.camera_add(location=(-34,484,lift(-34,-484)+2))
scene.camera=bpy.context.object
scene.camera.data.lens=20
scene.camera.rotation_euler=Vector((1,.355,.03)).to_track_quat('-Z','Y').to_euler()
scene.render.resolution_x=800
scene.render.resolution_y=450
scene.render.resolution_percentage=100
scene.render.filepath=str(here.parent.parent/'references/city.png')
bpy.ops.wm.save_as_mainfile(filepath=str(here.parent.parent/'references/city.blend'))
bpy.ops.render.render(write_still=True)
