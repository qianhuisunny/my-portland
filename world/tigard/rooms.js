import { shops, returns, sephora } from './layout.js'
import apple from '../../shops/washington-square-apple/floor.json' with { type: 'json' }
import bakery from '../../shops/washington-square-85c/floor.json' with { type: 'json' }
import crystal from '../../shops/washington-square-swarovski/floor.json' with { type: 'json' }
import local from '../../shops/washington-square-made-in-oregon/floor.json' with { type: 'json' }
import { depth, halfEntry, shelving } from '../../shops/washington-square-sephora/floor.js'

// Local X runs left to right looking INTO the front. Local depth runs away
// from the concourse, towards Blender +Y, glTF -Z. Sections are [end, L, R].
// Display bases, doors, collision and the directory share these coordinates.
const beauty = {
  id: sephora.id,
  sections: [[depth, -sephora.w / 2 + 0.6, sephora.w / 2 - 0.6]],
  entry: halfEntry,
  fixtures: [...shelving.map(([x, y, w, d, kind]) => [kind, x, y, w, d]), ['pier', -2.37, 28.25, 0.772, 0.768]],
}

function room(slug, plan, aliases) {
  const unit = shops.find((s) => s.id === plan.id)
  const side = returns.find((s) => s.id === plan.id)
  const c = Math.cos(unit.a),
    n = Math.sin(unit.a)
  const point = (t, d) => [unit.x + t * c + d * n, unit.z + t * n - d * c]
  const transverse = (x, z) => (x - unit.x) * c + (z - unit.z) * n
  const depthAt = (x, z) => (x - unit.x) * n - (z - unit.z) * c
  const edges = []
  const sections = []
  const left = -unit.w / 2,
    right = -left
  function edge(x, z, w, d) {
    if (w > 0 && d > 0) edges.push([...point(x, z), w, d, unit.a])
  }
  for (const k of [-1, 1]) edge((k * (right + plan.entry)) / 2, 0, right - plan.entry, 0.42)
  let start = 0,
    l0 = left,
    r0 = right
  for (const [end, l, r] of plan.sections) {
    const len = end - start
    const corners = [
      [l, start],
      [r, start],
      [r, end],
      [l, end],
    ].map((q) => point(...q))
    sections.push({ start, end, l, r, corners })
    if (start > 0) {
      for (const [x, y] of [
        [l, l0],
        [r, r0],
      ])
        edge((x + y) / 2, start, Math.abs(x - y), 0.18)
    }
    edge(r, start + len / 2, 0.19, len)
    const [from, to] = plan.sideDoor ?? [end, end]
    const part = Math.min(from, end) - start,
      tail = end - Math.max(start, to)
    if (part > 0) edge(l, start + part / 2, 0.19, part)
    if (tail > 0) edge(l, end - tail / 2, 0.19, tail)
    start = end
    l0 = l
    r0 = r
  }
  edge((l0 + r0) / 2, start, r0 - l0, 0.2)
  for (const [, t, d, w, len] of plan.fixtures) edge(t, d, w, len)
  function contains(x, z) {
    const d = depthAt(x, z)
    if (d < -0.00001 || d > start) return false
    const t = transverse(x, z)
    return sections.some(
      (b) => d <= b.end && d >= b.start - 0.00001 && t >= b.l - 0.00001 && t <= b.r + 0.00001,
    )
  }
  return { slug, plan, unit, side, edges, sections, aliases, point, contains, transverse, depthAt }
}

export const rooms = [
  room('85c', bakery, '85 度 C 85度C 85度西 面包 蛋糕 咖啡 烘焙'),
  room('swarovski', crystal, '施华洛世奇 施華洛世奇 水晶 天鹅 首饰 珠宝'),
  room('apple', apple, '苹果 蘋果 手机 电脑 iPhone iPad Mac Apple Watch'),
  room('made-in-oregon', local, '俄勒冈制造 俄勒岡製造 本地 礼物 特产 纪念品 伴手礼'),
  room('sephora', beauty, '丝芙兰 丝芙蘭 美妆 化妆品 香水'),
]
export const roomByID = new Map(rooms.map((r) => [r.unit.id, r]))
export const roomAt = (x, z) => rooms.find((r) => r.contains(x, z))
export const roomFor = (slug) => rooms.find((r) => r.slug === slug)
