import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { part } from '../player/parts.js'

const v = (...args) => new T.Vector3(...args)
const skin = 0xc98159,
  blush = 0xd9956b,
  nail = 0xefd0a7
const up = v(0, 1, 0)
const clamp = T.MathUtils.clamp
const turn = (a, b, t) => a + t * Math.atan2(Math.sin(b - a), Math.cos(b - a))
const maple = 0xb16b3d,
  edge = 0xe2ab69
const linen = 0x174941,
  gold = 0xd7aa61
export const trayHeight = 0.0268

// Coordinates describe the top of the mat. Keep the two dishes together
// throughout pickup, walking, sitting, getting up and returning the tray.
export function tablePose(seat, pair) {
  const [x, d, h] = seat.cup
  const [u, w] = pair ? seat.plate : seat.cup
  const facing = Math.atan2(seat.eye[0] - x, d - seat.eye[1])
  let yaw = pair ? Math.atan2(w - d, u - x) : facing
  // Put the cup on the player's left even on the oppositely oriented stool.
  if (Math.cos(yaw - facing) < 0) yaw += Math.PI
  return { center: v((x + u) / 2, h + trayHeight, -(d + w) / 2), yaw }
}

function board(root, paint, half) {
  const p = part(paint)
  function rounded(color, w, h, d, y, r) {
    const shape = new RoundedBoxGeometry(w, h, d, 3, r)
    p.put(shape, color, v(0, y, 0), v(1, 1, 1))
    shape.dispose()
  }
  rounded(maple, 2 * half, 0.024, 0.286, -0.006, 0.012)
  rounded(edge, 2 * half - 0.006, 0.013, 0.28, 0.001, 0.006)
  rounded(0x794025, 2 * half - 0.018, 0.009, 0.268, 0.0035, 0.004)
  // Inset the mat between the rails.
  rounded(linen, 2 * half - 0.028, 0.006, 0.257, 0.0058, 0.003)
  for (const s of [-1, 1]) {
    p.box(gold, 0, 0.009, s * 0.12, 2 * half - 0.049, 0.0006, 0.0011)
    p.box(gold, s * (half - 0.024), 0.009, 0, 0.0011, 0.0006, 0.241)
    p.box(maple, s * (half - 0.006), 0.003, 0, 0.011, 0.017, 0.244)
    for (let j = 0; j < 3; j++)
      p.box(edge, s * (half - 0.006), 0.0116, 0.054 + j * 0.012, 0.011, 0.0006, 0.004)
  }
  p.build(root, 0, -0.0088, 0)
}

// Build the two folded thumbs and fingers into single meshes. Each wrist
// connects to a separate knitted sleeve, which follows the grip in 3D.
function grip(parent, material, side, mode) {
  const p = part(material)
  const point = (x, y, z) => v(x * side, y, z)
  function oval(col, x, y, z, w, h, d, rot = 0) {
    p.oval(col, x * side, y, z, w, h, d, new T.Quaternion().setFromAxisAngle(up, side * rot))
  }
  const hold = mode === 'tray'
  const span = mode === 'glass' ? 0.028 : 0
  oval(skin, 0.009, 0, 0.015, 0.034, 0.031, 0.055, -0.12)
  oval(blush, 0.001, 0.012, 0.009, 0.031, 0.023, 0.041)
  for (let i = 0; i < 4; i++) {
    const r = 0.0094 - i * 0.0006
    const z = -0.038 + i * 0.018
    const y = 0.021 - i * 0.014
    const a = hold ? point(0, -0.012, z) : point(0.016, y, -0.008)
    const b = hold ? point(-0.031, -0.01, z) : point(-0.002, y, -0.036)
    const c = hold ? point(-0.057 + 0.003 * i, 0.001, z) : point(-0.025 - span, y, -0.046 + 0.003 * i)
    p.link(skin, a, b, r)
    p.link(blush, b, c, r * 0.95)
  }
  const thumb = hold ? point(-0.034, 0.036, -0.022) : point(-0.032 - span, 0.026, 0.027)
  const joint = hold ? point(-0.004, 0.037, 0.008) : point(-0.005, 0.022, 0.043)
  p.link(skin, point(0.012, 0.008, 0.027), joint, 0.016)
  oval(blush, joint.x * side, joint.y - 0.002, joint.z, 0.014, 0.013, 0.014)
  p.link(blush, joint, thumb, 0.013)
  oval(
    nail,
    thumb.x * side + 0.003,
    thumb.y + 0.011,
    thumb.z + 0.004,
    0.0069,
    0.0021,
    0.009,
    hold ? 0.8 : 1.5,
  )
  return p.build(parent)
}
function sleeve(parent, material) {
  const p = part(material)
  // Wrist is the origin. The upper end extends past the lower field of view.
  function band(y, length, a, b, color) {
    const geo = new T.CylinderGeometry(b, a, length, 18).toNonIndexed()
    p.put(geo, color, v(0, y, 0), v(1, 1, 1))
    geo.dispose()
  }
  band(0.032, 0.066, 0.027, 0.031, skin)
  band(0.54, 0.92, 0.046, 0.082, 0x17403d)
  band(0.089, 0.088, 0.039, 0.045, 0x2a514b)
  for (let i = 0; i < 28; i++) {
    const a = (i * Math.PI) / 14,
      x = Math.cos(a),
      z = Math.sin(a)
    p.link(0x39645b, v(x * 0.039, 0.05, z * 0.039), v(x * 0.044, 0.126, z * 0.044), 0.0025)
  }
  for (const t of [0.068, 0.081]) band(t, 0.006, 0.0435, 0.044, gold)
  band(0.141, 0.028, 0.05, 0.052, 0x204944)
  return p.build(parent)
}

