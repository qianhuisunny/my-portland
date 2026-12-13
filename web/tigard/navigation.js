import {
  site,
  halls,
  seats,
  tables,
  islands,
  decks,
  buses,
  platforms,
  anchors,
  shops,
  upper,
  inside,
} from '../../world/tigard/plan.js'
import { guidedWalk, measure } from '../city/guide.js'

export const inHall = (x, z) => halls.some(([l, t, r, b]) => x >= l && x <= r && z >= t && z <= b)
export const inStudio = (x, z) => x > 7 && x < 19.3 && Math.abs(z + 50.5) < 5.9
export const escalatorZ = (x) => 9.72 - 0.45 * x
export const lift = (x, z) => Math.abs(z) < 1.8 && x >= 34.8 && x <= 38.8
const obstacles = new Map()
function obstacle(x, z, w, d, a = 0) {
  const c = Math.cos(a),
    s = Math.sin(a)
  const radius = Math.hypot(w, d) / 2 + 0.3
  for (let i = Math.floor((x - radius) / 12); i <= Math.floor((x + radius) / 12); i++)
    for (let j = Math.floor((z - radius) / 12); j <= Math.floor((z + radius) / 12); j++) {
      const id = i * 1000 + j
      if (!obstacles.has(id)) obstacles.set(id, [])
      obstacles
        .get(id)
        .push(
          (X, Z) =>
            Math.abs((X - x) * c + (Z - z) * s) < w / 2 + 0.23 &&
            Math.abs((Z - z) * c - (X - x) * s) < d / 2 + 0.23,
        )
    }
}
for (const [x, z, a, k] of site.parks) if (k) obstacle(x, z, k < 0 ? 2.2 : 1.93, k < 0 ? 4.3 : 4.38, a)
for (const [x, z] of site.trees) obstacle(x, z, 0.47, 0.47)
for (const deck of decks) for (const [x, z] of deck.columns) obstacle(x, z, 0.59, 0.59)
for (const [, x, z, degrees, w] of anchors) {
  const a = (degrees * Math.PI) / 180
  obstacle(x - Math.sin(a) * 0.89, z + Math.cos(a) * 0.89, w, 1.84, a)
}
for (const [x, z] of platforms) obstacle(x, z, 1, 6.8)
for (const [x, z] of buses) obstacle(x, z, 2.7, 12.4)
for (const [x, z] of seats) obstacle(x, z, 1.8, 5.3)
for (const [x, z] of islands) obstacle(x, z, 2.7, 3.8)
for (const z of [-4.55, 4.55]) for (const x of [-109, -105]) obstacle(x, z, 0.34, 0.34)
for (const d of [-1, 1]) {
  obstacle(-107.23, 3.85 * d, 0.19, 3.81)
  obstacle(-105.63, 5.16 * d, 2.6, 0.59)
  obstacle(-112.42, 5.73 * d, 0.63, 0.63)
  obstacle(-108.9, 6.17 * d, 2.46, 1.45)
}
for (const x of [10, 13.45, 16.9])
  for (const z of [-4.22, -1.46, 1.46, 4.22]) obstacle(x, -50.5 + z, 2.24, 1.36)
