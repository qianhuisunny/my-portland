import { rise as sampleGrade } from '../city/grade.js'
import district from '../../world/nw23/district.json' with { type: 'json' }
import { catalog } from '../../world/nw23/shops.js'
import { ground, WALK, ROAD } from '../terrain.js'
import { person } from '../player/profile.js'

export { district, catalog }
const { grade, route } = district
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
const range = (xs) => [Math.min(...xs), Math.max(...xs)]

export const rise = (x, z) => sampleGrade(x, z, grade)

export const shops = []
export const blocks = district.blocks.map(([id, floors, style, color, ring, exposures]) => {
  const [l, r] = range(ring.map((p) => p[0]))
  const [n, s] = range(ring.map((p) => p[1]))
  const x = (l + r) / 2,
    z = (n + s) / 2
  const shopHouse = style === 'house' && exposures.length > 0
  const edges = ring.map(([ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length]
    const a = Math.atan2(bz - az, bx - ax),
      w = Math.hypot(bx - ax, bz - az)
    const x = (ax + bx) / 2,
      z = (az + bz) / 2
    const ids = exposures.find((e) => e[0] === i)?.[1]
    const edge = { x, z, w, a, ax, az, bx, bz, fronts: [] }
    if (!ids) return edge
    // Keep both stacked tenants on the same face. Their handbooks are
    // distinguished by the ray's height at the window, including on stairs.
    function unit(key, offset, span, lift, h = 3.08) {
      const cx = x + Math.cos(a) * offset,
        cz = z + Math.sin(a) * offset
      const base = rise(cx, cz) + WALK
      const shop = {
        ...catalog.get(Math.abs(key)),
        x: cx,
        z: cz,
        a,
        w: span,
        base,
        lift,
        h,
        side: key < 0,
        front: key > 0,
        style,
        color,
        block: id,
      }
      edge.fronts.push(shop)
      if (key > 0) shops.push(shop)
    }
    ids.forEach((key, j) => {
      const span = w / ids.length
      const t = (j + 0.5) * span - w / 2
      if (key === 816) unit(814, t, span, 0, 2.44)
      if (id === 376023654 && j === 0) unit(734, t, span, 3.35, 2.87)
      unit(key, t, span, key === 816 ? 2.64 : shopHouse ? 1.02 : key === 735 ? 0.85 : 0)
    })
    return edge
  })
  const high = Math.max(
    ...edges.flatMap((e) => e.fronts.map((f) => f.base + f.lift + f.h + 0.88)),
    rise(x, z) + floors * 3.11 + (exposures.length ? 1.6 : 0.4),
  )
  return {
    id,
    style,
    color,
    x,
    z,
    l,
    r,
    n,
    s,
    ring,
    edges,
    high,
    floors,
    shopHouse,
    retail: exposures.length > 0,
    w: r - l,
    d: s - n,
  }
})

export function local(s, t, d) {
  return [s.x + Math.cos(s.a) * t - Math.sin(s.a) * d, s.z + Math.sin(s.a) * t + Math.cos(s.a) * d]
}

export function porch(s) {
  const tall = s.id === 816
  const width = Math.min(1.66, s.w * 0.29)
  const run = tall ? 2.17 : 1.33
  const depth = s.id === 735 ? 0.98 : 1.18
  return {
    width,
    depth,
    run,
    t: (s.id === 735 ? 1 : -1) * (s.w / 2 - width / 2 - 0.38),
    count: Math.round(s.lift / 0.17),
    tall,
  }
}

