import grade from '../../world/city/grade.json' with { type: 'json' }

const { step } = grade
// Continuous planes on the two triangles of each DEM cell. Keep the local
// surface offsets (road, kerb, platform) distinct from orthometric relief.
export function rise(x, z, field = grade) {
  const { x: west, z: north, step, grid } = field
  const u = Math.max(0, Math.min(grid[0].length - 1, (x - west) / step))
  const v = Math.max(0, Math.min(grid.length - 1, (z - north) / step))
  const i = Math.min(Math.floor(u), grid[0].length - 2)
  const j = Math.min(Math.floor(v), grid.length - 2)
  const a = u - i,
    b = v - j
  return (
    grid[j][i] * (1 - Math.max(a, b)) +
    grid[j + 1][i + 1] * Math.min(a, b) +
    (a > b ? (a - b) * grid[j][i + 1] : (b - a) * grid[j + 1][i])
  )
}

// Split even thin paint stripes on the same grid lines as the asphalt. Without
// this, interpolation between sparse OSM nodes buries the paint on hills.
export function drape(points, emit, spacing = step) {
  function split(poly, axis) {
    for (; axis < 3; axis++) {
      const key = axis === 0 ? (p) => p[0] : axis === 1 ? (p) => p[2] : (p) => p[0] - p[2]
      const values = poly.map(key)
      const low = Math.min(...values),
        high = Math.max(...values)
      const cut = (Math.floor((low + 1e-6) / spacing) + 1) * spacing
      if (cut >= high - 1e-6) continue
      const l = [],
        r = []
      for (let i = 0; i < poly.length; i++) {
        const j = (i + 1) % poly.length,
          p = poly[i],
          q = poly[j]
        const a = values[i] - cut,
          b = values[j] - cut
        if (a <= 0) l.push(p)
        if (a >= 0) r.push(p)
        if (a * b < 0) {
          const mid = p.map((v, k) => v + ((q[k] - v) * a) / (a - b))
          l.push(mid)
          r.push(mid)
        }
      }
      split(l, axis + 1)
      split(r, axis)
      return
    }
    for (let i = 2; i < poly.length; i++) emit(poly[0], poly[i - 1], poly[i])
  }
  split(points, 0)
}
