import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import {
  site,
  shops,
  globalMetres,
  upper,
  studio,
  sephora,
  inside,
  locations,
  islands,
  returns,
  related,
  departments,
  anchors,
  outsideRing,
  westBlock,
  upperRing,
  renovationIDs,
  hoarding,
  walls,
} from '../world/tigard/plan.js'
import {
  routes,
  stepHeight,
  clearHeader,
  stops,
  tour,
  lookingAt,
  inHall,
  sheltered,
  inBeauty,
  inStudio,
  lift,
} from '../web/tigard/navigation.js'
import directory from '../world/tigard/directory.json' with { type: 'json' }
import { simplifyEdges } from '../web/tigard/finish.js'
import { regions } from '../web/tigard/lettering.js'
import { signs, finishes } from '../web/tigard/identity.js'
import { rooms, roomFor, roomAt } from '../world/tigard/rooms.js'
import {
  byLocation,
  wing,
  cameraFor,
  targetKey,
  frontage,
  searchDirectory,
  accessible,
} from '../web/tigard/finder.js'
import { shelving } from '../shops/washington-square-sephora/floor.js'
import { Group, PerspectiveCamera } from 'three'
import { shopView } from '../web/tigard/shop-view.js'
import { holiday } from '../web/tigard/holiday.js'
import { kiosk, storefront } from '../web/tigard/retail.js'
import { visits } from '../web/tigard/visits.js'
import { visit } from '../web/tigard/shop-path.js'
import { guidedWalk, measure } from '../web/city/guide.js'

test('Tigard keeps the shared origin and the orientation of the OSM hall axes', () => {
  const [x, z] = globalMetres(...site.doors[0])
  assert.ok(Math.hypot(x - (2110.86 - 188.32), z - (4001.04 - 20.94)) < 0.02)
  assert.equal(site.decks.length, 3)
  assert.equal(site.walks.length, 14)
  for (const [id, p] of site.walks) {
    assert.ok(p.length >= 2, id)
    if (id === 970261130) assert.ok(p.every(([x]) => Math.abs(x) < 0.06))
  }
  assert.ok(site.parks.length > 3000)
  assert.ok(site.trees.length > 500)
  assert.ok(site.blocks.some((b) => b[0] === 961737872))
  assert.ok(!site.blocks.some((b) => b[0] === 58561004))
})

