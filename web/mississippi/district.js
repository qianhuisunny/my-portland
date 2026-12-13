import * as T from 'three'
import map from '../../world/mississippi/district.json' with { type: 'json' }
import detail from '../../world/mississippi/streets.json' with { type: 'json' }
import grade from '../../world/mississippi/grade.json' with { type: 'json' }
import { mississippi, williams, failing, trailers } from '../../world/mississippi/directory.js'
import { rise as sample } from '../city/grade.js'
import { edges } from '../city/blocks.js'
import { districtBlocks, districtBase, visibleShop } from '../city/district.js'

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
export const blocks = districtBlocks(map, rise, (id, kind, levels, h) => {
  const home = /detached|house|residential|garage|shed/.test(kind)
  const type = home || siding.has(id) ? 'wood' : stucco.has(id) || levels > 3 || h < 4 ? 'urban' : 'brick'
  const colors = palette[type]
  return { type, color: siding.get(id) ?? stucco.get(id) ?? colors[Math.abs(id) % colors.length] }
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

export const lookingAt = (...args) => visibleShop(shops, ...args)
export const baseMap = (scene) => districtBase(scene, { map, blocks, windows, rise, detail })
