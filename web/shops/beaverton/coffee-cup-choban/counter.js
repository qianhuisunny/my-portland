import * as T from 'three'

// Millimetres inside the service window. Front is +Z, towards the customer.
const { sin, cos, PI } = Math
const pine = 0x205648, mint = 0x85b893, cream = 0xffefd3, ink = 0x29262c, brass = 0xd39b54
const skin = 0xe4a278, hair = 0x472d2b, tan = 0xba8248, paper = 0xfff4dc
const oval = new T.IcosahedronGeometry(1, 1), fleck = new T.IcosahedronGeometry(1, 0)
const soft = new T.SphereGeometry(1, 22, 14)
const box = new T.BoxGeometry(), disc = new T.CylinderGeometry(1, 1, 1, 30)
const v = (...args) => new T.Vector3(...args)
const up = v(0, 1, 0)
const ease = (x) => T.MathUtils.smoothstep(x, 0, 1)

// Bake each rigid assembly into a single draw, including the baked goods'
// individual poppy seeds, sesame seeds, fruit and chocolate shavings.
function batch() {
  const positions = [], normals = [], colors = []
  const m = new T.Matrix4(), n = new T.Matrix3(), p = v(), normal = v()
  const q = new T.Quaternion(), e = new T.Euler(), tint = new T.Color()
  function put(shape, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    q.setFromEuler(e.set(rx, ry, rz, 'YXZ'))
    m.compose(p.set(x, y, z), q, normal.set(w, h, d))
    n.getNormalMatrix(m)
    const a = shape.attributes
    for (let i = 0; i < (shape.index?.count ?? a.position.count); i++) {
      const j = shape.index ? shape.index.getX(i) : i
      p.fromBufferAttribute(a.position, j).applyMatrix4(m)
      normal.fromBufferAttribute(a.normal, j).applyNormalMatrix(n)
      tint.set(typeof color === 'function' ? color(p) : color)
      const light = 0.87 + 0.13 * normal.y
      positions.push(p.x, p.y, p.z)
      normals.push(normal.x, normal.y, normal.z)
      colors.push(tint.r * light, tint.g * light, tint.b * light)
    }
  }
  function mesh(root, mat, x = 0, y = 0, z = 0) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    const obj = new T.Mesh(g, mat)
    obj.position.set(x, y, z)
    root.add(obj)
    return obj
  }
  return { put, mesh }
}

function bagel(bit) {
  const b = batch()
  const arc = bit ? PI * 1.49 : PI * 2
  const start = bit ? -0.245 * PI : 0
  const ring = new T.TorusGeometry(49, 30, 16, 46, arc)
  ring.rotateZ(start)
  const p = ring.attributes.position
  for (let j = 0; j < p.count; j++) {
    const x = p.getX(j), y = p.getY(j), z = p.getZ(j)
    const a = Math.atan2(y, x)
    const swell = 1 + 0.024 * sin(a * 5) + 0.018 * cos(a * 3 + z * 0.04)
    p.setXYZ(j, x * swell, y * swell, z * 0.92 + sin(a * 6))
  }
  ring.computeVertexNormals()
  function crust(p) {
    if (p.y < 10) return 0xa54f18
    if (p.y < 22) return 0xffc66f
    if (p.y > 46) return 0xb35015
    return 0xe48723
  }
  b.put(ring, crust, 0, 29, 0, 1, 1, 1, -PI / 2)
  for (let i = 0; i < 255; i++) {
    const a = (i * 2.39996) % (2 * PI)
    if (a > arc) continue
    const t = a + start, phi = 1.04 * sin(i * 5.232)
    const r = (49 + 30 * sin(phi)) * (1 + 0.024 * sin(t * 5) + 0.018 * cos(t * 3 + 1.1 * cos(phi)))
    const c = [ink, paper, 0x482923, 0xf7d98a, 0x774023][i % 5]
    b.put(fleck, c, r * cos(t), 29.5 + 27.6 * cos(phi) + sin(t * 6), -r * sin(t), i % 3 ? 3 : 2, 1.45, 1.62, phi, t, i * 4)
  }
  // Two fresh cross sections where the front crescent was eaten.
  if (bit) for (const a of [start, start + arc]) {
    const x = 49 * cos(a), z = -49 * sin(a)
    b.put(soft, 0xffd98e, x, 29, z, 30, 27.4, 4, 0, a)
    for (let i = 0; i < 14; i++) {
      const u = 21 * sin(i * 2.4)
      b.put(fleck, tan, x + u * cos(a), 29 + 13 * cos(i * 7.8), z - u * sin(a), 1.8, 2, 5, 0, a)
    }
  }
  return b
}