const blocks = site.blocks.map(([id, , , p]) => {
  const X = p.map((q) => q[0]),
    Z = p.map((q) => q[1])
  return [Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z), p]
})
// Use the previous surface to disambiguate overlapping levels, never eye height.
// Returns a new height in metres or null if the step hits a rail or wall.
export function stepHeight(x, z, base = 0) {
  const az = Math.abs(z)
  if (x < -188 || x > 388 || z < -380 || z > 370) return null
  if (x > 0 && x < 11 && Math.abs(az - escalatorZ(x)) < 1.35) {
    const h = (upper * x) / 11
    return Math.abs(az - escalatorZ(x)) < 0.84 && Math.abs(h - base) < 0.29 ? h : null
  }
  if (x > 46 && x < 56 && az < 2.7) {
    const h = ((56 - x) * upper) / 10
    return az < 2.18 && Math.abs(h - base) < 0.29 ? h : null
  }
  if (
    Math.abs(az - 3.45) < 0.48 &&
    base < 0.3 &&
    [12.4, 17, 25.4, 33, 39.2, 45, 48.1, 57.2].some((u) => Math.abs(u - x) < 0.51)
  )
    return null
  if (x > 31.2 && x < 34.9 && az < 1.87) return null
  if (base > upper - 0.3) {
    if (x < 11 || x > 64.45 || az > 14.35 || (x > 18 && x < 34 && az < 3.48)) return null
    if (
      [
        [37, -2.9],
        [43.1, 8],
        [28.3, -8.8],
      ].some(([u, v]) => Math.hypot(x - u, z - v) < 0.72)
    )
      return null
    if (tables.some(([u, v]) => Math.abs(x - u) < 1.64 && Math.abs(z - v) < 1.44)) return null
    return upper
  }
  if (base > 0.29) return null
  if (obstacles.get(Math.floor(x / 12) * 1000 + Math.floor(z / 12))?.some((fn) => fn(x, z))) return null
  if (inStudio(x, z)) return x < 7.58 && Math.abs(z + 50.5) > 1.61 ? null : 0
  for (const [u, v, degrees, width] of site.doors) {
    const a = (degrees * Math.PI) / 180
    const t = (x - u) * Math.cos(a) + (z - v) * Math.sin(a)
    const d = (z - v) * Math.cos(a) - (x - u) * Math.sin(a)
    if (degrees === 135 && d < 0 && d > -3 && Math.abs(t) < 1.84) return 0
    if (Math.abs(t) < width * 0.5 + 0.22 && Math.abs(d) < 0.46)
      return Math.abs(t) < Math.min(2.05, width * 0.23) - 0.2 ? 0 : null
  }
  if (inHall(x, z)) return 0
  if (site.mall.some((p) => inside(x, z, p)) || inside(x, z, site.works)) return null
  for (const [l, t, r, b, p] of blocks) if (x >= l && x <= r && z >= t && z <= b && inside(x, z, p)) return null
  return 0
}
export function lookingAt(x, z, yaw, level) {
  let nearest,
    best = Infinity
  if (level === 0 && inStudio(x, z)) return shops.find((s) => s.kind === 'studio')
  for (const shop of shops) {
    if (shop.level !== level) continue
    const dx = x - shop.x,
      dz = z - shop.z,
      c = Math.cos(shop.a),
      s = Math.sin(shop.a)
    const normal = dz * c - dx * s,
      t = dx * c + dz * s
    const dot = Math.cos(yaw) * c - Math.sin(yaw) * s
    if (normal < -0.1 || normal > 10 || dot < 0.36) continue
    const u = t - (normal * (Math.sin(yaw) * c + Math.cos(yaw) * s)) / dot
    if (Math.abs(u) > shop.w / 2 || normal / dot >= best) continue
    best = normal / dot
    nearest = shop
  }
  return nearest
}

