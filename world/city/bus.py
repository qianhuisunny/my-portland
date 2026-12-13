"""Original low-floor bus study. Blender +X is forward, +Z up. Export as Y-up GLB."""
import math
from pathlib import Path
import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
materials={}
def paint(ob,c):
    if c not in materials:
        mat=bpy.data.materials.new(c)
        mat.use_nodes=True
        p=mat.node_tree.nodes['Principled BSDF']
        rgba=[(int(c[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1]
        p.inputs['Base Color'].default_value=rgba
        p.inputs['Roughness'].default_value=.17 if c==window else .54
        p.inputs['Metallic'].default_value=.42 if c in (alloy,window) else .08
        materials[c]=mat
    ob.data.materials.append(materials[c])

def part(c,xyz,size,bevel=0,angle=0):
    x,y,z=xyz
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y))
    ob=bpy.context.object
    ob.scale=(size[0],size[2],size[1])
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    ob.rotation_euler.y=angle
    if bevel:
        m=ob.modifiers.new('rolled edge','BEVEL')
        m.width=bevel
        m.segments=2
        bpy.ops.object.modifier_apply(modifier=m.name)
    paint(ob,c)

black='20282c'
window='395161'
white='e8e8de'
blue='205199'
alloy='979d9e'
amber='e5b038'
part(white,(0,1.61,0),(12.17,2.77,2.48),.148)
part(blue,(0,2.866,0),(12.13,.49,2.502),.106)
part(blue,(-5.28,2.21,0),(1.48,1.49,2.5),.064)
part(black,(.56,2.026,0),(10.92,1.307,2.54),.078)
part(blue,(.43,1.335,0),(11.06,.111,2.524))
part(white,(-.61,3.14,0),(7.54,.26,1.81),.098)
for n in range(5):
    part(alloy,(-3+n*.37,3.274,0),(.103,.037,1.65))
for s in (-1,1):
    part(amber,(-2.61,.73,s*1.246),(6.595,.74,.039),.017)
    part(black,(0,.258,s*1.23),(11.926,.098,.036))
    for k in range(7):
        p=-4.754+k*1.38
        part(window,(p+.69,2.03,s*1.278),(1.322,1.104,.038),.016)
        part(black,(p+.69,2.29,s*1.304),(1.331,.05,.025))
    for x in (-3.47,3.81):
        for radius,offset,depth,c in [(.521,1.16,.354,black),(.32,1.34,.039,alloy),(.146,1.367,.023,black)]:
            bpy.ops.mesh.primitive_cylinder_add(vertices=20,radius=radius,depth=depth,location=(x,offset*s,.526),rotation=(math.pi/2,0,0))
            paint(bpy.context.object,c)
        for k in range(7):
            angle=k*math.tau/7
            part(black,(x+.232*math.cos(angle),.526+.232*math.sin(angle),1.364*s),(.052,.068,.015))
    for k in range(9):part(black,(-5.36,.587+k*.072,s*1.278),(.919,.031,.025))
    for x in (-5.67,0,5.53):part(amber,(x,2.945,s*1.256),(.17,.074,.04))
    part(black,(5.76,2.636,1.451*s),(.061,.069,.486))
    part(black,(5.755,2.48,1.68*s),(.151,.388,.173),.035)
    part(window,(6.11,1.968,.534*s),(.065,1.293,1.029),.028,.035)
    part('fff4c5',(6.107,.76,.917*s),(.068,.255,.459),.028)
    part('ad4332',(-6.083,.87,.976*s),(.056,.582,.171))
for x in (-.59,5.294):
    part(black,(x,1.462,1.291),(1.192,2.353,.071))
    for s in (-1,1):
        part(window,(x+.268*s,1.497,1.333),(.475,2.117,.04))
        part(amber,(x+.264*s,.524,1.358),(.478,.23,.029))
part(black,(6.076,2.788,0),(.074,.36,2.193),.034)
part(black,(6.105,.394,0),(.196,.238,2.422),.049)
for k in range(4):
    part(alloy,(6.282,.57+k*.138,0),(.041,.042,1.43))
for s in (-1,1):
    part(alloy,(6.278,.737,s*.68),(.068,.617,.067))
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.join()
bpy.context.scene.cursor.location=(0,0,0)
bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
bpy.context.object.name='Westside low-floor bus'
bpy.ops.wm.save_as_mainfile(filepath=str(HERE.parent.parent/'references/bus.blend'))
bpy.ops.export_scene.gltf(filepath=str(HERE/'bus.glb'),export_format='GLB',export_yup=True,export_cameras=False)
