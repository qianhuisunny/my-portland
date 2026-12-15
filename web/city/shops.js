import directory from '../../world/city/storefronts.json' with { type: 'json' }
import { edges, blocks, isFront } from './blocks.js'

const addresses = new Map()
export const signs = []
export const shopStops = []

// Beaverton has storefronts outside the playable boundary. Use the same
// view search at build time (ground) and on arrival (live obstacles too).
export function storefrontView({ x, z, a }, open) {
  const u = Math.cos(a),
    v = Math.sin(a)
  function view(dx, dz) {
    if (open(x + dx, z + dz)) return [x + dx, z + dz, -dx, -dz]
  }
  for (const offset of [0, -1, 1, -2, 2]) {
    for (const r of [6.6, 5.6, 4.6, 3.6, 2.6, 7.6, 8.6]) {
      const point = view(offset * u - r * v, offset * v + r * u)
      if (point) return point
    }
  }
  // A crowded stall may have no clear spot directly in front.
  for (let r = 1.5; r <= 15; r += 0.5) {
    for (let i = 0; i < 24; i++) {
      const angle = (i * Math.PI) / 12
      const point = view(r * Math.cos(angle), r * Math.sin(angle))
      if (point) return point
    }
  }
}

export const fuel = directory.fuel
export const carts = []
function register(x, z, a, w, name, kind, address) {
  const shop = { x, z, a, w, name, kind, address, id: shopStops.length }
  signs.push(name)
  shopStops.push(shop)
  return shop
}
for (const [id, index, t, w, name, kind, address] of directory.fronts) {
  const key = id + '/' + index
  if (!addresses.has(key)) addresses.set(key, [])
  addresses.get(key).push({ t, w, name, kind, address })
}
const bays = new Map()
for (const block of blocks) {
  edges(block, (x, z, a, width, index) => {
    const key = block.id + '/' + index
    const tenants = addresses.get(key)
    if (!tenants) return
    const suites = tenants.map(({ t, w, name, kind, address }) => {
      const shop = register(x + Math.cos(a) * t, z + Math.sin(a) * t, a, w, name, kind, address)
      return { ...shop, t }
    })
    bays.set(key, suites)
  })
}
// The coffee house wraps 1st and Watson. Both exposures share a single
// destination, including the angled return that looks blank from 1st.
const exposures = shopStops.slice()
const corner = blocks.find((b) => b.id === 234684385)
const lion = shopStops.find((s) => s.name === 'Lionheart Coffee Company')
if (corner && lion)
  edges(corner, (x, z, a, w, index) => {
    if (w > 4 && Math.sin(a) > 0.85 && z > -65) {
      const side = { ...lion, x, z, a, w, t: 0, returnWindow: true }
      exposures.push(side)
      bays.set(corner.id + '/' + index, [side])
    }
  })
for (const [x, z, name, kind, address] of fuel) exposures.push(register(x, z, 0, 4, name, kind, address))

// The Cartel: order within each row matters. Keep enough clearance for the
// actual cart body, tables and trail. Coordinates are approximate stall centers.
const rows = [
  [(x, z) => x < -107, 5, -112, -341, 1.02, -4.94, -1.37],
  [(x, z) => z > -340, 3, -106.5, -336, 5.48, 0.57, Math.PI + 0.104],
  [(x, z) => x < -99, 3, -106.1, -385.5, 1.31, -4.91, -1.275],
  [(x, z) => x < -65 && z < -393, 7, -96.2, -397, 4.96, -0.08, -0.015],
  [(x, z) => x < -76, 5, -81, -357.7, 0.66, -5.05, 1.702],
  [(x, z) => x < -61, 3, -73, -374, 5.04, 0.4, Math.PI + 0.078],
  [() => true, 5, -59, -397, 0.04, 4.97, Math.PI / 2],
]
let pending = [...directory.carts]
for (const [contains, count, x, z, u, v, a] of rows) {
  const matches = pending.filter(([x, z]) => contains(x, z))
  pending = pending.filter((row) => !matches.includes(row))
  if (matches.length !== count) throw Error('Recheck Cartel stall layout against OSM')
  matches.sort(([X, Z], [U, V]) => (X - U) * u + (Z - V) * v)
  for (const [i, [, , name, kind]] of matches.entries()) {
    carts.push(register(x + u * i, z + v * i, a, 4.58, name, kind, 'BG’s Food Cartel'))
  }
}
exposures.push(...carts)

export function windows(b, index, x, z, w) {
  const shops = bays.get(b.id + '/' + index)
  if (shops) return shops
  if (w < 2.1 || b.area < 10 || b.h < 3.25 || b.kind === 'shed' || b.type === 'wood') return null
  if (
    isFront(b.id, x, z) ||
    b.mall ||
    b.id === 130696049 ||
    (b.town && b.h < 11 && b.kind !== 'apartments' && b.kind !== 'house' && b.id !== 234684388)
  )
    return [{ w, t: 0 }]
  return null
}
export const lintel = (b) => Math.min(b.h - 0.42, b.mall ? 3.2 : 3.02)

export function lookingAt(x, z, yaw) {
  const u = -Math.sin(yaw),
    v = -Math.cos(yaw)
  let best = Infinity,
    result
  for (const shop of exposures) {
    const dx = shop.x - x,
      dz = shop.z - z
    if (Math.abs(dx) > 42 || Math.abs(dz) > 42) continue
    const c = Math.cos(shop.a),
      s = Math.sin(shop.a)
    const side = dx * c + dz * s,
      dist = dx * s - dz * c
    if (shop.kind === 'fuel') {
      if (Math.hypot(dx, dz) < 5 && best > 5) {
        best = 5
        result = shop
      }
      continue
    }
    const facing = u * s - v * c
    if (dist < 0 || dist > 10 || facing < 0.23) continue
    const offset = Math.abs(side - ((u * c + v * s) * dist) / facing)
    if (offset > shop.w / 2 + 0.25) continue
    const score = dist / facing + offset * 0.06
    if (score < best) {
      best = score
      result = shop
    }
  }
  return result
}