test('all seven public entrances have a two-way opening and solid door jambs', () => {
  for (const z of [-3.2, 3.2]) assert.equal(stepHeight(-107.23, z), null)
  for (let i = 0; i <= 203; i++) assert.equal(stepHeight(-121.5 + i / 10, 0), 0)
  for (const [x, z, degrees, w] of site.doors) {
    const a = (degrees * Math.PI) / 180,
      c = Math.cos(a),
      s = Math.sin(a)
    for (let i = -24; i <= 24; i++) {
      assert.equal(stepHeight(x - (s * i) / 10, z + (c * i) / 10), 0, [x, z, i].join(','))
    }
    assert.equal(stepHeight(x + c * w * 0.35, z + s * w * 0.35), null)
  }
})
test('every starting point joins a walk and reaches a real route endpoint', () => {
  for (const [id, , x, z, , , floor] of stops) {
    const pos = { x, z, h: floor * upper },
      guide = tour(pos)
    assert.equal(stepHeight(x, z, pos.h), pos.h, id)
    assert.ok(guide.start(), id)
    for (let i = 0; i < 12000 && guide.active; i++) guide.move([0.05, 0.13, 0.215][i % 3])
    assert.ok(!guide.active)
    assert.ok(
      [guide.route[0], guide.route.at(-1)].some(([u, v]) => Math.hypot(u - pos.x, v - pos.z) < 0.001),
      id,
    )
  }
})
test('the ring, transit approach and stairs stay connected at walking and running speeds in both directions', () => {
  for (const [index, path] of routes.entries())
    for (const reverse of [true, false]) {
      const [x, z] = reverse ? path.at(-1) : path[0],
        pos = { x, z, h: 0 }
      const auto = guidedWalk(pos, (x, z) => stepHeight(x, z, pos.h) !== null, undefined, measure(path))
      let traveled = 0,
        top = 0
      assert.ok(auto.start())
      for (let j = 0; j < 22000 && auto.active; j++) {
        const step = auto.move([0.049, 0.145, 0.24][j % 3])
        traveled += step.traveled
        const h = stepHeight(pos.x, pos.z, pos.h)
        assert.ok(h !== null && Math.abs(h - pos.h) < 0.17)
        pos.h = h
        top = Math.max(top, h)
      }
      assert.ok(
        Math.abs(measure(path).metres - traveled) < 0.001,
        JSON.stringify({ index, pos, reverse, traveled }),
      )
      assert.equal(top, index === 0 || index === 3 ? upper : 0)
      assert.equal(pos.h, 0)
    }
})
test('shop discovery is directional and cannot pass through glass, display props or floor openings', () => {
  assert.equal(lookingAt(2.15, studio.z, -Math.PI / 2, 0), studio)
  assert.notEqual(lookingAt(2.15, studio.z, Math.PI / 2, 0), studio)
  assert.equal(lookingAt(12, studio.z, 0, 0), studio)
  assert.equal(stepHeight(studio.x + 0.1, studio.z), 0)
  assert.equal(stepHeight(studio.x + 0.1, studio.z + 3), null)
  assert.equal(stepHeight(studio.x + 3, studio.z + 1.6), null)
  assert.equal(stepHeight(28, 0, upper), null)
  assert.equal(stepHeight(28, 0, 0), 0)
  assert.equal(stepHeight(46.5, 0, 0), 0)
  assert.equal(stepHeight(46.5, 0, upper), upper)
  assert.ok(lift(46.5, 0))
  assert.equal(stepHeight(43, 0, upper), null)
  assert.equal(stepHeight(5, 7.47, 0), null)
  for (const s of islands) assert.equal(stepHeight(s.x, s.z), null, s.name)
  for (const a of shops) {
    assert.ok(a.w > 2)
    assert.ok(
      site.mall.some((ring) => inside(a.x, a.z, ring)),
      a.name,
    )
    for (const b of shops) {
      if (a === b || a.a !== b.a || a.level !== b.level) continue
      const dx = a.x - b.x,
        dz = a.z - b.z
      if (Math.abs(dx * Math.sin(a.a) - dz * Math.cos(a.a)) > 0.001) continue
      assert.ok(Math.hypot(dx, dz) + 0.0001 >= (a.w + b.w) / 2, [a.name, b.name].join('/'))
    }
  }
})

function recordRetail(label) {
  const labels = [],
    prints = new Set(),
    types = new Set()
  const check = (kind, args) => {
    const start = ['part', 'detail', 'veneer', 'brand', 'print'].includes(kind) ? 1 : 0
    const values = args.slice(start)
    assert.ok(values.every(Number.isFinite), label + ' / ' + kind)
    if (kind === 'brand') {
      assert.ok(signs[args[0]], args[0])
      labels.push(args)
    }
    if (kind === 'print') prints.add(args[0])
    if (kind === 'detail') types.add(args[0])
    const first = kind === 'brand' || kind === 'print' ? 3 : 4
    const count = kind === 'part' || kind === 'detail' || kind === 'box' ? 3 : 2
    assert.ok(
      values.length >= first + count && values.slice(first, first + count).every((x) => x > 0),
      label + ' / ' + args.join(','),
    )
  }
  const f = {
    sign: () => {},
    link: (paint, w, a, b) => {
      assert.ok(w > 0 && [paint, ...a, ...b].every(Number.isFinite), label)
      assert.ok(
        a.some((v, i) => v !== b[i]),
        label,
      )
    },
  }
  for (const kind of ['detail', 'part', 'veneer', 'brand', 'print', 'box', 'rod'])
    f[kind] = (...args) => check(kind, args)
  return { frame: () => f, labels, prints, types }
}

