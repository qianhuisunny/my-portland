import { buildBody } from './body.js'
import { person } from './profile.js'

const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const delta = (a) => Math.atan2(Math.sin(a), Math.cos(a))

// Track actual foot travel, including guided motion. Neither a held key
// against a wall nor an extra photo render can advance the gait cycle.
export function firstPerson(
  scene,
  eye,
  height,
  reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)'),
) {
  const body = buildBody(scene)
  const pos = eye.position
  const state = {}
  let x, z, heading
  function reset() {
    x = pos.x
    z = pos.z
    heading = undefined
    Object.assign(state, {
      phase: 0,
      run: 0,
      amount: 0,
      forward: 1,
      right: 0,
      step: 0.68,
      bearing: 0,
      sway: 0,
      lift: 0,
      handsBusy: false,
      seated: false,
    })
  }
  reset()
  function track(dt, yaw, { handsBusy = false, seated = false, cruising = false } = {}) {
    if (dt <= 0) return false
    const dx = pos.x - x,
      dz = pos.z - z
    const distance = Math.hypot(dx, dz)
    if (distance > Math.max(1, dt * 9)) {
      reset()
      return true
    }
    x = pos.x
    z = pos.z
    const speed = seated ? 0 : distance / dt
    const weight = 1 - Math.exp(-dt * 14)
    const wasMoving = state.amount > 0
    state.handsBusy = handsBusy
    state.seated = seated
    const direction = speed > 0.02 ? Math.atan2(-dx, -dz) : yaw
    // A glance leads the shoulders. While cruising, turn the head freely
    // without turning the feet off the original line.
    const turn = delta(direction - yaw)
    const target = cruising ? direction : yaw + clamp(Math.sin(turn) * 0.49, -0.49, 0.49)
    heading ??= target
    const lag = delta(target - heading)
    heading += Math.abs(lag) < 0.001 ? lag : lag * weight
    state.bearing = heading
    const angle = delta(direction - heading)
    if (speed > 0.02) {
      state.right = -Math.sin(angle)
      state.forward = Math.cos(angle)
    }
    state.run += (clamp((speed - person.walk) / (person.sprint - person.walk), 0, 1) - state.run) * weight
    state.amount += (Math.min(1, speed / 1.3) - state.amount) * weight
    if (state.amount < 0.001) state.amount = state.run = 0
    // One complete left/right cycle is two steps. A sprint lengthens
    // the stride more than it increases cadence.
    if (speed > 0.02) {
      state.step = clamp(0.53 + speed * 0.166 + state.run * 0.226, 0.55, 1.9)
      state.phase = (state.phase + distance / (2 * state.step)) % 1
    }
    const a = state.phase * Math.PI * 2
    state.lift = -Math.cos(a * 2 - 0.39) * state.amount * (0.011 + 0.011 * state.run)
    state.sway = -Math.sin(a) * state.amount * (0.017 - 0.005 * state.run)
    return wasMoving || !!state.amount || Math.abs(lag) > 0.001
  }
  function draw(yaw, pitch, styled, paint) {
    const { x, y, z } = pos
    const strength = !styled || reduced?.matches ? 0 : state.handsBusy ? 0.27 : 1
    const side = state.sway * strength
    const enabled = styled && (pitch < 0.12 || state.run > 0.15)
    if (enabled) {
      body.pose(pos, height, state, pitch)
      body.root.visible = true
    }
    eye.rotation.set(pitch, yaw, -side * 0.15, 'YXZ')
    pos.set(x + Math.cos(yaw) * side, y + state.lift * strength, z - Math.sin(yaw) * side)
    try {
      return paint()
    } finally {
      pos.set(x, y, z)
      body.root.visible = false
      eye.rotation.set(pitch, yaw, 0, 'YXZ')
    }
  }
  function dispose() {
    body.root.removeFromParent()
    const paints = new Set()
    body.root.traverse((mesh) => {
      mesh.geometry?.dispose()
      if (mesh.material) paints.add(mesh.material)
    })
    for (const paint of paints) paint.dispose()
  }
  return { reset, track, draw, dispose }
}
