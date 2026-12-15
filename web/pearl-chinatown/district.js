import map from '../../world/pearl-chinatown/map.json' with { type: 'json' }
import grade from '../../world/pearl-chinatown/grade.json' with { type: 'json' }
import anchors from '../../world/pearl-chinatown/route.json' with { type: 'json' }
import { streetFurniture, poles, podLegs } from '../../world/pearl-chinatown/furniture.js'
import { bookFronts } from '../../world/pearl-chinatown/powells.js'
import { shops } from '../../world/pearl-chinatown/places.js'
import { rise as sample } from '../city/grade.js'
import { measure } from '../city/guide.js'
import { ground } from '../terrain.js'

export { map }
export const rise = (x, z) => sample(x, z, grade)
export const toShared = (x, y, z) => [x + map.offset[0], y + grade.datum - 60.612, z + map.offset[1]]
export const along = (x, z, a, t, s = 0) => [
  x + t * Math.cos(a) - s * Math.sin(a),
  z + t * Math.sin(a) + s * Math.cos(a),
]

export const track = measure(
  anchors.flatMap(([x, z], i) => {
    if (!i) return [[x, z]]
    const [u, v] = anchors[i - 1]
    const n = Math.ceil(Math.hypot(x - u, z - v) / 3)
    return Array.from({ length: n }, (_, j) => [u + ((x - u) * (j + 1)) / n, v + ((z - v) * (j + 1)) / n])
  }),
)

export function edges(ring) {
  return ring.map(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length]
    const a = Math.atan2(v - z, u - x)
    const side = Math.abs(u - x) > Math.abs(v - z) ? (u > x ? 'S' : 'N') : v > z ? 'W' : 'E'
    return { x: (x + u) / 2, z: (z + v) / 2, w: Math.hypot(u - x, v - z), a, side, openings: [] }
  })
}

export function inside(ring, x, z) {
  let yes = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [u, v] = ring[i],
      [a, b] = ring[j]
    if (v > z !== b > z && x < u + ((a - u) * (z - v)) / (b - v)) yes = !yes
  }
  return yes
}

const brick = [0x914f37, 0x90533f, 0xa2755a, 0x7b4635, 0xbfa989, 0x916455]
const stone = [0x787577, 0xaba69c, 0xb7acab, 0x8f8681, 0x8f9693]
const finishes = new Map([
  [681305114, 0x777677],
  [248180972, 0x2a2826],
  [342812741, 0xd3c6a4],
  [321768751, 0xbab29b],
  [321768744, 0x6f6451],
  [365949578, 0x353638],
  [321768746, 0xe5dfcf],
  [322429288, 0x8e9284],
  [207232889, 0xc4bfb2],
  [681305111, 0x8a5447],
  [681305112, 0x925539],
  [681305113, 0x966350],
  [152298037, 0x8c472a],
  [185399875, 0xcab997],
  [678975649, 0xe3d9c7],
  [207228952, 0xafa982],
  [455038448, 0x864a3e],
  [166904324, 0xa7a79e],
  [207100281, 0xb89b75],
  [455038446, 0xe3dbce],
  [207147894, 0xaa8665],
  [685386382, 0xe2dcd4],
])
export const blocks = map.blocks.map(([id, h, floors, ring]) => {
  const xs = ring.map((p) => p[0]),
    zs = ring.map((p) => p[1])
  const l = Math.min(...xs),
    r = Math.max(...xs),
    t = Math.min(...zs),
    b = Math.max(...zs)
  const x = (l + r) / 2,
    z = (t + b) / 2,
    base = rise(x, z)
  const garden = id >= 249845158 && id <= 249845167
  const masonry =
    floors < 6 &&
    !garden &&
    ![
      681305114, 321768746, 207232889, 248180972, 342812741, 321768751, 166904324, 207100281, 455038446,
      207228952, 678975649, 685386382,
    ].includes(id)
  const swatch = masonry ? brick : stone
  return {
    id,
    h,
    floors,
    ring,
    x,
    z,
    l,
    r,
    t,
    b,
    base,
    garden,
    masonry,
    sides: edges(ring),
    color: garden ? 0xded8c8 : (finishes.get(id) ?? swatch[id % swatch.length]),
  }
})

