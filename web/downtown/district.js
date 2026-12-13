import map from '../../world/downtown/district.json' with { type: 'json' }
import detail from '../../world/downtown/streets.json' with { type: 'json' }
import grade from '../../world/downtown/grade.json' with { type: 'json' }
import { directory } from '../../world/downtown/directory.js'
import { districtBase, districtBlocks, visibleShop } from '../city/district.js'
import { edges } from '../city/blocks.js'
import { rise as sample } from '../city/grade.js'

export { map, detail, grade }
export const rise = (x, z) => sample(x, z, grade)
export const offset = [(map.origin[1] + 122.807) * 78180, (45.486 - map.origin[0]) * 111140]
const stone = [0xb4a998, 0xbebcae, 0x92a0a4, 0x898986, 0xa8a8a3, 0x849799]
const brick = [0x9b5943, 0xa36d56, 0x8b5042, 0x794d43]
const civic = new Map([
  [141453095, 0xc7a783],
  [68169244, 0xd4c7b2],
  [627248265, 0x917058],
  [40487771, 0xb1a491],
  [326788630, 0xdad8d0],
  [39453286, 0x734539],
])
export const blocks = districtBlocks(map, rise, (id, kind, levels) => {
  const old = levels <= 5 && !civic.has(id) && Math.abs(id) % 3 !== 1 && kind !== 'hospital'
  const colors = old ? brick : stone
  return { type: old ? 'brick' : 'urban', color: civic.get(id) ?? colors[Math.abs(id) % colors.length] }
})
const buildings = new Map(blocks.map((b) => [b.id, b]))
// The courthouse and glass pavilion get bespoke shells. Retain the original
// footprints for white mode, the minimap and collision tests.
for (const id of [31732583, 326788630]) buildings.get(id).custom = true

const normals = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0], SE: [0.707, 0.707] }
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x))
export const shops = []
const faces = new Map()
for (const [building, X, Z, side, width, name, kind, address, site, note] of directory) {
  const b = buildings.get(building)
  const [dx, dz] = normals[side]
  let edge,
    best = Infinity
  edges(b, (x, z, a, w, i) => {
    const u = Math.cos(a),
      v = Math.sin(a)
    if (w < 3.1 || u * dz - v * dx < 0.64) return
    const t = clamp((X - x) * u + (Z - z) * v, -w / 2, w / 2)
    const score = Math.hypot(x + t * u - X, z + t * v - Z) + Math.max(0, width - w) * 0.46
    if (score < best) {
      edge = { x, z, a, w, i, b, u, v, t }
      best = score
    }
  })
  if (!edge || best > 20) throw Error('Review frontage for ' + name + ': ' + best)
  const key = building + '/' + edge.i
  if (!faces.has(key)) faces.set(key, { ...edge, list: [] })
  const slug = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-$/, '')
  const shop = {
    id: shops.length,
    building,
    name,
    kind,
    slug,
    site,
    address,
    note,
    a: edge.a,
    t: edge.t,
    w: width,
  }
  shops.push(shop)
  faces.get(key).list.push(shop)
}
for (const { x, z, w, i, b, u, v, list } of faces.values()) {
  list.sort((a, b) => a.t - b.t)
  let left = -w / 2
  const bays = []
  const fill = (right) => {
    if (right - left > 0.01) bays.push({ t: (left + right) / 2, w: right - left })
    left = right
  }
  for (const [j, s] of list.entries()) {
    const right = j + 1 === list.length ? w / 2 : (s.t + list[j + 1].t) / 2
    s.w = Math.min(s.w, right - left)
    if (s.w < 2.5) throw Error('Overlapping suites at ' + s.name)
    s.t = clamp(s.t, left + s.w / 2, right - s.w / 2)
    s.x = x + u * s.t
    s.z = z + v * s.t
    fill(s.t - s.w / 2)
    bays.push(s)
    left = s.t + s.w / 2
  }
  fill(w / 2)
  b.opening = Math.min(b.h - 0.25, 5.4)
  b.bays.set(i, bays)
}
export const windows = (b, i) => b.bays.get(i)
export const lookingAt = (...args) => visibleShop(shops, ...args)
// Forecourts inferred from the station entrances and the adjoining paths.
// Leave street-level tracks visible and keep existing walks slightly higher.
const aprons = [
  [
    [415, 844],
    [455, 845],
    [455, 870],
    [415, 869],
  ],
  [
    [-197, -611],
    [-175, -668],
    [-124, -649],
    [-146, -592],
  ],
  [
    [523, 439],
    [575, 404],
    [589, 421],
    [532, 452],
  ],
  [
    [238, -440],
    [247, -441],
    [259, -371],
    [252, -359],
    [242, -392],
  ],
]
export const baseMap = (scene) => districtBase(scene, { map, blocks, windows, rise, detail, aprons })

// Bin the shoreline by northing so collision probes check nearby segments only.
const slices = new Map()
for (const ring of map.water)
  for (let i = 1; i < ring.length; i++) {
    const [x, z] = ring[i - 1],
      [a, b] = ring[i]
    for (let j = Math.floor(Math.min(z, b) / 16); j <= Math.floor(Math.max(z, b) / 16); j++) {
      if (!slices.has(j)) slices.set(j, [])
      slices.get(j).push([x, z, a, b])
    }
  }
export function inBounds(x, z) {
  if (x < -856 || x > 878 || z < -1536 || z > 1510) return false
  let wet = false
  for (const [u, v, a, b] of slices.get(Math.floor(z / 16)) ?? [])
    if (v > z !== b > z && x < u + ((z - v) * (a - u)) / (b - v)) wet = !wet
  return !wet
}
