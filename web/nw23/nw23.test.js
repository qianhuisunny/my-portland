import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import * as T from 'three'
import { ROAD, WALK } from '../terrain.js'
import { crosswalk } from './pavement.js'
import { framing } from './plan.js'
import { library } from '../city/kit.js'
import { showroom } from './display.js'
import { surfaces } from './shell.js'
import {
  blocks,
  shops,
  district,
  stops,
  catalog,
  porch,
  navigation,
  rise,
  distance,
  avenueLength,
  local,
  cameraFor,
  follow,
  lookingAt,
} from './map.js'

const { open, height, map, step } = navigation()
const scene = new T.Scene()
surfaces(scene, map)

// Independent control points from the 2026-12-13 city extract. Widths are
// sections of the raw curb lines, NOT the paint length or a model parameter.
// LOCALID, centreline feet, projected junction x/z, N/S at 8.5 m, E/W at 9 m.
const reference = [
  [150998, 218.1079, 19.322, 315.47],
  [113798, 270.4499, 9.636, 249.99, 8.76, 16.344],
  [113420, 261.1524, 7.676, 167.575, 11.153, 11.021, 10.989, 11.01],
  [113213, 260.0003, 5.384, 88.003, 8.559, 9.291, 7.542, 9.163],
  [113040, 259.999, 3.305, 8.777, 11.103, 10.948, 10.991, 11.016],
  [112894, 260.0009, 1.225, -70.449, 11, 10.997, 10.989, 10.981],
  [112759, 259.998, -0.854, -149.675, 9.196, 9.192, 9.12, 9.139],
  [112635, 259.9996, -2.933, -228.901, 9.745, 9.78, 10.99, 10.989],
  [112547, 259.9976, -5.012, -308.126, 7.979, 9.307, 9.236, 9.208],
  [null, 0, -7.092, -387.352, 11.318, 10.999, 10.993, 11.069],
]

function near(actual, expected, tolerance, description) {
  assert.ok(
    Math.abs(actual - expected) < tolerance,
    description + ' expected ' + expected + ' m, got ' + actual,
  )
}

test('Each block reproduces its own city stationing, including the Burnside curve', () => {
  assert.equal(district.legs.length, 9)
  for (const [i, [id, feet, x, z]] of reference.entries()) {
    const stop = stops[i]
    near(Math.hypot(stop.x - x, stop.z - z), 0, 0.003, stop.name)
    if (!id) continue
    const [key, length, path] = district.legs[i]
    assert.equal(key, id)
    near(length, feet * 0.3048, 0.001, stop.name)
    assert.deepEqual(path[0], [stop.x, stop.z])
    assert.deepEqual(path.at(-1), [stops[i + 1].x, stops[i + 1].z])
    let run = 0
    for (let k = 1; k < path.length; k++)
      run += Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1])
    near(run, length, 0.012, stop.name)
  }
  near(avenueLength, 704, 0.01, 'avenue')
  assert.ok(district.legs[0][2].length >= 5)
  assert.ok(distance > avenueLength + 8)
})

// Sample the triangles that the walker actually touches. Stop at the first
// edge of the carriageway, even beside a complicated corner or refuge island.
function width(x, z, dx, dz) {
  function half(side) {
    const onRoad = (t) => Math.abs(map.height(x + side * t * dx, z + side * t * dz) - ROAD) < 1e-6
    assert.ok(onRoad(0), 'probe starts in road at ' + [x, z])
    let hi = 0
    while (hi < 24 && onRoad(hi)) hi += 0.1
    let lo = hi - 0.1
    for (let i = 0; i < 13; i++) {
      const m = (lo + hi) / 2
      if (onRoad(m)) lo = m
      else hi = m
    }
    return hi * Math.hypot(dx, dz)
  }
  return half(1) + half(-1)
}

