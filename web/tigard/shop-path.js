import { guidedWalk, measure } from '../city/guide.js'
import { unobstructed, inHall, stepHeight } from './navigation.js'

const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const along = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
const clamp = (x) => Math.min(1, Math.max(0, x))
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))

function clear(a, b, free) {
  if (!unobstructed(a, b)) return false
  const n = Math.max(1, Math.ceil(gap(a, b) / 0.045))
  for (let j = 1; j <= n; j++) if (!free(...along(a, b, j / n))) return false
  return true
}

// Only used when a straight approach is obstructed. Room-local trips are at
// most a shop and an aisle long. Use the same padded collision function as
// WASD, so moved cabinets also affect the approach from the other side.
const links = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
  [-1, -1],
  [1, 1],
  [-1, 1],
  [1, -1],
]
function detour(start, end, free) {
  const pitch = 0.256,
    margin = 26
  const limitX = (end[0] - start[0]) / pitch,
    limitZ = (end[1] - start[1]) / pitch
  const l = Math.min(0, limitX) - margin,
    r = Math.max(0, limitX) + margin
  const a = Math.min(0, limitZ) - margin,
    b = Math.max(0, limitZ) + margin
  const nodes = new Map(),
    queue = []
  function node(i, j) {
    const key = (i + 256) * 1024 + j
    if (!nodes.has(key)) {
      const point = [start[0] + i * pitch, start[1] + j * pitch]
      nodes.set(key, free(...point) ? { i, j, point, d: Infinity, h: gap(point, end) } : null)
    }
    return nodes.get(key)
  }
  const first = node(0, 0)
  if (!first) return
  first.d = 0
  queue.push(first)
  while (queue.length) {
    let next = 0
    for (let i = 1; i < queue.length; i++) if (queue[i].d + queue[i].h < queue[next].d + queue[next].h) next = i
    const current = queue[next]
    queue[next] = queue[queue.length - 1]
    queue.pop()
    current.closed = true
    if (current.h < 0.48 && clear(current.point, end, free)) {
      const raw = [end]
      for (let v = current; v; v = v.prev) raw.unshift(v.point)
      return raw
    }
    for (const [u, v] of links) {
      const x = current.i + u,
        z = current.j + v
      if (x < l || x > r || z < a || z > b) continue
      const n = node(x, z)
      if (!n || n.closed) continue
      const d = current.d + pitch * (u && v ? Math.SQRT2 : 1)
      if (d >= n.d) continue
      if (u && v && (!node(x, current.j) || !node(current.i, z))) continue
      if (!unobstructed(current.point, n.point) || !free(...along(current.point, n.point, 0.5))) continue
      if (!Number.isFinite(n.d)) queue.push(n)
      n.d = d
      n.prev = current
    }
  }
}

function corner(a, b, c, free) {
  const ab = gap(a, b),
    bc = gap(b, c)
  for (let d = Math.min(0.76, ab * 0.45, bc * 0.45); d > 0.033; d *= 0.61) {
    const p = along(b, a, d / ab),
      q = along(b, c, d / bc)
    const curve = [p]
    const n = Math.max(5, Math.ceil(d / 0.031))
    for (let j = 1; j <= n; j++) {
      const t = j / n
      const v = along(along(p, b, t), along(b, q, t), t)
      if (!clear(curve.at(-1), v, free)) break
      curve.push(v)
    }
    if (curve.length === n + 1) return curve
  }
  return [b]
}
export function shopPath(start, end, free) {
  if (!free(...end) || !free(...start)) return
  if (clear(start, end, free)) return [start, end]
  const raw = detour(start, end, free)
  if (!raw) return
  // Collapse the lattice to the furthest visible bend, then round each
  // corner only if the entire curve stays clear of furniture and frames.
  const bends = [start]
  for (let i = 0; i < raw.length - 1; ) {
    let j = raw.length - 1
    while (j > i && !clear(raw[i], raw[j], free)) j--
    if (j === i) return
    bends.push(raw[j])
    i = j
  }
  const path = [start]
  for (let j = 1; j < bends.length - 1; j++) path.push(...corner(bends[j - 1], bends[j], bends[j + 1], free))
  return [...path, end]
}

export function visit(pos, room, goal) {
  if (pos.h !== 0) return
  const free = (x, z) => stepHeight(x, z, 0) === 0 && (room.contains(x, z) || inHall(x, z))
  const [t, d, a, b, y] = goal
  const end = room.point(t, d),
    look = room.point(a, b)
  const path = shopPath([pos.x, pos.z], end, free)
  if (!path) return
  const trail = measure(path)
  const walk = guidedWalk(pos, free, undefined, { ...trail, oneWay: true })
  if (!walk.start()) return
  const bearing = Math.atan2(end[0] - look[0], end[1] - look[1])
  const tilt = Math.atan2(y - 1.65, gap(end, look))
  let left = trail.metres
  return {
    path,
    stop: walk.stop,
    get active() {
      return walk.active
    },
    move(distance) {
      const step = walk.move(distance * (0.29 + 0.71 * smooth(left / 0.86)))
      left = step.remain || 0
      const blend = smooth(1 - left / Math.min(2.1, Math.max(trail.metres * 0.57, 0.55)))
      const yaw = step.yaw ?? bearing
      const delta = bearing - yaw
      return {
        ...step,
        remain: left,
        yaw: yaw + Math.atan2(Math.sin(delta), Math.cos(delta)) * blend,
        pitch: -0.056 + (tilt + 0.056) * blend,
      }
    },
  }
}
