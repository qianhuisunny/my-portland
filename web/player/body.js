import * as T from 'three'
import { part } from './parts.js'

const v = (...p) => new T.Vector3(...p)
const up = v(0, 1, 0)
const { clamp, lerp } = T.MathUtils
const forest = 0x17403d,
  trim = 0x2a514b,
  rib = 0x39645b,
  gold = 0xd7aa61
const denim = 0x303b4d,
  wash = 0x42536b,
  seam = 0x263342
const skin = 0xc98159,
  light = 0xd9956b,
  nail = 0xefd0a7
const rubber = 0x342d29,
  cream = 0xf3e5c7,
  clay = 0xa04432

// Each section is drawn once, including all seams, laces and knit ribs.
// Cylinders taper from the distal joint (bottom) to the proximal one.
function band(p, color, top, bottom, r, R, width = 1) {
  const mesh = new T.CylinderGeometry(r, R, top - bottom, 14).toNonIndexed()
  p.put(mesh, color, v(0, (top + bottom) / 2, 0), v(width, 1, 1))
  mesh.dispose()
}
function shell(mat, parent) {
  const p = part(mat)
  band(p, forest, 0.5, -0.046, 0.143, 0.126, 1.46)
  band(p, trim, 0.014, -0.056, 0.135, 0.129, 1.45)
  p.link(0x0c2c2a, v(0, -0.041, -0.133), v(0, 0.46, -0.148), 0.012, 0.006)
  p.link(gold, v(0, -0.036, -0.139), v(0, 0.46, -0.154), 0.003)
  for (const s of [-1, 1]) {
    p.link(trim, v(s * 0.062, 0.049, -0.129), v(s * 0.138, 0.209, -0.098), 0.012, 0.006)
    p.link(0x0c2c2a, v(s * 0.061, 0.052, -0.133), v(s * 0.134, 0.201, -0.102), 0.005, 0.004)
    p.oval(gold, s * 0.073, 0.068, -0.135, 0.006, 0.013, 0.004)
  }
  return p.build(parent)
}
function boot(mat, parent, side) {
  const p = part(mat)
  p.oval(rubber, 0, -0.066, -0.049, 0.064, 0.029, 0.148)
  p.oval(cream, 0, -0.049, -0.051, 0.066, 0.03, 0.15)
  p.oval(clay, 0, -0.019, -0.058, 0.06, 0.048, 0.137)
  p.oval(0x803529, 0, 0.005, 0.013, 0.054, 0.06, 0.071)
  p.oval(0xdbb083, 0, -0.032, -0.139, 0.055, 0.031, 0.058)
  p.oval(0x763022, 0, 0.006, -0.058, 0.045, 0.035, 0.084)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const z = -0.113 + j * 0.018,
        y = 0.011 + j * 0.008
      p.link(cream, v(s * 0.026, y, z), v(-s * 0.025, y + 0.009, z + 0.017), 0.0036)
    }
    p.link(cream, v(s * 0.052, 0.014, -0.038), v(s * 0.049, -0.012, -0.09), 0.006)
  }
  band(p, cream, 0.084, 0.035, 0.04, 0.046)
  band(p, clay, 0.072, 0.064, 0.043, 0.044)
  const shoe = p.build(parent)
  shoe.name = side + ' shoe'
  return shoe
}
function leg(mat, parent, shin) {
  const p = part(mat)
  if (shin) {
    band(p, denim, 0.021, -0.412, 0.078, 0.054)
    band(p, wash, -0.364, -0.416, 0.058, 0.059)
    band(p, seam, -0.369, -0.378, 0.06, 0.059)
    p.oval(denim, 0, -0.017, 0, 0.081, 0.083, 0.082)
  } else {
    band(p, denim, 0.048, -0.447, 0.096, 0.074)
    p.oval(denim, 0, -0.426, 0, 0.078, 0.094, 0.083)
    for (const s of [-1, 1]) p.link(wash, v(s * 0.092, -0.031, -0.023), v(s * 0.07, -0.419, -0.019), 0.003)
  }
  return p.build(parent)
}
function sleeve(mat, parent, forearm) {
  const p = part(mat)
  if (forearm) {
    band(p, forest, 0.045, -0.212, 0.071, 0.052)
    band(p, trim, -0.179, -0.257, 0.052, 0.043)
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12,
        x = Math.cos(a),
        z = Math.sin(a)
      p.link(rib, v(0.052 * x, -0.181, 0.052 * z), v(0.043 * x, -0.254, 0.043 * z), 0.002)
    }
    for (const y of [-0.225, -0.24]) band(p, gold, y, y - 0.005, 0.05, 0.049)
    band(p, skin, -0.247, -0.311, 0.033, 0.031)
  } else {
    band(p, forest, 0.021, -0.324, 0.078, 0.067)
    p.oval(forest, 0, -0.312, 0, 0.072, 0.074, 0.072)
    band(p, trim, -0.238, -0.254, 0.073, 0.076)
  }
  return p.build(parent)
}
// Local -Y points from the wrist to the fingers. Each thumb curls inwards.
function hand(mat, parent, side, s) {
  const p = part(mat)
  const point = (x, y, z) => v(x * s, y, z)
  p.oval(skin, 0, -0.006, 0, 0.03, 0.062, 0.036)
  p.oval(light, 0.005 * s, -0.042, -0.003, 0.028, 0.043, 0.044)
  for (let i = 0; i < 4; i++) {
    const z = -0.033 + 0.021 * i,
      r = 0.0124 - 0.0007 * i
    const y = -0.094 + (i === 0 ? 0.004 : i > 1 ? (i - 1) * 0.009 : 0)
    const a = point(0.009, -0.058, z),
      b = point(0.008, y, z)
    const c = point(-0.022, y - 0.006, z + 0.002),
      d = point(-0.034, y + 0.022, z + 0.001)
    p.link(light, a, b, r)
    p.link(skin, b, c, r)
    p.link(skin, c, d, r - 0.001)
    p.oval(light, b.x, b.y, b.z, r * 1.04, r * 1.04, r * 1.04)
  }
  p.link(skin, point(-0.003, -0.009, -0.018), point(-0.023, -0.04, -0.05), 0.018)
  p.link(light, point(-0.022, -0.04, -0.05), point(-0.031, -0.073, -0.044), 0.014)
  p.oval(nail, -0.034 * s, -0.065, -0.056, 0.006, 0.008, 0.002)
  const obj = p.build(parent)
  obj.name = side + ' hand'
  return obj
}

