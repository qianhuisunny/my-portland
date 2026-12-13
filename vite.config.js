import { build, defineConfig } from 'vite'
import { readdirSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

// Keep the original single-file Beaverton build (and pack.py) intact. Each
// self-contained web/<area>/index.html also ships under /<area>/ on Pages.
export default defineConfig({
  plugins: [
    {
      name: 'neighborhood-entries',
      apply: 'build',
      async closeBundle() {
        for (const name of readdirSync('web')) {
          const root = resolve('web', name)
          if (!existsSync(resolve(root, 'index.html'))) continue
          await build({
            configFile: false,
            root,
            base: './',
            build: { outDir: resolve('dist', name), emptyOutDir: false },
          })
        }
      },
    },
  ],
})
