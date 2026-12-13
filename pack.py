from pathlib import Path
base=Path('dist/assets')
js=next(base.glob('*.js')).read_text().replace('</script','<\\/script')
css=next(base.glob('*.css')).read_text()
Path('Beaverton.html').write_text(Path('index.html').read_text().replace('<script type="module" src="/web/main.jsx"></script>',f'<style>{css}</style><script type="module">{js}</script>'))