test('all renderable store faces build at both distances with finite solid dimensions and individual marks', () => {
  for (const place of [...locations, ...returns]) {
    for (const near of [false, true]) {
      const r = recordRetail(place.name)
      if (place.kiosk) kiosk(r, place, near)
      else storefront(r, place, near)
      if (place.kind === 'return') continue
      const header =
        place.id === 681222
          ? '85C illuminated'
          : place.name === 'Lids · Nordstrom'
            ? 'Lids lit'
            : place.brand === 'OAKLEY'
              ? 'OAKLEY type'
              : place.brand
      const found = r.labels.filter(([name, , y]) => name === header && y > 1.4)
      assert.ok(found.length > 0, place.name)
      for (const [name, t, , , w, h, angle = 0] of found) {
        if (Math.abs(Math.sin(angle)) > 0.01) continue
        const span = Math.min(w, (h * signs[name][1]) / 100)
        assert.ok(Math.abs(t) + span / 2 <= place.w / 2 + 0.01, place.name)
      }
      if (near && place.kind === 'counter') assert.ok(r.prints.size >= 1, place.name)
      if (near && place.brand === 'Peloton') assert.ok(r.prints.has('screen-6'))
      if (near && place.name === 'Lids · Nordstrom') assert.ok(r.types.has('visor'))
      if (near && place.id === 879536) assert.ok(r.types.has('loop'))
    }
  }
  assert.equal(shops.find((s) => s.name === 'LensCrafters').kind, 'optical')
  assert.equal(islands.find((s) => s.name === 'Ginko').kind, 'flower')
})

