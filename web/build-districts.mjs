// Each district with its own HTML gets an isolated Pages bundle. Keep the
// Beaverton assets folder usable by the single-page offline packer.
import { readdirSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { build } from 'vite'

for (const entry of readdirSync('web', { withFileTypes: true })) {
  const root = resolve('web', entry.name)
  if (!entry.isDirectory() || !existsSync(resolve(root, 'index.html'))) continue
  await build({
    root,
    configFile: false,
    base: './',
    build: { outDir: resolve('dist/web', entry.name), emptyOutDir: true },
  })
}
