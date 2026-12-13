import * as T from 'three'
import { rise } from './grade.js'
import { clear } from './clearance.js'
import { randomStream } from './blocks.js'
import path from '../../world/city/walk.json' with { type: 'json' }

// Pick short straight runs beside the walk. Keep both feet on paths and
// forecourts, out of traffic, stationary stalls and platform tracks.
export function footTraffic(root, terrain, obstacles, route = { path, clear, rise }) {
  const routes = [],
    random = randomStream(346)
  function groundAt(x, z) {
    return terrain.height(x, z) + route.rise(x, z)
  }
  function clearWalk(x, z) {
    const h = terrain.height(x, z)
    return (
      h !== 0.045 &&
      h !== 0 &&
      h !== 0.018 &&
      h !== 0.35 &&
      route.clear(x, z) &&
      !terrain.blocked(x, z) &&
      !obstacles.blocked(x, z)
    )
  }
  const coats = [0x883c2f, 0x54717a, 0xbb832e, 0x446048, 0x3b4d60, 0x703744]
  for (let i = 1; i < route.path.length - 1; i++) {
    const [x, z] = route.path[i],
      [a, b] = route.path[i + 1]
    const angle = Math.atan2(b - z, a - x)
    const u = Math.cos(angle),
      v = Math.sin(angle)
    for (const off of [1.2, -1.2, 0.76, -0.76, 1.97, -1.97]) {
      const X = x - v * off,
        Z = z + u * off
      let len = 0
      while (len < 21 && clearWalk(X + len * u, Z + len * v)) len += 0.25
      if (len < 5.75) continue
      routes.push({
        X,
        Z,
        u,
        v,
        len: len - 0.3,
        phase: random() * 32,
        speed: 0.88 + random() * 0.47,
        scale: 0.927 + random() * 0.131,
        coat: coats[i % 6],
        skin: [0xb98156, 0x885537, 0xdcb290][i % 3],
        cap: i % 3,
      })
      i += Math.ceil(len / 6) + 1
      break
    }
  }
  const mat = new T.MeshLambertMaterial({ flatShading: true })
  const ball = new T.InstancedMesh(new T.IcosahedronGeometry(0.5, 1), mat, routes.length * 10)
  const limb = new T.InstancedMesh(new T.CylinderGeometry(0.46, 0.5, 1, 7), mat, routes.length * 13)
  const up = new T.Vector3(0, 1, 0),
    m = new T.Matrix4(),
    q = new T.Quaternion(),
    c = new T.Color()
  for (const mesh of [ball, limb]) {
    mesh.frustumCulled = false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    root.add(mesh)
  }
  let t = 0
  return (pos, dt) => {
    t += dt
    const previous = ball.count
    ball.count = limb.count = 0
    for (const { X, Z, u, v, len, phase, scale, speed, coat, skin, cap } of routes) {
      if (Math.hypot(X - pos.x, Z - pos.z) > 90) continue
      const d = (t * speed + phase) % (2 * len),
        dir = d < len ? 1 : -1
      const s = dir === 1 ? d : 2 * len - d,
        x = X + s * u,
        z = Z + s * v
      const distance = Math.hypot(pos.x - x, pos.z - z)
      if (distance > 64 || distance < 0.94) continue
      const y = groundAt(x, z)
      const turn = Math.min(1, Math.min(d, Math.abs(d - len), 2 * len - d) * 2.1)
      const yaw = Math.atan2(v, u) + (dir > 0 ? 0 : Math.PI) + (turn - 1) * Math.PI * 0.5 * (dir > 0 ? 1 : -1)
      const U = Math.cos(yaw),
        V = Math.sin(yaw)
      const pt = (a, b, h) =>
        new T.Vector3(x + (U * a - V * b) * scale, y + h * scale, z + (V * a + U * b) * scale)
      const add = (mesh, color, center, sx, sy, sz) => {
        m.compose(center, q, new T.Vector3(sx * scale, sy * scale, sz * scale))
        mesh.setMatrixAt(mesh.count, m)
        mesh.setColorAt(mesh.count++, c.set(color))
      }
      const oval = (color, A, w, h, l) => {
        q.setFromAxisAngle(up, -yaw)
        add(ball, color, A, w, h, l)
      }
      const bone = (color, A, B, r) => {
        const axis = B.clone().sub(A)
        q.setFromUnitVectors(up, axis.clone().normalize())
        add(limb, color, A.clone().lerp(B, 0.5), r, axis.length() / scale, r)
      }
      const walk = ((t * speed + phase) * Math.PI) / 0.666
      const bob = 0.022 * Math.cos(2 * walk)
      const jeans = 0x283440
      oval(coat, pt(0, 0, 1.16 + bob), 0.347, 0.716, 0.469)
      oval(coat, pt(0.014, 0, 1.356 + bob), 0.298, 0.334, 0.516)
      oval(skin, pt(0.037, 0, 1.581 + bob), 0.233, 0.298, 0.222)
      oval(cap === 1 ? 0xa17c4b : 0x372e29, pt(-0.004, 0, 1.659 + bob), 0.263, 0.218, 0.247)
      if (cap === 2) oval(0x8b432d, pt(0.045, 0, 1.711 + bob), 0.285, 0.183, 0.271)
      oval(0x363235, pt(-0.168, 0, 1.19 + bob), 0.213, 0.462, 0.327)
      for (const side of [-1, 1]) {
        const theta = walk + (side === 1 ? 0 : Math.PI)
        const swing = Math.cos(theta) * turn
        const lift = Math.max(0, -Math.sin(theta)) * turn
        const hip = pt(0, 0.1 * side, 0.928 + bob)
        const foot = pt(0.29 * swing, 0.104 * side, 0.104 + 0.123 * lift)
        const knee = pt(0.149 * swing + 0.12 * lift, 0.1 * side, 0.518 + 0.059 * lift)
        bone(jeans, hip, knee, 0.162)
        bone(jeans, knee, foot, 0.123)
        oval(0x242122, pt(0.056 + 0.29 * swing, 0.104 * side, 0.076 + 0.123 * lift), 0.258, 0.132, 0.137)
        const shoulder = pt(0.019, 0.187 * side, 1.382 + bob)
        const elbow = pt(-0.128 * swing, 0.244 * side, 1.107 + bob)
        const hand = pt(0.112 - 0.201 * swing, 0.234 * side, 0.884 + 0.069 * Math.abs(swing) + bob)
        bone(coat, shoulder, elbow, 0.127)
        bone(coat, elbow, hand, 0.108)
        bone(skin, hand, hand.clone().add(new T.Vector3(0.01, -0.082, 0)), 0.085)
      }
    }
    for (const mesh of [ball, limb]) {
      mesh.visible = mesh.count > 0
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
    return ball.count > 0 || previous > 0
  }
}
