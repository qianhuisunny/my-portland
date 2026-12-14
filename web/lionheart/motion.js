import { clearSegment, distance, heading, inside, plan, route } from './layout.js'

const clamp = (t) => Math.max(0, Math.min(1, t))
const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t))
const delta = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const mix = (a, b, t) => a + (b - a) * t
const between = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)]
const direction = (a, b) => heading(b[0] - a[0], b[1] - a[1])

// Round a waypoint only if the whole fillet still fits in the aisle.
// A restricted doorway can keep a tighter bend than an open floor.
function fillet(a, b, c, free) {
  const ab = distance(a, b),
    bc = distance(b, c)
  for (let r = Math.min(0.86, ab * 0.48, bc * 0.48); r >= 0.028; r *= 0.58) {
    const p = between(b, a, r / ab),
      q = between(b, c, r / bc)
    const curve = [p]
    const steps = Math.max(6, Math.ceil((2 * r) / 0.065))
    for (let j = 1; j <= steps; j++) {
      const t = j / steps
      curve.push(between(between(p, b, t), between(b, q, t), t))
    }
    if (curve.every((v, i) => clearSegment(i ? curve[i - 1] : a, v, free))) return curve
  }
  return [b]
}

export function walkingPath(start, end, free) {
  const path = route(start, end, free)
  if (!path) return null
  const points = [start]
  for (let i = 0; i < path.length - 1; i++) {
    points.push(...fillet(i ? path[i - 1] : start, path[i], path[i + 1], free))
  }
  points.push(end)
  const lengths = [0]
  for (let i = 1; i < points.length; i++) lengths.push(lengths[i - 1] + distance(points[i - 1], points[i]))
  const length = lengths.at(-1)
  function at(s) {
    if (s <= 0) return start
    if (s >= length) return end
    const i = lengths.findIndex((v) => v >= s)
    return between(points[i - 1], points[i], (s - lengths[i - 1]) / (lengths[i] - lengths[i - 1]))
  }
  return { length, at, points }
}

// A walking shot is parameterized in metres. Ease the first and last step,
// keep speed through bends, and let the gaze lead the feet. Moving one
// tray sideways should never make the player turn to face down the aisle.
export function approach(path, yaw, pitch, focus, tilt, { carrying = false, sideStep = false } = {}) {
  const { at, length } = path
  const end = at(length)
  const finalYaw = direction(end, focus)
  const lateral = sideStep || length < 1.45
  // In the same room the destination already attracts the eye. On a
  // longer route (through the door) keep looking down the clear aisle.
  const acrossRoom = inside(at(0)) && inside(end)
  const bearing = lateral ? finalYaw : direction(at(0), at(Math.min(length, 2.15)))
  // A short shuffle along the register only needs a glance to the side.
  const alongCounter = acrossRoom && length < 3.3 && Math.abs(delta(finalYaw - yaw)) < 0.65
  const leaving = !inside(end) && !lateral
  const bias = leaving ? smooth((6.15 - length) / 1.65) : alongCounter ? 0.52 : acrossRoom ? 0.24 : 0
  const initial = bearing + bias * delta(finalYaw - bearing)
  let turnIn = delta(initial - yaw)
  let turnOut = delta(finalYaw - initial)
  // A seat can face back the way we came. Limit the total sweep, even
  // when an arbitrary starting view would otherwise imply a full orbit.
  const maxSweep = Math.PI * 1.28
  if (Math.abs(turnIn) + Math.abs(turnOut) > maxSweep) {
    const direct = delta(finalYaw - yaw)
    const side = Math.sign(delta(turnIn - direct / 2))
    turnIn = (direct + side * maxSweep) / 2
    turnOut = direct - turnIn
  }
  const lead = lateral ? 0 : Math.max(0, (Math.abs(turnIn) - 0.69) / 2.1)
  const stride = carrying ? 1.38 : 1.62
  const ramp = Math.min(0.43, Math.sqrt(length / 3.6))
  const sameDirection = turnIn * turnOut > 0
  const pan = Math.abs(turnIn + turnOut) * 0.89
  const travel = Math.max(
    sameDirection ? pan - lead : 0,
    length / stride + ramp,
    2 * ramp,
    0.42,
    Math.abs(turnIn) * 0.72 + 0.18 - lead,
    Math.abs(turnOut) * 0.77 + 0.18,
  )
  const duration = lead + travel
  const speed = length / (travel - ramp)
  const align = Math.min(duration, Math.max(0.48, Math.abs(turnIn) * 0.76 + 0.16))
  const arrive = lateral ? travel : Math.min(travel, Math.max(1.45, Math.abs(turnOut) * 0.95 + 0.45))
  // On the way out, finish turning before crossing the threshold.
  const throughDoor = leaving ? distance(plan.door, end) / stride + ramp / 2 : 0
  const continuous = sameDirection && align + arrive + throughDoor >= duration
  const turnTime = continuous ? Math.max(pan, align, arrive) : align + arrive
  const settle = Math.min(throughDoor, Math.max(0, duration - turnTime))
  function pose(time) {
    const t = clamp((time - lead) / travel) * travel
    const walked =
      ramp && t < ramp
        ? (speed * t * t) / (2 * ramp)
        : ramp && travel - t < ramp
          ? length - (speed * (travel - t) ** 2) / (2 * ramp)
          : speed * (t - ramp / 2)
    const point = at(walked)
    const arrival = smooth(1 - (travel - t - settle) / arrive)
    const turn = smooth(time / align)
    const aim =
      lateral || continuous
        ? (turnIn + turnOut) * smooth(time / (duration - settle))
        : turnIn * turn + turnOut * arrival
    const horizon = lateral ? pitch : mix(pitch, -0.105, turn)
    return { point, walked, yaw: yaw + aim, pitch: mix(horizon, tilt, arrival), done: time >= duration }
  }
  return { duration, pose }
}
