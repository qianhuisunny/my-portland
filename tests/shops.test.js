import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import directory from '../world/city/storefronts.json' with { type: 'json' }
import { blocks, edges } from '../web/city/blocks.js'
import { windows, shopStops, carts, lookingAt, signs } from '../web/city/shops.js'
import { lettering, brandAtlas, hasDesign } from '../web/city/marks.js'
import { building } from '../web/city/buildings.js'
import { library } from '../web/city/kit.js'

test('all assigned suites fit the original footprint and do not overlap', () => {
  let n = 0
  for (const b of blocks)
    edges(b, (x, z, a, w, i) => {
      const suites = windows(b, i, x, z, w)
      if (!suites) return
      let edge = -w / 2
      for (const shop of suites) {
        assert.ok(shop.w > 0 && shop.t - shop.w / 2 >= edge - 0.002, shop.name)
        edge = shop.t + shop.w / 2
        if (shop.name && !shop.returnWindow) n++
      }
      assert.ok(Math.abs(w / 2 - edge) < 0.002)
    })
  assert.equal(n, directory.fronts.length)
  assert.ok(n > 320)
  assert.equal(carts.length, directory.carts.length)
  for (const { name, x, z } of carts) {
    const [u, v] = directory.carts.find((c) => c[2] === name)
    assert.ok(Math.hypot(x - u, z - v) < 5, name)
  }
  assert.equal(n + carts.length + directory.fuel.length, shopStops.length)
  const atlas = brandAtlas(signs)
  assert.ok(signs.filter(hasDesign).length >= 135)
  for (const name of signs) {
    assert.ok(lettering(name)[0].trim())
    assert.ok(atlas.rect(name)[2] > 0)
  }
})

test('projected addresses face the street and name discovery follows the view', () => {
  for (const s of shopStops) {
    const x = s.x - 3 * Math.sin(s.a),
      z = s.z + 3 * Math.cos(s.a)
    assert.equal(lookingAt(x, z, -s.a)?.name, s.name)
  }
  const byName = (name) => shopStops.find((s) => s.name === name)
  assert.ok(byName('Nak Won').x < byName('1st Street Pocha').x)
  assert.ok(byName('1st Street Pocha').x < byName('Koya Sushi').x)
  assert.ok(byName('Happy Lamb Hot Pot').x < byName('Petco').x)
  assert.equal(byName('Lionheart Coffee Company').address, '4590 SW Watson Avenue')
  assert.equal(byName("Chen's Dynasty").address, '12590 SW Broadway Street')
  assert.ok(!byName('Rehana'))
})

test('near field contains transparent glazing and separate 3D merchandise, both drop out at distance', () => {
  const lib = library()
  const render = (near) => {
    const root = new T.Group()
    const batch = lib.batch(root)
    building(
      batch,
      blocks.find((b) => b.id === 234684385),
      near,
    )
    batch.finish()
    return root.children
  }
  const near = render(true),
    far = render(false)
  assert.ok(near.some((m) => m.material.transparent && !m.material.depthWrite && m.count > 2))
  assert.ok(!far.some((m) => m.material.transparent))
  assert.ok(
    near.find((m) => m.geometry.type === 'BoxGeometry').count >
      far.find((m) => m.geometry.type === 'BoxGeometry').count + 50,
  )
  assert.ok(near.some((m) => m.material.emissiveIntensity === 0.37))
  assert.equal(readFileSync('world/city/display.png').readUInt32BE(16), 128)
})

test('Beaverton has one walking look and no keyboard override', () => {
  const page = readFileSync('web/main.jsx', 'utf8')
  const walk = readFileSync('web/walk.js', 'utf8')
  const look = readFileSync('web/watson/sample.js', 'utf8')
  assert.doesNotMatch(page, /data-look|白模|雨后暖光|id="pad"/)
  assert.doesNotMatch(walk, /sample\.toggle|sample\.select|#pad/)
  assert.doesNotMatch(look, /mode !== 'white'|data-look/)
  assert.match(page, /<LanguageToggle/)
})