test('Curb extensions and side streets match 34 independent PBOT sections', () => {
  for (const [i, [, , , , n, s, e, w]] of reference.entries()) {
    const { x, z, name } = stops[i]
    if (!n) continue
    near(width(x - 0.026 * 8.5, z - 8.5, 1, -0.026), n, 0.065, name + ' N')
    near(width(x + 0.026 * 8.5, z + 8.5, 1, -0.026), s, 0.065, name + ' S')
    if (!e) continue
    near(width(x + 9, z - 0.026 * 9, 0, 1), e, 0.065, name + ' E')
    near(width(x - 9, z + 0.026 * 9, 0, 1), w, 0.065, name + ' W')
  }
  near(width(-5.012 - 0.026 * 30, -338.126, 1, -0.026), 11.006, 0.05, 'Kearney midblock')
  for (const x of [-4, 12]) near(map.height(x, 300), ROAD, 0.002, 'Burnside lane')
  near(map.height(4, 300), WALK, 0.002, 'Burnside island')
  near(map.height(-84, 174), WALK, 0.002, 'Everett island')
  assert.notEqual(map.height(30, 250), ROAD, 'Westover is a T')
  near(map.height(-20, 252), ROAD, 0.002, 'Westover west leg')
})

test('The west-only Westover bend and both Burnside approaches remain continuous', () => {
  // PBOT 197608, 197609, 113511, 113800, 113863 and 501421.
  const approaches = [
    [
      [9.636, 249.99],
      [-30.707, 250.671],
      [-64.101, 207.783],
      [-79.9, 185.49],
    ],
    [
      [-98.3, 292.66],
      [19.322, 315.47],
      [51.343, 321.897],
      [62.097, 323.611],
      [88.563, 326.041],
    ],
    [
      [19.322, 315.47],
      [22.382, 331.49],
      [23.398, 337.074],
    ],
  ]
  for (const path of approaches) {
    for (let i = 1; i < path.length; i++) {
      const [ax, az] = path[i - 1],
        [bx, bz] = path[i]
      const n = Math.ceil(Math.hypot(ax - bx, az - bz) * 8)
      for (let j = 0; j <= n; j++) {
        const x = ax + ((bx - ax) * j) / n,
          z = az + ((bz - az) * j) / n
        assert.ok(open(x, z), 'unexpected obstruction at ' + [x, z])
        near(map.height(x, z), ROAD, 0.002, 'road near ' + [x, z])
      }
    }
  }
})

test('The tour crosses at graded ramps with no gaps, steps or parked cars', () => {
  let peak = 0,
    previous,
    entries = 0
  const { route } = district
  for (let i = 1; i < route.length; i++) {
    const [x, z] = route[i - 1],
      [u, v] = route[i]
    const n = Math.ceil(Math.hypot(u - x, v - z) / 0.025)
    for (let j = 0; j < n; j++) {
      const t = j / n
      const h = map.height(x + t * (u - x), z + t * (v - z))
      assert.ok(h >= ROAD - 0.0001 && h <= WALK + 0.0001)
      if (previous) {
        peak = Math.max(peak, Math.abs(previous - h))
        if (h === ROAD && previous > ROAD + 1e-8) entries++
      }
      previous = h
    }
  }
  assert.ok(peak < 0.014, 'highest adjacent surface change ' + peak)
  assert.ok(entries >= 9)
  for (const [x, z] of [...district.posts, ...district.bikes, ...district.bus, ...district.masts])
    assert.equal(open(x, z), false)
  for (const [x, z] of district.trees) assert.notEqual(map.height(x, z), ROAD)
})

test('Street and intersection rulers have the same scale on both axes', () => {
  for (const [w, h] of [
    [371, 269],
    [316, 209],
    [240, 162],
    [240.25, 223.8],
  ]) {
    for (const [i, p] of stops.entries()) {
      for (const detail of [true, false]) {
        const q = stops[i + 1]
        if (!detail && !q) continue
        const { screen, meters } = framing(w, h, p, q, detail)
        const [x, y] = screen(p.x, p.z)
        const [x1, y1] = screen(p.x + 10, p.z + 10)
        near(x1 - x, y1 - y, 1e-8, p.name)
        near(x1 - x, Math.round(x1 - x), 1e-8, p.name + ' ten-metre ruler')
        const [a, b] = meters(x1, y1)
        near(a - p.x, 10, 1e-8, p.name + ' E')
        near(b - p.z, 10, 1e-8, p.name + ' S')
      }
    }
  }
})

