import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { library } from '../web/city/kit.js'
import { blocks, map, rise } from '../web/pearl-chinatown/district.js'
import { facade } from '../web/pearl-chinatown/facades.js'
import { lettering } from '../web/pearl-chinatown/lettering.js'

const lib = library(null, lettering(), rise)
// Count physical panes at the shopfront, excluding the recessed foyer,
// entrance doors, transoms and returns. Positive t runs to a viewer's right.
function elevation(id, side, near) {
  const index = blocks.findIndex((b) => b.id === id)
  const b = blocks[index],
    edge = b.sides.find((e) => e.side === side)
  const { x, z, a, w } = edge
  const obj = new T.Group(),
    batch = lib.batch(obj),
    upper = [],
    art = []
  const frame = batch.frame
  batch.frame = (...args) => {
    const f = frame(...args)
    const brand = f.brand
    f.brand = (id, ...rest) => {
      if (args[2] === a) {
        art.push(id)
        if (id === 'sash0' || id === 'sash1') upper.push(f.point(...rest))
      }
      return brand(id, ...rest)
    }
    const pane = f.pane
    f.pane = (tile, t, y, ...rest) => {
      const [u, h, v] = f.point(t, y, rest[0])
      if (args[2] === a && h > b.base + 4.7) upper.push([u, h, v])
      pane(tile, t, y, ...rest)
    }
    return f
  }
  facade(batch, b, map.exposed[index], near)
  batch.finish()
  const glazing = []
  for (const m of obj.children) {
    if (!m.isInstancedMesh || !m.material.transparent) continue
    for (let i = 0; i < m.count; i++) {
      const mat = new T.Matrix4()
      m.getMatrixAt(i, mat)
      const p = new T.Vector3().setFromMatrixPosition(mat)
      const size = new T.Vector3().setFromMatrixScale(mat)
      const s = (p.z - z) * Math.cos(a) - (p.x - x) * Math.sin(a)
      const t = (p.x - x) * Math.cos(a) + (p.z - z) * Math.sin(a)
      if (
        Math.abs(s) > 0.23 ||
        Math.abs(t) > w / 2 ||
        size.y < 1 ||
        p.y + size.y / 2 < rise(p.x, p.z) + 1.8 ||
        p.y - size.y / 2 > rise(p.x, p.z) + 1.68
      )
        continue
      if (id === 681305114 && (side === 'S' ? t : -t) > w / 2 - 9.9) continue
      glazing.push({ left: t - size.x / 2, right: t + size.x / 2, head: p.y + size.y / 2 })
    }
  }
  let last = -Infinity
  const groups = []
  for (const pane of glazing.sort((a, b) => a.left - b.left)) {
    if (pane.left - last > 0.27) groups.push([])
    groups.at(-1).push(pane)
    last = pane.right
  }
  return { groups, upper, art }
}
test('the decal on 10th stays on the glass. Only the Couch door has a red canopy', () => {
  const east = elevation(681305114, 'E', true).art
  assert.ok(east.includes('cityOfBooks'))
  assert.ok(!east.includes('powellsCouch'))
  assert.ok(elevation(681305112, 'N', true).art.includes('powellsCouch'))
  assert.ok(lettering().rect('cityOfBooks'))
})
for (const near of [true, false]) {
  const lod = near ? 'sidewalk' : 'across the street'
  test('Powell’s marquee is flanked by four triple windows per side at the same head height, ' + lod, () => {
    const heads = []
    for (const side of ['S', 'E']) {
      const { groups, upper } = elevation(681305114, side, near)
      assert.deepEqual(
        groups.map((g) => g.length),
        [3, 3, 3, 3],
        side,
      )
      heads.push(...groups.flat().map((p) => p.head))
      assert.equal(upper.length, 0)
    }
    assert.ok(Math.max(...heads) - Math.min(...heads) < 0.012)
  })
  test('Burnside brick wing has six triplets and two rows of twelve individual sashes, ' + lod, () => {
    const { groups, upper } = elevation(681305111, 'S', near)
    assert.deepEqual(
      groups.map((g) => g.length),
      [3, 3, 3, 3, 3, 3],
    )
    assert.equal(upper.length, 24)
    assert.equal(new Set(upper.map((p) => p[1])).size, 2)
  })
  test(
    '10th service bay is solid and the exit replaces one pane. Couch has two banks of five, ' + lod,
    () => {
      assert.deepEqual(
        elevation(681305113, 'E', near).groups.map((g) => g.length),
        [3, 2, 3, 3, 3],
      )
      for (const block of [681305113, 681305112])
        assert.deepEqual(
          elevation(block, 'N', near).groups.map((g) => g.length),
          [3, 3, 3, 3, 3],
        )
    },
  )
}