function scone(bit) {
  const b = batch()
  const wedge = new T.Shape()
  wedge.moveTo(-71, 52)
  wedge.lineTo(71, 52)
  if (bit) {
    for (const [x, z] of [[39, 11], [24, 4], [13, 9], [0, 2], [-15, 8], [-27, 5], [-39, 11]]) wedge.lineTo(x, -z)
  } else wedge.lineTo(0, -75)
  wedge.closePath()
  const pastry = new T.ExtrudeGeometry(wedge, { depth: 36, bevelSegments: 3, bevelSize: 7, bevelThickness: 8 })
  b.put(pastry, (p) => p.y > 45 ? 0xdb842f : p.y < 7 ? 0xa85924 : 0xffce89, 0, 8, 0, 1, 1, 1, -PI / 2)
  for (let i = 0; i < 154; i++) {
    const z = -51 + (i * 17.71) % 116
    if (bit && z > 3) continue
    const x = (75 - z) * 0.52 * sin(i * 7.189)
    b.put(fleck, i % 3 ? 0xf2ac53 : 0xb96424, x, 52, z, 4 + i % 3, 2 + i % 3, 5, 0, i)
    if (i % 17 === 1) b.put(box, whiteChocolate, x, 56, z, 13, 8, 11, 0.3, i, -0.17)
  }
  for (const [x, z] of [[-40,-36],[21,-22],[-13,-7],[49,-44],[-5,34],[4,10]]) {
    if (bit && z > 3) continue
    b.put(oval, 0x861438, x, 53, z, 12, 5, 11)
    for (let i = 0; i < 8; i++)
      b.put(oval, i % 3 ? 0xc92842 : 0xf04147, x + 6 * sin(i * 2.4), 58 + 3 * cos(i), z + 6 * cos(i * 2.4), 4, 4, 4)
  }
  for (let i = 0; i < (bit ? 4 : 7); i++) {
    const z = -44 + i * 15
    b.put(oval, whiteChocolate, 1, 57, z, (75 - z) * 0.53, 2.6, 3.4, 0, -0.13)
  }
  return b
}

const whiteChocolate = 0xfff2cc

function bakery(root, mat, goods) {
  const stand = batch()
  const glass = batch()
  const x = -945, y = 1020
  stand.put(box, pine, 0, 21, 0, 1050, 42, 323)
  stand.put(box, brass, 0, 34, 0, 1054, 5, 326)
  stand.put(box, tan, 0, 48, 0, 1026, 14, 308)
  stand.put(box, pine, 0, 259, 0, 1046, 17, 321)
  stand.put(box, brass, 0, 246, 0, 1043, 8, 319)
  stand.put(box, 0xffd47f, 0, 238, 104, 1003, 7, 24)
  for (const s of [-1, 1]) {
    for (const d of [-1, 1]) stand.put(box, brass, 513 * s, 148, 151 * d, 17, 208, 17)
    glass.put(box, paper, s * 514, 144, 0, 3, 200, 289)
    stand.put(box, cream, s * 250, 60, 66, 464, 11, 171)
    stand.put(box, tan, s * 250, 80, -75, 464, 56, 138)
    stand.put(box, cream, s * 250, 113, -75, 464, 10, 138)
    const id = s === -1 ? 'bagel' : 'scone'
    for (let i = 0; i < 4; i++) {
      const piece = goods[id][0].clone()
      const rear = i > 1
      piece.position.set(x + s * 250 + (i % 2 ? 105 : -105), y + (rear ? 120 : 66), rear ? -63 : 66)
      piece.rotation.y = (i - 1.5) * 0.19
      root.add(piece)
    }
  }
  glass.put(box, paper, 0, 146, 153, 1010, 200, 3)
  stand.mesh(root, mat, x, y, 25)
  glass.mesh(root, new T.MeshPhongMaterial({
    color: 0xc1eced, transparent: true, opacity: 0.115, depthWrite: false, shininess: 76,
  }), x, y, 25)
}

function emblem(put, x, y, z, size) {
  put(soft, cream, x, y, z, size, size, 3)
  for (const s of [-1, 1]) put(oval, pine, x + s * size * 0.22, y, z + 3, size * 0.17, size * 0.62, 2, 0, 0, -0.5)
}

