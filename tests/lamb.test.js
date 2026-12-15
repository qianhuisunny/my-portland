import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { mallPosts } from '../web/city/blocks.js'
import { floorPlan, restaurantPath } from '../web/shops/beaverton/restaurant.js'

const root = 'assets/shops/beaverton/happy-lamb-hot-pot/'
const plan = JSON.parse(readFileSync(root + 'interactions.json'))
const { walkable } = floorPlan(plan)
const { booths, register, rack, largeTables, secondaryExit, simmering } = plan.layout

test('Happy Lamb has a main entrance left of the center post, with a separate closed exit', () => {
  const posts = mallPosts({ id: plan.building }, plan.edges[0], Math.hypot(...plan.front))
  assert.equal(posts.length, 3)
  assert.ok(posts[1] > plan.door && posts[1] < secondaryExit)
  assert.ok(walkable(0, 0))
  assert.ok(!walkable(secondaryExit, 0))
  assert.ok(walkable(-5.5, 1.18))
  for (const [x,d] of [register, rack, ...booths, ...largeTables]) {
    assert.ok(!walkable(x,d), 'solid furniture at ' + [x,d])
  }
  for (const [x,d] of booths) {
    for (const side of [-1, 1]) assert.ok(!walkable(x,d+.75*side))
  }
})

test('Happy Lamb guests can return from either side of the booths and from the waiting area', () => {
  // Start in each branch, including the passage behind the host stand.
  const portal = [0, -.35]
  for (const from of [[-6.36,1.18],[1.8,6.71],[-1.6,5.37],[4.61,9.47],plan.stops.at(-1).point]) {
    const path = restaurantPath(plan, from, portal, walkable)
    assert.ok(path, 'No path back from ' + from)
    let [x,y] = from
    for (const [u,v] of path) {
      const count = Math.ceil(Math.hypot(x-u,y-v)/.01)
      for (let i=1; i<=count; i++) {
        assert.ok(walkable(x+(u-x)*i/count,y+(v-y)*i/count), 'Clipped furniture from ' + from)
      }
      x = u
      y = v
    }
    assert.deepEqual([x,y], portal)
  }
})

test('The bilingual short visit ends at a steaming booth, with the sightline on the pot', () => {
  assert.ok(plan.greeting && plan.greetingEn)
  plan.stops.forEach((stop, i)=>{
    assert.ok(stop.note && stop.noteEn)
    if (i) assert.ok(stop.action && stop.actionEn)
  })
  for (const [a,b] of simmering) assert.ok(booths.some(([x,y])=>a === x && b === y))
  const {point:[x,d],view:[a,b]} = plan.stops.at(-1)
  const [u,v] = simmering[0]
  assert.ok(Math.hypot(a-u,b-v) < .1)
  assert.ok(Math.hypot(x-u,d-v) > 1)
})

test('Separate room meshes keep architectural UVs and the Cycles diffuse atlas', () => {
  const data = readFileSync(root + 'interior.glb')
  const scene = JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)))
  const byName = new Map(scene.meshes.map(m=>[m.name,m.primitives[0].attributes]))
  for (const name of ['room_floor','room_wood','room_paint','detail_steel','detail_seat','detail_stone']) {
    const attributes = byName.get(name)
    assert.ok(attributes && 'TEXCOORD_0' in attributes, name)
    if (name.startsWith('room_')) {
      assert.ok('TEXCOORD_1' in attributes)
      assert.notEqual(attributes.TEXCOORD_0, attributes.TEXCOORD_1)
    }
  }
})
