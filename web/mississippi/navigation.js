import { createNavigation } from '../city/navigation.js'
import { map, shops, lookingAt, pubBay } from './district.js'
import { stops } from './itinerary.js'
import path from '../../world/mississippi/walk.json' with { type: 'json' }

export { movePlayer } from '../city/navigation.js'
export const { trail, kilometres, guide, locate } = createNavigation({
  map,
  shops,
  lookingAt,
  stops,
  path,
})

export function shopView(shop, model) {
  const u = Math.cos(shop.a),
    v = Math.sin(shop.a)
  const shift = shop.name === 'Crow Bar' ? pubBay(shop.w).center : 0
  const x = shop.x + u * shift,
    z = shop.z + v * shift
  // The only view of the former shop at 4035 stays beyond the yard.
  if (shop.kind === 'landmark') {
    for (const distance of [6.05, 6.64, 7.52, 8.48]) {
      const X = x - distance * v,
        Z = z + distance * u
      if (model.open(X, Z) && lookingAt(X, Z, Math.atan2(-v, u), model.clear) === shop)
        return { x: X, z: Z, dx: x - X, dz: z - Z, pitch: 0.227 }
    }
    return
  }
  // Find an unobstructed approach from the front. Do not drop behind parklets.
  for (const r of [4.2, 3.45, 2.85, 5.2, 2.2, 6.4, 1.6, 1.15, 7.8]) {
    for (const offset of [0, -0.8, 0.8, -1.6, 1.6, -2.7, 2.7]) {
      const X = x - r * v + offset * u,
        Z = z + r * u + offset * v
      if (!model.open(X, Z)) continue
      const yaw = Math.atan2(X - x, Z - z)
      if (lookingAt(X, Z, yaw, model.clear) !== shop) continue
      let visible = true
      for (let j = 0.12; j < 0.94; j += 0.09) {
        if (model.decor.blocked(X + (x - X) * j, Z + (z - Z) * j)) visible = false
      }
      if (visible) return { x: X, z: Z, dx: x - X, dz: z - Z, pitch: 0.106 }
    }
  }
}
export function startFor(key, model) {
  if (key.startsWith('shop-')) {
    const s = shops.find(
      (entry) =>
        'shop-' + entry.slug === key || (entry.evidence?.oldSlug && 'shop-' + entry.evidence.oldSlug === key),
    )
    if (s) return shopView(s, model)
  }
  return stops.find((s) => s.id === key)
}
