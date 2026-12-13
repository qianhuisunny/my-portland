"""Generate the downloadable, single-file edition from a production build."""
from base64 import b64encode
from pathlib import Path

base = Path('dist/assets')
js = next(base.glob('*.js')).read_text().replace('</script', '<\\/script')
css = next(base.glob('*.css')).read_text()
# Preserve the network build's distance-based loading on Pages. Only the
# standalone edition carries the model bytes inside the document.
for asset in base.iterdir():
    mime = {'.glb': 'model/gltf-binary', '.png': 'image/png',
            '.webp': 'image/webp', '.mp3': 'audio/mpeg'}.get(asset.suffix)
    if not mime:
        continue
    link = f'new URL("{asset.name}",import.meta.url).href'
    if link not in js:
        raise ValueError(f'No inline replacement for {asset.name}')
    payload = b64encode(asset.read_bytes()).decode('ascii')
    js = js.replace(link, f'"data:{mime};base64,{payload}"')
Path('Beaverton.html').write_text(Path('index.html').read_text().replace(
    '<script type="module" src="/web/main.jsx"></script>',
    f'<style>{css}</style><script type="module">{js}</script>'))
