import map from '../../world/sellwood/map.json' with { type: 'json' }
import trees from '../../world/sellwood/trees.json' with { type: 'json' }
import dem from '../../world/sellwood/grade.json' with { type: 'json' }
import { directory } from '../../world/sellwood/shops.js'

export { map, trees, dem }
export const origin = [-122.6530054, 45.4643211]
export const offset = [(origin[0] + 122.807) * 78180, dem.datum - 60.612, (45.486 - origin[1]) * 111140]
export const world = (x, y, z) => [x + offset[0], y + offset[1], z + offset[2]]
export const local = (x, y, z) => [x - offset[0], y - offset[1], z - offset[2]]

// Keep every draped surface on the same two planar triangles per DEM cell.
export function rise(x, z) {
  const { grid, step } = dem
  const u = Math.max(0, Math.min((x - dem.x) / step, grid[0].length - 1))
  const v = Math.max(0, Math.min((z - dem.z) / step, grid.length - 1))
  const i = Math.min(Math.floor(u), grid[0].length - 2),
    j = Math.min(Math.floor(v), grid.length - 2)
  const a = u - i,
    b = v - j
  return (
    (1 - Math.max(a, b)) * grid[j][i] +
    Math.min(a, b) * grid[j + 1][i + 1] +
    Math.abs(a - b) * (a > b ? grid[j][i + 1] : grid[j + 1][i])
  )
}

function bounds(p) {
  let l = Infinity,
    r = -Infinity,
    n = Infinity,
    s = -Infinity
  for (const [x, z] of p) {
    l = Math.min(x, l)
    r = Math.max(x, r)
    n = Math.min(z, n)
    s = Math.max(z, s)
  }
  return { l, r, n, s, x: (l + r) / 2, z: (n + s) / 2 }
}
export function inside(x, z, p) {
  let hit = false
  for (let j = p.length - 1, i = 0; i < p.length; j = i++) {
    const [a, b] = p[j],
      [u, v] = p[i]
    if (b > z != v > z && x < a + ((u - a) * (z - b)) / (v - b)) hit = !hit
  }
  return hit
}
function nearLine(x, z, p, r) {
  for (let i = 1; i < p.length; i++) {
    const [a, b] = p[i - 1],
      u = p[i][0] - a,
      v = p[i][1] - b
    const t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1)))
    if ((x - a - u * t) ** 2 + (z - b - v * t) ** 2 < r * r) return true
  }
  return false
}
const skyline = new Map([
  [335994723, 4.82],
  [335994693, 4.6],
  [335994736, 3.88],
  [335994726, 5.3],
  [335994739, 8.5],
  [290626810, 8.75],
  [290626811, 8.2],
  [290626812, 8.2],
  [290626813, 8.2],
  [316032156, 7.8],
  [316032166, 5.55],
  [316032176, 5.55],
  [316032155, 5.55],
  [203197416, 6.1],
  [316032157, 7.9],
  [316032168, 7.85],
  [316032160, 7.85],
  [316032172, 7.85],
  [351734624, 8],
  [351734750, 5.8],
  [351734625, 8.4],
  [351734746, 8.4],
  [351734761, 8.4],
  [351734735, 8.4],
  [351734762, 8.4],
])
export const blocks = map.blocks.map(([id, type, levels, h, p]) => {
  const bb = bounds(p)
  const trade =
    (Math.min(Math.abs(bb.l), Math.abs(bb.r)) < 17 && bb.z > -552 && bb.z < 205) ||
    (Math.min(Math.abs(bb.n), Math.abs(bb.s)) < 17 && Math.abs(bb.x) < 150)
  const house = !trade && /house|detached|residential/.test(type)
  h =
    skyline.get(id) ??
    (h ||
      (levels
        ? 3.1 * levels + (trade ? 1.65 : 0.55)
        : type === 'garage'
          ? 2.75
          : trade
            ? 4.65
            : id % 2
              ? 4.1
              : 5.2))
  const edges = []
  for (let i = 1; i < p.length; i++) {
    const [x, z] = p[i - 1],
      [X, Z] = p[i],
      a = Math.atan2(Z - z, X - x),
      w = Math.hypot(X - x, Z - z)
    if (w > 0.09) edges.push({ x: (x + X) / 2, z: (z + Z) / 2, a, w })
  }
  return { ...bb, id, type, p, trade, house, h, edges, y: rise(bb.x, bb.z) }
})
const byId = new Map(blocks.map((b) => [b.id, b]))
export const shops = []
for (const [id, face, tenants] of directory) {
  const b = byId.get(id)
  const a = { N: Math.PI, W: Math.PI / 2, S: 0, E: -Math.PI / 2 }[face]
  // OSM splits the theatre front and the bank front into adjacent coplanar edges.
  if (id === 316032156 || id === 290626812) {
    const i = id === 316032156 ? 0 : 1
    const left = b.edges[i],
      right = b.edges[i + 1]
    b.edges.splice(i, 2, {
      ...left,
      w: left.w + right.w,
      x: (b.p[i][0] + b.p[i + 2][0]) / 2,
      z: (b.p[i][1] + b.p[i + 2][1]) / 2,
    })
  }
  const eligible = b.edges.filter((e) => Math.cos(e.a - a) > 0.96)
  const wall = eligible.reduce((m, e) => (e.w > m.w ? e : m))
  wall.shops = []
  b.trade = true
  let start = -wall.w / 2
  for (const [key, name, address, kind, note, source, share = 1 / tenants.length] of tenants) {
    const w = wall.w * share,
      t = start + w / 2
    const shop = {
      key,
      name,
      address: typeof address === 'number' ? address + ' SE 13th Ave' : address,
      kind,
      note,
      source,
      w,
      t,
      a: wall.a,
      x: wall.x + t * Math.cos(wall.a),
      z: wall.z + t * Math.sin(wall.a),
      id,
    }
    wall.shops.push(shop)
    shops.push(shop)
    start += w
  }
  wall.remainder = wall.w / 2 - start
}
export const directoryByKey = Object.fromEntries(shops.map((s) => [s.key, s]))
export function facing(x, z, yaw) {
  let best = 16,
    selection = null
  for (const shop of shops) {
    const { a, w } = shop,
      u = Math.cos(a),
      v = Math.sin(a),
      dx = shop.x - x,
      dz = shop.z - z
    const normal = dx * v - dz * u,
      forward = Math.cos(yaw) * u - Math.sin(yaw) * v
    if (normal <= 0 || forward < 0.21) continue
    const d = normal / forward
    if (d >= best || Math.abs(dx * u + dz * v + d * Math.sin(yaw + a)) > w / 2) continue
    if (
      blocks.some(
        (b) =>
          b.id !== shop.id &&
          b.l < x + 16 &&
          b.r > x - 16 &&
          b.s > z - 16 &&
          b.n < z + 16 &&
          b.edges.some((e) => {
            const r = (e.x - x) * Math.sin(e.a) - (e.z - z) * Math.cos(e.a)
            const h = r / Math.cos(yaw + e.a)
            return (
              h > 0 &&
              h < d &&
              Math.abs((e.x - x) * Math.cos(e.a) + (e.z - z) * Math.sin(e.a) + h * Math.sin(yaw + e.a)) <
                e.w / 2
            )
          }),
      )
    )
      continue
    selection = shop
    best = d
  }
  return selection
}

