import map from '../../world/pearl-chinatown/map.json' with { type: 'json' }
import grade from '../../world/pearl-chinatown/grade.json' with { type: 'json' }
import anchors from '../../world/pearl-chinatown/route.json' with { type: 'json' }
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
  [681305114, 0x494749],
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
    ![681305114, 166904324, 207100281, 455038446, 207228952, 678975649, 685386382].includes(id)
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

export const windows = []
for (const shop of shops)
  for (const [id, side, coordinate, w] of shop.faces) {
    const block = blocks.find((b) => b.id === id)
    const edge = block.sides.filter((e) => e.side === side).sort((a, b) => b.w - a.w)[0]
    const t = /[NS]/.test(side)
      ? (coordinate - edge.x) / Math.cos(edge.a)
      : (coordinate - edge.z) / Math.sin(edge.a)
    if (Math.abs(t) + w / 2 > edge.w / 2) throw Error(shop.name + ' outside wall')
    const [x, z] = along(edge.x, edge.z, edge.a, t)
    const window = { x, z, a: edge.a, t, w, shop, side, id, base: rise(x, z) + 0.195 }
    edge.openings.push(window)
    edge.openings.sort((a, b) => a.t - b.t)
    windows.push(window)
  }

export function visibleShop(x, z, yaw) {
  let best = Infinity,
    result
  for (const f of windows) {
    const { x: u, z: v, a, w, shop } = f
    const across = (x - u) * Math.cos(a) + (z - v) * Math.sin(a)
    const distance = (z - v) * Math.cos(a) - (x - u) * Math.sin(a)
    const cos = Math.cos(yaw + a)
    if (distance < 0.2 || distance > 12 || cos < 0.39) continue
    const hit = across - distance * Math.tan(yaw + a)
    if (Math.abs(hit) > w / 2 || distance / cos >= best) continue
    best = distance / cos
    result = shop
  }
  return result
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
  for (const [x, z] of map.trees) terrain.post(x, z, 0.165)
  for (const [x, z, a] of map.cars) terrain.rect(x, z, a, 4.29, 1.85)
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
  terrain.post(-231.25, 19.75, 0.45)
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
