import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { build } from 'vite'
import {
  blocks,
  directoryByKey,
  distance,
  facing,
  footHeight,
  guide,
  length,
  local,
  map,
  open,
  origin,
  racks,
  rise,
  shops,
  stops,
  trail,
  trees,
  world,
} from './district.js'

test('Sellwood grid, datum and 13th intersections agree with the shared Portland frame', () => {
  const [X, Y, Z] = world(0, 0, 0)
  const ref = JSON.parse(readFileSync(new URL('../../world/city/grade.json', import.meta.url)))
  assert.equal(X / 78180 - 122.807, origin[0])
  assert.equal(45.486 - Z / 111140, origin[1])
  assert.ok(Math.abs(Y + ref.datum - 35.708) < 1e-6)
  assert.equal(rise(0, 0), 0)
  const points = map.junctions.filter((row) => row[2].includes('SE 13th Ave')).sort((a, b) => a[1] - b[1])
  const names = points.flatMap((p) => p[2].filter((k) => !k.includes('13th')))
  assert.deepEqual(names.slice(names.indexOf('SE Bidwell St'), names.indexOf('SE Umatilla St') + 1), [
    'SE Bidwell St',
    'SE Lexington St',
    'SE Miller St',
    'SE Nehalem St',
    'SE Spokane St',
    'SE Tacoma St',
    'SE Tenino St',
    'SE Umatilla St',
  ])
  for (const [x, z] of points) {
    const p = [x, rise(x, z), z]
    assert.ok(local(...world(...p)).every((v, i) => Math.abs(v - p[i]) < 1e-6))
  }
  assert.ok(blocks.length > 1500 && trees.length > 1600)
  for (const b of blocks) {
    assert.ok(b.h > 0 && b.edges.length >= 3 && b.p.flat().every(Number.isFinite))
    assert.deepEqual(b.p[0], b.p.at(-1))
  }
})

test('All starts connect to the trail in both directions without crossing solid objects', () => {
  assert.ok(length > 560 && length < 580)
  let pavement = 0,
    total = 0
  for (const [k, , x, z] of stops) {
    const path = guide(x, z)
    assert.ok(path?.length, k)
    assert.deepEqual(path.at(-1), z > 155 ? trail[0] : trail.at(-1))
    let a = x,
      b = z
    for (const [u, v] of path) {
      const n = Math.max(1, Math.ceil(distance([a, b], [u, v]) / 0.08))
      for (let j = 0; j <= n; j++) {
        const X = a + ((u - a) * j) / n,
          Z = b + ((v - b) * j) / n
        assert.ok(open(X, Z), k + ' blocked at ' + [X, Z])
        if (k === 'library') {
          total++
          if (footHeight(X, Z) > 0.1) pavement++
        }
      }
      a = u
      b = v
    }
  }
  assert.ok(pavement / total > 0.77)
  assert.equal(guide(128, -40), null)
  for (const [x, z] of [...racks, ...map.cars, ...trees]) assert.equal(open(x, z), false)
  assert.ok(open(0, 0) && open(60, 0) && open(-60, 0) && open(-18, -79.6))
})

test('Every shop has a visible, solid front, an address, a note and an independent approach', () => {
  assert.ok(shops.length >= 40)
  assert.equal(Object.keys(directoryByKey).length, shops.length)
  for (const shop of shops) {
    const { a, key, note, source, x, z, w, address } = shop
    assert.match(address, /^\d+ SE /)
    assert.match(source, /^https:\/\//)
    assert.ok(note.length > 12 && w > 3)
    assert.ok(!open(x, z), key)
    const dx = Math.sin(a),
      dz = -Math.cos(a)
    const d = [3.1, 2.3, 1.65, 1.1, 0.7, 4, 5, 6, 7].find((d) => open(x - d * dx, z - d * dz))
    assert.ok(d, key + ' approach')
    assert.equal(facing(x - d * dx, z - d * dz, -a)?.key, key)
    assert.notEqual(facing(x - d * dx, z - d * dz, Math.PI - a)?.key, key)
  }
  const s = directoryByKey
  assert.ok(s.union.z < s.collective.z && s.collective.z < s.gino.z)
  assert.ok(s.market.x < 0 && s.columbia.x < s.bagels.x && s.bagels.x < s.ups.x && s.ups.x < s.nails.x)
  assert.ok(s.boutique.x > 0 && s.blue.x < 0 && s.notary.x < s.collective.x)
})

test('Independent production bundle contains baked assets and uses only relative entry URLs', async () => {
  const { output } = await build({
    root: 'web/sellwood',
    configFile: false,
    base: './',
    logLevel: 'silent',
    build: { write: false },
  })
  const html = output.find((o) => o.fileName === 'index.html').source
  const links = Array.from(html.matchAll(/(?:src|href)="([^"]+)"/g), (m) => m[1]).filter(
    (url) => !url.startsWith('data:'),
  )
  assert.ok(links.length >= 2)
  for (const url of links) {
    assert.ok(url.startsWith('./assets/'), url)
    assert.ok(output.some((o) => o.fileName === url.slice(2)))
  }
  for (const ext of ['js', 'css', 'glb', 'png'])
    assert.ok(
      output.some((o) => o.fileName.endsWith('.' + ext)),
      ext,
    )
  for (const chunk of output.filter((o) => o.type === 'chunk')) {
    assert.ok(!Object.keys(chunk.modules).some((m) => /world\/(map|detail)\.json$/.test(m)))
  }
  const glb = readFileSync(new URL('../../world/sellwood/phonograph.glb', import.meta.url))
  const gltf = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)))
  for (const { primitives } of gltf.meshes)
    for (const { attributes } of primitives) {
      assert.ok(Number.isInteger(attributes.TEXCOORD_1))
      assert.notEqual(attributes.TEXCOORD_0, attributes.TEXCOORD_1)
    }
})
