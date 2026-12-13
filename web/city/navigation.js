import { guidedWalk, measure } from './guide.js'

export function createNavigation({ map, shops, lookingAt, stops, path }) {
  const trail = measure(path)
  const kilometres = (trail.metres / 1000).toFixed(2)
  const guide = (p, open) => guidedWalk(p, open, undefined, trail)
  const segments = Object.entries(map.roads).flatMap(([name, lines]) =>
    lines.flatMap((line) =>
      line.slice(1).map(([a, b], i) => {
        const [x, z] = line[i],
          u = a - x,
          v = b - z
        return { name, x, z, u, v, div: u * u + v * v || 1 }
      }),
    ),
  )
  function locate(x, z) {
    let best = Infinity,
      road
    for (const s of segments) {
      const t = Math.max(0, Math.min(1, ((x - s.x) * s.u + (z - s.z) * s.v) / s.div))
      const d = (x - s.x - t * s.u) ** 2 + (z - s.z - t * s.v) ** 2
      if (d < best) {
        best = d
        road = s.name
      }
    }
    let dist = Infinity,
      stop
    for (const s of stops) {
      const d = Math.hypot(s.x - x, s.z - z)
      if (d < dist) {
        dist = d
        stop = s
      }
    }
    return { road, stop, dist }
  }

  function shopView(shop, model) {
    const { x, z, a } = shop,
      u = Math.cos(a),
      v = Math.sin(a)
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
  function startFor(key, model) {
    if (key.startsWith('shop-')) {
      const s = shops.find((entry) => 'shop-' + entry.slug === key)
      if (s) return shopView(s, model)
    }
    return stops.find((s) => s.id === key)
  }
  return { trail, kilometres, guide, locate, shopView, startFor }
}

export function movePlayer(pos, dx, dz, open) {
  const x = pos.x,
    z = pos.z
  if (open(x + dx, z)) pos.x += dx
  if (open(pos.x, z + dz)) pos.z += dz
  return Math.hypot(pos.x - x, pos.z - z)
}