export function navigation() {
  const map = ground()
  for (const b of blocks) {
    for (const e of b.edges) map.rect(e.x, e.z, e.a, e.w, 0.16)
  }
  for (const [x, z] of [...district.trees, ...district.bus, ...district.lights]) map.post(x, z, 0.18)
  for (const [, x, z] of district.markers) map.post(x, z, 0.13)
  for (const [x, z, a] of district.cars) map.car(x, z, a)
  for (const [x, z, a, w] of district.bikes) map.rect(x, z, a, w - 0.4, 1.92)
  for (const [x, z] of district.masts) map.post(x, z, 0.17)
  for (const [x, z] of district.posts) map.post(x, z, 0.055)
  const stairs = []
  for (const s of shops.filter((s) => s.lift > 0 && s.id !== 734)) {
    const { t, width, run, depth, tall } = porch(s)
    for (const k of [-1, 1]) {
      map.rect(...local(s, t + (k * width) / 2, depth + run / 2), s.a, 0.055, run)
      if (!tall) map.rect(...local(s, k * (s.w / 2 - 0.24), depth - 0.13), s.a, 0.17, 0.17)
    }
    if (s.style === 'house') map.rect(...local(s, s.w / 2 - 0.36, 1.79), s.a, 0.7, 1.22)
    stairs.push({ s, t, width, run, depth, tall })
  }
  for (const b of blocks.filter((b) => b.shopHouse)) {
    for (const e of b.edges)
      for (const s of e.fronts) if (!s.id) map.rect(...local(s, s.w / 2 - 0.36, 1.79), s.a, 0.7, 1.22)
  }
  function height(x, z) {
    for (const { s, t, width, run, depth, tall } of stairs) {
      const dx = x - s.x,
        dz = z - s.z,
        u = dx * Math.cos(s.a) + dz * Math.sin(s.a),
        d = dz * Math.cos(s.a) - dx * Math.sin(s.a)
      if (d < 0 || d > depth + run + 0.15) continue
      if (d <= depth && (tall ? Math.abs(u - t) < width / 2 : Math.abs(u) < s.w / 2)) return s.base + s.lift
      if (Math.abs(u - t) < width / 2 && d > depth) {
        const blend = clamp((d - depth) / run, 0, 1)
        return (s.base + s.lift) * (1 - blend) + (rise(x, z) + WALK) * blend
      }
    }
    return rise(x, z) + (map.height(x, z) || ROAD)
  }
  function open(x, z, prev) {
    if (Math.abs(x) > 104 || z > 346 || z < -421 || map.blocked(x, z)) return false
    if (prev && Math.abs(height(x, z) - height(prev.x, prev.z)) > 0.31) return false
    // Also reject hash-entry cameras and free jumps inside a building.
    if (
      !prev &&
      blocks.some(
        (b) =>
          x > b.l &&
          x < b.r &&
          z > b.n &&
          z < b.s &&
          b.edges.reduce(
            (inside, { ax, az, bx, bz }) =>
              az > z !== bz > z && x < ax + ((z - az) * (bx - ax)) / (bz - az) ? !inside : inside,
            false,
          ),
      )
    )
      return false
    return true
  }
  // Splitting a diagonal step into global X and Z can trap the walker
  // against a slightly skewed shop window. Slide along that wall first.
  function step(pos, dx, dz) {
    const x = pos.x + dx,
      z = pos.z + dz
    if (open(x, z, pos)) {
      pos.x = x
      pos.z = z
      return
    }
    for (const b of blocks) {
      if (x < b.l - 0.5 || b.r + 0.5 < x || z < b.n - 0.5 || b.s + 0.5 < z) continue
      for (const e of b.edges) {
        const u = Math.cos(e.a),
          v = Math.sin(e.a)
        const along = (x - e.x) * u + (z - e.z) * v
        const across = (z - e.z) * u - (x - e.x) * v
        // Match the 16 cm façade collider and the player radius in ground.rect.
        if (Math.abs(along) >= e.w / 2 + person.radius || Math.abs(across) >= 0.08 + person.radius) continue
        const d = dx * u + dz * v
        const tx = pos.x + u * d,
          tz = pos.z + v * d
        if (open(tx, tz, pos)) {
          pos.x = tx
          pos.z = tz
          return
        }
      }
    }
    if (open(x, pos.z, pos)) pos.x = x
    if (open(pos.x, z, pos)) pos.z = z
  }
  return { map, height, open, step }
}