export const stops = [
  [
    'west',
    'Washington Square',
    -122.55,
    1,
    1,
    -0.045,
    0,
    '西门 · 从停车区出发',
    '看 YETI 和 Williams Sonoma 之间的玻璃小金字塔。从门前的黄线直走，过第一条十字廊后继续向东，就能看到通往餐饮层的扶梯。',
  ],
  [
    'gallery',
    'Nordstrom Wing',
    -75,
    2,
    0,
    -1,
    0,
    '西廊 · 玻璃吊灯',
    '顺着蓝绿玻璃吊灯走，经过 YETI、Altar’d State 和 Sephora。在西北角向右转，沿着横廊就能回到主通道。',
  ],
  [
    'court',
    'Center Court',
    -6,
    0,
    1,
    0,
    0,
    '中庭 · 两侧扶梯上楼',
    '两座斜向扶梯夹着餐饮层的挑台。沿任一侧走上楼，穿过座位区，从另一侧或东面的宽楼梯回到一层。',
  ],
  [
    'apple',
    'Apple',
    -0.25,
    -50.5,
    1,
    0,
    0,
    '展厅 · 可以走入',
    '在 GARAGE 和 Victoria’s Secret 之间找白色玻璃门面。沿木桌中间的空隙走进去，按 E 记录到访。',
  ],
  [
    'food',
    'Summit Food Court',
    14,
    -4.8,
    1,
    0,
    1,
    '二层 · 沿环廊用餐',
    '往东经过挑空栏杆，左侧一排是 Sarku Japan、Stripes、Mango Thai 和 Braganza Tea。留意中间的电梯和东侧宽楼梯。',
  ],
  ['lift', '电梯', 36.5, 0, -1, 0, 0, '一层 · 按 E 换层', '走近玻璃电梯的东侧，按 E 或点击电梯按钮换层。'],
  [
    'north',
    'Macy’s Wing',
    -3,
    -112,
    -0.1,
    -1,
    0,
    '北翼 · 转向 LEGO',
    '前面是 Macy’s。向东转入长廊，经过 LEGO、BoxLunch 和 GameStop，可以从 JCPenney 旁的窄门走到公交站。',
  ],
  [
    'lego',
    'LEGO',
    47,
    -115,
    0,
    -1,
    0,
    '北廊 · 玩具橱窗',
    '在黄框店面外侧横移，看看展台和后排积木墙之间的距离。',
  ],
  [
    'bus',
    'Transit Center',
    184,
    -258,
    -0.09,
    1,
    0,
    '公交岛 · 走向东北门',
    '从站台向南，过斑马线后沿 DICK’S 东侧走，利用 JCPenney 和 DICK’S 之间的通道入场。人行线缺段为游戏估算。',
  ],
  [
    'south',
    'Din Tai Fung',
    1.8,
    164,
    -1,
    0,
    0,
    '南翼 · 鼎泰丰',
    '从这里往北走，经过东南门与 Nordstrom 的横廊，再往前就是中心中庭。旧 Sears 一端保留施工边界。',
  ],
  [
    'southeast',
    '东南门',
    57,
    109.8,
    -1,
    0,
    0,
    '停车场 · 85°C',
    '玻璃门里面两侧是 GEN Korean BBQ 和 85°C。直走到对面的 Nordstrom 店面，右转可以沿主廊返回中庭。',
  ],
  [
    'east',
    '东门',
    89,
    0,
    -1,
    0,
    0,
    '餐饮层下方入口',
    '从这道门进入，可以沿楼梯走上餐饮层，也可以从两侧绕到玻璃电梯。',
  ],
]
// Height-aware connectors use short samples so they cannot snap through a shop
// or start the lower route directly under a mezzanine stop.
function path(points) {
  const line = [points[0]]
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1],
      [X, Z] = points[i],
      n = Math.ceil(Math.hypot(X - x, Z - z) / 3)
    for (let j = 1; j <= n; j++) line.push([x + ((X - x) * j) / n, z + ((Z - z) * j) / n])
  }
  return line
}
export const routes = [
  path([
    [-122.55, 1],
    [-107, 0],
    [-96, 0],
    [-70, 0],
    [-15, 0],
    [-6, 0],
    [-2, 3],
    [0, 9.72],
    [11, 4.77],
    [17, 5.7],
    [38, 5.7],
    [40, 1],
    [40, -5.6],
    [15, -5.6],
    [11, -4.77],
    [0, -9.72],
    [-3, -12],
    [-3, -43],
    [-2, -48],
    [2.5, -50.5],
    [9, -50.5],
    [7, -50.5],
    [3, -54],
    [3, -92],
    [0, -97],
    [-70, -97],
    [-75, -92],
    [-78, -78],
    [-78, -6],
    [-75, 0],
    [-85, 0],
    [-101, 0],
    [-118, 0],
  ]),
  path([
    [184, -258],
    [183.41, -221.19],
    [180.03, -213.67],
    [172.21, -201.45],
    [163.32, -200.55],
    [160.5, -196],
    [160, -163],
    [150.74, -148],
    [150.74, -116.5],
    [132, -113.6],
    [47, -113.6],
    [2, -116.5],
    [-2, -108],
    [-2, -57],
    [2.7, -55],
    [2.7, -47],
    [-3, -43],
    [-3, -9],
    [-6, 0],
    [-107, 0],
    [-121, 1],
  ]),
  path([
    [57, 109.8],
    [38, 109.8],
    [3.3, 109.8],
    [3.3, 164],
    [1.8, 164],
    [-3.6, 164],
    [-3.6, 7],
    [-7, 0],
    [-107, 0],
    [-121, 1],
  ]),
  path([
    [89, 0],
    [56, 0],
    [46, 0],
    [40, -5],
    [14, -4.8],
    [11, -4.77],
    [0, -9.72],
    [-4, -7],
    [-6, 0],
    [-105, 0],
    [-121, 1],
  ]),
  path([
    [36.5, 0],
    [38.6, 4.6],
    [62, 4.6],
    [69, 0],
    [89, 0],
  ]),
]
export function tour(pos) {
  let active,
    route = routes[0]
  return {
    start() {
      const options = routes.map((p, i) => [
        p,
        Math.min(...p.map(([x, z]) => Math.hypot(pos.x - x, pos.z - z))),
        i,
      ])
      for (const [p, , index] of options.sort((a, b) => a[1] - b[1])) {
        if (pos.h > 0 && index !== 3 && index !== 0) continue
        const walk = guidedWalk(pos, (x, z) => stepHeight(x, z, pos.h) !== null, undefined, measure(p))
        if (walk.start()) {
          active = walk
          route = p
          return true
        }
      }
      return false
    },
    get route() {
      return route
    },
    get active() {
      return !!active?.active
    },
    stop() {
      active?.stop()
    },
    move(distance) {
      const result = active.move(Math.min(0.25, distance))
      pos.h = stepHeight(pos.x, pos.z, pos.h) ?? pos.h
      return result
    },
  }
}
export const length = measure(routes[0]).metres
