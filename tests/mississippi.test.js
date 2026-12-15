import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import * as T from 'three'
import {
  blocks,
  carts,
  map,
  offset,
  shops,
  lookingAt,
  rise,
  survey,
  windows,
} from '../web/mississippi/district.js'
import { district } from '../web/mississippi/scene.js'
import { trail, guide, movePlayer, shopView, startFor } from '../web/mississippi/navigation.js'
import { stops, shopNote } from '../web/mississippi/itinerary.js'
import { edges } from '../web/city/blocks.js'

import { frames } from '../world/mississippi/cameras.js'
import { park } from '../web/mississippi/vehicles.js'
import { nearby, nextPlace, toggleWish, wishes } from '../web/mississippi/browse.js'
import { coffeeWindow, displayInsert } from '../web/mississippi/display.js'
import { chooseWindow } from '../web/mississippi/glazing.js'
import { progress, record } from '../web/mississippi/progress.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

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

test('the 14 reviewed addresses and two courtyards share pinned views with the fieldbook', () => {
  const pins = new Set()
  assert.equal(frames.length, 16)
  assert.equal(new Set(frames.map((f) => f.id)).size, 16)
  const audited = shops.filter((s) => s.evidence)
  assert.equal(audited.length, 24)
  assert.ok(shops.every((s) => s.site && new URL(s.site).protocol === 'https:'))
  for (const f of frames) {
    const params = new URL(f.source).searchParams
    const [lat, lon] = params.get('viewpoint').split(',').map(Number)
    assert.equal(f.x, (lon - map.origin[1]) * 78180)
    assert.equal(f.z, (map.origin[0] - lat) * 111140)
    assert.equal(f.yaw, (-Number(params.get('heading')) * Math.PI) / 180)
    assert.equal(f.pitch, (Number(params.get('pitch')) * Math.PI) / 180)
    assert.equal(f.fov, Number(params.get('fov')))
    assert.ok(params.get('pano') && !pins.has(params.get('pano')))
    pins.add(params.get('pano'))
    const group = audited.filter((s) => s.evidence.camera === f)
    assert.equal(group.length, f.id === 'prost' ? 9 : 1, f.id)
    for (const s of group) {
      assert.ok(s.evidence.status && s.evidence.label, s.name)
      if (s.kind === 'cart') continue
      const dx = s.x - f.x,
        dz = s.z - f.z
      const depth = -dx * Math.sin(f.yaw) - dz * Math.cos(f.yaw)
      const side = dx * Math.cos(f.yaw) - dz * Math.sin(f.yaw)
      assert.ok(depth > 0 && Math.abs(side) < ((depth * 16) / 9) * Math.tan((f.fov * Math.PI) / 360), s.name)
      const p = shopView(s, model)
      if (s.kind !== 'landmark') assert.equal(chooseWindow(p.x, p.z, Math.atan2(-p.dx, -p.dz)), s)
    }
  }
  assert.equal(shops.find((s) => s.evidence?.key === 'kitchen').kind, 'landmark')
  assert.equal(shops.find((s) => s.evidence?.key === 'coffee').kind, 'roastery')
  for (const s of audited.filter((s) => s.evidence.former)) {
    assert.deepEqual(startFor('shop-' + s.evidence.oldSlug, model), shopView(s, model))
  }
})

test('the former Delta bay is separate from Crow Bar and the salon corner is glazed', () => {
  const pub = shops.find((s) => s.name === 'Crow Bar')
  const view = shopView(pub, model)
  const delta = new T.Vector2(Math.cos(pub.a), Math.sin(pub.a))
  const origin = new T.Vector2(pub.x, pub.z)
  const focus = new T.Vector2(view.x + view.dx, view.z + view.dz)
  assert.ok(focus.clone().sub(origin).dot(delta) < -1.5)
  const former = origin.clone().addScaledVector(delta, pub.w * 0.274)
  const position = former.clone().addScaledVector(new T.Vector2(-delta.y, delta.x), 1.73)
  assert.notEqual(lookingAt(position.x, position.y, -pub.a, model.clear), pub)
  const salon = blocks.find((b) => b.id === 527325191)
  assert.deepEqual(
    salon.ring.map((_, i) => i).filter((i) => windows(salon, i)),
    [0, 5, 6],
  )
})

