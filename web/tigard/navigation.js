import {
  site,
  courtIndex,
  outsideRing,
  westBlock,
  upperRing,
  seats,
  armchairs,
  hoarding,
  islands,
  decks,
  buses,
  platforms,
  anchors,
  departments,
  shops,
  returns,
  walls,
  locations,
  columns,
  escalatorZ,
  upper,
  inside,
} from '../../world/tigard/plan.js'
import { rooms, roomByID, roomFor, roomAt } from '../../world/tigard/rooms.js'
import { guidedWalk, measure } from '../city/guide.js'

export const inHall = (x, z, level = 0) =>
  level ? inside(x, z, upperRing) : inside(x, z, outsideRing) && !inside(x, z, westBlock)
// Neither escalator is part of the upper floor polygon until the landing.
// Retain the indoor lighting and map through the entire ascent and descent.
export const sheltered = (x, z, height) => !!(roomAt(x, z) || inHall(x, z, height >= upper))
export const inStudio = roomFor('apple').contains
export const inBeauty = roomFor('sephora').contains
export const lift = (x, z) => Math.abs(z) < 1.8 && x >= 44.8 && x <= 48.45
const obstacles = new Map()
function obstacle(x, z, w, d, a = 0) {
  const c = Math.cos(a),
    s = Math.sin(a)
  const across = w / 2 + 0.23,
    depth = d / 2 + 0.23
  const radius = Math.hypot(across, depth)
  const contains = (X, Z) =>
    Math.abs((X - x) * c + (Z - z) * s) < across && Math.abs((Z - z) * c - (X - x) * s) < depth
  // Separating axes of the two box faces and the segment normal. A short
  // chord across the corner can fall between successive point samples.
  contains.crosses = ([x1, z1], [x2, z2]) => {
    const u = (x1 - x) * c + (z1 - z) * s,
      v = (z1 - z) * c - (x1 - x) * s
    const dx = (x2 - x1) * c + (z2 - z1) * s,
      dz = (z2 - z1) * c - (x2 - x1) * s
    if (Math.abs(2 * u + dx) >= 2 * across + Math.abs(dx)) return false
    if (Math.abs(2 * v + dz) >= 2 * depth + Math.abs(dz)) return false
    return Math.abs(u * dz - v * dx) < across * Math.abs(dz) + depth * Math.abs(dx)
  }
  for (let i = Math.floor((x - radius) / 12); i <= Math.floor((x + radius) / 12); i++)
    for (let j = Math.floor((z - radius) / 12); j <= Math.floor((z + radius) / 12); j++) {
      const id = i * 1000 + j
      if (!obstacles.has(id)) obstacles.set(id, [])
      obstacles.get(id).push(contains)
    }
}

export function unobstructed(a, b) {
  for (let i = Math.floor(Math.min(a[0], b[0]) / 12); i <= Math.floor(Math.max(a[0], b[0]) / 12); i++)
    for (let j = Math.floor(Math.min(a[1], b[1]) / 12); j <= Math.floor(Math.max(a[1], b[1]) / 12); j++)
      if (obstacles.get(i * 1000 + j)?.some((box) => box.crosses(a, b))) return false
  return true
}
for (const [x, z, a, k] of site.parks) if (k) obstacle(x, z, k < 0 ? 2.2 : 1.93, k < 0 ? 4.3 : 4.38, a)
for (const [x, z] of site.trees) obstacle(x, z, 0.47, 0.47)
for (const deck of decks) for (const [x, z] of deck.columns) obstacle(x, z, 0.59, 0.59)

for (const [name, x, z, degrees, w] of anchors) {
  const a = (degrees * Math.PI) / 180
  const d = name === 'NORDSTROM' ? 0.35 : 1.84
  obstacle(x - (Math.sin(a) * d) / 2, z + (Math.cos(a) * d) / 2, w, d, a)
}
for (const wall of walls) {
  if (wall.level || roomByID.has(wall.id)) continue
  obstacle(wall.x, wall.z, wall.w, 0.18, wall.a)
}
for (const [x, z] of platforms) obstacle(x, z, 1, 6.8)
for (const [x, z] of buses) obstacle(x, z, 2.7, 12.4)
for (const [x, z, a] of seats) obstacle(x, z, 1.8, 5.3, a)
obstacle(courtIndex.x, courtIndex.z, courtIndex.w, courtIndex.d, courtIndex.a)
// Free-standing Ebar seasonal menu, along the south lounge.
obstacle(-18.47, 111.12, 0.72, 0.77)
for (const [x, z] of armchairs) obstacle(x, z, 4.55, 1.5)
for (const { x, z, w, d, a } of islands) obstacle(x, z, w, d, a)
for (const z of [-4.55, 4.55]) for (const x of [-109, -105]) obstacle(x, z, 0.34, 0.34)
for (const d of [-1, 1]) {
  obstacle(-107.23, 3.85 * d, 0.19, 3.81)
  obstacle(-105.63, 5.16 * d, 2.6, 0.59)
  obstacle(-112.42, 5.73 * d, 0.63, 0.63)
  obstacle(-108.9, 6.17 * d, 2.46, 1.45)
}

