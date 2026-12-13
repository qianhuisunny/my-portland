import * as T from 'three'
import map from '../../world/mississippi/district.json' with { type: 'json' }
import detail from '../../world/mississippi/streets.json' with { type: 'json' }
import grade from '../../world/mississippi/grade.json' with { type: 'json' }
import { mississippi, williams, failing, trailers } from '../../world/mississippi/directory.js'
import { rise as sample } from '../city/grade.js'
import { edges } from '../city/blocks.js'
import { buildMap } from '../model.js'

export { map, detail, grade }
export const rise = (x, z) => sample(x, z, grade)
export const offset = [(map.origin[1] + 122.807) * 78180, (45.486 - map.origin[0]) * 111140]
const palette = {
  brick: [0x925445, 0x9f533b, 0x964b39, 0x915b4a, 0x845344],
  wood: [0x95a5a3, 0x7c8d82, 0xd2ba8c, 0x768b97, 0x9b9d88, 0xb69579],
  urban: [0x999282, 0x6b757b, 0xabaca6, 0x918481, 0xb7a88f],
}
const siding = new Map([
  [300969729, 0xb13f36],
  [529246126, 0xe1e1d5],
  [277756413, 0xedd28a],
  [40540960, 0x95b254],
  [-5385947, 0x996b50],
  [40784467, 0x455246],
  [361835629, 0x97654e],
  [531110159, 0x97654e],
])
const stucco = new Map([
  [940671425, 0x474952],
  [348438593, 0xbaac71],
  [531110149, 0x8abcb1],
  [531110151, 0xb45740],
  [40540956, 0x94b8ab],
  [409203873, 0x354558],
  [409203831, 0x354558],
  [409203900, 0xa54c38],
  [409203845, 0x9a6150],
  [39274538, 0x806451],
  [367201960, 0x9e744b],
  [367201946, 0x4e6470],
  [367201970, 0x938c58],
  [367201948, 0x724550],
  [367201965, 0xd07c42],
  [367201951, 0xa09c62],
  [409203896, 0xbebcb0],
  [409203826, 0xbebcb0],
  [409203798, 0xbebcb0],
  [409203886, 0xbebcb0],
  [243105974, 0xbebcb0],
])
export const shops = []
export const blocks = map.blocks.map(([id, kind, levels, h, ring]) => {
  const box = new T.Box2().setFromPoints(ring.map(([x, z]) => new T.Vector2(x, z)))
  const { x, y: z } = box.getCenter(new T.Vector2())
  const area = ring.slice(1).reduce((s, [u, v], i) => s + ring[i][0] * v - ring[i][1] * u, 0) / 2
  const home = /detached|house|residential|garage|shed/.test(kind)
  const type = home || siding.has(id) ? 'wood' : stucco.has(id) || levels > 3 || h < 4 ? 'urban' : 'brick'
  const colors = palette[type]
  return {
    id,
    kind,
    levels,
    ring,
    h,
    x,
    z,
    type,
    area: Math.abs(area),
    flip: area > 0,
    color: siding.get(id) ?? stucco.get(id) ?? colors[Math.abs(id) % colors.length],
    base: rise(x, z),
    bays: new Map(),
    box,
  }
})
const byId = new Map(blocks.map((b) => [b.id, b]))
const register = (props) => {
  const stop = {
    ...props,
    id: shops.length,
    slug: props.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, ''),
  }
  shops.push(stop)
  return stop
}