test('Crossings retain local paint types and placement instead of four identical zebras', () => {
  const nearStop = (key) => {
    const { x, z } = stops.find((s) => s.key === key)
    return district.bars.filter(([u, v]) => Math.hypot(x - u, z - v) < 11)
  }
  assert.deepEqual([...new Set(district.masts.map((m) => m[5]))].sort(), [
    'Burnside',
    'Everett',
    'Glisan',
    'Lovejoy',
  ])
  assert.ok(
    district.arrows.some(
      ([x, z, a, style]) => Math.hypot(x - 8.81, z - 269.85) < 0.03 && style === 'AL' && Math.sin(a) > 0.99,
    ),
  )
  const kearney = nearStop('kearney')
  assert.equal(kearney.length, 2)
  assert.ok(kearney.every(([, , a, w, type]) => Math.abs(Math.sin(a)) < 0.19 && w < 7.4 && type === 'CWC'))
  const stripes = []
  crosswalk((...args) => stripes.push(args), kearney[0])
  assert.equal(stripes.length, 5)
  near(stripes[0][3], 0.6096, 0.002, 'continental bar width')
  near(stripes[0][4], 2.7432, 0.002, 'continental bar length')
  assert.equal(nearStop('glisan').filter((b) => b[4] === 'CWP').length, 4)
  assert.equal(nearStop('flanders').filter((b) => b[4] === 'CB').length, 2)
  assert.equal(nearStop('johnson').filter((b) => b[4] === 'BLDG').length, 2)
})

test('NW 23rd spans the PBOT junctions and both sides of each cross street in metres', () => {
  assert.deepEqual(district.offset, [8480, -4480])
  assert.deepEqual(
    stops.map((s) => s.name),
    [
      'Burnside',
      'Westover',
      'Everett',
      'Flanders',
      'Glisan',
      'Hoyt',
      'Irving',
      'Johnson',
      'Kearney',
      'Lovejoy',
    ],
  )
  assert.ok(blocks.length >= 400)
  assert.ok(district.tracks.some((line) => line.some(([x, z]) => Math.hypot(x + 6.47, z + 387.34) < 7)))
  assert.ok(distance > 715 && distance < 719)
  assert.ok(rise(19, 317) - rise(-6, -387) > 12)
  for (const { name, x, z, view } of stops) {
    assert.ok(open(...view.slice(0, 2)), name)
    if (name === 'Westover' || name === 'Burnside') continue
    for (let t = -73; t <= 73; t += 0.17) assert.ok(open(x + t, z - 0.026 * t), name + ' ' + t)
  }
})

test('NW 23rd graded sidewalks and collision volumes pass the whole walk, north and south', () => {
  for (const [start, end] of [
    [0, -1],
    [-1, 0],
  ]) {
    const [x, z] = district.route.at(start)
    const pos = { x, z }
    const tour = follow(pos, open)
    assert.ok(tour.start())
    for (let i = 1; i <= 8500 && tour.active; i++) {
      tour.move(0.086 + (i % 6) * 0.042)
      assert.ok(open(pos.x, pos.z))
    }
    assert.ok(!tour.active)
    assert.ok(Math.hypot(pos.x - district.route.at(end)[0], pos.z - district.route.at(end)[1]) < 0.001)
  }
  for (const [x, z] of [...district.cars, ...district.trees]) assert.ok(!open(x, z))
  for (const b of blocks) for (const edge of b.edges) assert.ok(!open(edge.x, edge.z))
  for (const mesh of scene.children.filter((m) => m.isMesh))
    assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
})

test('Sliding along the angled Salt & Straw glass neither sticks nor enters the window', () => {
  const s = shops.find((shop) => shop.id === 838)
  const [x, z, yaw] = cameraFor(s, open)
  for (const stride of [0.022, 0.045, 0.07, 0.1]) {
    const pos = { x, z }
    const clearance = () => (pos.z - s.z) * Math.cos(s.a) - (pos.x - s.x) * Math.sin(s.a)
    for (let d = 0; d < 9.5; d += stride) step(pos, -Math.sin(yaw) * stride, -Math.cos(yaw) * stride)
    const atGlass = pos.z
    assert.ok(clearance() >= 0.37 && clearance() < 0.48)
    for (let d = 0; d < 1.7; d += stride) {
      step(pos, -Math.cos(yaw) * stride, Math.sin(yaw) * stride)
      assert.ok(open(pos.x, pos.z))
      assert.ok(clearance() >= 0.37)
    }
    assert.ok(atGlass - pos.z > 1.5)
  }
})

