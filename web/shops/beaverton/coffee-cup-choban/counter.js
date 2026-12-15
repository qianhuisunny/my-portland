import * as T from 'three'

// Millimetres for the counter and character. Front is +Z, towards the customer.
const { sin, cos, PI } = Math
const pine = 0x205648,
  mint = 0x85b893,
  cream = 0xffefd3,
  ink = 0x29262c,
  brass = 0xd39b54
const skin = 0xe4a278,
  hair = 0x472d2b,
  tan = 0xba8248,
  paper = 0xfff4dc
const oval = new T.IcosahedronGeometry(1, 1),
  fleck = new T.IcosahedronGeometry(1, 0)
const soft = new T.SphereGeometry(1, 22, 14)
const box = new T.BoxGeometry(),
  disc = new T.CylinderGeometry(1, 1, 1, 30)
const v = (...args) => new T.Vector3(...args)
const up = v(0, 1, 0)
const ease = (x) => T.MathUtils.smoothstep(x, 0, 1)

// Bake each rigid assembly into a single draw, including the baked goods'
// individual poppy seeds, sesame seeds, berries and crumbs.
function batch() {
  const positions = [],
    normals = [],
    colors = []
  const m = new T.Matrix4(),
    n = new T.Matrix3(),
    p = v(),
    normal = v()
  const q = new T.Quaternion(),
    e = new T.Euler(),
    tint = new T.Color()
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

function blueberry(b, x, y, z, r) {
  b.put(soft, 0x333862, x, y, z, r, r * 0.89, r)
  b.put(oval, 0x586499, x, y + r * 0.57, z, r * 0.79, r * 0.32, r * 0.79)
  for (let i = 0; i < 5; i++) {
    const a = i * PI * 0.4
    b.put(
      fleck,
      0x202649,
      x + r * 0.21 * sin(a),
      y + r * 0.87,
      z + r * 0.21 * cos(a),
      r * 0.12,
      r * 0.14,
      r * 0.21,
      0,
      a,
    )
  }
}

function croissant(bit) {
  const b = batch()
  for (let i = -15; i <= (bit ? 7 : 15); i++) {
    const t = i / 15
    const x = 87 * t,
      z = 62 * t * t - 25,
      r = 8 + 34 * (1 - Math.abs(t) ** 1.46)
    const fold = i % 4 === 0
    const shade = fold ? 0xffc467 : i % 2 ? 0xca5f17 : 0xeb8625
    b.put(soft, shade, x, 0.82 * r, z, fold ? 10 : 13, r * 0.82, r, 0, -Math.atan(1.45 * t), -0.18 * t)
    if (fold) b.put(oval, 0xffce7e, x, r * 1.55, z, 4, 3, r * 0.31, 0, -Math.atan(1.45 * t))
    if (Math.abs(i) < 8) b.put(oval, 0x532044, x, 1.46 * r, z + 11, 10, 7, 9)
  }
  for (const i of [-3, -2, -1, 0, 1, 2, 3])
    blueberry(b, 14 * i, 69 - 2 * i * i, -15 + 5 * cos(3 * i) + i * i, 8)
  if (bit) b.put(oval, 0xffd791, 44, 25, -10, 6, 24, 31, 0, -0.59)
  for (let i = 0; i < 156; i++) {
    const t = sin(7 * i) * 0.93
    if (bit && t > 0.44) continue
    const r = 8 + 34 * (1 - Math.abs(t) ** 1.46),
      a = 0.98 * cos(i * 6.1)
    b.put(fleck, paper, 87 * t, 0.82 * r * (1 + cos(a)) + 1, 62 * t * t - 25 + r * sin(a), 1.7, 1.3, 1.8)
  }
  return b
}

function bagel(bit, spread, tomato) {
  const b = batch()
  const arc = bit ? PI * 1.49 : PI * 2
  const start = bit ? -0.245 * PI : 0
  const ring = new T.TorusGeometry(49, 30, 16, 46, arc)
  ring.rotateZ(start)
  const p = ring.attributes.position
  for (let j = 0; j < p.count; j++) {
    const x = p.getX(j),
      y = p.getY(j),
      z = p.getZ(j)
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
    const t = a + start,
      phi = 1.04 * sin(i * 5.232)
    const r = (49 + 30 * sin(phi)) * (1 + 0.024 * sin(t * 5) + 0.018 * cos(t * 3 + 1.1 * cos(phi)))
    const c = [ink, paper, 0x482923, 0xf7d98a, 0x774023][i % 5]
    b.put(
      fleck,
      c,
      r * cos(t),
      29.5 + 27.6 * cos(phi) + sin(t * 6),
      -r * sin(t),
      i % 3 ? 3 : 2,
      1.45,
      1.62,
      phi,
      t,
      i * 4,
    )
  }
  // Two fresh cross sections where the front crescent was eaten.
  if (bit)
    for (const a of [start, start + arc]) {
      const x = 49 * cos(a),
        z = -49 * sin(a)
      b.put(soft, 0xffd98e, x, 29, z, 30, 27.4, 4, 0, a)
      for (let i = 0; i < 14; i++) {
        const u = 21 * sin(i * 2.4)
        b.put(fleck, tan, x + u * cos(a), 29 + 13 * cos(i * 7.8), z - u * sin(a), 1.8, 2, 5, 0, a)
      }
    }
  if (spread) {
    const sour = new T.TorusGeometry(48, 28, 12, 48, arc)
    sour.rotateZ(start)
    b.put(sour, 0xfffdf2, 0, 53, 0, 1, 1, 0.29, -PI / 2)
    for (let i = 0; i < 62; i++) {
      const t = start + (arc * (i + 0.5)) / 62,
        r = 49 + 11 * sin(i * 0.76)
      b.put(oval, paper, r * cos(t), 58, -r * sin(t), 13, 4, 8, 0, t + 0.6)
    }
  }
  if (tomato)
    for (const a of bit ? [0, 1.38, 2.65] : [0, 1.38, 2.65, 3.88, 5.17]) {
      const x = 47 * cos(a),
        z = -47 * sin(a),
        h = spread ? 65 : 61
      b.put(disc, 0xc43120, x, h, z, 29, 6, 29)
      b.put(disc, 0xff6544, x, h + 3, z, 27, 2, 27)
      b.put(disc, 0xffbd7a, x, h + 4, z, 5, 1, 5)
      for (let j = 0; j < 3; j++) {
        const t = a + (j * 2 * PI) / 3
        b.put(oval, 0xdb3922, x + 16 * cos(t), h + 4, z - 16 * sin(t), 8, 1.1, 12, 0, t)
        for (let k = -1; k <= 1; k++) {
          const p = t + k * 0.34
          b.put(fleck, 0xffcd85, x + 15 * cos(p), h + 5, z - 15 * sin(p), 2, 0.7, 1.25, 0, p)
        }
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
    for (const [x, z] of [
      [39, 11],
      [24, 4],
      [13, 9],
      [0, 2],
      [-15, 8],
      [-27, 5],
      [-39, 11],
    ])
      wedge.lineTo(x, -z)
  } else wedge.lineTo(0, -75)
  wedge.closePath()
  const pastry = new T.ExtrudeGeometry(wedge, {
    depth: 36,
    bevelSegments: 3,
    bevelSize: 7,
    bevelThickness: 8,
  })
  b.put(pastry, (p) => (p.y > 45 ? 0xdb842f : p.y < 7 ? 0xa85924 : 0xffce89), 0, 8, 0, 1, 1, 1, -PI / 2)
  for (let i = 0; i < 154; i++) {
    const z = -51 + ((i * 17.71) % 116)
    if (bit && z > 3) continue
    const x = (75 - z) * 0.52 * sin(i * 7.189)
    b.put(fleck, i % 3 ? 0xf2ac53 : 0xb96424, x, 52, z, 4 + (i % 3), 2 + (i % 3), 5, 0, i)

    if (i % 3 === 1) b.put(fleck, paper, x, 55, z, 1.9, 1.8, 1.7)
  }
  for (const [x, z] of [
    [-45, -38],
    [10, -25],
    [30, -39],
    [-13, -7],
    [47, -48],
    [-5, 34],
    [3, 8],
    [-22, -32],
  ]) {
    if (bit && z > 3) continue
    b.put(oval, 0x622e55, x, 52, z, 12, 5, 11)
    blueberry(b, x, 55, z, 8.4)
  }
  return b
}

function emblem(put, x, y, z, size) {
  put(soft, cream, x, y, z, size, size, 3)
  for (const s of [-1, 1])
    put(oval, pine, x + s * size * 0.22, y, z + 3, size * 0.17, size * 0.62, 2, 0, 0, -0.5)
}

function server(root, mat) {
  const body = batch(),
    head = batch(),
    eyes = batch()
  const legs = [-1, 1].map((s) => {
    const leg = batch()
    leg.put(oval, ink, 104 * s, -419, 0, 102, 511, 85)
    leg.put(oval, pine, s * 103, -872, 44, 77, 64, 143)
    leg.put(oval, cream, s * 103, -916, 44, 80, 24, 144)
    return leg.mesh(root, mat, 0, 940, 0)
  })
  body.put(soft, ink, 0, 929, -26, 204, 141, 125)
  body.put(box, pine, 0, 1120, -136, 354, 38, 26)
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
  const torso = body.mesh(root, mat)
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

  let walking = false,
    stride = 0
  // Two-link arms: a moving wrist determines
  // the elbow bend and the sleeve follows the shoulder instead of stretching.
  const arms = [-1, 1].map((s) => {
    const sleeve = batch(),
      forearm = batch(),
      palm = batch()
    sleeve.put(soft, cream, 0, 0.47, 0, 92, 0.72, 89)
    sleeve.put(oval, mint, 0, 0.86, 0, 85, 0.128, 84)
    forearm.put(soft, skin, 0, 0.47, 0, 62, 0.66, 58)
    if (s < 0) forearm.put(oval, pine, 0, 0.833, 0, 58, 0.065, 55)
    palm.put(oval, skin, 0, 25, 0, 53, 75, 32)
    palm.put(oval, skin, -s * 46, 29, 0, 18, 47, 19, 0, 0, s * 0.53)
    for (let i = 0; i < 4; i++) palm.put(oval, skin, (i - 1.5) * 22, 88, 0, 12, 49 - i * 4, 14)
    const upper = sleeve.mesh(torso, mat),
      lower = forearm.mesh(torso, mat),
      hand = palm.mesh(torso, mat)
    const shoulder = v(s * 205, 1430, 18)
    const wrist = v(),
      elbow = v(),
      delta = v(),
      pole = v()
    function aim(mesh, a, b) {
      delta.subVectors(b, a)
      mesh.position.copy(a)
      mesh.scale.y = delta.length()
      mesh.quaternion.setFromUnitVectors(up, delta.normalize())
    }
    return (time, hold) => {
      const wave = walking ? 0 : s > 0 ? 1 - ease(Math.abs((time % 6.7) - 1.45) / 1.43) : 0
      wrist.set(204 * s + 53 * wave, 1108 + 392 * wave, 249 + 62 * wave)
      if (walking) wrist.set(267 * s, 921, 55 + 186 * stride * s)
      if (s > 0) wrist.lerp(pole.set(90, 1140, 485), hold)
      delta.subVectors(wrist, shoulder)
      const half = delta.length() / 2
      delta.normalize()
      pole.set(s * 0.59, -1, -0.36)
      pole.addScaledVector(delta, -pole.dot(delta)).normalize()
      elbow
        .lerpVectors(shoulder, wrist, 0.5)
        .addScaledVector(pole, Math.sqrt(Math.max(0, 341 ** 2 - half ** 2)))
      aim(upper, shoulder, elbow)
      aim(lower, elbow, wrist)
      hand.position.copy(wrist)
      hand.rotation.set(
        (1 - hold) * (1.72 - wave * 1.62) + hold * 1.57,
        -s * 0.44 * hold,
        wave * sin(time * 10) * 0.47 * (1 - hold),
      )
    }
  })
  return (time, walk, hold) => {
    walking = walk
    stride = walking ? sin(time * 7.1) : 0
    legs[0].rotation.x = -0.26 * stride
    legs[1].rotation.x = 0.26 * stride
    torso.position.y = 22 * stride * stride
    torso.rotation.x = 0.071 * hold
    face.rotation.set(
      0.08 + 0.23 * hold + 0.036 * cos(2 * time),
      -0.061 + 0.075 * sin(time * 1.31),
      0.043 * sin(1.8 * time),
    )
    gaze.scale.y = 1 - 0.94 * (1 - ease(Math.abs((time % 3.51) - 2.1) / 0.116))
    for (const pose of arms) pose(time, hold)
  }
}

export function counter(scene) {
  const mat = new T.MeshPhongMaterial({ vertexColors: true, shininess: 10 })
  function assembly() {
    const group = new T.Group()
    group.scale.setScalar(0.001)
    scene.add(group)
    return group
  }
  const barista = assembly(),
    counter = assembly()
  const pose = server(barista, mat)
  const tray = batch()
  tray.put(box, 0xa57450, 0, 5, 0, 430, 10, 247)
  tray.put(box, paper, 0, 10, 0, 418, 2, 238)
  for (const side of [-1, 1]) {
    tray.put(box, 0x704230, 0, 12, side * 123, 430, 14, 6)
    tray.put(box, 0x704230, side * 214, 12, 0, 6, 14, 247)
  }
  tray.mesh(counter, mat).receiveShadow = true
  const food = new Map()
  function present(id, x, bit, order) {
    const key = [id, bit, id === 'bagel' && order.cream, id === 'bagel' && order.tomato].join()
    if (!food.has(key)) {
      const pastry =
        id === 'bagel' ? bagel(bit, order.cream, order.tomato) : id === 'scone' ? scone(bit) : croissant(bit)
      const foodMesh = pastry.mesh(counter, mat)
      foodMesh.castShadow = true
      food.set(key, foodMesh)
    }
    const item = food.get(key)
    item.visible = true
    item.position.x = x
    return item
  }
  barista.traverse((m) => {
    if (m.isMesh) m.castShadow = true
  })
  counter.visible = false
  // The daily special stays in the case, separate from the player's own tray.
  const special = assembly()
  special.position.set(0.353, 1.063, 0.075)
  const plate = batch()
  plate.put(disc, cream, 0, 4, 0, 103, 8, 94)
  plate.mesh(special, mat)
  croissant(false).mesh(special, mat, 0, 9, 0)
  return {
    barista,
    pose,
    serve(order, delivery, taste, life) {
      counter.visible = delivery > 0
      if (!counter.visible) return
      counter.position.set(0, 1.063, -0.21 + 0.52 * ease(delivery))
      for (const item of food.values()) item.visible = false
      const items = [order.pastry, order.bagel && 'bagel'].filter(Boolean)
      for (const [i, id] of items.entries()) {
        const lifting = taste === id
        const raise = lifting ? Math.sin(PI * life) : 0
        const x = items.length === 1 ? 0 : i ? 104 : -104
        const item = present(id, x, order.tasted.includes(id) || (lifting && life > 0.5), order)
        item.position.set(x * (1 - raise * 0.56), 12 + 236 * raise, raise * 168)
        item.rotation.x = 0.45 * raise
      }
    },
  }
}