// Project onto the outward street-facing edge. The two roads have different
// bearings. No axis snapping or artificial joining of shop footprints.
function addressBook(rows, avenue, axis, cross = false) {
  const along = (x, z) => (cross ? x : z)
  const across = (x, z) => (cross ? z : x)
  const fronts = new Map()
  for (const [id, target, num, name, kind, site] of rows) {
    const block = byId.get(id)
    const side = Math.sign(axis - across(block.x, block.z))
    let best = Infinity,
      edge
    edges(block, (x, z, a, w, i) => {
      if (across(-Math.sin(a), Math.cos(a)) * side < 0.85 || w < 2.7) return
      const score =
        Math.abs(across(x, z) - axis) +
        3 * Math.max(0, Math.abs(along(x, z) - target) - w / 2) -
        Math.min(w, 6) * 0.08
      if (score < best) {
        best = score
        edge = { x, z, a, w, i, block }
      }
    })
    if (!edge || best > 32) throw Error('Recheck street face of ' + name)
    const key = id + '/' + edge.i
    if (!fronts.has(key)) fronts.set(key, { ...edge, list: [] })
    const address = typeof num === 'string' ? num : num + ' N ' + avenue + ' Ave'
    fronts.get(key).list.push({ name, kind, address, site, avenue, target, building: id })
  }
  for (const { x, z, a, w, i, block, list } of fronts.values()) {
    const dx = Math.cos(a),
      dz = Math.sin(a)
    const start = along(x, z),
      step = along(dx, dz)
    list.sort((u, v) => (u.target - v.target) * step)
    // Split at midpoints of neighboring shop pins, not evenly along a long block.
    const cuts = [-w / 2]
    for (let j = 1; j < list.length; j++) {
      const mid = ((list[j - 1].target + list[j].target) / 2 - start) / step
      cuts.push(T.MathUtils.clamp(mid, cuts.at(-1) + 2.55, w / 2 - (list.length - j) * 2.55))
    }
    cuts.push(w / 2)
    block.bays.set(
      i,
      list.flatMap((s, j) => {
        const left = cuts[j],
          right = cuts[j + 1]
        const span = right - left
        const width = span > 17 ? 11 : span
        const t = T.MathUtils.clamp((s.target - start) / step, left + width / 2, right - width / 2)
        const before = t - width / 2 - left,
          after = right - t - width / 2
        const result = []
        if (before > 0.01) result.push({ w: before, t: left + before / 2 })
        result.push(register({ ...s, t, x: x + t * dx, z: z + t * dz, a, w: width }))
        if (after > 0.01) result.push({ w: after, t: right - after / 2 })
        return result
      }),
    )
  }
}
addressBook(mississippi, 'Mississippi', -42)
addressBook(williams, 'Williams', 648)
addressBook(failing, 'Failing', 17.6, true)
export const carts = trailers.map(([cx, cz, q, name, site, number = 4233]) => {
  const a = (q * Math.PI) / 2
  return register({
    name,
    cx,
    cz,
    a,
    site,
    kind: 'cart',
    w: 4.85,
    avenue: 'Mississippi',
    x: cx - 1.14 * Math.sin(a),
    z: cz + 1.14 * Math.cos(a),
    address: number + ' N Mississippi Ave',
  })
})
export const windows = (b, i) => b.bays.get(i)

export function lookingAt(x, z, yaw, open) {
  let best = 11,
    found
  const dx = -Math.sin(yaw),
    dz = -Math.cos(yaw)
  for (const shop of shops) {
    const u = Math.cos(shop.a),
      v = Math.sin(shop.a)
    const d = (shop.x - x) * v - (shop.z - z) * u
    const facing = dx * v - dz * u
    if (d < 0 || facing < 0.22 || d / facing > best) continue
    const t = d / facing
    const offset = Math.abs((x + t * dx - shop.x) * u + (z + t * dz - shop.z) * v)
    if (offset > shop.w / 2 + 0.04) continue
    // Avoid discovering a rear tenant through an intervening solid shell.
    if (open && !open(x + t * 0.5 * dx, z + t * 0.5 * dz)) continue
    best = t
    found = shop
  }
  return found
}

export function baseMap(scene) {
  const data = [
    ...blocks.map((b) => ['block', b.h, b.ring]),
    ...map.lots.map((p) => ['lot', 0, p]),
    ...map.greens.map((p) => ['green', 0, p]),
  ]
  const atlas = typeof document === 'undefined' ? { add() {}, finish() {} } : undefined
  const terrain = buildMap(
    scene,
    {
      data,
      blocks,
      windows,
      rise,
      details: detail,
      district: { plazas: detail.plazas, creek: [], bays: [] },
      marketSpace: () => false,
    },
    atlas,
  )
  // Each facade blocks the player's radius. Also reject map clicks inside shells.
  for (const b of blocks) {
    edges(b, (x, z, a, w) => terrain.rect(x, z, a, w, 0.15))
  }
  const areas = new Map()
  const key = (x, z) => Math.floor(x / 32) * 1000 + Math.floor(z / 32)
  for (const b of blocks) {
    const { min, max } = b.box
    for (let x = Math.floor(min.x / 32) * 32; x <= max.x; x += 32)
      for (let z = Math.floor(min.y / 32) * 32; z <= max.y; z += 32) {
        const id = key(x, z)
        if (!areas.has(id)) areas.set(id, [])
        areas.get(id).push(b)
      }
  }
  const outside = (x, z) => {
    for (const { box, ring } of areas.get(key(x, z)) || []) {
      if (x < box.min.x || x > box.max.x || z < box.min.y || z > box.max.y) continue
      let inside = false
      for (let i = 1; i < ring.length; i++) {
        const [u, v] = ring[i - 1],
          [a, b] = ring[i]
        if (v > z !== b > z && x < u + ((z - v) * (a - u)) / (b - v)) inside = !inside
      }
      if (inside) return false
    }
    return true
  }
  return { terrain, outside }
}
