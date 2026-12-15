import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import * as T from 'three'
import { places, shops } from '../world/pearl-chinatown/places.js'
import { library } from '../web/city/kit.js'
import { guidedWalk } from '../web/city/guide.js'
import {
  along,
  blocks,
  collision,
  gateAngle,
  inPlaza,
  map,
  pillars,
  rise,
  toShared,
  track,
  visibleShop,
  storefrontView,
  windows,
} from '../web/pearl-chinatown/district.js'
import { ROAD, WALK } from '../web/terrain.js'
import { distance, fromPlan } from '../web/pearl-chinatown/survey-plan.js'
import { buildGround } from '../web/pearl-chinatown/ground.js'
import { facade } from '../web/pearl-chinatown/facades.js'
import { lettering } from '../web/pearl-chinatown/lettering.js'
import { massing, trail } from '../web/pearl-chinatown/massing.js'
import { cases } from '../web/pearl-chinatown/powells.js'
import { services } from '../web/pearl-chinatown/streetcar.js'
import { motorTraffic } from '../web/pearl-chinatown/flow.js'

const { terrain, open } = collision()

test('The Powell’s block follows the eight PBOT links, including the split Burnside centreline', () => {
  const link = (id) => map.sections.find(([key]) => key === id)
  const [, , , , ten, widths] = link(114076)
  assert.equal(map.sections.length, 8)
  assert.deepEqual(ten[0], link(138084)[4][0])
  assert.deepEqual(ten.at(-1), link(138004)[4][0])
  assert.deepEqual(link(138084)[4].at(-1), link(138083)[4][0])
  assert.deepEqual(link(138083)[4].at(-1), link(138081)[4][0])
  assert.deepEqual(link(138081)[4].at(-1), link(138004)[4].at(-1))
  assert.equal(link(114076)[2], 78.855)
  assert.ok(Math.abs(link(138083)[2] + link(138084)[2] - 78.622) < 0.002)
  assert.deepEqual(
    widths.map(([station, a, b]) => [station, +distance(a, b).toFixed(2)]),
    [
      [14, 10.94],
      [35, 12.81],
      [55, 9.14],
    ],
  )
  assert.ok(Math.abs(distance(...link(138083)[5][0].slice(1)) - 13.38) < 0.01)
  for (const [, name, length, source, path] of map.sections) {
    const measured = path.slice(1).reduce((s, b, i) => s + distance(path[i], b), 0)
    assert.ok(Math.abs(measured - length) < 0.003, name)
    // The source is in feet. Both are GIS distances, neither is a field survey.
    assert.ok(Math.abs(length - source) < 0.08, name)
  }
  assert.equal(distance(fromPlan(0, 0), fromPlan(1, 0)), 152)
  assert.equal(distance(fromPlan(0, 0), fromPlan(0, 1)), 128)
  const corner = blocks.find((b) => b.id === 681305114)
  assert.ok(corner.ring.some((p) => distance(p, [-168.585, 79.139]) < 0.001))
  assert.ok(blocks.find((b) => b.id === 321768746).h < 5)
  const streetBlades = map.corners.filter(([x, z]) => distance([x, z], ten[0]) < 15)
  assert.deepEqual(new Set(streetBlades.map((c) => c[4])), new Set(['NW 10th Ave', 'SW 10th Ave']))
})

test('All curb profiles match the ground under the player and the marked sidewalk approaches', () => {
  const { terrain, open } = collision()
  buildGround(new T.Scene(), terrain)
  const samples = map.sections.flatMap((row) => row[5])
  assert.equal(samples.length, 14)
  for (const [, a, b] of samples) {
    const width = distance(a, b)
    const at = (t) => terrain.height(a[0] + ((b[0] - a[0]) * t) / width, a[1] + ((b[1] - a[1]) * t) / width)
    for (let d = 0.08; d < width - 0.08; d += 0.08) assert.ok(Math.abs(at(d) - ROAD) < 0.001)
    for (const d of [-0.12, width + 0.12]) assert.ok(at(d) >= WALK - 0.001)
  }
  assert.equal(map.aprons.length, 6)
  for (const [x, z, tris] of map.aprons) {
    assert.ok(terrain.height(x, z) > ROAD && terrain.height(x, z) < WALK)
    assert.ok(tris.some((t) => t[0] === 1))
  }
  const sidewalk = track.path.filter(([x, z]) => x > -169 && x < -165 && z > 25 && z < 77)
  assert.ok(sidewalk.length > 15 && sidewalk.every((p) => terrain.height(...p) >= WALK - 0.001))
  for (const shop of shops) {
    const f = windows.find((w) => w.shop === shop)
    const view = storefrontView(f, open, (x, z) => rise(x, z) + terrain.height(x, z))
    assert.ok(view && open(...view) && (terrain.height(...view) > 0.16 || inPlaza(...view)), shop.id)
    assert.equal(visibleShop(view[0], view[1], Math.atan2(-view[2], -view[3])), shop)
  }
})