export function lookingAt({ x, y, z }, yaw, pitch) {
  let best,
    min = 15
  for (const s of shops) {
    const dx = s.x - x,
      dz = s.z - z,
      sn = Math.sin(s.a),
      cs = Math.cos(s.a)
    const facing = Math.cos(yaw) * cs - Math.sin(yaw) * sn
    const d = (dx * sn - dz * cs) / facing
    if (facing < 0.13 || d <= 0 || d > min) continue
    const u = (dx + d * Math.sin(yaw)) * cs + (dz + d * Math.cos(yaw)) * sn
    const v = y + d * Math.tan(pitch) - s.base - s.lift
    if (Math.abs(u) > s.w / 2 + 0.05 || v < -0.08 || v > s.h + 0.83) continue
    best = s
    min = d
  }
  return best
}

export function cameraFor(s, open) {
  for (const d of [5.1, 4.1, 3.2, 2.5, 6.6, 7.4, 8.5, 9.6]) {
    for (const t of [0, -1, 1, -2, 2]) {
      const [x, z] = local(s, t, d)
      if (!open(x, z)) continue
      return [x, z, Math.atan2(x - s.x, z - s.z), Math.atan2(s.lift + 0.24, Math.hypot(d, t))]
    }
  }
}

const lengths = [0]
for (let i = 1; i < route.length; i++) {
  const [x, z] = route[i],
    [u, v] = route[i - 1]
  lengths.push(lengths.at(-1) + Math.hypot(x - u, z - v))
}
export const distance = lengths.at(-1)
export const avenueLength = district.legs.reduce((total, leg) => total + leg[1], 0)
export const stops = district.stops.map(([name, x, z], i) => {
  const target =
    i === 0 ? route[0] : route.reduce((p, q) => (Math.abs(q[1] - z) < Math.abs(p[1] - z) ? q : p))
  return {
    name,
    x,
    z,
    key: name.toLowerCase(),
    leg: district.legs[i]?.[1],
    view: [...target, i === district.stops.length - 1 ? Math.PI - 0.27 : target[0] > x ? 0.29 : -0.29, 0.023],
  }
})

export function follow(pos, open) {
  let next,
    dir,
    active = false
  function start() {
    let min = 19
    for (let i = 0; i < route.length; i++) {
      const [x, z] = route[i],
        dx = x - pos.x,
        dz = z - pos.z,
        r = Math.hypot(dx, dz)
      if (r >= min) continue
      let ok = true
      const prev = { x: pos.x, z: pos.z }
      for (let j = 1; j <= Math.ceil(r * 10); j++) {
        const t = j / Math.ceil(r * 10),
          X = pos.x + t * dx,
          Z = pos.z + t * dz
        if (!open(X, Z, prev)) {
          ok = false
          break
        }
        prev.x = X
        prev.z = Z
      }
      if (ok) {
        next = i
        min = r
      }
    }
    if (min >= 19) return false
    if (next < 2 || !dir) dir = 1
    if (next >= route.length - 2) dir = -1
    active = true
    return true
  }
  function move(step) {
    while (active && step > 0) {
      const [x, z] = route[next],
        dx = x - pos.x,
        dz = z - pos.z,
        r = Math.hypot(dx, dz)
      const d = Math.min(step, r, 0.115),
        t = d / (r || 1)
      const X = pos.x + t * dx,
        Z = pos.z + t * dz
      if (!open(X, Z, pos)) {
        active = false
        return
      }
      pos.x = X
      pos.z = Z
      step -= d
      if (d >= r) {
        next += dir
        active = next >= 0 && next < route.length
      }
    }
    if (!active) return
    const [x, z] = route[next]
    const [u, v] = route[next + dir] ?? route[next]
    return {
      yaw: Math.atan2(pos.x - u, pos.z - v),
      remain: Math.hypot(x - pos.x, z - pos.z) + (dir > 0 ? distance - lengths[next] : lengths[next]),
    }
  }
  return {
    start,
    move,
    get active() {
      return active
    },
    stop() {
      active = false
    },
  }
}
