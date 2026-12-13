import * as T from 'three'
import data from '../../world/map.json' with { type: 'json' }
export function nearest(x, z, segments) {
  let best = Infinity,
    result
  for (const [[a, b], [c, d]] of segments) {
    const u = c - a,
      v = d - b,
      t = T.MathUtils.clamp(((x - a) * u + (z - b) * v) / (u * u + v * v || 1), 0, 1)
    const X = a + t * u,
      Z = b + t * v,
      r = Math.hypot(X - x, Z - z)
    if (r < best) {
      best = r
      result = { x: X, z: Z, r, u, v }
    }
  }
  return result
}
export const edges = (p) => p.slice(1).map((b, i) => [p[i], b])
export const lanes = data.filter(([k]) => k === 'road' || k === 'path').flatMap(([, w, p]) => edges(p))
const blocks = data
  .filter(([k]) => k === 'block')
  .map(([, h, p]) => {
    const x = p.map((a) => a[0]),
      z = p.map((a) => a[1])
    return [Math.min(...x), Math.max(...x), Math.min(...z), Math.max(...z), edges(p)]
  })
const bins = new Map()
for (const block of blocks) {
  const [l, r, t, b] = block
  for (let i = Math.floor((l - 0.35) / 40); i <= Math.floor((r + 0.35) / 40); i++)
    for (let j = Math.floor((t - 0.35) / 40); j <= Math.floor((b + 0.35) / 40); j++) {
      const key = i * 1000 + j
      if (!bins.has(key)) bins.set(key, [])
      bins.get(key).push(block)
    }
}
export function clear(x, z) {
  if (x < -780 || x > 1014 || z < -998 || z > 443) return false
  for (const [l, r, t, b, e] of bins.get(Math.floor(x / 40) * 1000 + Math.floor(z / 40)) || []) {
    if (x < l - 0.35 || x > r + 0.35 || z < t - 0.35 || z > b + 0.35) continue
    let inside = false
    for (const [[a, c], [d, f]] of e)
      if (c > z != f > z && x < a + ((z - c) * (d - a)) / (f - c)) inside = !inside
    if (inside || nearest(x, z, e).r < 0.35) return false
  }
  return true
}
