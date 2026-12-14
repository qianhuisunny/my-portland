import { test } from 'node:test'
import { downtown, cuts } from '../tools/tour-downtown.mjs'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import * as T from 'three'
import { blocks, detail, inBounds, map, offset, shops, lookingAt, rise } from '../web/downtown/district.js'
import { district } from '../web/downtown/scene.js'
import { trail, guide, shopView, startFor } from '../web/downtown/navigation.js'
import { stops, shopNote } from '../web/downtown/itinerary.js'
import { edges } from '../web/city/blocks.js'

const scene = new T.Scene()
const model = district(scene)

test('Downtown retains real distances, river limits, tracks and sloping streets', () => {
  assert.ok(Math.abs(offset[0] - 10163.4) < 0.001 && Math.abs(offset[1] + 2333.94) < 0.001)
  assert.deepEqual(map.extent, [-960, -1632, 960, 1632])
  assert.ok(blocks.length > 1500 && map.tracks.length > 30 && detail.platform.length > 25)
  assert.ok(detail.ramp.length > 1000 && detail.cross.length > 750 && detail.stall.length > 1000)
  assert.ok(map.mapped > 800 && map.trees.length > map.mapped)
  for (const [x, z] of [
    [-180, -1320],
    [-500, -510],
    [450, 850],
    [690, 1020],
  ]) {
    assert.ok(inBounds(x, z))
    assert.ok(Number.isFinite(rise(x, z)))
  }
  assert.ok(!inBounds(640, 0) && !inBounds(855, 1022) && !inBounds(350, -401))
  for (const name of [
    'SW Broadway',
    'SW Yamhill St',
    'SW 6th Ave',
    'S Bond Ave',
    'S Moody Ave',
    'S Curry St',
  ])
    assert.ok(map.roads[name]?.length, name)
  const square = stops[0],
    campus = startFor('psu'),
    tram = startFor('tram')
  assert.equal(square.id, 'pioneer')
  assert.ok(campus.x < square.x && campus.z - square.z > 700)
  assert.ok(tram.x - campus.x > 850 && tram.z - campus.z > 1250)
  assert.ok(!model.open(466.93, 857.69) && !model.open(-107, -1293) && !model.open(-169, -639))
})

test('All Downtown stops join the same continuous walk in both directions', () => {
  assert.ok(trail.metres > 3400 && trail.metres < 5700)
  assert.equal(new Set(stops.map((s) => s.id)).size, 16)
  let station = 0
  for (const [x, z] of trail.path) {
    const next = stops[station]
    if (next && Math.hypot(x - next.x, z - next.z) < 12) station++
  }
  assert.equal(station, stops.length)
  for (const s of stops) {
    assert.ok(model.open(s.x, s.z) && s.note.length > 10, s.id)
    assert.ok(guide({ ...s }, model.open).start(), s.id)
  }
  for (const direction of [1, -1]) {
    const [x, z] = trail.path.at(direction === 1 ? 0 : -1)
    const pos = { x, z }
    const walk = guide(pos, model.open)
    assert.ok(walk.start())
    let distance = 0
    for (let i = 0; walk.active && i < 65000; i++) distance += walk.move([0.05, 0.112, 0.176][i % 3]).traveled
    assert.ok(Math.abs(distance - trail.metres) < 0.001, 'blocked at ' + [pos.x, pos.z])
    assert.deepEqual([pos.x, pos.z], trail.path.at(direction === 1 ? -1 : 0))
  }
})

