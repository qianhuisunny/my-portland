import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { plan, local, world, walkable, route, isCafeEdge, doorstep, foyer } from '../web/lionheart/layout.js'
import { blocks } from '../web/city/blocks.js'
import { clear } from '../web/city/clearance.js'

const free = (x, d) => walkable(x, d) || clear(...world(x, d))
test('Lionheart replaces exactly the Watson return, with one street entrance', () => {
  const b = blocks.find((b) => b.id === plan.building)
  assert.deepEqual(
    b.ring.map((_, i) => i).filter((i) => isCafeEdge(b, i)),
    [6, 7, 8, 9, 10, 11, 12],
  )
  assert.deepEqual(world(0, 0), b.ring[7])
  assert.equal(free(9, 7.34), false)
  assert.equal(free(9, 6.55), true)
  for (const i of [6, 7, 8, 12, 13]) {
    const p = b.ring[i]
    assert.ok(Math.hypot(...world(...local(...p)).map((v, j) => v - p[j])) < 0.001)
  }
  for (let x = 0.1; x < 10.8; x += 0.05) assert.equal(free(x, 0), x > 0.61 && x < 1.31)
  for (const point of [
    [-3.13, 5],
    [-1.25, 5.64],
    [1.26, 6.1],
    [6, 3.76],
    [2.28, 4.51],
    [10.26, 4.35],
    [3.5, 5.6],
    [0.2, 9.2],
  ])
    assert.ok(!free(...point), point.join())
})
test('street, register, pickup and all three seats have a continuous return path', () => {
  const stops = [doorstep, foyer, plan.counter, plan.pickup, ...plan.seats.map((s) => s.approach)]
  for (const start of stops)
    for (const end of stops) {
      const path = route(start, end, free)
      assert.ok(path, start + ' to ' + end)
      assert.deepEqual(path.at(-1), end)
      let [x, d] = start
      for (const [u, v] of path) {
        for (let i = 0; i <= 150; i++) assert.ok(free(x + ((u - x) * i) / 150, d + ((v - d) * i) / 150))
        x = u
        d = v
      }
    }
  assert.equal(
    route(doorstep, plan.counter, (x, d) => free(x, d) && Math.abs(d - 1.56) > 0.08),
    null,
  )
})
test('cafe GLBs retain lightmap UV1 on every baked part', () => {
  const names = ['exterior', 'interior']
  for (const name of names) {
    const file = readFileSync('shops/lionheart/' + name + '.glb')
    const gltf = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)))
    assert.ok(gltf.meshes.some((m) => m.name.endsWith('_glass')))
    assert.ok(gltf.buffers.every((b) => !b.uri))
    if (name === 'interior') {
      const receivers = gltf.meshes.filter((m) => m.name.startsWith('room_'))
      assert.ok(receivers.length >= 10)
      for (const m of receivers) assert.ok(m.primitives.every((p) => 'TEXCOORD_1' in p.attributes))
    }
  }
  const atlas = readFileSync('shops/lionheart/lightmaps/daylight.png')
  assert.equal(atlas.readUInt32BE(16), 1536)
})