function order(root, mat) {
  const tray = new T.Group()
  tray.visible = false
  root.add(tray)
  const plate = batch()
  plate.put(box, tan, 0, 4, 0, 401, 8, 252)
  for (const s of [-1, 1]) {
    plate.put(box, 0xce9b63, 198 * s, 18, 0, 6, 36, 252)
    plate.put(box, 0xe4b981, 0, 18, 123 * s, 393, 36, 6)
  }
  plate.put(box, paper, -67, 11, 0, 213, 5, 193, 0, 0.103)
  plate.put(box, cream, -67, 14, 0, 221, 3, 179, 0, -0.044)
  // Tapered takeaway cup with a printed sleeve, rolled rim and sip lid.
  plate.put(new T.CylinderGeometry(48, 35, 134, 32), paper, 113, 76, 0, 1, 1, 1)
  plate.put(new T.CylinderGeometry(46, 40, 58, 32), pine, 113, 78, 0, 1, 1, 1)
  plate.put(disc, ink, 113, 146, 0, 51, 10, 51)
  plate.put(disc, 0x40393c, 113, 154, 0, 46, 8, 46)
  plate.put(disc, ink, 113, 159, 0, 34, 3, 34)
  plate.put(oval, 0x161414, 113, 158, 39, 10, 2, 3)
  emblem(plate.put, 113, 78, 42, 19)
  plate.mesh(tray, mat)
  const goods = {
    bagel: [bagel(false).mesh(tray, mat), bagel(true).mesh(tray, mat)],
    scone: [scone(false).mesh(tray, mat), scone(true).mesh(tray, mat)],
  }
  bakery(root, mat, goods)
  const rest = v(-67, 17, 3), mouth = v(1, 434, 924)
  let previous = 0, portion = 0, returning = false
  return (id, delivery, bites, tasting) => {
    tray.visible = id === 'bagel' || id === 'scone'
    if (!tray.visible) {
      previous = 0
      return
    }
    const d = ease(delivery / 0.87)
    tray.position.set(280, 1021 + 150 * (1 - d) + 62 * sin(PI * d), -315 + 335 * d)
    if (!previous || !tasting) {
      portion = bites
      returning = false
    }
    // On the way back, show the newly exposed crumb even if the controller
    // only advances the bite counter at the end of the animation.
    if (tasting > 0 && tasting < previous) returning = true
    previous = tasting
    const current = Math.max(bites, portion + (returning ? 1 : 0))
    for (const type of ['bagel', 'scone']) {
      for (let i = 0; i < 2; i++) {
        const obj = goods[type][i]
        obj.visible = type === id && i === current
        obj.position.lerpVectors(rest, mouth, tasting)
        obj.position.y += 106 * sin(PI * tasting)
        obj.rotation.set(0.84 * tasting, -0.17 * sin(PI * tasting), 0.17 * tasting)
      }
    }
    return tray.position
  }
}