export function serviceTray(parent, pair, drink) {
  const root = new T.Group(),
    tray = new T.Group()
  parent.add(root)
  root.add(tray)
  const paint = new T.MeshPhongMaterial({ vertexColors: true, shininess: 11 })
  const half = pair ? 0.264 : 0.164
  board(tray, paint, half)
  const arms = [-1, 1].map((s) => ({
    s,
    sleeve: sleeve(root, paint),
    hold: grip(root, paint, s, 'tray'),
    use: grip(root, paint, s, s < 0 ? 'food' : drink.iced ? 'glass' : 'handle'),
  }))
  const counter = v(pair ? 3.634 : 3.517, 0.974 + trayHeight, -3.66)
  const mat = tray.position
  const cup = v(),
    plate = v()
  function place(eye, lift, settle, seat, ready) {
    const yaw = eye.rotation.y - parent.rotation.y
    const pitch = clamp(eye.rotation.x, -0.6, 0.26)
    const reach = 0.63
    const scale = Math.min(1, Math.max(0.43, eye.aspect * (pair ? 1.09 : 1.57)))
    const hand = v(0, -0.151, -reach)
      .applyEuler(new T.Euler(pitch, eye.rotation.y, 0, 'YXZ'))
      .add(eye.position)
    parent.worldToLocal(hand)
    mat.copy(counter).lerp(hand, lift)
    mat.y += 0.064 * Math.sin(lift * Math.PI)
    let angle = turn(0, yaw, lift)
    if (seat) {
      const target = tablePose(seat, pair)
      mat.lerp(target.center, settle)
      angle = turn(angle, target.yaw, settle)
    }
    tray.rotation.y = angle
    const size = 1 + (scale - 1) * lift * (1 - settle)
    tray.scale.setScalar(size)
    tray.visible = ready
    const offset = pair ? 0.117 * size : 0
    cup.set(-offset, 0, 0).applyQuaternion(tray.quaternion).add(mat)
    plate.set(offset, 0, 0).applyQuaternion(tray.quaternion).add(mat)
    return { cup, plate, size, angle, yaw }
  }
  function animate(eye, lift, settle, cupObj, foodObj, gulp, raise) {
    const size = tray.scale.x
    const reach = T.MathUtils.smoothstep(lift, 0, 0.22) * (1 - T.MathUtils.smoothstep(settle, 0.76, 1))
    for (const { s, hold, use, sleeve } of arms) {
      const liftFood = s < 0 ? raise : gulp
      const gripAmount = T.MathUtils.smoothstep(liftFood, 0, 0.21)
      hold.visible = reach > 0
      use.visible = gripAmount > 0
      sleeve.visible = hold.visible || use.visible
      if (!sleeve.visible) continue
      const hand = hold.visible ? hold : use
      if (hold.visible) {
        hand.scale.setScalar(size)
        hand.position
          .set(s * (half + 0.014 + 0.09 * (1 - reach)), -0.024 - (1 - reach) * 0.16, 0.068)
          .multiplyScalar(size)
          .applyQuaternion(tray.quaternion)
          .add(mat)
        hand.rotation.y = tray.rotation.y
      } else {
        const item = s < 0 ? foodObj : cupObj
        const pastry = s < 0
        const span = pastry ? 0.052 : drink.iced ? 0.064 : 0.102
        hand.position
          .set(
            s * (span + 0.11 * (1 - gripAmount)),
            (pastry ? 0.012 : drink.iced ? 0.08 : 0.051) - 0.09 * (1 - gripAmount),
            0.018,
          )
          .applyQuaternion(item.quaternion)
          .add(item.position)
        hand.quaternion.copy(item.quaternion)
      }
      const elbow = v(s * 0.31, -0.43, -0.065)
        .applyQuaternion(eye.quaternion)
        .add(eye.position)
      parent.worldToLocal(elbow)
      sleeve.position
        .set(0, 0, 0.036)
        .multiplyScalar(hand.scale.x)
        .applyQuaternion(hand.quaternion)
        .add(hand.position)
      const dir = elbow.sub(sleeve.position)
      sleeve.quaternion.setFromUnitVectors(up, dir.clone().normalize())
      sleeve.scale.set(hand.scale.x, dir.length() + 0.21, hand.scale.x)
    }
  }
  return { root, place, animate }
}