test('NW 23rd porch stair runs are traversable all the way to their landings', () => {
  for (const s of shops.filter((s) => s.lift && s.id !== 734)) {
    const { t, run, depth } = porch(s)
    let prev
    for (let d = depth + run + 0.09; d > 0.52; d -= 0.05) {
      const [x, z] = local(s, t, d)
      assert.ok(open(x, z, prev), s.name + ' ' + d)
      prev = { x, z }
    }
    assert.ok(Math.abs(height(prev.x, prev.z) - s.base - s.lift) < 0.01)
  }
})

test('NW 23rd storefront cameras address the correct shop, including both floors at 814/816', () => {
  assert.equal(shops.length, catalog.size)
  assert.equal(new Set(shops.map((s) => s.id)).size, catalog.size)
  assert.ok(shops.length >= 72)
  const lib = library()
  for (const s of shops) {
    const [x, z, yaw, pitch] = cameraFor(s, open)
    assert.ok(open(x, z))
    assert.equal(lookingAt({ x, z, y: height(x, z) + 1.65 }, yaw, pitch), s)
    assert.ok(s.note && s.name && s.address)
    assert.ok(new URL(s.source).protocol === 'https:')
    if (s.id === 2305) assert.ok(Math.cos(s.a) > 0.99, 'Kearney storefront faces south')
    else assert.ok(Math.abs(Math.sin(s.a)) > 0.92 || [2275, 2307].includes(s.id), s.name)
    for (const near of [true, false]) {
      const group = new T.Group(),
        batch = lib.batch(group)
      showroom(batch, s, near)
      batch.finish()
      const panes = group.children.filter((m) => m.material.transparent && !m.material.depthWrite)
      assert.equal(panes.length, near ? 1 : 0, s.name)
      const depths = []
      for (const m of group.children)
        if (m.isInstancedMesh) {
          assert.ok(m.instanceMatrix.array.every(Number.isFinite), s.name)
          const matrix = new T.Matrix4()
          for (let i = 0; i < m.count; i++) {
            m.getMatrixAt(i, matrix)
            const [, , , , , , , , , , , , X, , Z] = matrix.elements
            depths.push(Math.sin(s.a) * (X - s.x) - Math.cos(s.a) * (Z - s.z))
          }
        }
      if (near) assert.ok(depths.some((d) => d > 0.23 && d < 1.4) && depths.some((d) => d > 1.4), s.name)
    }
  }
})

test('NW 23rd ships as a separate Pages entry with local assets and a UV-mapped cabinet', () => {
  const read = (file) => readFileSync('dist/web/nw23/' + file, 'utf8')
  const base = new URL('https://qianhuisunny.github.io/my-portland/web/nw23/')
  const refs = Array.from(read('index.html').matchAll(/(?:src|href)="([^"]+\.(?:css|js))"/g), (m) => m[1])
  assert.ok(refs.some((u) => u.endsWith('.css')))
  assert.ok(refs.some((u) => u.endsWith('.js')))
  for (const url of refs) {
    assert.ok(new URL(url, base).href.startsWith(base.href))
    assert.ok(statSync('dist/web/nw23/' + url).size)
  }
  const entry = refs.find((u) => u.endsWith('.js'))
  const js = read(entry)
  const imports = js.matchAll(/new URL\("([^"]+\.(?:png|glb))",import.meta.url\)/g)
  const assets = Array.from(imports, ([, file]) => {
    const url = new URL(file, new URL(entry, base))
    assert.ok(url.href.startsWith(base.href))
    return url.href.slice(base.href.length)
  })
  assert.equal(assets.length, 3)
  for (const url of assets) assert.ok(statSync('dist/web/nw23/' + url).size > 1000)
  const data = readFileSync('dist/web/nw23/' + assets.find((u) => u.endsWith('.glb')))
  const gltf = JSON.parse(data.subarray(20, 20 + data.readUInt32LE(12)).toString())
  assert.ok(gltf.meshes[0].primitives.every((p) => 'TEXCOORD_0' in p.attributes))
})
