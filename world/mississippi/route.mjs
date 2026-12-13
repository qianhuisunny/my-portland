// Author a sidewalk route against the exact same static collisions as the web scene.
import * as T from 'three'
import { writeFileSync } from 'node:fs'
import { district } from '../../web/mississippi/scene.js'
import { stops } from '../../web/mississippi/itinerary.js'
import { detail, map } from '../../web/mississippi/district.js'

const { open, terrain } = district(new T.Scene())
const route = [
  [-38, 336],
  [-38, 304],
  [-38, 268],
  [-37, 210],
  [-34, 175],
  [-37, 162],
  [-50, 152],
  [-51, 123],
  [-51, 63],
  [-50, 24],
  [-50, -5],
  [-50, -48],
  [-50, -57],
  [-50, -71],
  [-50, -114],
  [-49, -132],
  [-49, -221],
  [-48, -257],
  [-35, -269],
  [-34, -325],
  [-34, -365],
  [-34, -395],
  [-47, -396],
  [-48, -375],
  [-59, -375],
  [-69, -375],
  [-72, -385],
  [-72, -397],
  [-42, -396],
  [41, -394],
  [127, -392],
  [212, -392],
  [296, -391],
  [383, -390],
  [470, -390],
  [545, -390],
  [608, -391],
  [638, -391],
  [638, -350],
  [639, -278],
  [639, -253],
  [640, -175],
  [640, -134],
  [640, -98],
  [640, -41],
  [641, 15],
  [655, 17],
  [656, 29],
  [656, 48],
  [656, 88],
  [656, 150],
  [656, 178],
  [656, 218],
  [656, 277],
  [657, 297],
  [658, 314],
]
const allowed = (x, z) =>
  open(x, z) && open(x + 0.12, z) && open(x - 0.12, z) && open(x, z + 0.12) && open(x, z - 0.12)
const key = (x, z) => 4096 * x + z
const costs = new Map()
const crossings = new Set()
for (const [, p] of detail.cross) {
  const [x, z] = p[0],
    [u, v] = p.at(-1)
  for (let i = 0; i <= 48; i++)
    crossings.add(key(Math.round(x + ((u - x) * i) / 48), Math.round(z + ((v - z) * i) / 48)))
}
function cost(x, z) {
  const k = key(x, z)
  if (!costs.has(k)) {
    const h = terrain.height(x, z)
    costs.set(k, !allowed(x, z) ? Infinity : h > 0.15 || crossings.has(k) ? 1 : h > 0.04 ? 3.1 : 2.25)
  }
  return costs.get(k)
}
function connect([x, z], [a, b]) {
  const n = Math.ceil(Math.hypot(x - a, z - b) * 12)
  for (let i = 1; i <= n; i++) if (!allowed(x + ((a - x) * i) / n, z + ((b - z) * i) / n)) return false
  return true
}
function snap([x, z]) {
  for (let r = 0; r < 7; r++)
    for (let i = -r; i <= r; i++)
      for (let j = -r; j <= r; j++) {
        if (Math.abs(i) + Math.abs(j) === r && allowed(x + i, z + j)) return [x + i, z + j]
      }
  throw Error('No open space at ' + [x, z])
}
function path(from, [X, Z]) {
  const todo = [{ p: from, dist: 0, rank: 0 }],
    frontier = new Map()
  while (todo.length && frontier.size < 18000) {
    todo.sort((a, b) => b.rank - a.rank)
    const here = todo.pop(),
      [x, z] = here.p
    if (x === X && z === Z) {
      const out = []
      for (let it = here; it; it = it.prev) out.unshift(it.p)
      return out
    }
    if (here.dist > frontier.get(key(x, z))) continue
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        const u = x + i,
          v = z + j,
          id = key(u, v),
          d = here.dist + cost(u, v) * Math.hypot(i, j)
        if (d >= (frontier.get(id) ?? Infinity) || !connect(here.p, [u, v])) continue
        frontier.set(id, d)
        todo.push({ p: [u, v], prev: here, dist: d, rank: d + 1.16 * Math.hypot(u - X, v - Z) })
      }
  }
  throw Error('Blocked leg ' + from + ' to ' + [X, Z])
}
const pts = [route[0]]
for (const next of route.slice(1)) {
  const seg = path(pts.at(-1), snap(next))
  for (let i = 0; i < seg.length - 1; ) {
    let j = Math.min(i + 6, seg.length - 1)
    while (j > i + 1 && !connect(seg[i], seg[j])) j--
    pts.push(seg[j])
    i = j
  }
}
for (const { id, x, z } of stops) {
  if (!open(x, z) || !pts.some(([a, b]) => Math.hypot(a - x, b - z) < 16 && connect([x, z], [a, b])))
    console.warn('Check start', id)
}
console.log(
  pts.length,
  'points',
  Math.round(pts.slice(1).reduce((s, [x, z], i) => s + Math.hypot(x - pts[i][0], z - pts[i][1]), 0)),
  'm',
  map.origin,
)
writeFileSync(new URL('walk.json', import.meta.url), JSON.stringify(pts) + '\n')
