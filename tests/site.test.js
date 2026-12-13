import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { resolve, sep } from 'node:path'

const read = path => readFileSync(path, 'utf8')
const map = JSON.parse(read('world/map.json'))
const roads = JSON.parse(read('world/roads.json'))
const point = p => p.length === 2 && p.every(Number.isFinite)

test('map geometry is usable for rendering and collision detection', () => {
  for (const [kind, size, points] of map) {
    assert.ok(Number.isFinite(size) && size >= 0)
    assert.ok(points.length && points.every(point))
    if (kind === 'block') {
      assert.ok(size > 0 && points.length >= 4)
      assert.deepEqual(points[0], points.at(-1))
    }
  }
})

test('both districts have street segments and nearby buildings', () => {
  for (const [name, x, z] of [['Watson Ave', 66, -33], ['117th Ave', 615, -529]]) {
    const near = ([a, b]) => Math.hypot(a - x, b - z) < 160
    assert.ok(roads[name].some(segment => segment.some(near)), name)
    assert.ok(map.some(([k, , p]) => k === 'block' && p.some(near)), name)
  }
})

test('built entry point loads local JS and CSS under the Pages subpath', () => {
  const html = read('dist/index.html')
  const assets = Array.from(html.matchAll(/(?:src|href)="([^"]+)"/g), m => m[1])
  const base = new URL('https://qianhuisunny.github.io/my-portland/')
  for (const ext of ['.js', '.css']) {
    const links = assets.filter(url => url.endsWith(ext))
    assert.ok(links.length, ext)
    for (const link of links) {
      const url = new URL(link, base)
      assert.ok(url.href.startsWith(base.href), link)
      const file = resolve('dist', url.href.slice(base.href.length))
      assert.ok(file.startsWith(resolve('dist') + sep))
      assert.ok(statSync(file).size > 0, file)
    }
  }
})
