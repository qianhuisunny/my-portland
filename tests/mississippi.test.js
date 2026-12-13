import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import * as T from 'three'
import { blocks, carts, map, offset, shops, lookingAt, rise } from '../web/mississippi/district.js'
import { district } from '../web/mississippi/scene.js'
import { trail, guide, movePlayer, shopView, startFor } from '../web/mississippi/navigation.js'
import { stops, shopNote } from '../web/mississippi/itinerary.js'
import { edges } from '../web/city/blocks.js'

const scene = new T.Scene()
const model = district(scene)

test('Mississippi and Williams retain their shared origin and six walkable cross streets', () => {
  assert.ok(Math.abs(offset[0] - 10319.76) < 0.001)
  assert.ok(Math.abs(offset[1] + 7224.1) < 0.001)
  const avenues = ['N Mississippi Ave', 'N Williams Ave'].map(
    (name) => new Set(map.roads[name].flat().map(String)),
  )
  for (const street of ['Skidmore', 'Mason', 'Shaver', 'Failing', 'Beech', 'Fremont']) {
    const lines = map.roads['N ' + street + ' St']
    const [west, east] = avenues.map((avenue) => lines.flat().find((p) => avenue.has(String(p))))
    assert.ok(east[0] - west[0] > 680 && east[0] - west[0] < 700, street)
    // Ways can reverse at intersections. Join only identical OSM endpoints.
    const graph = new Map()
    for (const line of lines)
      for (let i = 1; i < line.length; i++) {
        const a = line[i - 1],
          b = line[i]
        if (Math.min(a[0], b[0]) < west[0] || Math.max(a[0], b[0]) > east[0]) continue
        for (const [p, q] of [
          [a, b],
          [b, a],
        ]) {
          if (!graph.has(String(p))) graph.set(String(p), [])
          graph.get(String(p)).push(String(q))
        }
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 8)
        for (let j = 0; j <= n; j++) {
          const x = a[0] + ((b[0] - a[0]) * j) / n,
            z = a[1] + ((b[1] - a[1]) * j) / n
          assert.ok(model.open(x, z), street + ' blocked at ' + [x, z])
        }
      }
    const connected = new Set([String(west)])
    for (const node of connected) for (const next of graph.get(node) ?? []) connected.add(next)
    assert.ok(connected.has(String(east)), street)
  }
})

test('the signed walk runs end to end in both directions and every stop has a clear connector', () => {
  assert.ok(trail.metres > 2200 && trail.metres < 2400)
  assert.equal(new Set(stops.map((s) => s.id)).size, 19)
  for (const s of stops) {
    assert.ok(model.open(s.x, s.z), s.id)
    assert.ok(guide({ ...s }, model.open).start(), s.id)
  }
  for (const reverse of [false, true]) {
    const [x, z] = trail.path.at(reverse ? -1 : 0)
    const p = { x, z },
      walk = guide(p, model.open)
    assert.ok(walk.start())
    let distance = 0
    for (let i = 0; i < 30000 && walk.active; i++) distance += walk.move([0.05, 0.112, 0.24][i % 3]).traveled
    assert.ok(!walk.active)
    assert.ok(Math.abs(distance - trail.metres) < 0.0001)
    assert.deepEqual([p.x, p.z], trail.path.at(reverse ? 0 : -1))
  }
})

