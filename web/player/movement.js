import { person } from './profile.js'

export function walkInput(keys, side = 0, down = 0) {
  const k = (name) => Number(keys.has(name))
  const forward = k('w') + k('arrowup') - k('s') - k('arrowdown') - down
  const right = k('d') - k('a') + side
  const turn = k('arrowleft') - k('arrowright')
  return { forward, right, turn, fast: keys.has('shift'), active: !!(forward || right || turn) }
}

export function movePlayer(pos, dx, dz, open) {
  const x = pos.x,
    z = pos.z
  if (open(x + dx, z + dz, pos)) {
    pos.x += dx
    pos.z += dz
  } else {
    if (dx && open(x + dx, z, pos)) pos.x += dx
    if (dz && open(pos.x, z + dz, pos)) pos.z += dz
  }
  return Math.hypot(pos.x - x, pos.z - z)
}

// Probe only lightweight, explicitly marked street obstacles. Open space,
// building walls, trains and moving traffic cannot start a diversion.
// dx,dz are the forward unit vector. Positive offset means walking right.
function diversion(pos, dx, dz, reach, obstacle, open, onWalk, preferred) {
  const { x, z } = pos
  const X = (ahead, offset = 0) => x + dx * ahead - dz * offset
  const Z = (ahead, offset = 0) => z + dz * ahead + dx * offset
  let hit = 0.09
  while (hit < reach && !obstacle(X(hit), Z(hit))) hit += 0.24
  if (hit >= reach) return 0
  const stay = onWalk?.(x, z)
  // Try the smaller sidestep first. Check both the diagonal approach and
  // the following stride before committing, even if the car itself fits.
  const distance = Math.max(0.22, hit - 0.38)
  for (let i = 1; i <= 10; i++) {
    for (const side of [preferred, -preferred]) {
      const offset = side * i * 0.17
      if (obstacle(X(hit, offset), Z(hit, offset)) || obstacle(X(hit + 0.36, offset), Z(hit + 0.36, offset)))
        continue
      let safe = true
      const margin = offset + side * 0.13
      const steps = Math.ceil((hit + 1.05) / 0.24)
      for (let j = 1; j <= steps; j++) {
        const d = ((hit + 1.05) * j) / steps
        const u = Math.min(d / distance, 1) * margin
        if (!open(X(d, u), Z(d, u)) || (stay && !onWalk(X(d, u), Z(d, u)))) {
          safe = false
          break
        }
      }
      if (safe) return side * Math.min(0.58, Math.abs(margin) / distance)
    }
  }
  return 0
}

export function movement(pos, { open, terrain, decor, step = movePlayer, onWalk = terrain?.onWalk, report }) {
  const obstacle = (x, z) => terrain?.avoidable(x, z) || decor?.avoidable(x, z)
  let vx = 0,
    vz = 0,
    bearing,
    heldAtToggle = false,
    guideSpeed = 0,
    preferred = 1
  function cruise(value) {
    if (bearing === value) return
    bearing = value
    report?.(value !== undefined)
  }
  function reset() {
    vx = vz = guideSpeed = 0
    heldAtToggle = false
    preferred = 1
    cruise(undefined)
  }

  // Guides choose the path. The same acceleration and braking still
  // apply when the player holds Shift on a tour.
  function guidedDistance(dt, fast, normal = person.walk) {
    if (dt <= 0) return 0
    const target = fast ? person.sprint : normal
    const change = target - guideSpeed
    const gain = change < 0 ? person.brake : person.accelerate
    const ramp = Math.min(dt, Math.abs(change) / gain)
    const previous = guideSpeed
    guideSpeed += Math.sign(change) * ramp * gain
    return (previous + guideSpeed) * 0.5 * ramp + target * (dt - ramp)
  }

  function move(dt, yaw, input, pace = 'street') {
    if (dt <= 0) return 0
    guideSpeed = 0
    // Holding W to get moving and then toggling G is one gesture.
    // After release, any fresh directional input takes control.
    heldAtToggle &&= input.forward > 0 && !input.right && !input.turn
    if ((input.active && !heldAtToggle) || pace !== 'street') cruise(undefined)
    const { right, fast } = input
    const forward = bearing === undefined ? input.forward : 1
    if (!forward && !right && !vx && !vz) return 0
    const len = Math.max(1, Math.hypot(right, forward))
    const angle = bearing ?? yaw,
      c = Math.cos(angle),
      s = Math.sin(angle)
    let dx = (c * right - s * forward) / len,
      dz = (-c * forward - s * right) / len
    const limit =
      pace === 'carry'
        ? person.carry
        : pace === 'inside'
          ? person.inside
          : forward > 0
            ? fast
              ? person.sprint
              : person.walk
            : forward < 0
              ? person.back
              : person.side
    if (terrain && pace === 'street' && forward >= 0.95 && !right && !input.turn) {
      const slope = diversion(pos, dx, dz, 2.65 + limit * 0.4, obstacle, open, onWalk, preferred)
      if (slope) {
        preferred = Math.sign(slope)
        const length = Math.hypot(1, slope)
        const x = (dx - dz * slope) / length
        dz = (dz + dx * slope) / length
        dx = x
      }
    }
    const tx = dx * limit,
      tz = dz * limit
    // Integrate in world space so a turn has weight. Even at low frame
    // rates a sprint never skips an entire door jamb in a single step.
    const steps = Math.ceil(dt * 120),
      h = dt / steps
    let distance = 0
    for (let i = 0; i < steps; i++) {
      const gain = vx * (tx - vx) + vz * (tz - vz) < 0 ? person.brake : person.accelerate
      const delta = Math.hypot(tx - vx, tz - vz)
      const a = delta > 0 ? Math.min(1, (gain * h) / delta) : 1
      const u = vx + (tx - vx) * a,
        v = vz + (tz - vz) * a
      const x = pos.x,
        z = pos.z
      const sx = (vx + u) * h * 0.5,
        sz = (vz + v) * h * 0.5
      step(pos, sx, sz, open)
      const mx = pos.x - x,
        mz = pos.z - z
      distance += Math.hypot(mx, mz)
      // Cancel blocked velocity immediately instead of storing it up
      // against a wall. The tangential component still slides freely.
      vx = mx === 0 ? 0 : u
      vz = mz === 0 ? 0 : v
      // An almost head-on impact leaves a tiny slide on a rotated grid.
      // Stop a hands-free walk if little forward progress survives it.
      if (bearing !== undefined && mx * sx + mz * sz <= 0.12 * (sx * sx + sz * sz)) {
        reset()
        break
      }
    }
    return distance
  }
  return {
    move,
    reset,
    guidedDistance,
    toggle(yaw, keys) {
      heldAtToggle = bearing === undefined && !!(keys?.has('w') || keys?.has('arrowup'))
      cruise(bearing === undefined ? yaw : undefined)
    },
    get cruising() {
      return bearing !== undefined
    },
  }
}