test('Each Downtown storefront has a visible approach, depth, and a solid threshold', () => {
  assert.equal(new Set(shops.map((s) => s.slug)).size, 19)
  const seen = new Set()
  for (const b of blocks)
    edges(b, (x, z, a, w, i) => {
      if (!b.bays.has(i)) return
      let edge = -w / 2
      for (const s of b.bays.get(i)) {
        assert.ok(s.w > 0 && Math.abs(s.t - s.w / 2 - edge) < 0.011)
        edge = s.t + s.w / 2
        if (!s.name) continue
        assert.ok(Math.hypot(s.x - x - Math.cos(a) * s.t, s.z - z - Math.sin(a) * s.t) < 0.001)
        assert.ok(!model.open(s.x, s.z), s.name)
        const v = shopView(s, model)
        assert.ok(v && model.open(v.x, v.z), s.name)
        assert.equal(lookingAt(v.x, v.z, Math.atan2(-v.dx, -v.dz), model.clear), s)
        assert.deepEqual(startFor('shop-' + s.slug, model), v)
        assert.ok(shopNote(s).length > 10)
        seen.add(s)
      }
      assert.ok(Math.abs(edge - w / 2) < 0.011)
    })
  assert.equal(seen.size, shops.length)
  const apple = shops.find((s) => s.slug === 'apple-pioneer-place')
  assert.ok(apple.w > 50 && Math.cos(apple.a) < -0.9)
})

test('Landmarks and glazing render in streamed tiles and switch to white shells', () => {
  let first
  for (const id of ['pioneer', 'place', 'psu', 'tilikum', 'tram']) {
    const s = startFor(id)
    assert.ok(model.update(s))
    const nearTiles = model.group.children.filter((o) => o.isGroup)
    assert.ok(nearTiles.length > 0 && nearTiles.length < 70)
    let glazing = 0,
      lit = 0
    model.group.traverse((node) => {
      if (node.isInstancedMesh) {
        assert.ok(node.instanceMatrix.array.every(Number.isFinite), id)
        if (node.material.transparent) glazing += node.count
        if (node.material.emissiveIntensity === 0.37) lit += node.count
      }
    })
    if (id === 'place' || id === 'psu') assert.ok(glazing && lit, id)
    if (!first) first = nearTiles[0]
  }
  assert.equal(first.parent, null)
  const closures = scene.children.filter((m) => m.userData.whitebox)
  assert.ok(closures.length > 0)
  for (const gold of [false, true]) {
    model.layers(gold)
    assert.equal(model.group.visible, gold)
    assert.ok(closures.every((m) => m.visible !== gold))
  }
})

test('Downtown production entry and local sky light map resolve under the Pages prefix', () => {
  const html = readFileSync('dist/web/downtown/index.html', 'utf8')
  for (const ext of ['js', 'css']) {
    const link = Array.from(html.matchAll(/(?:src|href)="([^"]+)"/g), (m) => m[1]).find((p) =>
      p.endsWith('.' + ext),
    )
    assert.ok(link?.startsWith('./assets/'))
    assert.ok(statSync('dist/web/downtown/' + link).size > 100)
  }
  const sky = readFileSync('world/downtown/sky.png')
  assert.deepEqual([sky.readUInt32BE(16), sky.readUInt32BE(20)], [960, 1632])
})

test('The Downtown recording stays walkable and turns smoothly inside each shot', () => {
  const starts = [0, ...cuts, 108]
  for (let i = 1; i < starts.length; i++) {
    const from = starts[i - 1],
      to = starts[i]
    let previous = downtown(from),
      metres = 0
    const pan = [],
      tilt = []
    for (let frame = from * 30; frame < to * 30; frame++) {
      const p = downtown(frame / 30)
      const stride = Math.hypot(p.x - previous.x, p.z - previous.z)
      assert.ok(model.open(p.x, p.z), 'Blocked camera at frame ' + frame)
      assert.ok(stride < 2.6 / 30)
      assert.ok(Math.abs(p.yaw - previous.yaw) < 0.02 && Math.abs(p.pitch - previous.pitch) < 0.02)
      pan.push(p.yaw)
      tilt.push(p.pitch)
      metres += stride
      previous = p
    }
    assert.ok(metres > (to - from) * 0.65)
    assert.ok(Math.max(...pan) - Math.min(...pan) > 0.4)
    assert.ok(Math.max(...tilt) - Math.min(...tilt) > 0.05)
  }
})