// A bay is one structural opening. Doors under the projecting signs
// have their own widths and do not divide the rest of the wall evenly.
function bookLayout(front, edge) {
  const { id, side, w, x, a } = front
  const { style, units, entryX } = bookFronts.find((d) => d.id === id && d.side === side)
  const corner = style === 'corner'
  const first = units[0] === 'foyer'
  const last = units.at(-1) === 'entry'
  const reserved = corner ? 9.91 : last ? 8.6 : 0
  const d = (w - reserved) / (units.length - (first || last ? 1 : 0))
  let cursor = -w / 2
  const items = units.map((unit, i) => {
    const width = (first && i === 0) || (last && i === units.length - 1) ? reserved : d
    const t = cursor + width / 2
    cursor += width
    return { t, width, unit }
  })
  // The two faces share the height of the SE corner. The pavement
  // falls almost a metre on Burnside. Only the plinth follows it.
  if (corner) front.base = rise(...along(x, front.z, a, ((first ? -1 : 1) * edge.w) / 2)) + 0.195
  front.lintel = { corner: 4.25, sash: 4.2, arches: 4.13, canopy: 4.59, west: 4.22 }[style]
  front.book = { style, items, entry: entryX == null ? null : (entryX - x) / Math.cos(a) }
}

export const windows = []
for (const shop of shops)
  for (const [id, side, coordinate, width, index] of shop.faces) {
    const block = blocks.find((b) => b.id === id)
    const edge =
      index !== undefined
        ? block.sides[index]
        : block.sides.filter((e) => e.side === side).sort((a, b) => b.w - a.w)[0]
    if (edge.side !== side) throw Error(shop.id + ' storefront reversed')
    const w = width ?? edge.w - 0.12
    const t =
      coordinate == null
        ? 0
        : /[NS]/.test(side)
          ? (coordinate - edge.x) / Math.cos(edge.a)
          : (coordinate - edge.z) / Math.sin(edge.a)
    if (Math.abs(t) + w / 2 > edge.w / 2) throw Error(shop.name + ' outside wall')
    const [x, z] = along(edge.x, edge.z, edge.a, t)
    const window = { x, z, a: edge.a, t, w, shop, side, id, base: rise(x, z) + 0.195 }
    if (shop.id === 'powells') bookLayout(window, edge)
    edge.openings.push(window)
    edge.openings.sort((a, b) => a.t - b.t)
    windows.push(window)
  }

// Keep a non-retail opening between 1033 and 1015. The lobby is a
// structural reveal, so it never becomes a shop or a selectable stop.
const henry = blocks.find((b) => b.id === 322429288).sides.find((e) => e.side === 'S')
const nextToLobby = (id) => henry.openings.find((o) => o.shop.id === id)
const westShop = nextToLobby('7th-avenue'),
  eastShop = nextToLobby('reformation')
const left = westShop.t + westShop.w / 2 + 0.82,
  right = eastShop.t - eastShop.w / 2 - 0.82
const middle = (left + right) * 0.5
const [lobbyX, lobbyZ] = along(henry.x, henry.z, henry.a, middle)
henry.lobby = {
  x: lobbyX,
  z: lobbyZ,
  t: middle,
  w: right - left,
  a: henry.a,
  base: rise(lobbyX, lobbyZ) + 0.195,
}
henry.reveals = [...henry.openings, henry.lobby].sort((a, b) => a.t - b.t)

// The plan and the façades use the same bays. Points mark the opening
// on the outer wall, before the display or door recess.
export function bays(f) {
  if (f.book) return f.book.items.length
  if (f.shop.id === 'shake-shack') return f.side === 'E' ? 5 : 4
  return Math.max(2, Math.floor(f.w / 3.02))
}
export function door(f) {
  if (f.book) return f.book.items.findIndex((item) => item.unit === 'entry')
  if (f.shop.id === 'shake-shack') return f.side === 'N' ? 3 : -1
  return f.side === 'W' ? 1 : Math.floor(bays(f) / 2)
}

export function opening(id, side) {
  const f = windows.find((f) => f.shop.id === id && f.side === side && door(f) >= 0)
  return along(f.x, f.z, f.a, f.book?.entry ?? f.w * ((door(f) + 0.5) / bays(f) - 0.5))
}

// The closed Oak slip lane is paved below the curb but open to pedestrians.
export const inPlaza = (x, z) =>
  map.podWalk.some(([edge, ...holes]) => inside(edge, x, z) && !holes.some((r) => inside(r, x, z)))

// Across the roadway the full sign is visible, even on a narrow
// sidewalk. Only extend picking distance at these specific viewpoints.
const views = {
  'dr-martens': [-165.35, 77.4],
  'sizzle-pie': [-168.03, 81.04, 0.061],
  'union-way': [-199, 82],
  'buffalo-exchange': [-220.3, 82],
  'shake-shack': [-194.45, 98, 0.164],
  bluemercury: [-220.5, 5.27, 0.115],
  reformation: [-185.419, 4.55, 0.108],
}