test('Street-facing names, order and sign textures follow the two sides of the bookstore', () => {
  const atlas = lettering()
  const face = (id) => windows.find((f) => f.shop.id === id)
  assert.deepEqual(
    ['buffalo-exchange', 'union-way', 'shake-shack'].map((id) => face(id).side),
    ['N', 'N', 'N'],
  )
  for (const ids of [
    ['buffalo-exchange', 'union-way', 'shake-shack'],
    ['starbucks', 'bluemercury', '7th-avenue', 'reformation', 'athleta'],
  ]) {
    for (let i = 1; i < ids.length; i++) assert.ok(face(ids[i - 1]).x < face(ids[i]).x)
  }
  assert.equal(face('dr-martens').side, 'W')
  assert.equal(face('dr-martens').shop.address, '2 NW 10th Ave')
  assert.ok(face('dr-martens').z > face('madehere').z)
  const rects = []
  for (const id of [
    'marquee',
    'books',
    'used',
    'hung',
    'ride',
    'rideBack',
    'frameLeft',
    'frameRight',
    'bikeMarker',
    'shackPole',
    'serum',
    'refWindow',
    'refBlade',
    'bluemercuryBlade',
    'bus20',
    'pizzaBlade',
    'usedBlade',
    'forest',
    'powellsCouch',
    'cityOfBooks',
    'sash0',
    'sash1',
    'coffeeRound',
    'lobby',
    'furniture',
    'meter',
    'athlete',
    'silk',
    'athletaFlag',
    ...Array.from({ length: 5 }, (_, i) => 'cover' + i),
    ...shops.filter((s) => s.retail).map((s) => s.id),
  ]) {
    const [x, y, w, h] = atlas.rect(id)
    assert.ok(x >= 0 && y >= 0 && x + w <= 4096 && y + h <= 4096, id)
    assert.ok(!rects.some(([l, t, r, b]) => x < r && x + w > l && y < b && y + h > t), id)
    rects.push([x, y, x + w, y + h])
  }
  for (const s of shops.filter((s) => s.retail))
    assert.ok(s.address && s.art[0] && new URL(s.ref).hostname, s.id)
})

test('Shared metre grid keeps the two arches, west entrance and store order distinct', () => {
  assert.deepEqual(toShared(0, 0, 0), [10000, 11.197 - 60.612, -4200])
  assert.equal(rise(0, 0), 0)
  const [X, , Z] = toShared(map.gate[0], 0, map.gate[1])
  assert.ok(Math.abs(45.486 - Z / 111140 - 45.52329) < 0.00005)
  assert.ok(Math.abs(-122.807 + X / 78180 + 122.67442) < 0.00005)
  assert.ok(map.entrance[0] < map.gardenArch[0] && map.gardenArch[1] < map.gate[1] - 200)
  const front = (id) => windows.find((w) => w.shop.id === id)
  assert.ok(front('republic').z > front('golden').z)
  assert.equal(front('republic').side, 'W')
  assert.equal(front('golden').side, 'W')
  assert.equal(front('museum').side, 'E')
  assert.ok(front('madehere').z > front('hello').z)
  assert.equal(front('orox').side, 'N')
  assert.equal(front('pizza').side, 'N')
  assert.equal(new Set(windows.map((w) => w.shop.id)).size, shops.length)
  for (const { sides } of blocks)
    for (const { openings } of sides)
      for (let i = 1; i < openings.length; i++) {
        const [a, b] = openings.slice(i - 1, i + 1)
        assert.ok(b.t - a.t >= (a.w + b.w) / 2)
      }
})

test('All starts join the route without crossing a wall, moving tram or street furniture', () => {
  assert.ok(track.metres > 1980 && track.metres < 2010)
  for (const p of places) {
    const [x, z] = p.view,
      pos = { x, z }
    const cars = services()
    const traffic = motorTraffic()
    const occupied = (u, v) => traffic.occupied(u, v) || cars.some((c) => c.contains(u, v))
    const walk = guidedWalk(pos, open, occupied, track)
    assert.ok(open(x, z) && walk.start(), p.id)
    let steps = 0
    while (walk.active && steps++ < 22500) {
      for (const c of cars) c.step(0.05, pos.x, pos.z, steps * 0.05, traffic.cars)
      traffic.step(0.05, steps * 0.05, pos.x, pos.z, cars)
      assert.ok(!occupied(pos.x, pos.z), p.id)
      walk.move(0.1125)
    }
    assert.ok(!walk.active, p.id)
    const [u, v] = p.id === 'lansu' ? track.path[0] : track.path.at(-1)
    assert.ok(Math.hypot(pos.x - u, pos.z - v) < 0.001, p.id)
  }
})

