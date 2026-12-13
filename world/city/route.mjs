// Offline scenic itinerary in game metres. The route is an authored walk through
// the scene, not directions for real traffic. A* joins control points using the
// same collision masks as the browser, with a preference for raised sidewalks.
import * as T from 'three'
import { writeFileSync } from 'node:fs'
import { city } from '../../web/model.js'
import { ground } from '../../web/terrain.js'
import { streetscape } from '../../web/city/tiles.js'
import { track } from '../../web/city/transit.js'
import { clear } from '../../web/city/clearance.js'
import { places } from '../../web/city/destinations.js'
import detail from '../detail.json' with { type: 'json' }

const terrain = city(new T.Scene(), { add() {}, finish() {} })
const decor = ground()
streetscape(new T.Group(), terrain, decor)
// Keep well back from the eastbound train until the crossing beyond the platform.
function alongPlatform(x, z) {
  if (x < -53 || x > 25 || z > -472 || z < -515) return false
  const [a, b] = track.at(track.distance(x, z))
  return a < 19.7 && Math.hypot(x - a, z - b) < 2.12
}
const open = (x, z) => !alongPlatform(x, z) && clear(x, z) && !terrain.blocked(x, z) && !decor.blocked(x, z)
const allowed = (x, z) =>
  open(x, z) && open(x + 0.12, z) && open(x - 0.12, z) && open(x, z + 0.12) && open(x, z - 0.12)
const crossed = new Set()
const key = (x, z) => x * 4096 + z
for (const [, ps] of detail.cross) {
  const [x, z] = ps[0],
    [X, Z] = ps.at(-1)
  const n = Math.ceil(Math.hypot(x - X, z - Z) * 2)
  for (let i = 0; i <= n; i++)
    crossed.add(key(Math.round(x + ((X - x) * i) / n), Math.round(z + ((Z - z) * i) / n)))
}
const cache = new Map()
function cost(x, z) {
  const k = key(x, z)
  if (cache.has(k)) return cache.get(k)
  if (!allowed(x, z)) return Infinity
  const h = terrain.height(x, z)
  let c = h > 0.15 || crossed.has(k) ? 1 : h === 0.045 ? 3.7 : 1.82
  for (const [i, j] of [
    [0, 0.49],
    [0.49, 0],
    [0, -0.49],
    [-0.49, 0],
  ])
    if (!allowed(x + i, z + j)) {
      c += 3
      break
    }
  cache.set(k, c)
  return c
}
function snap([X, Z]) {
  for (let r = 0; r < 9; r++)
    for (let j = -r; j <= r; j++)
      for (let i = -r; i <= r; i++) {
        const x = X + i,
          z = Z + j
        if (Math.abs(i) + Math.abs(j) <= r && allowed(x, z)) return [x, z]
      }
  throw Error('Unreachable waypoint ' + [X, Z])
}
function visible([x, z], [X, Z]) {
  const n = Math.ceil(Math.hypot(X - x, Z - z) * 8)
  for (let i = 0; i <= n; i++) if (!allowed(x + ((X - x) * i) / n, z + ((Z - z) * i) / n)) return false
  return true
}
function path(from, [X, Z]) {
  const open = [{ p: from, g: 0, f: 0 }],
    visited = new Set(),
    best = new Map()
  while (open.length) {
    open.sort((a, b) => b.f - a.f)
    const here = open.pop(),
      [x, z] = here.p,
      k = key(x, z)
    if (visited.has(k)) continue
    if (x === X && z === Z) {
      const out = []
      for (let v = here; v; v = v.parent) out.unshift(v.p)
      return out
    }
    visited.add(k)
    if (visited.size > 25000) break
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        const a = x + i,
          b = z + j,
          id = key(a, b)
        if (visited.has(id)) continue
        const g = here.g + cost(a, b) * Math.hypot(i, j)
        if (g >= (best.get(id) ?? Infinity) || !visible(here.p, [a, b])) continue
        best.set(id, g)
        open.push({ p: [a, b], g, f: g + Math.hypot(X - a, Z - b) * 1.23, parent: here })
      }
  }
  throw Error('No path from ' + from + ' to ' + [X, Z])
}
const itinerary = [
  [225, 263],
  [193, 242],
  [174, 239],
  [128, 259],
  [148, 224],
  [145, 180],
  [137, 143],
  [114, 127],
  [45, 108],
  [51, 32],
  [60, -37],
  [59, -43],
  [70, -44],
  [104, -41],
  [144, -34],
  [170, -34],
  [213, -30],
  [225, -55],
  [230, -99],
  [236, -142],
  [238, -160],
  [202, -155],
  [165, -154],
  [126, -155],
  [67, -156],
  [50, -168],
  [49, -207],
  [46, -253],
  [48, -272],
  [-7, -273],
  [-116, -273],
  [-120, -303],
  [-114, -352],
  [-97, -368],
  [-101, -398],
  [-104, -412],
  [-102, -453],
  [-69, -463],
  [-31, -482],
  [23, -502],
  [19, -512],
  [6, -513],
  [-36, -516],
  [-61, -532],
  [-53, -554],
  [-21, -565],
  [34, -565],
  [64, -583],
  [94, -574],
  [105, -537],
  [116, -508],
  [152, -439],
  [174, -393],
  [215, -372],
  [262, -399],
  [306, -414],
  [362, -453],
  [396, -512],
  [416, -551],
  [439, -585],
  [457, -575],
  [481, -562],
  [510, -562],
  [560, -577],
  [567, -610],
  [603, -611],
  [619, -568],
  [621, -530],
  [645, -506],
  [645, -477],
].map(snap)
const pts = [itinerary[0]]
for (const p of itinerary.slice(1)) {
  const route = path(pts.at(-1), p)
  for (let i = 0; i < route.length - 1; ) {
    let j = Math.min(route.length - 1, i + 7)
    while (j > i + 1 && !visible(route[i], route[j])) j--
    pts.push(route[j])
    i = j
  }
}
console.log(
  pts.length,
  'vertices',
  Math.round(pts.slice(1).reduce((s, [x, z], i) => s + Math.hypot(x - pts[i][0], z - pts[i][1]), 0)),
  'm',
)
for (const [id, , [x, z]] of places)
  console.log(
    id,
    'clear',
    allowed(x, z),
    'nearest trail vertex',
    Math.round(Math.min(...pts.map(([u, v]) => Math.hypot(x - u, z - v)))),
  )
writeFileSync('world/city/walk.json', JSON.stringify(pts) + '\n')