function server(root, mat) {
  const body = batch(), head = batch(), eyes = batch()
  for (const s of [-1, 1]) {
    body.put(oval, ink, 104 * s, 521, 0, 102, 511, 85)
    body.put(oval, pine, s * 103, 68, 44, 77, 64, 143)
    body.put(oval, cream, s * 103, 24, 44, 80, 24, 144)
  }
  body.put(soft, cream, 0, 1192, 0, 213, 359, 137)
  body.put(soft, cream, 0, 1422, 4, 256, 130, 142)
  body.put(oval, skin, 0, 1568, 12, 71, 113, 70)
  body.put(oval, pine, 0, 1514, 8, 123, 55, 143)
  body.put(soft, pine, 0, 1038, 65, 216, 276, 117)
  body.put(box, pine, 0, 1291, 133, 310, 317, 48)
  body.put(box, mint, 0, 1173, 161, 294, 8, 8)
  body.put(box, 0x173e36, 0, 1046, 182, 227, 118, 11)
  body.put(box, tan, -72, 1103, 194, 43, 21, 5)
  for (const s of [-1, 1]) {
    body.put(oval, pine, s * 109, 1471, 103, 26, 110, 24, -0.62, 0, -0.15 * s)
    body.put(oval, brass, s * 111, 1425, 158, 10, 10, 5)
    body.put(oval, brass, s * 100, 1085, 189, 5, 5, 3)
  }
  emblem(body.put, 0, 1330, 157, 54)
  const torso = body.mesh(root, mat, 320, 0, -620)
  head.put(soft, skin, 0, 0, 0, 116, 149, 119)
  head.put(soft, skin, 0, -55, 17, 100, 91, 100)
  head.put(oval, skin, 0, -17, 115, 14, 23, 17)
  head.put(soft, hair, 0, 50, -36, 123, 126, 125)
  for (const s of [-1, 1]) {
    head.put(oval, skin, 110 * s, -8, 1, 21, 34, 22)
    head.put(oval, hair, 103 * s, 50, 36, 19, 64, 47, 0, 0, 0.16 * s)
    head.put(oval, hair, 45 * s, 32, 108, 29, 6, 6, 0, 0.35 * s, -0.12 * s)
    head.put(oval, 0xcb7652, 67 * s, -34, 94, 16, 6, 3, 0, 0.62 * s)
    eyes.put(oval, ink, s * 45, 0, 110, 9, 12, 7)
    eyes.put(oval, paper, s * 45 - 2, 4, 116, 3, 3, 2)
  }
  for (let i = -5; i <= 5; i++) {
    head.put(oval, 0x7e3728, i * 6, -65 + i * i * 0.56, 117 - i * i * 0.15, 5, 4, 3)
    if (Math.abs(i) < 4) head.put(oval, paper, i * 6, -60 + i * i * 0.39, 117, 5, 3.6, 3)
  }
  for (let i = -3; i <= 3; i++) head.put(oval, hair, i * 29, 75 + 11 * cos(i * 3), 91 - 5 * i * i, 33, 35, 35)
  head.put(soft, pine, 0, 115, -9, 139, 94, 142)
  head.put(soft, pine, 0, 85, 103, 137, 16, 117, 0.04)
  head.put(oval, mint, 0, 207, -9, 15, 9, 15)
  emblem(head.put, 0, 136, 126, 27)
  const face = head.mesh(torso, mat, 0, 1702, 32)
  const gaze = eyes.mesh(face, mat)

  // Two-link arms: the tray stays level, while a moving wrist determines
  // the elbow bend and the sleeve follows the shoulder instead of stretching.
  const arms = [-1, 1].map((s) => {
    const sleeve = batch(), forearm = batch(), palm = batch()
    sleeve.put(soft, cream, 0, 0.47, 0, 92, 0.72, 89)
    sleeve.put(oval, mint, 0, 0.86, 0, 85, 0.128, 84)
    forearm.put(soft, skin, 0, 0.47, 0, 62, 0.66, 58)
    if (s < 0) forearm.put(oval, pine, 0, 0.833, 0, 58, 0.065, 55)
    palm.put(oval, skin, 0, 25, 0, 53, 75, 32)
    palm.put(oval, skin, -s * 46, 29, 0, 18, 47, 19, 0, 0, s * 0.53)
    for (let i = 0; i < 4; i++) palm.put(oval, skin, (i - 1.5) * 22, 88, 0, 12, 49 - i * 4, 14)
    const upper = sleeve.mesh(torso, mat), lower = forearm.mesh(torso, mat), hand = palm.mesh(torso, mat)
    const shoulder = v(s * 205, 1430, 18)
    const wrist = v(), elbow = v(), delta = v(), pole = v(), support = v()
    function aim(mesh, a, b) {
      delta.subVectors(b, a)
      mesh.position.copy(a)
      mesh.scale.y = delta.length()
      mesh.quaternion.setFromUnitVectors(up, delta.normalize())
    }
    return (time, hold, tray) => {
      const wave = s > 0 ? 1 - ease(Math.abs((time % 6.7) - 1.45) / 1.43) : 0
      wrist.set(204 * s + 53 * wave, 1108 + 392 * wave, 249 + 62 * wave)
      support.copy(tray).sub(torso.position).add(pole.set(198 * s, 23, -57))
      support.applyAxisAngle(pole.set(1, 0, 0), -torso.rotation.x)
      wrist.lerp(support, hold)
      delta.subVectors(wrist, shoulder)
      const half = delta.length() / 2
      delta.normalize()
      pole.set(s * 0.59, -1, -0.36)
      pole.addScaledVector(delta, -pole.dot(delta)).normalize()
      elbow.lerpVectors(shoulder, wrist, 0.5).addScaledVector(pole, Math.sqrt(Math.max(0, 341 ** 2 - half ** 2)))
      aim(upper, shoulder, elbow)
      aim(lower, elbow, wrist)
      hand.position.copy(wrist)
      hand.rotation.set((1 - hold) * (1.72 - wave * 1.62) + hold * 1.57, -s * 0.44 * hold, wave * sin(time * 10) * 0.47 * (1 - hold))
    }
  })
  return (time, hold, tray) => {
    torso.rotation.x = 0.071 * hold
    face.rotation.set(0.08 + 0.23 * hold + 0.036 * cos(2 * time), -0.061 + 0.075 * sin(time * 1.31), 0.043 * sin(1.8 * time))
    gaze.scale.y = 1 - 0.94 * (1 - ease(Math.abs((time % 3.51) - 2.1) / 0.116))
    for (const pose of arms) pose(time, hold, tray)
  }
}

export function counter() {
  const group = new T.Group()
  group.name = 'Coffee.Cup service'
  group.scale.setScalar(0.001)
  const material = new T.MeshPhongMaterial({ vertexColors: true, shininess: 15, specular: 0x25201c })
  const serve = server(group, material), meal = order(group, material)
  const idle = v()
  function update(time, id, delivery = 0, bites = 0, tasting = 0, styled = true) {
    if (material.vertexColors !== styled) {
      material.vertexColors = styled
      material.color.set(styled ? 0xffffff : 0xf4f2e9)
      material.needsUpdate = true
    }
    const tray = meal(id, delivery, bites, tasting)
    const hold = tray ? 1 - ease((delivery - 0.8) / 0.2) : 0
    serve(time, hold, tray || idle)
  }
  update(0, null)
  return { group, update }
}
