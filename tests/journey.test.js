import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import * as T from 'three'
import { ground } from '../web/terrain.js'
import { city } from '../web/model.js'
import { clear } from '../web/city/clearance.js'
import { shopStops, storefrontView } from '../web/city/shops.js'
import { streetscape } from '../web/city/tiles.js'
import { world, doorstep } from '../web/lionheart/layout.js'
import { navigation } from '../web/nw23/map.js'
import { collision } from '../web/pearl-chinatown/district.js'
import { district } from '../web/downtown/scene.js'
import { district as mississippi } from '../web/mississippi/scene.js'
import { createJourney } from '../web/journey/guide.js'
import { cityURL, districts, selectedWalk, walks, trips, lucky, walkURL } from '../web/journey/routes.js'
import { playable } from '../web/shops/beaverton/registry.js'
import { directory } from '../tools/walk-places.mjs'

const root = 'https://example.org/my-portland/'
const from = (area) => cityURL('beaverton', area, root)
const areas = Object.keys(districts)
test('walk links preserve the Pages subpath from every district and reject mismatched legs', () => {
  for (const area of areas) {
    const here = new URL('?x=1#lionheart', from(area))
    for (const trip of trips) {
      for (const [index, key] of trip.legs.entries()) {
        const target = walks[key].area
        const next = walkURL(area, trip, key, here)
        assert.equal(next.pathname, from(target).pathname)
        assert.ok(next.pathname.startsWith('/my-portland/'))
        assert.equal(selectedWalk(target, next)?.index, index)
        assert.equal(selectedWalk(target, next + '#map'), null)
        if (area !== target) assert.equal(selectedWalk(area, next), null)
      }
    }
    for (const random of [0, 0.3, 0.5, 0.999999]) {
      const key = lucky(area, () => random)
      const target = walks[key].area
      assert.notEqual(area, target)
      assert.equal(selectedWalk(target, walkURL(area, { id: 'lucky' }, key, here)).key, key)
    }
  }
  assert.equal(selectedWalk('beaverton', root + '?walk=lucky&leg=constructor'), null)
  assert.equal(selectedWalk('nw23', root + '?walk=coffee&leg=kearney'), null)
})

test('one lightweight directory covers each playable district with unique deep links and explicit S flags', () => {
  const json = readFileSync('dist/web/places.json', 'utf8')
  assert.ok(json === JSON.stringify(directory), 'Rebuild the site when changing the directory')
  assert.deepEqual(Object.keys(directory), areas)
  const interactive = []
  for (const [area, places] of Object.entries(directory)) {
    const path = from(area).pathname.replace('/my-portland/', 'dist/')
    assert.ok(existsSync(path + 'index.html'))
    const keys = new Set()
    for (const [id, title, , inside] of places) {
      assert.match(id, /^[a-z0-9-]+$/i)
      assert.ok(title)
      assert.ok(!keys.has(id), id)
      keys.add(id)
      if (inside) interactive.push(area + '/' + id)
    }
  }
  assert.deepEqual(interactive, playable.map(shop=>shop.district+'/'+shop.slug))
  assert.ok(interactive.includes('beaverton/coffee-cup-choban'))
  assert.ok(interactive.includes('tigard/symposium-coffee-main-street'))
  const books = directory['pearl-chinatown'].filter(([, name]) => name.includes('Powell’s'))
  assert.equal(books.length, 1)
  assert.equal(books[0][0], 'shop-powells')
})

function beaverton() {
  const terrain = city(new T.Scene(), { add() {}, finish() {} })
  const obstacles = ground()
  const street = streetscape(new T.Group(), terrain, obstacles)
  const [x, z] = walks.watson.path[0]
  street.update({ x, z })
  return { street, open: (x, z) => clear(x, z) && !terrain.blocked(x, z) && !obstacles.blocked(x, z) }
}

test('Beaverton directory links land on clear ground, including stalls and edge-of-map stores', () => {
  const { open, street } = beaverton()
  const keys = new Set(directory.beaverton.map(([key]) => key))
  for (const shop of shopStops) {
    if (playable.some(s=>s.name === shop.name)) continue
    street.update(shop)
    const landing = storefrontView(shop, open)
    assert.equal(keys.has('store-' + shop.id), Boolean(landing), shop.name)
    if (landing) {
      const [x, z, dx, dz] = landing
      assert.ok(Math.hypot(x + dx - shop.x, z + dz - shop.z) < 1e-6)
    }
  }
})

test('every guided approach reaches its actual storefront in the recommended direction, including after a pause', () => {
  const maps = {
    beaverton: beaverton(),
    nw23: navigation(),
    'pearl-chinatown': collision(),
    downtown: district(new T.Scene()),
    mississippi: mississippi(new T.Scene()),
  }
  const [frontX, frontZ] = world(...doorstep)
  const [x, z] = walks.watson.path.at(-1)
  assert.ok(Math.hypot(frontX - x, frontZ - z) < 0.02)
  for (const [key, { area, path, focus }] of Object.entries(walks)) {
    const { open } = maps[area]
    const journey = createJourney(area, walkURL('beaverton', { id: 'lucky' }, key, root))
    const pos = { ...journey.entry }
    assert.ok(open(pos.x, pos.z), key)
    const walk = journey.guide({ stop() {} }, pos, open)
    assert.ok(walk.start())
    let lastYaw
    for (let i = 0; i < 2500 && walk.active; i++) {
      if (i === 140) {
        walk.stop()
        assert.equal(journey.read().active, false)
        assert.ok(walk.start())
      }
      const frame = walk.move(0.035)
      if (walk.active) lastYaw = frame.yaw
      assert.ok(open(pos.x, pos.z), key)
    }
    const [u, v] = path.at(-1)
    assert.ok(Math.hypot(pos.x - u, pos.z - v) < 0.001, key)
    assert.ok(Math.cos(lastYaw - Math.atan2(u - focus[0], v - focus[1])) > 0.99, key)
    assert.equal(walk.active, false)
    assert.equal(journey.read().active, false)
  }
})

test('manual detours rejoin only over clear ground and never teleport or reverse at the door', () => {
  const journey = createJourney('beaverton', root + '?walk=coffee&leg=watson')
  const [x, z] = walks.watson.path.at(-1)
  const pos = { x, z: z + 5 }
  let blocked = true
  const walk = journey.guide({ stop() {} }, pos, (a, b) => !blocked || Math.hypot(a - x, b - z - 5) < 1)
  assert.equal(walk.start(), false)
  assert.equal(journey.read().outside, true)
  assert.equal(pos.z, z + 5)
  blocked = false
  assert.equal(walk.start(), true)
  walk.move(0.12)
  assert.ok(Math.hypot(pos.x - x, pos.z - z - 5) <= 0.121)
  walk.stop()
  Object.assign(pos, { x, z })
  assert.ok(walk.start())
  walk.move(0.15)
  assert.equal(walk.active, false)
  assert.deepEqual(pos, { x, z })
})
