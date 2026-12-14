"""Keep the scene and its relative lightmap together without a saved workstation UI."""
import bpy


def save(scene, texture, output):
    # Loading an absolute PNG pathname leaves the original machine path in the
    # packed-file record even after filepath is changed to a relative name.
    source = (output / 'lightmaps' / 'millwork.png').read_bytes()
    image = bpy.data.images.new('millwork.png', width=1, height=1)
    image.source = 'FILE'
    image.filepath_raw = '//lightmaps/millwork.png'
    image.colorspace_settings.name = 'Non-Color'
    image.pack(data=source, data_len=len(source))
    texture.image = image
    scene.render.filepath = '//preview.png'
    bpy.data.libraries.write(str(output / 'source.blend'), {scene},
                             path_remap='NONE', compress=True)


def verify(output):
    bpy.ops.wm.open_mainfile(filepath=str(output / 'source.blend'), load_ui=False)
    scene = bpy.context.scene
    assert scene.camera and len(scene.objects) >= 9
    image = next(i for i in bpy.data.images if i.filepath == '//lightmaps/millwork.png')
    assert image.packed_file and image.packed_file.data == (output / 'lightmaps' / 'millwork.png').read_bytes()
    assert tuple(image.size) in ((1024, 1024), (512, 512))
    assert image.colorspace_settings.name == 'Non-Color'
    print('Verified packed map', tuple(image.size), len(scene.objects), flush=True)
