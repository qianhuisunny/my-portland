"""Powell's window module. Blender +Y runs into the store, glTF +Z faces the street."""

from pathlib import Path
import bpy

out = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 32
scene.cycles.max_bounces = 4
scene.view_settings.view_transform = "Standard"
scene.render.image_settings.color_mode = "RGB"
scene.render.bake.margin = 3
mat = bpy.data.materials.new("Honey oak")
mat.use_nodes = True
mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.49, 0.235, 0.087, 1)


def plank(center, size):
    bpy.ops.mesh.primitive_cube_add(size=1, location=center)
    obj = bpy.context.object
    obj.dimensions = size
    obj.data.materials.append(mat)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    modifier = obj.modifiers.new("Eased edge", "BEVEL")
    modifier.width = 0.006
    modifier.segments = 2
    bpy.ops.object.modifier_apply(modifier=modifier.name)


plank((0, 0.2, 1.2), (2.6, 0.06, 2.4))
for x in [-1.27, 0, 1.27]:
    plank((x, 0, 1.2), (0.06, 0.34, 2.4))
for x in [-0.635, 0.635]:
    for j in range(6):
        plank((x, 0, 0.09 + j * 0.45), (1.21, 0.34, 0.047))
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.join()
shelf = bpy.context.object
shelf.name = "Display case"
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
shelf.data.uv_layers.new(name="Light")
shelf.data.uv_layers.active_index = 1
shelf.data.uv_layers.active.active_render = True
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=1.38, island_margin=0.008, margin_method="FRACTION")
bpy.ops.object.mode_set(mode="OBJECT")

# No ambient world, outdoor sun or sky in this pass. Both lamps are inside the window.
for x in [-0.72, 0.72]:
    bpy.ops.object.light_add(type="POINT", location=(x, -0.82, 2.58))
    lamp = bpy.context.object.data
    lamp.energy = 52
    lamp.shadow_soft_size = 0.29
    lamp.color = (1, 0.69, 0.41)
bpy.ops.object.select_all(action="DESELECT")
shelf.select_set(True)
bpy.context.view_layer.objects.active = shelf
nodes = mat.node_tree.nodes
target = nodes.new("ShaderNodeTexImage")
target.image = bpy.data.images.new("Indoor contribution", width=512, height=512, float_buffer=True)
nodes.active = target
bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, uv_layer="Light")
target.image.save_render(str(out / "shelf.png"), scene=scene)
shelf.data.uv_layers.active_index = 0
shelf.data.uv_layers.active.active_render = True
bpy.ops.export_scene.gltf(filepath=str(out / "shelf.glb"), use_selection=True, export_texcoords=True)
# Keep the source small and self-contained. Re-running this file recomputes the image.
target.image = bpy.data.images.load(str(out / "shelf.png"))
target.image.pack()
target.image.filepath = "//shelf.png"
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(out / "shelf.blend"), compress=True)
