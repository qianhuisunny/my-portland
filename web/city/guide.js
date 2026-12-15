import { text as t } from '../language.js'
import path from '../../world/city/walk.json' with { type: 'json' }

export function measure(path) {
  const lengths = [0]
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1],
      [X, Z] = path[i]
    lengths.push(lengths[i - 1] + Math.hypot(X - x, Z - z))
  }
  return { path, lengths, metres: lengths.at(-1) }
}
const route = measure(path)
export const metres = route.metres
const km = (metres / 1000).toFixed(2)
export const walkTitle = () =>
  t('选择步行起点 · 橙线全长 ' + km + ' 公里', 'Choose a starting point · Orange route · ' + km + ' km')

// Test a connector before starting so tapping "walk" never teleports across
// a building, table or car. Explicit steering always returns control.
export function guidedWalk(pos, open, occupied = () => false, { path, lengths, metres, oneWay } = route) {
  let next = 0,
    dir = 1,
    active = false
  function closest() {
    let d = Infinity,
      k = -1
    for (let i = 0; i < path.length; i++) {
      const [x, z] = path[i]
      const r = Math.hypot(pos.x - x, pos.z - z)
      if (r >= d || r > 16) continue
      let ok = true
      for (let j = 1; j <= Math.ceil(r * 10); j++) {
        const t = j / Math.ceil(r * 10)
        if (!open(pos.x + (x - pos.x) * t, pos.z + (z - pos.z) * t)) {
          ok = false
          break
        }
      }
      if (ok) {
        d = r
        k = i
      }
    }
    return k
  }
  function start() {
    next = closest()
    if (next < 0) return false
    dir = !oneWay && next >= path.length - 2 ? -1 : 1
    active = true
    return true
  }
  function move(step) {
    let traveled = 0
    while (active && step > 0) {
      const [x, z] = path[next],
        dx = x - pos.x,
        dz = z - pos.z,
        r = Math.hypot(dx, dz)
      // A guided sprint can cover nearly half a metre per frame.
      const l = Math.min(r, step, 0.08)
      const X = pos.x + (dx * l) / (r || 1),
        Z = pos.z + (dz * l) / (r || 1)
      if (occupied(X, Z)) break
      if (!open(X, Z, pos)) {
        active = false
        break
      }
      pos.x = X
      pos.z = Z
      traveled += l
      step -= l
      if (r <= l) {
        next += dir
        active = next >= 0 && next < path.length
      }
    }
    if (!active) return { traveled }
    let x = pos.x,
      z = pos.z,
      left = 4
    for (let i = next; i >= 0 && i < path.length && left > 0; i += dir) {
      const [a, b] = path[i],
        dx = a - x,
        dz = b - z,
        r = Math.hypot(dx, dz)
      const t = Math.min(1, left / (r || 1))
      x += t * dx
      z += t * dz
      left -= r
    }
    const remain =
      (dir > 0 ? metres - lengths[next] : lengths[next]) +
      Math.hypot(pos.x - path[next][0], pos.z - path[next][1])
    return { traveled, yaw: Math.atan2(pos.x - x, pos.z - z), remain }
  }
  return {
    start,
    move,
    get active() {
      return active
    },
    stop() {
      active = false
    },
  }
}

export function paintTrail(ctx, path = route.path) {
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  for (const [x, z] of path) ctx.lineTo(x, z)
  ctx.strokeStyle = '#fffdfa'
  ctx.lineWidth = 5.5
  ctx.stroke()
  ctx.strokeStyle = '#d37b30'
  ctx.lineWidth = 3.15
  ctx.stroke()
}