test('directory leads with five physical shops, searches both languages and separates routes from shops', () => {
  assert.equal(byLocation.length, 140)
  assert.deepEqual(
    byLocation.filter(accessible),
    rooms.map((r) => r.unit),
  )
  assert.deepEqual(searchDirectory('', '可进入'), byLocation.slice(0, 5))
  for (const [slug, name] of [
    ['85c', '85度C'],
    ['85c', '85c bakery'],
    ['swarovski', '施华洛世奇'],
    ['apple', '苹果'],
    ['made-in-oregon', '俄勒冈制造'],
    ['sephora', '丝芙兰'],
  ]) {
    assert.equal(searchDirectory(name)[0], roomFor(slug).unit, name)
  }
  assert.deepEqual(
    searchDirectory('2F').map((s) => s.key),
    ['food'],
  )
  assert.equal(searchDirectory('PANDA EXPRESS').length, 0)
})
test('shared shop plans allow entry, walking around fixtures and exiting through the correct face', () => {
  for (const room of rooms) {
    const { unit, plan, point } = room
    const reveal = unit === studio ? 0.15 : unit === sephora ? 0.6 : 0
    assert.ok(Math.abs(plan.sections[0][1] + unit.w / 2 - reveal) < 0.001, unit.name)
    for (const k of [-1, 1]) {
      assert.equal(stepHeight(...point(k * (plan.entry + 0.21), 0)), null, unit.name)
      assert.equal(stepHeight(...point(k * (plan.entry - 0.33), 0)), 0, unit.name)
    }
    for (let d = -1; d < 1.51; d += 0.05) assert.equal(stepHeight(...point(0, d)), 0, unit.name + ' ' + d)
    assert.equal(roomAt(...point(0, 0.5)), room)
    assert.equal(lookingAt(...point(0, 0.5), 2, 0), unit)
    for (const [kind, t, d] of plan.fixtures)
      assert.equal(stepHeight(...point(t, d)), null, unit.name + ' ' + kind)
    if (room.side) {
      for (let d = 0.5; d < room.side.w - 0.2; d += 0.1) {
        const open = plan.sideDoor && d > plan.sideDoor[0] + 0.23 && d < plan.sideDoor[1] - 0.23
        assert.equal(stepHeight(...point(-unit.w / 2, d)), open ? 0 : null, unit.name + ' ' + d)
      }
    }
  }
  for (const path of routes.slice(6))
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        [X, Z] = path[i]
      for (let j = 0; j <= 60; j++)
        assert.equal(stepHeight(x + ((X - x) * j) / 60, z + ((Z - z) * j) / 60), 0, [x, z, X, Z].join(','))
    }
})
test('seasonal set has solid curved parts, an open arch and no permanent obstruction', () => {
  const root = new Group(),
    fixture = recordRetail('Santa HQ')
  holiday(root, fixture)
  const mesh = root.children[0],
    g = mesh.geometry
  g.computeBoundingBox()
  assert.ok(Number.isFinite(g.boundingBox.min.x) && g.boundingBox.max.y > 3.5)
  assert.ok(g.boundingBox.max.z - g.boundingBox.min.z > 0.4)
  assert.ok(fixture.prints.has('winter-art'))
  g.dispose()
  root.userData.metal.dispose()
  assert.equal(stepHeight(2.86, 0), 0)
  assert.equal(stepHeight(2.86, 0, 0, true), null)
  assert.equal(stepHeight(1.08, 3.4, 0, true), null)
  let h = 0
  for (const dir of [1, -1])
    for (let i = 0; i <= 44; i++) {
      const z = 6.18 - 0.11 * (dir === 1 ? i : 44 - i)
      const next = stepHeight(2.86, z, h, true)
      assert.ok(next !== null && Math.abs(next - h) < 0.15, z.toFixed(2))
      h = next
    }
  assert.equal(h, 0)
})
test('Apple and Sephora have a clear threshold and solid furniture on each side of the aisle', () => {
  for (const [s, inShop, side] of [
    [studio, inStudio, 1],
    [sephora, inBeauty, -1],
  ]) {
    for (let j = -10; j <= 20; j++) assert.equal(stepHeight(s.x + (side * j) / 10, s.z), 0, s.name + ' ' + j)
    assert.ok(inShop(s.x + side, s.z))
    assert.equal(lookingAt(s.x + side, s.z, 0, 0), s)
    for (const z of [s.z - 3.2, s.z + 3.2]) assert.equal(stepHeight(s.x, z), null, s.name)
  }
  assert.equal(stepHeight(sephora.x - 28.25, sephora.z + 2.37), null)
  for (const [t, d] of shelving) assert.equal(stepHeight(sephora.x - d, sephora.z - t), null)
  // Cross the threshold centrally and turn into the aisle after the jamb.
  for (const k of [-1, 1]) {
    for (let j = 0; j <= 28; j++) assert.equal(stepHeight(sephora.x - 1.42, sephora.z + k * j * 0.1), 0)
    for (let i = 0; i < 278; i++) {
      // Turn slightly outwards past the final gondola to skirt the pier.
      const offset = 2.84 + 0.082 * Math.min(4, Math.max(0, i - 258))
      assert.equal(stepHeight(sephora.x - 1.42 - i * 0.1, sephora.z + k * offset), 0, i.toString())
    }
  }
})
test('each 2026 directory pin is accounted for once, even for two counters of the same brand', () => {
  assert.equal(shops.length, 101)
  assert.equal(islands.length, 34)
  const ids = locations.map((s) => s.id)
  assert.equal(Object.keys(directory).length, ids.length + renovationIDs.size)
  for (const s of locations) assert.equal(s.id, directory[s.name])
  assert.equal(
    new Set([...ids, ...renovationIDs, ...Object.keys(related).map(Number), ...Object.values(departments)])
      .size,
    160,
  )
  assert.ok(ids.every((n) => Number.isInteger(n) && n > 0))
  assert.equal(directory.Apple, 19083)
  assert.equal(directory.Lids, 609742)
  assert.ok(locations.every((s) => !s.level && !renovationIDs.has(s.id)))
  assert.equal(renovationIDs.size, 11)
  for (const [name, id] of Object.entries(directory)) {
    assert.notEqual(ids.includes(id), renovationIDs.has(id), name)
    if (renovationIDs.has(id)) {
      assert.ok(!signs[name], name)
      assert.ok(!cameraFor('shop-' + id, 16 / 9), name)
    }
  }
  assert.ok(returns.every((s) => locations.find((p) => p.id === s.id && p.level === s.level)))
  assert.ok(!directory.ALDO && !directory['Happy Lemon'])
})
test('the published survey uses the same modeled segments and renovation IDs as the Directory', () => {
  const report = readFileSync(new URL('../world/tigard/SURVEY.md', import.meta.url), 'utf8')
  const rows = report
    .split('\n')
    .filter((s) => s.startsWith('| [') && s.includes('](https://www.shopwashingtonsquare.com/'))
    .map((s) =>
      s
        .split('|')
        .slice(1, -1)
        .map((c) => c.trim()),
    )
  const pins = rows.map((r) => [Number(r[0].match(/(?:location=|Details\/)(\d+)\)$/)?.[1]), r.slice(1)])
  const expected = [
    ...locations.map((s) => s.id),
    ...renovationIDs,
    ...anchors.map(([name]) => departments[name]),
    ...Object.keys(related).map(Number),
  ]
  assert.deepEqual(
    pins.map(([id]) => id).sort((a, b) => a - b),
    expected.sort((a, b) => a - b),
  )
  const record = new Map(pins)
  for (const s of locations) {
    const [area, width, side] = record.get(s.id)
    assert.equal(area, '1F ' + wing(s), s.name)
    assert.equal(width, s.w.toFixed(1), s.name)
    const lengths = returns.filter((b) => b.id === s.id).map((b) => b.w.toFixed(1))
    assert.equal(side, s.kiosk ? s.d.toFixed(1) : lengths.join(' + ') || '—', s.name)
  }
  for (const id of renovationIDs) {
    const cells = record.get(id)
    assert.equal(cells.length, 1)
    assert.match(cells[0], /^2F★?$/)
  }
})
test('frontage endpoints, installed widths and turnbacks share the floor boundary', () => {
  for (const path of [outsideRing, westBlock, upperRing]) assert.deepEqual(path[0], path.at(-1))
  for (const s of [...shops, ...returns]) {
    const [dx, dz] = [(s.w / 2) * Math.cos(s.a), (s.w / 2) * Math.sin(s.a)]
    const rings = s.level ? [upperRing] : [outsideRing, westBlock]
    assert.ok(
      rings.some((path) =>
        path.some(
          ([x, z], i) =>
            i > 0 &&
            Math.hypot(s.x + dx - x, s.z + dz - z) < 0.001 &&
            Math.hypot(s.x - dx - path[i - 1][0], s.z - dz - path[i - 1][1]) < 0.001,
        ),
      ),
      s.name,
    )
  }
  const find = (name) => shops.find((s) => s.name === name)
  for (const [name, width] of [
    ['OAKLEY', 18.45],
    ['Kiehl’s', 8.1],
    ['Apple', 15.2],
    ['SEPHORA', 15],
    ['85°C Bakery Café', 7.62],
    ['SWAROVSKI', 7.5],
    ['MADE IN OREGON', 8.2],
  ]) {
    const s = find(name)
    assert.ok(Math.abs(s.w - width) < 0.001, name)
    assert.ok(frontage(s).includes(width.toFixed(1)))
  }
  const oak = find('OAKLEY'),
    kiehl = find('Kiehl’s')
  assert.ok(oak.z < 109.8 && kiehl.z > 109.8)
  assert.ok(Math.cos(oak.a) > 0.99 && Math.cos(kiehl.a) < -0.99)
  assert.equal(anchors.filter((a) => a[0] === 'NORDSTROM').length, 2)
})
test('the mezzanine has no retail openings and its hoardings stop walkers on both sides', () => {
  assert.ok(walls.filter((w) => w.level).every((w) => !w.opening))
  for (const k of [-1, 1])
    for (let x = 12; x < 66; x += 0.3) {
      assert.equal(stepHeight(x, k * 6.6, upper), upper)
      assert.equal(stepHeight(x, k * (hoarding.side - 0.1), upper), null)
      assert.equal(stepHeight(x, k * 10, upper), null)
      assert.equal(lookingAt(x, k * 6.6, k > 0 ? Math.PI : 0, 1), undefined)
    }
})
test('shop letter relief keeps inner and outer rings and merges the straight edges', () => {
  const edges = []
  for (const inset of [0, 3]) {
    const l = inset,
      h = 12 - inset
    const ring = [
      [l, l],
      [6, l],
      [h, l],
      [h, 6],
      [h, h],
      [6, h],
      [l, h],
      [l, 6],
    ]
    for (let i = 0; i < ring.length; i++) {
      const j = (i + 1) % ring.length
      edges.push([i + inset * 10, ...ring[i], j + inset * 10, ...ring[j]])
    }
  }
  const walls = simplifyEdges(edges)
  assert.equal(walls.length, 2 * 4 * 4)
  const spans = []
  for (let i = 0; i < walls.length; i += 4)
    spans.push(Math.hypot(walls[i] - walls[i + 2], walls[i + 1] - walls[i + 3]))
  assert.deepEqual(
    spans.sort((a, b) => a - b),
    [6, 6, 6, 6, 12, 12, 12, 12],
  )
})
test('no unlabelled or cropped signs and no overlapping atlas regions', () => {
  const rects = regions()
  for (const s of [...locations, ...returns]) {
    assert.ok(rects.has(s.brand), s.name)
    assert.equal(finishes(s.brand).length, 4, s.name)
  }
  for (const [name] of anchors) assert.ok(rects.has(name), name)
  for (const [name, [x, y, w, h]] of rects) {
    assert.ok(x >= 1 && x + w <= 4095 && y >= 1 && y + h <= 4095, name)
    assert.ok(Math.abs(w / h - signs[name][1] / 100) < 0.01, name)
    for (const [other, [u, v, a, b]] of rects)
      if (other !== name) assert.ok(x + w < u || u + a < x || y + h < v || v + b < y, [name, other].join(' / '))
  }
})
test('all shop links aim at an unobstructed, discoverable face on desktop', () => {
  assert.equal(new Set(byLocation.map(targetKey)).size, locations.length + anchors.length)
  for (const s of byLocation) {
    for (const aspect of [16 / 9, 16 / 10, 4 / 3]) {
      const pose = cameraFor(targetKey(s), aspect)
      assert.ok(pose, s.name)
      const [x, z, dx, dz, h] = pose
      assert.equal(h, s.level * upper)
      assert.ok(inHall(x, z, s.level), s.name)
      assert.equal(stepHeight(x, z, h), h, s.name)
      if (s.camera) continue
      if (accessible(s)) {
        // Pressing W directly from a directory result must cross the clear opening.
        const r = rooms.find((room) => room.unit === s)
        const w = r.depthAt(x + dx, z + dz) - r.depthAt(x, z)
        const limit = (0.95 - r.depthAt(x, z)) / w
        for (let t = 0; t <= limit; t += 0.01) assert.equal(stepHeight(x + t * dx, z + t * dz), 0, s.name)
        assert.ok(r.contains(x + limit * dx, z + limit * dz))
      }
      if (['LUSH', 'Na Hoku', 'UNIQLO'].includes(s.name)) assert.ok(clearHeader(s, x, z), s.name)
      assert.equal(lookingAt(x, z, Math.atan2(-dx, -dz), s.level), s, s.name)
      const r = Math.hypot(dx, dz)
      for (let d = 0.15; d < r - 0.6; d += 0.15)
        assert.equal(stepHeight(x + (dx * d) / r, z + (dz * d) / r, h), h, s.name + ' at ' + d)
    }
  }
})