test('curb vehicles share geometry across tiles and match the original parking footprint', () => {
  const rows = [
    [0, 0, 0, 0, 0],
    [1, 0, 0, 0, 1],
    [2, 0, 0, 0, -1],
  ]
  const first = new T.Group(),
    next = new T.Group()
  park(first, rows)
  park(next, rows)
  assert.equal(first.children.length, 2)
  assert.equal(
    first.children.reduce((n, m) => n + m.count, 0),
    3,
  )
  for (const mesh of first.children) {
    const g = mesh.geometry
    assert.equal(g, next.getObjectByName(mesh.name).geometry)
    assert.equal(g.attributes.position.count, g.attributes.coating.count)
    assert.ok(g.attributes.normal.array.every(Number.isFinite))
    g.computeBoundingBox()
    const { min, max } = g.boundingBox
    assert.ok(min.y >= 0 && max.y < 1.8 && max.y > 1.44)
    // The outer mirrors and plates sit slightly beyond the metal panels.
    assert.ok(min.x >= -2.19 && max.x <= 2.19 && min.z >= -1.05 && max.z <= 1.05)
  }
})

test('99 read entries leave 28 distinct destinations and an optional priority, independent of walk stops', () => {
  const read = new Set(shops.slice(0, 99).map((s) => s.slug))
  const all = nearby(coffeeWindow, read)
  assert.equal(all.length, 127)
  assert.equal(all[0], coffeeWindow)
  const unseen = nearby(coffeeWindow, read, { filter: 'new' })
  assert.equal(unseen.length, 28)
  assert.equal(nearby(coffeeWindow, read, { filter: 'read' }).length, 99)
  assert.deepEqual(new Set(unseen), new Set(shops.slice(99)))
  const counts = ['Mississippi', 'Williams', 'Failing', 'cart'].map(
    (area) => nearby(coffeeWindow, read, { area }).length,
  )
  assert.deepEqual(counts, [79, 47, 1, 9])
  const selected = unseen.at(-1)
  let saved
  const storage = {
    setItem: (k, v) => {
      assert.equal(k, 'my-portland.mississippi.wishlist')
      saved = JSON.parse(v)
    },
  }
  toggleWish(selected.slug, storage)
  assert.deepEqual(saved, [selected.slug])
  assert.deepEqual(nearby(coffeeWindow, read, { filter: 'saved' }), [selected])
  assert.equal(nextPlace(coffeeWindow, read), selected)
  toggleWish(selected.slug, storage)
  assert.equal(wishes.size, 0)
  assert.equal(nextPlace(coffeeWindow, read), unseen[0])
  assert.ok(nearby(coffeeWindow, read, { term: 'Samurai Blue' }).some((s) => s.name === 'Kimchee & Rice'))
  assert.equal(nextPlace(coffeeWindow, new Set(all.map((s) => s.slug))), undefined)
})

test('discoveries follow spelling changes but not new tenants and repair invalid storage', () => {
  const list = shops.map((s) => s.slug)
  const renamed = shops.filter((s) => s.evidence?.oldSlug)
  let value = JSON.stringify(renamed.map((s) => s.evidence.oldSlug))
  const memory = {
    getItem: () => value,
    setItem: (k, v) => {
      assert.equal(k, 'my-portland.mississippi.shops')
      value = v
    },
  }
  const known = progress('shops', list, memory)
  for (const s of renamed) assert.equal(known.has(s.slug), s.evidence.samePlace, s.name)
  value = '{bad JSON'
  const fresh = progress('shops', list, memory)
  assert.equal(fresh.size, 0)
  record(fresh, 'shops', coffeeWindow.slug, memory)
  assert.deepEqual(JSON.parse(value), [coffeeWindow.slug])
  value = '["crow-bar"]'
  record(fresh, 'shops', 'boise-nail-spa', memory)
  assert.deepEqual(
    progress('shops', list, memory),
    new Set(['crow-bar', 'boise-nail-spa', coffeeWindow.slug]),
  )
  const denied = {
    getItem() {
      throw Error()
    },
    setItem() {
      throw Error()
    },
  }
  const tab = progress('shops', list, denied)
  record(tab, 'shops', 'crow-bar', denied)
  assert.ok(tab.has('crow-bar'))
})

test('street-tree survey keeps the original road grid and allows access around new furniture', () => {
  assert.equal(survey.trees.length, 2294)
  assert.equal(map.trees.length, 3198)
  assert.equal(map.mapped, 2314)
  assert.equal(map.cars.length, 349)
  assert.equal(Object.keys(survey.homes).length, 24)
  for (const [x, z, fir, mm, h, w, t] of survey.trees) {
    assert.ok(Number.isFinite(x + z + mm + h + w) && mm >= 0 && h > 0 && w > 0 && survey.species[t])
    assert.ok([0, 1].includes(fir))
    assert.ok(model.decor.blocked(x, z))
  }
  for (const point of [
    [-46.544, -98.218],
    [-38.133, -69.428],
    [-47.29, 75.76],
    [-53.712, -189.52],
    [-50.32, -380.44],
    [-56.8, -384.54],
  ])
    assert.ok(!model.open(...point), point.join())
  assert.ok(model.open(-54.2, -375))
})