test('each numbered shop occupies its own bay and has an unobstructed discoverable side', () => {
  const directory = new Set()
  for (const block of blocks)
    edges(block, (_, z, a, w, i) => {
      const bays = block.bays.get(i)
      if (!bays) return
      let last = -w / 2
      for (const s of bays) {
        assert.ok(s.w > 0 && Math.abs(s.t - s.w / 2 - last) < 0.011, block.id.toString())
        last = s.t + s.w / 2
        if (!s.name) continue
        assert.ok(Math.abs(s.z - z - Math.sin(a) * s.t) < 0.001, s.name)
        if (s.avenue === 'Failing') {
          assert.ok(Math.cos(a) > 0.95 && s.z < 17.6)
          assert.equal(s.address, '855 N Failing St')
          directory.add(s)
          continue
        }
        const center = s.avenue === 'Williams' ? 648 : -42
        assert.ok((s.x - center) * Math.sin(a) > 0, s.name)
        directory.add(s)
      }
      assert.ok(Math.abs(last - w / 2) < 0.011)
    })
  assert.equal(directory.size, 118)
  assert.equal(carts.length, 9)
  assert.equal(shops.find((s) => s.name === '220 Salon').address, '855 N Failing St')
  assert.equal(shops.find((s) => s.name === 'Ora et Labora').address, '3928 N Williams Ave')
  assert.ok(carts.some((s) => s.name === 'MidCity SmashedBurger'))
  assert.ok(!shops.some((s) => s.name === 'Burger Stevens'))
  assert.ok(shops.filter((s) => s.site).length >= 100)
  assert.equal(new Set(shops.map((s) => s.slug)).size, shops.length)
  for (const s of shops) {
    const view = startFor('shop-' + s.slug, model)
    assert.ok(view && model.open(view.x, view.z), s.name)
    assert.equal(lookingAt(view.x, view.z, Math.atan2(-view.dx, -view.dz), model.clear), s)
    assert.ok(shopNote(s).length > 20 && s.address, s.name)
    if (s.site) assert.equal(new URL(s.site).protocol, 'https:')
  }
  const row = (names) => names.map((n) => shops.find((s) => s.name === n).z)
  for (const names of [
    ['BAR BAR', 'Mississippi Studios', 'The Siren Theater', 'Sunlan Lighting'],
    ['The Meadow', 'Rose City Comics', 'GiftyKitty', 'Kate’s Ice Cream'],
    ['Workshop Vintage', 'Mod Salon', 'Either/Or'],
    ['Eem', 'Kayo’s Ramen Bar', 'EaT Oyster Bar', 'SpielWerk Toys', 'Circle Round'],
  ]) {
    assert.deepEqual(
      row(names),
      row(names).sort((a, b) => a - b),
    )
  }
})

test('parklets, shop thresholds and carts block walking but the Prost aisle stays clear', () => {
  for (const [x, z] of [[-46.49, -49.63], [-60.2, -378.47], [654.82, 37], ...carts.map((c) => [c.cx, c.cz])])
    assert.ok(!model.open(x, z))
  for (let x = -47; x > -69; x -= 0.1) assert.ok(model.open(x, -375), String(x))
  const s = shops.find((s) => s.name === 'Sunlan Lighting')
  const p = shopView(s, model)
  for (let i = 0; i < 80; i++) movePlayer(p, -0.1, 0, model.open)
  assert.ok(p.x > s.x && p.x < s.x + 0.5)
  assert.ok(Number.isFinite(rise(p.x, p.z)))
})

test('street tiles stream visible glazing, merchandise and warm light, with working white shell replacements', () => {
  model.layers(true)
  assert.ok(scene.children.some((n) => n.userData.whitebox && !n.visible))
  assert.ok(model.update(stops[6]))
  const previous = model.group.children.slice()
  assert.equal(model.update(stops[6]), false)
  for (const stop of [stops[6], stops[9], stops[15]]) {
    model.update(stop)
    let glass = 0,
      bounce = 0
    model.group.traverse((mesh) => {
      if (!mesh.isInstancedMesh) return
      assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
      if (mesh.material.transparent && !mesh.material.depthWrite) glass += mesh.count
      if (mesh.material.emissiveIntensity === 0.37) bounce += mesh.count
    })
    assert.ok(glass > 10 && bounce > 10, stop.id)
  }
  assert.ok(previous.every((tile) => !tile.parent))
  model.layers(false)
  assert.ok(!model.group.visible && scene.children.some((n) => n.userData.whitebox && n.visible))
  assert.ok(
    scene.children.some(
      (n) => n.visible && n.isGroup && n.children.some((m) => m.count === map.trees.length),
    ),
  )
  model.layers(true)
  assert.ok(model.group.visible)
})

test('the Mississippi Pages entry loads its own relative JS and CSS and a metre-resolution bake', () => {
  const dir = 'dist/web/mississippi/'
  const html = readFileSync(dir + 'index.html', 'utf8')
  assert.match(html, /Mississippi/)
  const paths = Array.from(html.matchAll(/(?:src|href)="([^"]+)"/g), (m) => m[1])
  for (const ext of ['.js', '.css']) {
    const path = paths.find((p) => p.endsWith(ext))
    assert.match(path, /^\.\/assets\/[\w-]+\.(?:js|css)$/)
    assert.ok(statSync(dir + path).size > 0)
  }
  const png = readFileSync('world/mississippi/sky.png')
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1056, 1056])
})