test('only runtime assets ship and each accessible room has distinct, disjoint indirect light UVs', () => {
  const root = 'dist/web/tigard/'
  const html = readFileSync(root + 'index.html', 'utf8')
  const base = new URL('https://example.test/my-portland/web/tigard/')
  for (const ext of ['.js', '.css']) {
    const entries = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
      .map((m) => m[1])
      .filter((s) => s.endsWith(ext))
    assert.ok(entries.length)
    for (const e of entries) {
      assert.ok(new URL(e, base).href.startsWith(base.href))
      assert.ok(existsSync(root + e))
    }
  }
  const assets = readdirSync(root + 'assets')
  for (const asset of ['hall', 'bounce', 'bus', 'exterior', 'interior', 'display'])
    assert.ok(
      assets.some((s) => s.startsWith(asset + '-') && /\.(glb|png)$/.test(s)),
      asset,
    )
  assert.ok(assets.every((s) => /\.(js|css|glb|png)$/.test(s)))
  assert.ok(!existsSync(root + 'references'))
  for (const [file, expected] of [
    ['bounce', 5],
    ['surface', 4],
    ['interior', 5],
    ['exterior', 5],
  ])
    assert.equal(assets.filter((name) => name.startsWith(file + '-')).length, expected, file)
  for (const { slug, plan } of rooms) {
    const glb = readFileSync('shops/washington-square-' + slug + '/interior.glb')
    const json = JSON.parse(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12)))
    const receiver = json.nodes.find((n) => n.name === 'Receiver')
    const boxes = []
    function read(accessor) {
      const a = json.accessors[accessor]
      assert.ok(a, slug)
      const view = json.bufferViews[a.bufferView]
      const offset = 28 + glb.readUInt32LE(12) + (view.byteOffset || 0) + (a.byteOffset || 0)
      if (a.type === 'SCALAR') {
        assert.equal(a.componentType, 5123, slug)
        return Array.from({ length: a.count }, (_, i) => glb.readUInt16LE(offset + i * (view.byteStride || 2)))
      }
      assert.equal(a.type, 'VEC2')
      assert.equal(a.componentType, 5126)
      return Array.from({ length: a.count }, (_, i) => {
        const start = offset + i * (view.byteStride || 8)
        return [glb.readFloatLE(start), glb.readFloatLE(start + 4)]
      })
    }
    const faces = json.meshes[receiver.mesh].primitives
    assert.equal(faces.length, plan.cam ? 2 : 1, slug)
    for (const { attributes, indices, material } of faces) {
      const uv = read(attributes.TEXCOORD_1)
      const idx = read(indices)
      assert.equal(idx.length % 6, 0)
      if (json.materials[material].name === 'Paving') {
        const tile = read(attributes.TEXCOORD_0)
        assert.equal(tile.length, 4 * plan.sections.length)
        assert.ok(
          tile.flat().some((u) => Math.abs(u) > 1),
          'Expected repeating floor UVs in ' + slug,
        )
      }
      assert.equal(uv.length, (4 * idx.length) / 6)
      for (let i = 0; i < idx.length; i += 6) {
        const points = [...new Set(idx.slice(i, i + 6))].map((index) => uv[index])
        assert.equal(points.length, 4, slug)
        const x = points.map((p) => p[0]),
          y = points.map((p) => p[1])
        assert.equal(new Set(x).size, 2)
        assert.equal(new Set(y).size, 2)
        boxes.push([Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)])
      }
    }
    assert.equal(
      boxes.length,
      { '85c': 7, 'made-in-oregon': 6, swarovski: 6, apple: 4, sephora: 4 }[slug],
      slug,
    )
    for (const p of boxes) {
      assert.ok(
        p.every((n) => n > 0 && n < 1),
        slug,
      )
      for (const q of boxes)
        if (q !== p) assert.ok(p[2] < q[0] || q[2] < p[0] || p[3] < q[1] || q[3] < p[1], slug)
    }
  }
})