// Obstacles are independent of mesh LOD, lighting and whether a tile has loaded.
const buckets = new Map()
const key = (i, j) => i * 1024 + j
function index({ l, r, n, s }, fn) {
  for (let i = Math.floor(l / 16); i <= Math.floor(r / 16); i++)
    for (let j = Math.floor(n / 16); j <= Math.floor(s / 16); j++) {
      const k = key(i, j)
      if (!buckets.has(k)) buckets.set(k, [])
      buckets.get(k).push(fn)
    }
}
for (const b of blocks)
  index(
    { l: b.l - 0.4, r: b.r + 0.4, n: b.n - 0.4, s: b.s + 0.4 },
    (x, z) => inside(x, z, b.p) || nearLine(x, z, b.p, 0.34),
  )
export const treeRadius = (d) => 0.27 + Math.min(0.35, d * 0.0127)
for (const [u, v, , d] of trees)
  index(
    { l: u - 1, r: u + 1, n: v - 1, s: v + 1 },
    (x, z) => (x - u) ** 2 + (z - v) ** 2 < treeRadius(d) ** 2,
  )
for (const [u, v, a] of map.cars) {
  const c = Math.cos(a),
    s = Math.sin(a)
  index(
    { l: u - 3, r: u + 3, n: v - 3, s: v + 3 },
    (x, z) => Math.abs((x - u) * c + (z - v) * s) < 2.48 && Math.abs((z - v) * c - (x - u) * s) < 1.14,
  )
}
export const poles = []
for (const [x, z, names] of map.junctions) {
  const isTacoma = names.includes('SE Tacoma St')
  if (isTacoma && Math.abs(x) < 1) {
    for (const u of [-6.45, 5.48]) for (const v of [-8.1, 6.45]) poles.push([u, v, names, true])
  } else if (names.includes('SE 13th Ave') || isTacoma)
    poles.push([x + (isTacoma ? 5.3 : 5.7), z + (isTacoma ? 6.2 : 4.9), names, false])
}
for (const [a, b] of poles)
  index({ l: a - 0.5, r: a + 0.5, n: b - 0.5, s: b + 0.5 }, (x, z) => (x - a) ** 2 + (z - b) ** 2 < 0.37 ** 2)
