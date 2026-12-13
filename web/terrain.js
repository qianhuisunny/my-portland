// Small spatial buckets keep each footstep independent of the city size.
function index() {
  const buckets = new Map()
  const key = (x, z) => x * 10000 + z
  return {
    add(item, x, z, X, Z) {
      for (let i = Math.floor(x / 12); i <= Math.floor(X / 12); i++)
        for (let j = Math.floor(z / 12); j <= Math.floor(Z / 12); j++) {
          const id = key(i, j)
          if (!buckets.has(id)) buckets.set(id, [])
          buckets.get(id).push(item)
        }
    },
    at(x, z) {
      return buckets.get(key(Math.floor(x / 12), Math.floor(z / 12))) || []
    },
  }
}

export const ROAD = 0.045,
  WALK = 0.195,
  PLATFORM = 0.35

// East, south, then the horizontal heading vector.
export const stops = {
  watson: [67.8, -27.8, -0.19, -1],
  plaza: [615, -536, -0.65, -1],
  max: [-33, -484, 1, -0.355],
}

export function ground() {
  const surfaces = index(),
    obstacles = index()
  return {
    triangle(a, b, c) {
      const u = b[0] - a[0],
        v = b[2] - a[2],
        s = c[0] - a[0],
        t = c[2] - a[2],
        det = u * t - v * s
      if (Math.abs(det) < 1e-7) return
      surfaces.add(
        (x, z) => {
          const i = ((x - a[0]) * t - (z - a[2]) * s) / det
          const j = ((z - a[2]) * u - (x - a[0]) * v) / det
          if (i < -1e-6 || j < -1e-6 || i + j > 1.000001) return 0
          return a[1] + i * (b[1] - a[1]) + j * (c[1] - a[1])
        },
        Math.min(a[0], b[0], c[0]),
        Math.min(a[2], b[2], c[2]),
        Math.max(a[0], b[0], c[0]),
        Math.max(a[2], b[2], c[2]),
      )
    },
    height(x, z) {
      let h = 0
      for (const f of surfaces.at(x, z)) h = Math.max(h, f(x, z))
      return h
    },
    post(x, z, radius) {
      const r = radius + 0.29
      obstacles.add([x, z, r], x - r, z - r, x + r, z + r)
    },
    rect(x, z, a, w, d) {
      const r = Math.hypot(w, d) / 2 + 0.29
      obstacles.add([x, z, r, Math.cos(a), Math.sin(a), w / 2 + 0.29, d / 2 + 0.29], x - r, z - r, x + r, z + r)
    },
    blocked(x, z) {
      return obstacles.at(x, z).some(([a, b, r, u, v, w, d]) => {
        const X = x - a,
          Z = z - b
        return u === undefined
          ? X * X + Z * Z < r * r
          : Math.abs(X * u + Z * v) < w && Math.abs(Z * u - X * v) < d
      })
    },
  }
}