test('the initial court walk turns into Apple and all indoor stops stay inside the mall', () => {
  for (const [id, , x, z, , , level] of stops) {
    if (!inHall(x, z, level)) continue
    const pos = { x, z, h: level * upper },
      walk = tour(pos)
    assert.ok(walk.start(), id)
    if (id === 'court') assert.ok(walk.atCourt)
    for (let i = 0; walk.active && i < 7500; i++) {
      walk.move(0.161)
      const { x, z } = pos
      assert.ok(inHall(x, z) || inHall(x, z, 1) || roomAt(x, z), [id, x, z].join(','))
    }
    assert.ok(!walk.active, id)
    if (id === 'court') assert.equal(roomAt(pos.x, pos.z)?.slug, 'apple')
  }
})
test('all 144 combinations of shop entrances, products and return doors reach the intended side', () => {
  let total = 0
  for (const [slug, data] of Object.entries(visits)) {
    const r = roomFor(slug),
      origin = stops.find((s) => s[0] === slug).slice(2, 4)
    const goals = [{ name: 'entrance', goal: data.enter }, ...data.items, ...data.exits]
    for (const [index, [x, z]] of [origin, ...goals.map((g) => r.point(...g.goal))].entries()) {
      for (const item of goals) {
        const { goal, name } = item,
          key = [slug, index, name].join(' ')
        const pos = { x, z, h: 0 }
        const walk = visit(pos, r, goal)
        assert.ok(walk, key)
        for (let i = 0; i < 2000 && walk.active; i++) {
          const step = walk.move([0.029, 0.046, 0.109, 0.237][i % 4])
          assert.ok(Number.isFinite(step.yaw) && Number.isFinite(step.pitch), key)
          assert.equal(stepHeight(pos.x, pos.z, 0), 0, key)
          assert.ok(r.contains(pos.x, pos.z) || inHall(pos.x, pos.z), key)
        }
        assert.ok(!walk.active, key)
        const [tx, tz] = r.point(...goal)
        assert.ok(Math.hypot(tx - pos.x, tz - pos.z) < 1e-5, key)
        assert.equal(r.contains(pos.x, pos.z), !data.exits.includes(item), key)
        total++
      }
    }
  }
  assert.equal(total, 144)
})