for (const room of rooms) for (const edge of room.edges) obstacle(...edge)
for (const k of [-1, 1]) obstacle(-1.95, k * 5.93, 0.55, 0.55)
const blocks = site.blocks.map(([id, , , p]) => {
  const X = p.map((q) => q[0]),
    Z = p.map((q) => q[1])
  return [Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z), p]
})
// Use the previous surface to disambiguate overlapping levels, never eye height.
// Returns a new height in metres or null if the step hits a rail or wall.
export function stepHeight(x, z, base = 0, holiday = false) {
  const az = Math.abs(z)
  if (x < -188 || x > 388 || z < -380 || z > 370) return null

  // The seasonal set can only be entered through the open arch. Its
  // footprint is completely absent from the contemporary walking route.
  if (holiday && base < 0.3 && x > -0.559 && x < 6.284 && az < 4.119) {
    if (Math.abs(x - 2.86) > 1.046 || z < 1.064) return null
    return z > 3.91 ? 0 : 0.134
  }
  if (x > 0 && x < 11 && Math.abs(az - escalatorZ(x)) < 1.32) {
    const h = (upper * x) / 11
    return Math.abs(az - escalatorZ(x)) < 0.83 && Math.abs(h - base) < 0.29 ? h : null
  }
  if (x > 49 && x < 60 && az < 2.65) {
    const h = ((60 - x) * upper) / 11
    return az < 2.07 && Math.abs(h - base) < 0.29 ? h : null
  }
  // Elevator shaft and the column grid are common to both floor plates.
  if (x > 41.2 && x < 44.78 && az < 1.82) return null
  if (Math.abs(az - 4.5) < 0.53 && columns.some((u) => Math.abs(u - x) < 0.49)) return null
  if (base > upper - 0.3) {
    if (
      !inHall(x, z, 1) ||
      (x < 11.28 && Math.abs(az - escalatorZ(11)) > 0.82) ||
      (x > 21.32 && x < 44.6 && az < 4.74)
    )
      return null
    if (x < 11.45 && Math.abs(az - escalatorZ(11)) < 0.88) return upper
    if (x > hoarding.end - hoarding.clearance || az > hoarding.side - hoarding.clearance) return null
    return upper
  }
  if (base > 0.29) return null
  if (obstacles.get(Math.floor(x / 12) * 1000 + Math.floor(z / 12))?.some((fn) => fn(x, z))) return null
  if (roomAt(x, z)) return 0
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

// Returns and kiosk flanks are alternate views of one place. Discover the
// nearest intersected facade, not a store on the far side of a stand.
function faces(unit) {
  if (!unit.kiosk) return [unit]
  return [0, 1, 2, 3].map((i) => {
    const a = unit.a + (i * Math.PI) / 2
    const d = (i % 2 ? unit.w : unit.d) / 2
    return { ...unit, x: unit.x - Math.sin(a) * d, z: unit.z + Math.cos(a) * d, a, w: i % 2 ? unit.d : unit.w }
  })
}
const byID = new Map(locations.map((s) => [s.id, s]))
const entrances = anchors.map(([name, x, z, degrees, w]) => ({
  id: departments[name],
  name,
  x,
  z,
  a: (degrees * Math.PI) / 180,
  w,
  kind: 'anchor',
  level: 0,
}))
const sightlines = [...locations.flatMap(faces), ...returns, ...entrances].map((s) => ({
  ...s,
  c: Math.cos(s.a),
  sin: Math.sin(s.a),
}))
export function lookingAt(x, z, yaw, level) {
  const room = !level && roomAt(x, z)
  if (room) return room.unit
  let nearest,
    best = Infinity
  const cy = Math.cos(yaw),
    sy = Math.sin(yaw)
  for (const shop of sightlines) {
    if (shop.level !== level) continue
    const dx = x - shop.x,
      dz = z - shop.z,
      c = shop.c,
      s = shop.sin
    const normal = dz * c - dx * s,
      t = dx * c + dz * s
    const dot = cy * c - sy * s
    if (normal < -0.1 || normal > (shop.kind === 'anchor' ? 24 : 11) || dot < 0.3) continue
    const ray = normal / dot
    if (ray >= best || Math.abs(t - ray * (sy * c + cy * s)) > shop.w / 2) continue
    best = ray
    nearest = shop.kind === 'anchor' ? shop : byID.get(shop.id)
  }
  if (!nearest) return
  // Reject hits through the inside of a corner or the cutout in the mezzanine.
  for (let d = 0.35; d < best - 0.34; d += 0.35) {
    const X = x - d * sy,
      Z = z - d * cy
    if (!inHall(X, Z, level) || (level && X > 21.6 && X < 44.3 && Math.abs(Z) < 4.45)) return
  }
  return nearest
}

// Test the edges of the sign in addition to the centre of the door. A
// standing position may see the threshold while a kiosk masks the lettering.
// Evaluate a swept cone in plan. This is intentionally conservative for
// low counters, and is used when framing links only, never to block walking.
export function clearHeader(s, x, z) {
  if (s.kiosk || s.level) return true
  const c = Math.cos(s.a),
    n = Math.sin(s.a)
  const width = s.kind === 'studio' ? 1.12 : Math.min(s.w * 0.78, 6)
  for (const t of [-0.5, -0.25, 0, 0.25, 0.5]) {
    const dx = s.x + c * t * width - x,
      dz = s.z + n * t * width - z
    for (const kiosk of islands) {
      if (Math.abs(kiosk.x - x) > 17 || Math.abs(kiosk.z - z) > 17) continue
      const C = Math.cos(kiosk.a),
        S = Math.sin(kiosk.a)
      const u = (x - kiosk.x) * C + (z - kiosk.z) * S,
        v = (z - kiosk.z) * C - (x - kiosk.x) * S
      const du = dx * C + dz * S || 1e-9,
        dv = dz * C - dx * S || 1e-9
      const a = (-kiosk.w * 0.5 - 0.05 - u) / du,
        b = (kiosk.w * 0.5 + 0.05 - u) / du
      const l = (-kiosk.d * 0.5 - 0.05 - v) / dv,
        r = (kiosk.d * 0.5 + 0.05 - v) / dv
      const enter = Math.max(0, Math.min(a, b), Math.min(l, r))
      // At the nearest edge of the obstruction the ray is lowest.
      const roof = kiosk.kind === 'coffee' || kiosk.kind === 'food' ? 2.81 : 2.29
      const base = s.kind === 'studio' ? 2.39 : s.x < -62 ? 3.7 : 3.05
      if (enter < Math.min(1, Math.max(a, b), Math.max(l, r)) && 1.65 + (base - 1.65) * enter < roof)
        return false
    }
  }
  return true
}
// Frame as much of the real opening as possible within the public aisle.
// This is also the route used by per-unit links, including direct desktop links.
export function viewpoint(place, aspect = 1.78) {
  const h = place.level * upper
  // Sort cheap metric candidates first so the usual front-on pose needs
  // just one collision sweep. A kiosk has another three usable faces.
  const candidates = []
  for (const s of faces(place)) {
    const target = Math.min(10.5, Math.max(s.kiosk ? 3 : 4, (s.w * 0.96) / aspect))
    for (const ratio of [0, -0.2, 0.2, -0.37, 0.37, -0.58, 0.58]) {
      const t = ratio * Math.min(11, s.w)
      for (let d = 10.5; d >= 1.5; d -= 0.25) {
        const score = Math.abs(d - target) + Math.abs(t) * 0.26 + (s.a === place.a ? 0 : 0.4)
        candidates.push({ s, t, d, score })
      }
    }
  }
  let closest
  for (const { s, t, d } of candidates.sort((p, q) => p.score - q.score)) {
    const c = Math.cos(s.a),
      n = Math.sin(s.a)
    const x = s.x + c * t - n * d,
      z = s.z + n * t + c * d
    const dx = n * d - c * t * 0.7,
      dz = -c * d - n * t * 0.7
    if (!inHall(x, z, place.level) || stepHeight(x, z, h) !== h || lift(x, z)) continue
    if (lookingAt(x, z, Math.atan2(-dx, -dz), place.level) !== place) continue
    let clear = true
    const length = Math.hypot(dx, dz)
    for (let u = 0.15; u < length - 0.55; u += 0.15) {
      if (stepHeight(x + (u * dx) / length, z + (u * dz) / length, h) !== h) {
        clear = false
        break
      }
    }
    if (!clear) continue
    const headHeight = s.kiosk ? 0.01 : s.x < -62 ? 0.76 : 0.57
    const pose = [x, z, dx, dz, h, Math.atan2(headHeight, length)]
    if (clearHeader(s, x, z)) return pose
    closest ??= pose
  }
  return closest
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
    '看 YETI 和 Williams Sonoma 之间的玻璃小金字塔。从门前的黄线直走，过第一条十字廊后继续向东，就能看到中庭的扶梯。',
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
    -8.85,
    0,
    1,
    0,
    0,
    '中庭 · 两侧扶梯上楼',
    '两座扶梯通往二楼。餐饮区正在装修，沿玻璃栏杆可以绕回另一边，从东面的宽楼梯下楼。',
  ],
  [
    'holiday',
    'Santa HQ · 节日回忆',
    0.28,
    7.58,
    3.18,
    -5.81,
    0,
    '中庭 · 照片中的节日布景',
    '这是旧日中庭的节日回忆。金色拱门在双扶梯之间，绕到南侧可以走进门内。选择「中庭」或沿线漫步可回到常设场景。现行拍照地点请以商场公告为准。',
  ],
  [
    '85c',
    '85°C Bakery Café',
    4.85,
    119.35,
    1,
    0,
    0,
    '东南门 · 转角烘焙店',
    '穿过正中的玻璃门。沿着砖墙旁的面包柜往里走，从收银台对面的滑门出来，可以直接回到东南门横廊。',
  ],
  [
    'swarovski',
    'SWAROVSKI',
    0.61,
    91.85,
    -1,
    0,
    0,
    '南翼 · 水晶橱窗',
    '进门后从右边绕过首饰台，顺着橱窗走到镶金边的展示柜前。',
  ],
  [
    'made-in-oregon',
    'Made in Oregon',
    -0.376,
    -91.46,
    5.276,
    2.36,
    0,
    '北翼 · 本地好物',
    '从靠近 Macy’s 的转角店进去，沿中间过道看明信片、毯子和果酱。',
  ],
  [
    'apple',
    'Apple',
    -0.036,
    -47.25,
    4.936,
    -5.95,
    0,
    '展厅 · 可以走入',
    '在 GARAGE 和 Victoria’s Secret 之间找白色玻璃门面。沿木桌中间的空隙走进去，按 E 记录到访。',
  ],
  [
    'food',
    '二楼 · 装修中',
    12.2,
    -3.46,
    5.21,
    -4.34,
    1,
    '二楼 · 餐饮区围挡外',
    '餐饮区施工中。沿栏杆往东可以回到电梯，或从宽楼梯下到一楼。游戏保留了这段环廊供参观，现场请以施工围挡和导视为准。',
  ],
  ['lift', '电梯', 46.5, 0, -1, 0, 0, '一层 · 按 E 换层', '走近玻璃电梯的东侧，按 E 或点击电梯按钮换层。'],
  [
    'sephora',
    'SEPHORA',
    -78,
    -50.5,
    -1,
    0,
    0,
    '美妆 · 走进黑白条纹展厅',
    '走过入口的彩妆陈列，中央吊着 CLIENT SERVICES 灯箱。两侧留有通道，可以绕过收银区走到靠停车楼的窗前。',
  ],
  [
    'minis',
    'MINIS & MORE',
    -81.93,
    -49.35,
    -6.4,
    -3.15,
    0,
    'Sephora · 柜台近景',
    '往左或往右绕过中间的分格货架。抬头找悬挂的白色灯箱，收银台后面还有一排排化妆品。',
  ],
  [
    'nordstrom',
    'Nordstrom',
    -4.9,
    109.8,
    -1,
    0,
    0,
    '南廊 · Nordstrom',
    '面向 Nordstrom 的 Ebar，左手是 Kiehl’s 和第二家 Lids，右手是 Oakley。转身能望见东南入口。',
  ],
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
    -114.15,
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
    '东侧楼梯入口',
    '从这道门进入，可以沿楼梯走到二楼的围挡外，也可以从两侧绕到玻璃电梯。',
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
const westIn = [
  [-122.55, 1],
  [-107, 0],
  [-94, 0],
  [-92, -2.8],
  [-18, -2.8],
  [-10.5, -2.8],
  [-8.85, 0],
]
const toWest = [...westIn].reverse()
const toCourt = [
  [0, -9.25],
  [-3, -11],
  [-5.7, -6],
  [-8.85, 0],
]
const northWest = [
  [-3, -12],
  [-2.95, -42],
  [-2.35, -48.8],
  [2.8, -49.8],
  [3.1, -53.2],
  [6.2, -53.2],
  [3.1, -53.2],
  [3.1, -92],
  [1.9, -98.9],
  [-52, -98.9],
  [-58, -98.9],
  [-70, -97.1],
  [-76.5, -94],
  [-78, -90],
  [-78, -85],
  [-78, -50.5],
  [-78, -8],
  [-75, -2.8],
]
export const routes = [
  path([
    ...westIn,
    [-3, 1],
    [-3.7, 8.2],
    [0, 9.25],
    [11, escalatorZ(11)],
    [14, 6.6],
    [46.5, 6.6],
    [46.5, 0],
    [46.5, -6.6],
    [14, -6.6],
    [11, -escalatorZ(11)],
    [0, -9.25],
    ...northWest,
    [-92, -2.8],
    [-94, 0],
    [-107, 0],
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
    [5.15, -113],
    [5.15, -104],
    [3.1, -92],
    [3.1, -53.2],
    [3, -49],
    [-2.85, -48],
    [-3, -12],
    [-5.7, -6],
    ...toWest,
  ]),
  path([
    [57, 109.8],
    [38, 109.8],
    [4.1, 109.8],
    [-9.8, 109.8],
    [4.1, 109.8],
    [4.1, 131],
    [3.3, 146],
    [3.3, 164],
    [1.8, 164],
    [-3.65, 164],
    [-3.65, 7],
    [-5.2, 4],
    ...toWest,
  ]),
  path([
    [89, 0],
    [60, 0],
    [49, 0],
    [46.5, -6.6],
    [14, -6.6],
    [11, -escalatorZ(11)],
    ...toCourt,
    ...toWest.slice(1),
  ]),
  path([
    [46.5, 0],
    [47, 6.1],
    [63, 6.1],
    [69, 0],
    [89, 0],
  ]),
  path([
    [-78, -50.5],
    [-83, -50.5],
    [-83, -53.6],
    [-93, -53.6],
  ]),
  // Walk from a public aisle through the short bakery frontage and out
  // through the sliding side entrance. The other paths loop past both aisles.
  path([
    [4.85, 119.35],
    [11.18, 119.35],
    [12.08, 117.49],
    [22.9, 117.49],
    [25.7, 117.6],
    [26.1, 114.39],
    [26.1, 109.83],
    [38, 109.83],
    [54.1, 109.83],
  ]),
  path([
    [0.61, 91.85],
    [-6.98, 91.85],
    [-7.27, 90.23],
    [-13.88, 90.23],
    [-14.64, 89.94],
    [-15.33, 90.87],
    [-14.11, 91.89],
    [-10.1, 91.89],
    [-9.43, 90.43],
    [-7.34, 90.43],
    [-6.83, 92.46],
    [-1.76, 92.46],
  ]),
  path([
    [1.68, -89.1],
    [7.06, -89.1],
    [9.18, -89.47],
    [18.64, -89.47],
    [18.68, -86.86],
    [10.38, -86.86],
    [10.12, -89.25],
    [6.57, -89.3],
    [1.81, -89.36],
  ]),
  path([
    [2.11, -53.2],
    [7.54, -53.2],
    [21.7, -53.2],
    [21.68, -56.41],
    [6.51, -56.41],
    [6.17, -53.78],
    [2.18, -53.61],
  ]),
  // First indoor visit. Walk north from the court, turn in front of the
  // kiosks and stop just past the glass, in view of the demo tables.
  path([[-8.85, 0], [-5.7, -6], ...northWest.slice(0, 6), [8.16, -53.2]]),
]
const appleWalk = routes.at(-1)
// Indoor walks stop before the exterior doors. Visitors coming in from
// transit or a parking area can still use the full approach in either wing.
const mallWalks = routes.map((path) => {
  if (path === appleWalk) return path
  const sheltered = ([x, z]) => inHall(x, z) || inHall(x, z, 1) || roomAt(x, z)
  return path.slice(path.findIndex(sheltered), path.findLastIndex(sheltered) + 1)
})
export function tour(pos) {
  let active, route
  const atCourt = () => pos.h === 0 && Math.hypot(pos.x + 8.85, pos.z) < 6.7
  return {
    get atCourt() {
      return atCourt()
    },
    start() {
      const indoor = pos.h > 0 || inHall(pos.x, pos.z) || roomAt(pos.x, pos.z)
      const options = (indoor ? mallWalks : routes).map((p, i) => [
        p,
        p === appleWalk && atCourt() ? -1 : Math.min(...p.map(([x, z]) => Math.hypot(pos.x - x, pos.z - z))),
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
    follow(walk) {
      active = walk
      route = walk.path
    },
    get visiting() {
      return !!active?.path && active.active
    },
    get route() {
      return route ?? appleWalk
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
