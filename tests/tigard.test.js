import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { site, shops, globalMetres, upper, studio, inside } from '../world/tigard/plan.js'
import { routes, stepHeight, stops, tour, lookingAt, inHall } from '../web/tigard/navigation.js'
import directory from '../world/tigard/directory.json' with { type: 'json' }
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
  assert.equal(lookingAt(-0.25, -50.5, -Math.PI / 2, 0), studio)
  assert.notEqual(lookingAt(-0.25, -50.5, Math.PI / 2, 0), studio)
  assert.equal(lookingAt(12, -50.5, 0, 0), studio)
  assert.equal(stepHeight(7.24, -50.5), 0)
  assert.equal(stepHeight(7.24, -47), null)
  assert.equal(stepHeight(10, -49.04), null)
  assert.equal(stepHeight(20, 0, upper), null)
  assert.equal(stepHeight(20, 0, 0), 0)
  assert.equal(stepHeight(36.5, 0, 0), 0)
  assert.equal(stepHeight(36.5, 0, upper), upper)
  assert.equal(stepHeight(5, 7.47, 0), null)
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
test('every modeled storefront has its own mall directory link, with food stands above the gallery', () => {
  const ids = shops.map((s) => directory[s.name])
  assert.equal(new Set(ids).size, shops.length)
  assert.ok(ids.every((n) => Number.isInteger(n) && n > 0))
  assert.equal(directory.Apple, 19083)
  assert.equal(directory.Lids, 609742)
  assert.deepEqual(
    shops
      .filter((s) => s.level === 1)
      .map((s) => directory[s.name])
      .sort((a, b) => a - b),
    [19534, 19575, 113805, 473622, 865064, 874172, 874214, 877653],
  )
  for (const s of shops) assert.equal(s.kind === 'counter', s.level === 1)
})

test('all signs have a standing position on the right floor, clear of fixtures up to the glazing or counter', () => {
  for (const shop of shops) {
    const h = upper * shop.level,
      nx = -Math.sin(shop.a),
      nz = Math.cos(shop.a)
    const edge = shop.level ? 1.08 : 0.54
    let visible = false
    for (let i = -3; i <= 3 && !visible; i++) {
      const offset = i * 0.12 * shop.w
      for (let depth = 2; depth <= 7; depth += 0.5) {
        const x = shop.x + nx * depth + nz * offset,
          z = shop.z + nz * depth - nx * offset
        if (!inHall(x, z) || stepHeight(x, z, h) !== h || lookingAt(x, z, -shop.a, shop.level) !== shop)
          continue
        visible = true
        for (let d = 0.15; d < depth - edge; d += 0.15) {
          if (stepHeight(x - nx * d, z - nz * d, h) !== h) {
            visible = false
            break
          }
        }
        if (visible) break
      }
    }
    assert.ok(visible, shop.name)
  }
})

test('only runtime assets ship and the Studio bake has a secondary UV and four disjoint islands', () => {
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
  const glb = readFileSync('shops/washington-square-apple/interior.glb')
  const json = JSON.parse(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12)))
  const receiver = json.nodes.find((n) => n.name === 'Receiver')
  const { attributes } = json.meshes[receiver.mesh].primitives[0]
  const a = json.accessors[attributes.TEXCOORD_1]
  assert.ok(a && a.count === 16)
  const offset = 28 + glb.readUInt32LE(12) + json.bufferViews[a.bufferView].byteOffset + (a.byteOffset || 0)
  const uv = Array.from({ length: 16 }, (_, i) => [
    glb.readFloatLE(offset + i * 8),
    glb.readFloatLE(offset + i * 8 + 4),
  ])
  const boxes = [0, 4, 8, 12].map((i) => {
    const points = uv.slice(i, i + 4)
    const x = points.map((p) => p[0]),
      y = points.map((p) => p[1])
    return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]
  })
  for (const p of boxes) {
    assert.ok(p.every((n) => n > 0 && n < 1))
    for (const q of boxes) if (q !== p) assert.ok(p[2] < q[0] || q[2] < p[0] || p[3] < q[1] || q[3] < p[1])
  }
})