test('indoor lighting continues up both escalators before their upper landings', () => {
  for (const k of [-1, 1])
    for (let j = 0; j <= 220; j++) {
      const x = j / 20,
        z = k * (9.25 - x * 0.225),
        h = (upper * j) / 220
      assert.equal(sheltered(x, z, h), true)
      assert.ok(Math.abs(stepHeight(x, z, h) - h) < 0.0001)
    }
})

test('interior rendering keeps the concourse in view through entrances and corner glazing', () => {
  const contained = shopView(rooms)
  const camera = new PerspectiveCamera(65, 16 / 9, 0.065, 421)
  function check(room, t, d, u, v) {
    const [x, z] = room.point(t, d)
    const [a, b] = room.point(u, v)
    camera.position.set(x, 1.65, z)
    camera.lookAt(a, 1.65, b)
    return contained(camera, room)
  }
  for (const room of rooms) {
    assert.equal(check(room, 0, 2, 0, 0), false, room.slug + ' entrance')
    if (room.side) {
      const t = -room.unit.w / 2
      const depth = room.side.w / 2
      assert.equal(check(room, 0, depth, t, depth), false, room.slug + ' corner')
      assert.equal(check(room, 0, depth, 0, depth + 2), false, room.slug + ' corner reflections')
    }
  }
  const studio = roomFor('apple')
  assert.equal(check(studio, 0, 2, 0, 7), true)
  assert.equal(check(studio, 0, 2, 5, 2), false)
  assert.equal(check(studio, 0, 2, 7, -0.1), false)
  assert.equal(check(studio, 0, 2, 0, 0), false)
  assert.equal(check(roomFor('sephora'), 0, 2, 0, 7), false)
  assert.equal(contained(camera), false)
})