export function visibleShop(x, z, yaw) {
  let best = Infinity,
    result
  for (const f of windows) {
    const { x: u, z: v, a, w, shop } = f
    const across = (x - u) * Math.cos(a) + (z - v) * Math.sin(a)
    const distance = (z - v) * Math.cos(a) - (x - u) * Math.sin(a)
    const cos = Math.cos(yaw + a)
    const view = views[shop.id]
    const range = view && Math.hypot(x - view[0], z - view[1]) < 1.5 ? 24 : 12
    if (distance < 0.2 || distance > range || cos < 0.39) continue
    const hit = across - distance * Math.tan(yaw + a)
    if (Math.abs(hit) > w / 2 || distance / cos >= best) continue
    best = distance / cos
    result = shop
  }
  return result
}

// Prefer a clear pavement view of the fascia. The two raised or
// recessed shopfronts can also be viewed from the opposite side.
export function storefrontView(w, open, height) {
  let fallback
  const target = views[w.shop.id]
  if (target) {
    const [x, z, pitch = 0.089] = target
    if (
      open(x, z) &&
      (height(x, z) - rise(x, z) > 0.16 || inPlaza(x, z)) &&
      visibleShop(x, z, Math.atan2(x - w.x, z - w.z)) === w.shop
    )
      return [x, z, w.x - x, w.z - z, pitch]
  }
  for (const d of [5.8, 4.6, 3.6, 3, 2.6, 2.2, 1.8, 6.7, 7.7, 9.5, 10.7, 11.8])
    for (const t of [0, -1, 1, -2, 2]) {
      const [x, z] = along(w.x, w.z, w.a, t, d)
      if (!open(x, z) || visibleShop(x, z, Math.atan2(x - w.x, z - w.z)) !== w.shop) continue
      const view = [x, z, w.x - x, w.z - z, Math.atan2(1.04, d)]
      if (height(x, z) - rise(x, z) > 0.16) return view
      fallback ??= view
    }
  return fallback
}

export const gateAngle = -0.025
export const pillars = [-6.86, -4.56, 4.56, 6.86]
export const lions = [-7.15, 7.15]
export const shelters = map.platforms.map(([name, ring]) => {
  const { x, z, w, a } = edges(ring).sort((a, b) => b.w - a.w)[0]
  const cx = ring.reduce((sum, p) => sum + p[0], 0) / ring.length
  const cz = ring.reduce((sum, p) => sum + p[1], 0) / ring.length
  return { name, x: cx, z: cz, a, w: Math.min(w * 0.58, 7.5) }
})

export function collision() {
  const terrain = ground()
  for (const b of blocks) for (const e of b.sides) terrain.rect(e.x, e.z, e.a, e.w, 0.075)
  for (const [x, z, , d] of map.trees) terrain.post(x, z, d ? Math.max(d, 0.068) / 2 : 0.165)
  const { share, corral, racks } = map.bikeBays
  terrain.rect(...share.slice(0, 5))
  for (const [x, z] of racks) terrain.rect(x, z, corral[2], 0.32, 1.81)
  for (const s of [-1, 1])
    terrain.rect(...along(...corral.slice(0, 3), s * (corral[3] / 2 - 0.34)), corral[2], 0.16, 1.83)
  for (const [x, z, a] of map.cars) terrain.car(x, z, a, 1.85)
  for (const [x, z, k, a] of map.fixtures) {
    if (k === 'bench') terrain.rect(x, z, a, 1.55, 0.53)
    else terrain.post(x, z, k === 'bin' ? 0.24 : 0.12)
  }
  for (const [x, z] of map.corners) terrain.post(x, z, 0.12)
  for (const { x, z, a, w } of shelters) {
    for (const s of [-1, 1]) terrain.post(...along(x, z, a, s * w * 0.45), 0.08)
    terrain.rect(x, z, a, w * 0.54, 0.5)
  }
  for (const t of pillars) terrain.rect(...along(...map.gate, gateAngle, t), gateAngle, 0.82, 2.2)
  for (const t of lions) terrain.rect(...along(...map.gate, gateAngle, t, 2.7), gateAngle, 1.46, 2)
  for (const [, x, z, a, w, d] of streetFurniture) terrain.rect(x, z, a, w, d)
  for (const [x, z] of poles) terrain.post(x, z, 0.082)
  for (const angle of podLegs) terrain.post(...along(...map.pod, angle, 2.16), 0.4)
  terrain.post(-232.15, 18.8, 0.45)
  terrain.rect(-396.26, -102.72, 1.545, 58.9, 1.43)
  terrain.rect(-77.4, -49.5, 1.544, 8, 0.35)
  const [l, t, r, b] = map.limits
  const open = (x, z) =>
    x >= l &&
    z >= t &&
    x <= r &&
    z <= b &&
    !terrain.blocked(x, z) &&
    !inside(map.garden, x, z) &&
    !blocks.some((o) => x > o.l && x < o.r && z > o.t && z < o.b && inside(o.ring, x, z))
  return { terrain, open }
}
