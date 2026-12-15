import { guidedWalk, measure } from '../city/guide.js'
import { selectedWalk } from './routes.js'

// More than one point per metre gives a walker who stopped to look at a
// window a nearby, collision-tested way back onto the directed route.
function sample(path) {
  const points = [path[0]]
  for (const [i, [x, z]] of path.slice(1).entries()) {
    const [u, v] = path[i]
    const n = Math.ceil(Math.hypot(x - u, z - v) * 2)
    for (let j = 1; j <= n; j++) points.push([u + ((x - u) * j) / n, v + ((z - v) * j) / n])
  }
  return { ...measure(points), oneWay: true }
}

export const bookmark = (id) => 'my-portland.walk.' + id

export function createJourney(area, here = location.href) {
  const route = selectedWalk(area, here)
  const line = route && sample(route.leg.path)
  let status = { route, remaining: Math.ceil(line?.metres || 0), active: false, outside: false }
  const entry = line && initialView(line.path)
  const listeners = new Set()
  function notify(changes) {
    if (Object.keys(changes).every((key) => changes[key] === status[key])) return
    status = { ...status, ...changes }
    for (const callback of listeners) callback()
  }
  let follower
  const journey = {
    area,
    browsing: false,
    setCruise: (straight) => notify({ straight }),
    subscribe(callback) {
      listeners.add(callback)
      return () => listeners.delete(callback)
    },
    read: () => status,
    get entry() {
      if (status.route) return entry
    },
    speed(normal) {
      return status.route ? 1.6 : normal
    },
    leave() {
      if (!status.route) return
      follower?.stop()
      notify({ route: null, active: false })
      const url = new URL(location.href)
      for (const k of ['walk', 'leg']) url.searchParams.delete(k)
      history.replaceState(history.state, '', url)
    },
    // Retain each area's original full-length walk outside a package.
    guide(original, pos, open, occupied) {
      if (!route) return original
      follower = guidedWalk(pos, open, occupied, line)
      return {
        get active() {
          return status.route ? follower.active : original.active
        },
        start() {
          if (!status.route) return original.start()
          if (status.arrived) return false
          const ok = follower.start()
          notify({ active: ok, outside: !ok })
          return ok
        },
        stop() {
          original.stop()
          follower.stop()
          notify({ active: false })
        },
        move(step) {
          if (!status.route) return original.move(step)
          const frame = follower.move(step)
          if (!follower.active) notify({ active: false })
          // Ease the view from the street tangent to the shop window.
          if (frame.remain < 6) {
            const [x, z] = route.leg.focus
            const delta = Math.atan2(pos.x - x, pos.z - z) - frame.yaw
            const t = 1 - frame.remain / 6
            frame.yaw += Math.atan2(Math.sin(delta), Math.cos(delta)) * t * t * (3 - 2 * t)
          }
          return frame
        },
      }
    },
    // Called by the active district's north-up mini-map. Its existing
    // ground geometry and heading remain the authority for positioning.
    draw(canvas, pos, yaw, span = 144) {
      if (!status.route) return
      const { path, lengths, metres } = line
      let best = Infinity,
        index = 0
      for (let i = 0; i < path.length; i++) {
        const d = Math.hypot(path[i][0] - pos.x, path[i][1] - pos.z)
        if (d < best) {
          index = i
          best = d
        }
      }
      const [x, z] = path.at(-1)
      const arrived = status.arrived || (!follower.active && Math.hypot(x - pos.x, z - pos.z) < 1.25)
      const [u, v] = path[Math.min(path.length - 1, index + (best > 3 ? 0 : 7))]
      const bearing = Math.round(((yaw - Math.atan2(pos.x - u, pos.z - v)) * 180) / Math.PI)
      const remaining = Math.ceil(Math.max(0, metres - lengths[index] + (best > 0.3 ? best : 0)))
      notify({
        remaining,
        bearing,
        arrived,
        outside: best > 15 || (status.outside && best > 2 && !status.active),
      })
      const ctx = canvas.getContext('2d'),
        w = canvas.width
      ctx.save()
      ctx.setTransform(w / span, 0, 0, w / span, w / 2, w / 2)
      ctx.translate(-pos.x, -pos.z)
      ctx.beginPath()
      for (const [a, b] of route.leg.path) ctx.lineTo(a, b)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.lineWidth = 6
      ctx.strokeStyle = '#fffaf0'
      ctx.stroke()
      ctx.lineWidth = 3.6
      ctx.strokeStyle = '#136257'
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(x, z, 4.4, 0, 2 * Math.PI)
      ctx.fillStyle = '#ce5225'
      ctx.fill()
      ctx.strokeStyle = '#fffaf0'
      ctx.lineWidth = 1.6
      ctx.stroke()
      ctx.restore()
    },
  }
  return journey
}

// Look a few metres ahead on arrival, including starts right at a bend.
function initialView(path) {
  const [x, z] = path[0]
  const [a, b] = path[Math.min(8, path.length - 1)]
  return { x, z, dx: a - x, dz: b - z, pitch: 0.055 }
}
