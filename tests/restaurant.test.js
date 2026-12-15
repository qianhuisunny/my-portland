import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildingByID, edges } from '../web/city/blocks.js'
import { clear } from '../web/city/clearance.js'
import { entryFor, shopAt } from '../web/shops/beaverton/registry.js'
import { floorPlan, restaurantPath } from '../web/shops/beaverton/restaurant.js'

for (const slug of ['happy-lamb-hot-pot', 'yuzu']) {
  const root = 'assets/shops/beaverton/' + slug + '/'
  const plan = JSON.parse(readFileSync(root + 'interactions.json'))
  const { world, local, walkable, start } = floorPlan(plan)
  test(slug + ' matches its existing bay and leaves the adjacent entrances alone', () => {
    const building = buildingByID.get(plan.building)
    const found = []
    edges(building, (x, z, a, width, i) => {
      if (shopAt(building, i) !== slug) return
      found.push(i)
      assert.ok(Math.hypot(x - plan.origin[0], z - plan.origin[1]) < 0.01)
      assert.ok(Math.hypot(width * Math.cos(a) - plan.front[0], width * Math.sin(a) - plan.front[1]) < 0.01)
    })
    assert.deepEqual(found, plan.edges)
    assert.equal(entryFor('shop-' + slug), entryFor(slug))
    assert.equal(entryFor(slug).frontage.building, plan.building)
    assert.ok(clear(...start().slice(0, 2)))
  })

  test(slug + ' has a continuous approach, passable stops and solid walls', () => {
    const free = (x, d) => walkable(x, d) || (d <= 0 && clear(...world(x, d)))
    const entrance = [0, -plan.distance]
    let current = entrance
    for (const target of [...plan.stops.map((s) => s.point), entrance]) {
      const path = restaurantPath(plan, current, target, free)
      assert.ok(path, 'unreachable ' + target)
      for (const next of path) {
        const n = Math.max(1, Math.ceil(Math.hypot(next[0] - current[0], next[1] - current[1]) / 0.02))
        for (let i = 1; i <= n; i++)
          assert.ok(free(...next.map((v, j) => current[j] + ((v - current[j]) * i) / n)))
        current = next
      }
      assert.deepEqual(current, target)
    }
    assert.ok(!walkable(0, plan.depth + 0.01))
    assert.ok(!walkable(plan.door + 0.01, 0))
    assert.ok(!walkable(-20, 2))
    assert.ok(plan.stops.length >= 2)
    for (const [
      i,
      {
        point: [x, d],
        view,
        note,
        action,
      },
    ] of plan.stops.entries()) {
      const [a, b] = local(...world(x, d))
      assert.ok(walkable(a, b) && Math.hypot(a - x, b - d) < 1e-6)
      assert.ok(view.length === 3 && view.every(Number.isFinite))
      assert.ok(note && (!i || action))
    }
  })

  test(slug + ' has painted geometry and a separate diffuse atlas for the room', () => {
    for (const part of ['exterior', 'interior']) {
      const buf = readFileSync(root + part + '.glb')
      assert.equal(buf.toString('ascii', 0, 4), 'glTF')
      const gltf = JSON.parse(buf.toString('utf8', 20, 20 + buf.readUInt32LE(12)))
      assert.ok(gltf.meshes.every((m) => m.primitives.every((p) => 'COLOR_0' in p.attributes)))
      if (part === 'interior') {
        const room = gltf.nodes.find((n) => n.name.startsWith('room_'))
        const attrs = gltf.meshes[room.mesh].primitives[0].attributes
        assert.ok('TEXCOORD_1' in attrs && attrs.TEXCOORD_0 !== attrs.TEXCOORD_1)
        assert.equal(readFileSync(root + 'lightmaps/daylight.png').toString('ascii', 1, 4), 'PNG')
      }
    }
  })
}