export const planters = []
for (const s of shops) {
  if (
    ![
      'collective',
      'bakery',
      'cycle',
      'boutique',
      'blue',
      'gino',
      'spencer',
      'market',
      'tea',
      'jade',
    ].includes(s.key)
  )
    continue
  for (const side of [-1, 1]) {
    const offset = side * (s.w / 2 - 0.359)
    const x = s.x + offset * Math.cos(s.a) - 0.344 * Math.sin(s.a)
    const z = s.z + offset * Math.sin(s.a) + 0.344 * Math.cos(s.a)
    if (!planters.some(([a, b]) => Math.hypot(a - x, b - z) < 0.63)) planters.push([x, z])
  }
}
export const racks = map.racks.filter(([x, z]) => !trees.some(([a, b]) => Math.hypot(x - a, z - b) < 0.87))
for (const [x, z] of [...racks, ...planters, ...map.stops]) {
  index({ l: x - 1, r: x + 1, n: z - 1, s: z + 1 }, (a, b) => (x - a) ** 2 + (z - b) ** 2 < 0.52 ** 2)
}
export function open(x, z) {
  if (Math.abs(x) > 264 || z < -580 || z > 290) return false
  return !(buckets.get(key(Math.floor(x / 16), Math.floor(z / 16))) || []).some((hit) => hit(x, z))
}
const pavement = map.pavement.map((p) => ({ ...bounds(p[0]), p }))
export function footHeight(x, z) {
  for (const b of pavement) {
    if (x < b.l || x > b.r || z < b.n || z > b.s || !inside(x, z, b.p[0])) continue
    if (!b.p.slice(1).some((r) => inside(x, z, r))) return 0.155
  }
  return 0.035
}

export const stops = [
  ['library', 'Sellwood Library', 7.48, -386, 0.33, 1, '从 Bidwell 出发'],
  ['boutique', 'The Antique Boutique', -1.8, -302, 1, 0.5, '雨篷下的古董店'],
  ['cycle', 'Sellwood Cycle Repair', -0.84, -226, -1, 0.82, '修车铺与瓶子店'],
  ['bakery', 'Grand Central Bakery', -0.64, -161.5, -0.82, -1, '山墙与守车茶室'],
  ['collective', 'Antique Row', -0.52, -101.4, -0.85, -1, '古董街与陶器小院'],
  ['gino', 'Spokane St', -1.3, -77, -0.68, 1, '餐馆与老剧场'],
  ['tacoma', '13th × Tacoma', -2.4, 8.44, 0.76, -0.68, '从路口向东看'],
  ['market', 'New Seasons Market', -43, -2.6, -0.74, 1, '沿 Tacoma 向西'],
  ['columbia', 'Sellwood Plaza', 32, 1.35, 1, -0.91, '剧院雨棚与贝果店'],
  ['spencer', 'R. Spencer Antiques', -0.65, 74.8, 1, -0.86, 'Tenino 路口'],
  ['vinyl', 'Old Sellwood Square', -2, 144, -1, -0.72, '唱片店与小院'],
  ['umatilla', 'Umatilla St', -7.41, 164.6, 0.32, -1, '从南向北漫步'],
]
export const startPoints = Object.fromEntries(stops.map((row) => [row[0], row]))
export const trail = [
  [7.48, -386],
  [7.42, -325],
  [7.44, -238],
  [7.2, -159],
  [7.23, -90],
  [7.36, -9.32],
  [7.4, 7.75],
  [-7.52, 7.75],
  [-7.86, 14],
  [-7.86, 19],
  [-7.5, 34],
  [-7.57, 74],
  [-7.71, 120],
  [-7.41, 164.6],
]
export const distance = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1])
export const length = trail.slice(1).reduce((s, p, i) => s + distance(p, trail[i]), 0)
export function nearestLine(x, z, points = trail) {
  let best
  for (let i = 1; i < points.length; i++) {
    const [a, b] = points[i - 1],
      u = points[i][0] - a,
      v = points[i][1] - b
    const t = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1)))
    const point = [a + t * u, b + t * v],
      d = distance([x, z], point)
    if (!best || d < best.d) best = { point, d, i }
  }
  return best
}
export function guide(x, z) {
  const { point, d, i } = nearestLine(x, z)
  if (d > 18) {
    if (z >= -3 && z <= 8.6 && x < -7.52 && x > -72 && open(x, 7.75)) return [[x, 7.75], ...trail.slice(7)]
    if (z >= -8.3 && z < 4 && x > 7.4 && x < 72 && open(x, -7.83))
      return [[x, -7.83], [7.4, -7.83], ...trail.slice(6)]
    return null
  }
  for (let j = 1; j <= Math.ceil(d * 12); j++) {
    const t = j / Math.ceil(d * 12)
    if (!open(x + t * (point[0] - x), z + t * (point[1] - z))) return null
  }
  return [point, ...(z > 155 ? trail.slice(0, i).reverse() : trail.slice(i))]
}
