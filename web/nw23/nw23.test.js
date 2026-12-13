import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import * as T from 'three'
import { library } from '../city/kit.js'
import { showroom } from './display.js'
import { surfaces } from './shell.js'
import {
  blocks,
  shops,
  district,
  stops,
  catalog,
  porch,
  navigation,
  rise,
  distance,
  local,
  cameraFor,
  follow,
  lookingAt,
} from './map.js'

const { open, height, map } = navigation()
const scene = new T.Scene()
surfaces(scene, map)

test('NW 23rd spans the OSM junctions and both sides of each cross street in metres', () => {
  assert.deepEqual(district.offset, [8480, -4480])
  assert.deepEqual(
    stops.map((s) => s.name),
    [
      'Burnside',
      'Westover',
      'Everett',
      'Flanders',
      'Glisan',
      'Hoyt',
      'Irving',
      'Johnson',
      'Kearney',
      'Lovejoy',
    ],
  )
  assert.ok(blocks.length >= 400)
  assert.ok(district.tracks.some((line) => line.some(([x, z]) => Math.hypot(x + 6.47, z + 387.34) < 7)))
  assert.ok(distance > 700 && distance < 730)
  assert.ok(rise(19, 317) - rise(-6, -387) > 12)
  for (const { name, x, z, view } of stops) {
    assert.ok(open(...view.slice(0, 2)), name)
    if (name === 'Westover' || name === 'Burnside') continue
    for (let t = -73; t <= 73; t += 0.17) assert.ok(open(x + t, z - 0.026 * t), name + ' ' + t)
  }
})

test('NW 23rd graded sidewalks and collision volumes pass the whole walk, north and south', () => {
  for (const [start, end] of [
    [0, -1],
    [-1, 0],
  ]) {
    const [x, z] = district.route.at(start)
    const pos = { x, z }
    const tour = follow(pos, open)
    assert.ok(tour.start())
    for (let i = 1; i <= 8500 && tour.active; i++) {
      tour.move(0.086 + (i % 6) * 0.042)
      assert.ok(open(pos.x, pos.z))
    }
    assert.ok(!tour.active)
    assert.ok(Math.hypot(pos.x - district.route.at(end)[0], pos.z - district.route.at(end)[1]) < 0.001)
  }
  for (const [x, z] of [...district.cars, ...district.trees]) assert.ok(!open(x, z))
  for (const b of blocks) for (const edge of b.edges) assert.ok(!open(edge.x, edge.z))
  for (const mesh of scene.children.filter((m) => m.isMesh))
    assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
})

test('NW 23rd porch stair runs are traversable all the way to their landings', () => {
  for (const s of shops.filter((s) => s.lift && s.id !== 734)) {
    const { t, run, depth } = porch(s)
    let prev
    for (let d = depth + run + 0.09; d > 0.52; d -= 0.05) {
      const [x, z] = local(s, t, d)
      assert.ok(open(x, z, prev), s.name + ' ' + d)
      prev = { x, z }
    }
    assert.ok(Math.abs(height(prev.x, prev.z) - s.base - s.lift) < 0.01)
  }
})

test('NW 23rd storefront cameras address the correct shop, including both floors at 814/816', () => {
  assert.equal(shops.length, catalog.size)
  assert.equal(new Set(shops.map((s) => s.id)).size, catalog.size)
  assert.ok(shops.length >= 72)
  const lib = library()
  for (const s of shops) {
    const [x, z, yaw, pitch] = cameraFor(s, open)
    assert.ok(open(x, z))
    assert.equal(lookingAt({ x, z, y: height(x, z) + 1.65 }, yaw, pitch), s)
    assert.ok(s.note && s.name && s.address)
    assert.ok(new URL(s.source).protocol === 'https:')
    if (s.id === 2305) assert.ok(Math.cos(s.a) > 0.99, 'Kearney storefront faces south')
    else assert.ok(Math.abs(Math.sin(s.a)) > 0.92 || [2275, 2307].includes(s.id), s.name)
    for (const near of [true, false]) {
      const group = new T.Group(),
        batch = lib.batch(group)
      showroom(batch, s, near)
      batch.finish()
      const panes = group.children.filter((m) => m.material.transparent && !m.material.depthWrite)
      assert.equal(panes.length, near ? 1 : 0, s.name)
      const depths = []
      for (const m of group.children)
        if (m.isInstancedMesh) {
          assert.ok(m.instanceMatrix.array.every(Number.isFinite), s.name)
          const matrix = new T.Matrix4()
          for (let i = 0; i < m.count; i++) {
            m.getMatrixAt(i, matrix)
            const [, , , , , , , , , , , , X, , Z] = matrix.elements
            depths.push(Math.sin(s.a) * (X - s.x) - Math.cos(s.a) * (Z - s.z))
          }
        }
      if (near) assert.ok(depths.some((d) => d > 0.23 && d < 1.4) && depths.some((d) => d > 1.4), s.name)
    }
  }
})

test('NW 23rd ships as a separate Pages entry with local assets and a UV-mapped cabinet', () => {
  const read = (file) => readFileSync('dist/web/nw23/' + file, 'utf8')
  const base = new URL('https://qianhuisunny.github.io/my-portland/web/nw23/')
  const refs = Array.from(read('index.html').matchAll(/(?:src|href)="([^"]+\.(?:css|js))"/g), (m) => m[1])
  assert.ok(refs.some((u) => u.endsWith('.css')))
  assert.ok(refs.some((u) => u.endsWith('.js')))
  for (const url of refs) {
    assert.ok(new URL(url, base).href.startsWith(base.href))
    assert.ok(statSync('dist/web/nw23/' + url).size)
  }
  const entry = refs.find((u) => u.endsWith('.js'))
  const js = read(entry)
  const imports = js.matchAll(/new URL\("([^"]+\.(?:png|glb))",import.meta.url\)/g)
  const assets = Array.from(imports, ([, file]) => {
    const url = new URL(file, new URL(entry, base))
    assert.ok(url.href.startsWith(base.href))
    return url.href.slice(base.href.length)
  })
  assert.equal(assets.length, 3)
  for (const url of assets) assert.ok(statSync('dist/web/nw23/' + url).size > 1000)
  const data = readFileSync('dist/web/nw23/' + assets.find((u) => u.endsWith('.glb')))
  const gltf = JSON.parse(data.subarray(20, 20 + data.readUInt32LE(12)).toString())
  assert.ok(gltf.meshes[0].primitives.every((p) => 'TEXCOORD_0' in p.attributes))
})
