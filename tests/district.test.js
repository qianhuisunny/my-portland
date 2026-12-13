import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { ground } from '../web/terrain.js'
import { city } from '../web/model.js'
import { blocks } from '../web/city/blocks.js'
import { rise, drape } from '../web/city/grade.js'
import { clear } from '../web/city/clearance.js'
import { streetscape } from '../web/city/tiles.js'
import { library } from '../web/city/kit.js'
import { track, service, railService } from '../web/city/transit.js'
import { guidedWalk, metres } from '../web/city/guide.js'
import { places, notes, nearestPlace } from '../web/city/destinations.js'
import walk from '../world/city/walk.json' with { type: 'json' }
import d from '../world/city/district.json' with { type: 'json' }

const terrain = city(new T.Scene(), { add() {}, finish() {} })
const obstacles = ground()
const root = new T.Group()
const district = streetscape(root, terrain, obstacles)
const open = (x, z) => clear(x, z) && !terrain.blocked(x, z) && !obstacles.blocked(x, z)
test('continuous relief has a common origin and draped triangles follow the surface', () => {
  assert.equal(rise(0, 0), 0)
  assert.ok(rise(125, 240) > rise(-12, -493) + 3)
  let count = 0
  drape(
    [
      [-185, 0, 282],
      [-151, 0, -420],
      [440, 0, -215],
    ],
    (a, b, c) => {
      const verts = [a, b, c]
      const mid = (k) => verts.reduce((s, p) => s + p[k] / 3, 0)
      const mean = verts.reduce((s, p) => s + rise(p[0], p[2]) / 3, 0)
      assert.ok(Math.abs(mean - rise(mid(0), mid(2))) < 1e-6)
      count++
    },
  )
  assert.ok(count > 50)
})
test('every game stop is clear, reachable from the route, and renders finite geometry', () => {
  assert.equal(blocks.length, d.blocks.length)
  const visited = new Set()
  for (const [name, , [x, z]] of places) {
    assert.ok(notes[name]?.length > 20, name)
    assert.ok(open(x, z), name)
    const p = { x, z }
    const guide = guidedWalk(p, open)
    assert.ok(guide.start(), name)
    district.update(p)
    district.animate(p, 0.016)
    root.traverseVisible((o) => {
      if (!o.isMesh || visited.has(o.uuid)) return
      visited.add(o.uuid)
      o.computeBoundingBox?.()
      const a = o.boundingBox || o.geometry.boundingBox
      if (a) assert.ok([...a.min, ...a.max].every(Number.isFinite), name)
    })
  }
  assert.ok(visited.size > 100)
})
test('the full walk works at variable frame rates with actual static collisions, in both directions', () => {
  assert.ok(metres > 2700 && metres < 3300)
  for (const reverse of [false, true]) {
    const [x, z] = reverse ? walk.at(-1) : walk[0]
    const pos = { x, z },
      guide = guidedWalk(pos, open)
    assert.ok(guide.start())
    let length = 0
    for (let i = 0; guide.active && i < 100000; i++) {
      const step = guide.move([0.05, 0.112, 0.24][i % 3])
      length += step.traveled
      assert.ok(open(pos.x, pos.z))
    }
    assert.ok(Math.abs(length - metres) < 0.01, JSON.stringify({ pos, length, metres }))
    assert.deepEqual([pos.x, pos.z], reverse ? walk[0] : walk.at(-1))
  }
})
test('eastbound service stops at Central and Transit Center and advances continuously between', () => {
  const p = track.at(service(0))
  assert.ok(Math.hypot(p[0] + 12, p[1] + 493) < 1)
  assert.equal(service(0), service(12))
  let stopped = false
  for (let i = 1; i < 125; i++) {
    const ds = service(i) - service(i - 1)
    assert.ok(ds >= 0 && ds <= 11.001)
    const [x, z] = track.at(service(i))
    if (ds === 0 && Math.hypot(x - 437, z + 602) < 4) stopped = true
  }
  assert.ok(stopped)
})
test('Blender vehicle and sky visibility are local and the source train line is connected', () => {
  const glb = readFileSync('world/city/bus.glb')
  assert.equal(glb.toString('ascii', 0, 4), 'glTF')
  assert.equal(glb.readUInt32LE(8), glb.length)
  const sky = readFileSync('world/city/sky.png')
  assert.equal(sky.readUInt32BE(16), 1200)
  assert.equal(sky.readUInt32BE(20), 960)
  for (let i = 1; i < d.track.length; i++) assert.notDeepEqual(d.track[i - 1], d.track[i])
})

test('walkers pass the platform and clear a moving or dwelling train without clipping', () => {
  for (const delay of [0, 5, 175, 188, 200, 211]) {
    const run = railService(library(), new T.Group(), ground())
    const pos = { x: -31, z: -482 }
    run(pos, delay)
    const guide = guidedWalk(pos, open, run.contains)
    assert.ok(guide.start())
    for (let i = 0; i < 1500 && pos.z > -515; i++) {
      guide.move(2.25 * 0.05)
      run(pos, 0.05)
      assert.ok(!run.contains(pos.x, pos.z), JSON.stringify({ delay, pos }))
    }
    assert.ok(pos.z <= -515, JSON.stringify({ delay, pos }))
  }
})

test('place notes stay available through the market past the entrance', () => {
  const { dist, place } = nearestPlace(149, 167)
  assert.equal(place[0], 'market')
  assert.ok(dist < 34)
  for (const [key, , [x, z]] of places) assert.equal(nearestPlace(x, z).place[0], key)
})
