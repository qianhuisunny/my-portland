import { ROAD, WALK } from '../terrain.js'

import { marking, crosswalk } from '../city/pbot.js'
export { crosswalk }

const white = 0xece6d7

// The centre, type and bearing are sourced; stroke widths and arrowheads
// are drawn locally. Positive d is the driver's right in our X/Z plane.
function laneArrow(face, [x, z, a, code]) {
  const c = Math.cos(a),
    s = Math.sin(a)
  const pt = (t, d) => [x + t * c - d * s, ROAD + 0.015, z + t * s + d * c]
  const poly = (...points) => face(white, 0, ...points.map((p) => pt(...p)))
  const forward = code.includes('F')
  const tip = forward ? 1.05 : 0.42
  poly([-1.65, -0.1], [tip, -0.1], [tip, 0.1], [-1.65, 0.1])
  if (forward) poly([1, -0.46], [2.05, 0], [1, 0.46])
  for (const side of [-1, 1]) {
    if (!code.includes(side < 0 ? 'L' : 'R')) continue
    poly([0.12, 0], [0.46, 0], [0.85, 0.62 * side], [0.58, 0.62 * side])
    poly([0.22, 0.52 * side], [1.18, 0.52 * side], [0.93, 1.33 * side])
  }
}

export function pavement({ curbs, ramps, paint, areas, bars, bays, arrows }, surface, strip, face) {
  for (const line of curbs) {
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1],
        [u, v] = line[i]
      face(0x88857e, 0, [x, ROAD, z], [x, WALK, z], [u, WALK, v], [u, ROAD, v])
      strip(
        (x + u) / 2,
        (z + v) / 2,
        Math.atan2(v - z, u - x),
        Math.hypot(u - x, v - z),
        0.116,
        0,
        0xcebfac,
        WALK + 0.002,
      )
    }
  }
  const slopes = ramps.map(([x, z, a]) => ({ x, z, c: Math.cos(a), s: Math.sin(a) }))
  for (const [x, z, angle, warn, pieces] of ramps) {
    const c = Math.cos(angle),
      s = Math.sin(angle)
    const adjacent = slopes.filter((p) => Math.hypot(x - p.x, z - p.z) < 5)
    function y(u, v) {
      // Both ramps share the lower surface in the overlap. All incident
      // faces have the same vertices, including the two flared transitions.
      let f = 1
      for (const p of adjacent) {
        const dx = u - p.x,
          dz = v - p.z
        const d = dz * p.c - dx * p.s,
          side = Math.abs(dx * p.c + dz * p.s)
        if (d >= -0.605) f = Math.min(f, Math.max(0, d / 1.8, (side - 0.85) / 0.63))
      }
      return ROAD + (WALK - ROAD) * f
    }
    for (const poly of pieces) {
      surface(poly, y, 0xbbb29e, 2)
      // Close the triangular flares where a sloping ramp meets the road.
      for (const ring of poly)
        ring.forEach(([u, v], i) => {
          const [U, V] = ring[(i + 1) % ring.length]
          if (Math.max(y(u, v), y(U, V)) > ROAD + 0.001)
            face(0x948f82, 0, [u, 0, v], [u, y(u, v), v], [U, y(U, V), V], [U, 0, V])
        })
    }
    if (warn) {
      const p = (t, d) => [
        x + c * t - s * d,
        y(x + c * t - s * d, z + s * t + c * d) + 0.006,
        z + s * t + c * d,
      ]
      face(0xe6ad45, 7, p(-0.68, 0.2), p(-0.68, 0.74), p(0.68, 0.74), p(0.68, 0.2))
    }
  }
  // Paint has no separate collision height.
  for (const [code, shape] of areas) {
    const tint = code === 'blue' ? 0x6496b3 : code === 'SW8' ? white : 0x7d9892
    surface(shape, ROAD + 0.006, tint, 0, false)
  }
  for (const [code, path] of paint) marking(strip, code, path)
  for (const arrow of arrows) laneArrow(face, arrow)
  for (const bar of bars) crosswalk(strip, bar)
  for (const [x, z, a] of bays)
    for (const side of [-1, 1])
      strip(x + side * 2.57 * Math.cos(a), z + side * 2.57 * Math.sin(a), a, 0.076, 2.19, 0, 0xdad1b8, 0.04)
}