test('streaming the coffee window discards stale models and preserves the original collision shell', async () => {
  const root = new T.Group(),
    near = { x: coffeeWindow.x + 15, z: coffeeWindow.z }
  const distant = { x: coffeeWindow.x + 88, z: coffeeWindow.z }
  const band = { x: coffeeWindow.x + 70, z: coffeeWindow.z }
  let commit,
    freed = 0,
    loads = 0,
    updates = 0
  const insert = displayInsert(
    root,
    (b) => {
      assert.equal(b.id, coffeeWindow.building)
      updates++
    },
    () =>
      new Promise((resolve) => {
        loads++
        const mesh = new T.Mesh(new T.BoxGeometry(), new T.MeshBasicMaterial())
        mesh.geometry.addEventListener('dispose', () => freed++)
        commit = () => resolve(mesh)
      }),
  )
  insert.update(band)
  assert.equal(loads, 0)
  const request = insert.update(near)
  insert.update(near)
  assert.equal(loads, 1)
  insert.update(distant)
  commit()
  await request
  assert.equal(freed, 1)
  assert.equal(root.children.length, 0)
  const pending = insert.update(near)
  commit()
  await pending
  insert.update(band)
  assert.ok(insert.installed)
  assert.equal(root.children.length, 1)
  assert.equal(updates, 1)
  insert.update(distant)
  assert.equal(updates, 2)
  assert.equal(freed, 2)
  const last = insert.update(near)
  insert.dispose()
  commit()
  await last
  assert.equal(freed, 3)
  assert.equal(updates, 2)
  assert.ok(!insert.installed)
  assert.ok(!model.open(coffeeWindow.x, coffeeWindow.z))
})

test('Hypnos geometry ships a separate, disjoint linear lighting atlas for its static woodwork', async () => {
  const prefix = 'world/mississippi/shops/hypnos-coffee/'
  const png = readFileSync(prefix + 'lightmaps/millwork.png')
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1024, 1024])
  const bytes = readFileSync(prefix + 'interior.glb')
  const gltf = await new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    '',
  )
  const g = gltf.scene.getObjectByName('Millwork').geometry
  const uv = g.attributes.uv1
  assert.ok(uv && g.attributes.uv && uv !== g.attributes.uv)
  for (const mesh of gltf.scene.children) assert.ok(mesh.geometry.attributes.color)
  const boxes = []
  for (let i = 0; i < g.index.count; i += 6) {
    const box = new T.Box2()
    for (let k = 0; k < 6; k++)
      box.expandByPoint(new T.Vector2().fromBufferAttribute(uv, g.index.getX(i + k)))
    assert.ok(box.min.x > 0 && box.min.y > 0 && box.max.x < 1 && box.max.y < 1)
    assert.ok(box.max.x > box.min.x && box.max.y > box.min.y)
    assert.ok(boxes.every((b) => !b.intersectsBox(box)))
    boxes.push(box)
  }
  assert.equal(boxes.length, 59)
  const bounds = new T.Box3().setFromObject(gltf.scene)
  assert.ok(bounds.max.z < 0 && bounds.min.z > -5 && bounds.min.y >= 0 && bounds.max.y < 3.1)
  assert.ok(bounds.min.x >= -3.62 && bounds.max.x <= 3.62)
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
  const assets = readdirSync(dir + 'assets')
  const code = readFileSync(dir + paths.find((p) => p.endsWith('.js')), 'utf8')
  const source = 'world/mississippi/shops/hypnos-coffee/'
  for (const [pattern, src] of [
    [/^interior-[\w-]+\.glb$/, source + 'interior.glb'],
    [/^millwork-[\w-]+\.png$/, source + 'lightmaps/millwork.png'],
    [/^sky-[\w-]+\.png$/, 'world/mississippi/sky.png'],
  ]) {
    const file = assets.find((name) => pattern.test(name))
    assert.ok(file && code.includes(file), src)
    assert.ok(readFileSync(dir + 'assets/' + file).equals(readFileSync(src)), file)
  }
  assert.equal(existsSync(dir + 'review.html'), false)
  assert.ok(assets.some((name) => /^GLTFLoader-[\w-]+\.js$/.test(name) && code.includes(name)))
  assert.ok(!assets.some((name) => /\.blend|\.py$|references|streetview|before-|after-/i.test(name)))
})
