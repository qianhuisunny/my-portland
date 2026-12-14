import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Group } from 'three'
import { buildingByID, edges } from '../web/city/blocks.js'
import { clear } from '../web/city/clearance.js'
import { entryFor, shopAt } from '../web/shops/beaverton/registry.js'
import { plan, world, local, start, walkable, course } from '../web/shops/beaverton/1st-street-pocha/layout.js'
import { createPeople, queuePositions } from '../web/shops/beaverton/1st-street-pocha/people.js'
import { supper } from '../web/shops/beaverton/1st-street-pocha/supper.js'

test('Pocha uses its mapped bay, an unobstructed street arrival and a narrow vestibule', () => {
  const building = buildingByID.get(plan.building)
  let matched = 0
  edges(building, (x, z, a, width, i) => {
    if (shopAt(building, i) !== '1st-street-pocha') return
    matched++
    assert.equal(i, 14)
    assert.ok(Math.hypot(x - plan.origin[0], z - plan.origin[1]) < 0.01)
    assert.ok(Math.abs(width - Math.hypot(...plan.front)) < 0.01)
    assert.ok(Math.abs(Math.cos(a) - Math.cos(Math.atan2(plan.front[1],plan.front[0]))) < 0.01)
  })
  assert.equal(matched, 1)
  assert.equal(entryFor('shop-1st-street-pocha'), entryFor('1st-street-pocha'))
  assert.equal(clear(...start().slice(0,2)), true)
  for (const [x,d] of [plan.seat, plan.hall, [0,0], [0.77,-4.1]]) {
    const [u,v] = local(...world(x,d))
    assert.ok(Math.hypot(u-x,v-d) < 1e-6)
  }
  assert.ok(walkable(0,1) && !walkable(0.65,1) && !walkable(...plan.seat))
  assert.ok(!walkable(-0.88,3) && !walkable(0,10))
})

test('the guided route clears street, queue and doorway in both directions', () => {
  for (const [from, goal] of [[plan.arrival,'enter'], [plan.hall,'leave'], [[0.7,8.1],'leave']]) {
    let [x,d] = from
    for (const [u,v] of course(from,goal)) {
      for (let i=0; i<=100; i++) {
        const a = x+(u-x)*i/100, b = d+(v-d)*i/100
        assert.ok(walkable(a,b) || clear(...world(a,b)), [a,b].join(','))
        assert.ok(queuePositions.every(([px,pz]) => Math.hypot(px-a,pz+b)>0.42))
      }
      x=u
      d=v
    }
  }
})

test('dining room uses an independent lightmap UV and both meshes have vertex colours', () => {
  const root = 'assets/shops/beaverton/1st-street-pocha/'
  for (const name of ['exterior','interior']) {
    const buf = readFileSync(root + name + '.glb')
    assert.equal(buf.toString('ascii',0,4),'glTF')
    const gltf = JSON.parse(buf.toString('utf8',20,20+buf.readUInt32LE(12)))
    assert.ok(gltf.meshes.every(m => m.primitives.every(p => 'COLOR_0' in p.attributes)))
    if (name === 'interior') {
      const room = gltf.nodes.find(n => n.name.startsWith('room_'))
      const attrs = gltf.meshes[room.mesh].primitives[0].attributes
      assert.ok('TEXCOORD_1' in attrs && attrs.TEXCOORD_0 !== attrs.TEXCOORD_1)
      const uv = gltf.accessors[attrs.TEXCOORD_1]
      assert.equal(uv.componentType, 5126)
      const view = gltf.bufferViews[uv.bufferView]
      const base = 28 + buf.readUInt32LE(12) + (view.byteOffset || 0) + (uv.byteOffset || 0)
      for (let i = 0; i < uv.count; i++) {
        const offset = base + (view.byteStride || 8) * i
        for (const t of [buf.readFloatLE(offset), buf.readFloatLE(offset + 4)]) assert.ok(t >= 0 && t <= 1)
      }
    }
  }
  const atlas = readFileSync(root+'lightmaps/night.png')
  assert.equal(atlas.readUInt32BE(16),512)
  assert.equal(atlas.readUInt32BE(20),512)
})

test('queue advances on admission and resets, both dishes support repeat visits', () => {
  const { group, queue, update } = createPeople()
  assert.equal(queue.positions.length,5)
  const before = queue.children[0].instanceMatrix.array.slice()
  update(1,true,false,true)
  update(4,true,false,true)
  assert.notDeepEqual(queue.children[0].instanceMatrix.array,before)
  update(0,false,false,true)
  assert.deepEqual(queue.children[0].instanceMatrix.array,before)
  const table = new Group()
  const meal = supper(table)
  for (const { id } of plan.dishes) {
    for (const bite of [0,1,2]) {
      meal.update(1,id,bite,0)
      meal.update(2,id,bite,0.8)
      meal.update(3,id,bite,0)
    }
  }
  for (const g of [group,table]) {
    g.updateMatrixWorld(true)
    g.traverse(m=>assert.ok(m.matrixWorld.elements.every(Number.isFinite)))
  }
})