test('Streetcars follow opposing alignments, stop at Couch and yield to a pedestrian', () => {
  const cars = services()
  assert.equal(cars.length, 2)
  for (const car of cars) {
    assert.equal(Math.sign(car.dz), car.north ? -1 : 1)
    assert.equal(car.stops.length, 2)
    assert.ok(car.contains(car.x, car.z))
    const x = car.x + car.dx * 18,
      z = car.z + car.dz * 18
    for (let i = 0; i < 100; i++) {
      car.step(0.05, x, z)
      assert.ok(!car.contains(x, z))
    }
    assert.ok(Math.abs(Math.hypot(car.x - x, car.z - z) - 12) < 0.5)
    let stopped = 0
    for (let i = 0; i < 1300; i++)
      if (!car.step(0.05, 0, 0) && Math.abs(car.z - (car.north ? 28.2 : -5.55)) < 0.1) stopped++
    assert.ok(stopped >= 130)
  }
})

test('Whitebox shows the obstructions, unbroken map ribbon and draped terrain', () => {
  const scene = new T.Scene(),
    cover = buildGround(scene, terrain)
  massing(cover, library(null, lettering(), rise), terrain)
  const route = trail()
  assert.equal(route.geometry.index.count, (track.path.length - 1) * 6)
  assert.ok(
    cover.children.some((o) => o.isGroup && o.children.some((m) => m.isInstancedMesh && m.count > 1000)),
  )
  scene.traverse((m) => {
    if (m.geometry) assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))
    if (m.instanceMatrix) assert.ok(m.instanceMatrix.array.every(Number.isFinite))
  })
  assert.ok(open(...map.gate))
  for (const t of pillars) assert.ok(!open(...along(...map.gate, gateAngle, t)))
  assert.ok(!open(...map.gardenArch))
  assert.ok(!open(...map.cars[0]))
  for (const [x, z] of track.path) assert.ok(terrain.height(x, z) > 0)
  assert.ok(map.ramps.length > 10)
  for (const [x, z, u, v] of map.ramps) {
    const sample = (d) => terrain.height(x + d * u, z + d * v)
    assert.ok(
      sample(0.1) < 0.06 && sample(0.9) > 0.11 && sample(0.9) < 0.13 && sample(1.7) > 0.18,
      'sloped curb at ' + x + ', ' + z,
    )
  }
})

test('Each interactive window has an unobstructed view through glass into a real display', () => {
  const lib = library(null, lettering(), rise)
  for (const f of windows) {
    const group = new T.Group(),
      batch = lib.batch(group)
    const i = blocks.findIndex((b) => b.id === f.id)
    facade(batch, blocks[i], map.exposed[i], true)
    batch.finish()
    group.updateMatrixWorld()
    const [x, z] = along(f.x, f.z, f.a, 0, 4.6)
    assert.equal(visibleShop(x, z, -f.a)?.id, f.shop.id)
    assert.ok(!open(f.x, f.z))
    // Horizontal samples just below the transom catch opaque cladding over a cutout.
    let views = 0
    // Retain the original nine rays and sample between each pair.
    // Otherwise every ray on a ten-bay facade lands on a vertical mullion.
    for (let j = -9; j <= 9; j++) {
      const [u, v] = along(f.x, f.z, f.a, (j * f.w) / 20, 0.65)
      const ray = new T.Raycaster(
        new T.Vector3(u, f.base + 1.69, v),
        new T.Vector3(Math.sin(f.a), 0, -Math.cos(f.a)),
        0,
        3.72,
      )
      const hits = ray.intersectObjects(group.children).filter((h) => h.object.isInstancedMesh)
      const glass = hits.find((h) => h.object.material.transparent)
      const solid = hits.find((h) => !h.object.material.transparent)
      if (glass && solid && solid.distance > glass.distance + 0.5) views++
    }
    assert.ok(views >= 2, f.shop.id + ' ' + f.side + ' has only ' + views + ' clear sights')
  }
})

test('Powell’s shelf uses a second UV set and the nested Pages build resolves its own assets', () => {
  const dir = 'dist/web/pearl-chinatown/'
  const html = readFileSync(dir + 'index.html', 'utf8')
  assert.match(html, /Pearl District/)
  const files = readdirSync(dir + 'assets/')
  const urls = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1])
  for (const ext of ['.css', '.js']) {
    const url = urls.find((u) => u.endsWith(ext))
    assert.ok(url?.startsWith('./assets/'))
    assert.ok(statSync(dir + url).size > 0)
  }
  assert.ok(files.some((f) => /^shelf-.*\.png$/.test(f)))
  const glb = readFileSync(dir + 'assets/' + files.find((f) => f.endsWith('.glb')))
  assert.equal(glb.toString('ascii', 0, 4), 'glTF')
  const json = JSON.parse(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12)))
  const a = json.meshes[0].primitives[0].attributes
  assert.ok(a.TEXCOORD_0 >= 0 && a.TEXCOORD_1 >= 0 && a.TEXCOORD_0 !== a.TEXCOORD_1)
  assert.ok(cases().length > 25)
})