// A soft contact follows the sole without invalidating the district's
// cached sunlight map at every step.
function contact(root, side) {
  const geometry = new T.CircleGeometry(1, 20).rotateX(-Math.PI / 2)
  const colors = []
  for (let i = 0; i < geometry.attributes.position.count; i++) colors.push(1, 1, 1, i === 0 ? 1 : 0)
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 4))
  const shade = new T.Mesh(
    geometry,
    new T.MeshBasicMaterial({
      vertexColors: true,
      color: 0x161224,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -2,
    }),
  )
  shade.name = side + ' footprint'
  shade.scale.set(0.152, 1, 0.274)
  root.add(shade)
  return shade
}

export function buildBody(scene) {
  const root = new T.Group()
  root.name = 'Walker'
  root.visible = false
  scene.add(root)
  const mat = new T.MeshLambertMaterial({ vertexColors: true })
  const jacket = shell(mat, root)
  const limbs = [-1, 1].map((s) => {
    const side = s < 0 ? 'Left' : 'Right'
    return {
      s,
      shoe: boot(mat, root, side),
      shade: contact(root, side),
      shin: leg(mat, root, true),
      thigh: leg(mat, root, false),
      upper: sleeve(mat, root, false),
      lower: sleeve(mat, root, true),
      fist: hand(mat, root, side, s),
    }
  })
  root.traverse((obj) => {
    if (obj.isMesh) obj.receiveShadow = true
  })
  const dir = v(),
    hip = v(),
    knee = v(),
    pole = v(),
    axis = v()
  const segment = (mesh, a, b, len) => {
    dir.subVectors(a, b)
    mesh.position.copy(a)
    mesh.scale.y = dir.length() / len
    mesh.quaternion.setFromUnitVectors(up, dir.normalize())
  }
  function pose(
    pos,
    height,
    { bearing, phase, amount, run, step, forward, right, lift, sway, handsBusy, seated },
    pitch,
  ) {
    const floor = height(pos.x, pos.z)
    const c = Math.cos(bearing),
      sn = Math.sin(bearing)
    root.position.set(pos.x, floor, pos.z)
    root.rotation.y = bearing
    const hips = seated ? 0.525 : 0.92 + lift * 1.3 - run * 0.064
    // The neck pivots in front of the shoulders when looking down.
    // Express that shift relative to the eyes, leaving the collision
    // centre fixed and the feet planted under the player.
    const bow = clamp((-pitch - 0.18) / 1.1, 0, 1)
    const back = 0.175 * bow
    jacket.position.set(sway, hips + 0.009, 0.119 + run * 0.055 + back)
    jacket.rotation.set(-0.056 - 0.134 * run, 0.067 * amount * Math.cos(phase * 2 * Math.PI), -sway * 0.54)
    for (const { s, shoe, shade, shin, thigh, upper, lower, fist } of limbs) {
      const t = (phase + (s > 0 ? 0.5 : 0)) % 1
      const stance = lerp(0.51, 0.222, run)
      const flight = Math.max(0, (t - stance) / (1 - stance))
      const midair = Math.sin(flight * Math.PI)
      // During support the foot travels backwards by exactly the distance
      // walked. The free leg folds, clears the ground, and overtakes it.
      const progress = t < stance ? 1 - (2 * t) / stance : -Math.cos(flight * Math.PI)
      const drive = progress * step * stance * amount
      const px = s * 0.109 + right * drive * 0.76
      const pz = seated ? -0.245 : 0.018 - forward * drive
      const support = height(pos.x + c * px + sn * pz, pos.z - sn * px + c * pz)
      const y = clamp(support - floor, -0.26, 0.26) + 0.092 + amount * midair * (0.124 + 0.175 * run)
      shoe.position.set(px, y, pz)
      shade.position.set(px, support - floor + 0.006, pz - 0.052)
      shade.rotation.y = -s * 0.089
      shade.material.opacity = 0.65 * Math.exp(-15 * amount * midair * (0.124 + 0.175 * run))
      shoe.rotation.set(-midair * amount * (0.34 + run * 0.62), -s * 0.089, 0, 'YXZ')
      hip.set(s * 0.096 + sway * 0.83, hips, 0.096 + run * 0.048 + back * 0.9)
      // Two-bone leg. Bend the knee towards the toe rather than merely
      // rotating a straight leg about the hip.
      axis.subVectors(shoe.position, hip)
      const half = axis.length() / 2
      axis.normalize()
      pole.set(0, 0, -1).addScaledVector(axis, axis.z).normalize()
      const bend = Math.sqrt(Math.max(0.0003, 0.442 ** 2 - half ** 2))
      knee.copy(hip).lerp(shoe.position, 0.5).addScaledVector(pole, bend)
      segment(thigh, hip, knee, 0.442)
      segment(shin, knee, shoe.position, 0.442)
      upper.visible = lower.visible = fist.visible = !handsBusy && !seated
      if (!upper.visible) continue
      const swing = -Math.cos(2 * Math.PI * (t + 0.04)) * amount
      const shoulder = -0.126 + (0.41 + 0.63 * run) * swing
      const elbow = 0.31 + 0.34 * amount + 0.94 * run
      upper.position.set(s * 0.216 + sway, hips + 0.535, 0.087 + back * (0.81 - 0.44 * run))
      upper.rotation.set(shoulder, 0, s * 0.125, 'YXZ')
      lower.position.set(0, -0.322, 0).applyQuaternion(upper.quaternion).add(upper.position)
      lower.rotation.set(shoulder + elbow, s * (0.053 + 0.146 * run), -s * 0.104, 'YXZ')
      fist.position.set(0, -0.293, 0).applyQuaternion(lower.quaternion).add(lower.position)
      fist.quaternion.copy(lower.quaternion)
      fist.rotateX(-0.43 * run)
      fist.rotateY(s * 0.24)
    }
  }
  return { root, pose }
}
