import * as T from 'three'

// Figures face local +Z. Each block of the crowd shares a handful of draws,
// while a small, off-scene hierarchy poses its individual joints.
const pi = Math.PI
const { sin, cos } = Math
const ink = 0x2d2330, brass = 0xeaae55, linen = 0xffedcf, berry = 0xaa303b, denim = 0x313548
const skin = [0xeaae84, 0xb67048, 0xf6c498, 0x955733, 0xdb976d, 0xf3b992]
const hair = [0x36222a, 0x622f25, 0x252330, 0xa65e36, 0x392823, 0x524149, 0x32262e]
const jackets = [0x23655b, 0xb74532, 0x4d708b, 0xecad42, 0x75627c, 0xb86952, 0x2e4358, 0xd4c2aa, 0x7f913d]
const trims = [0xeab667, 0xf0e5c9, 0x81334e, 0x293532, 0x923728]
const v = (...args) => new T.Vector3(...args)
const up = v(0, 1, 0)
function smooth(x) {
  const t = Math.max(0, Math.min(1, x))
  return t * t * (3 - 2 * t)
}

function pivot(parent, x = 0, y = 0, z = 0) {
  const node = new T.Object3D()
  node.position.set(x, y, z)
  parent.add(node)
  return node
}

function crowd(parent, name, shapes, material) {
  const rig = new T.Group()
  const group = new T.Group()
  group.name = name
  parent.add(group)
  const batches = new Map()
  const delta = v()
  function add(shape, node, color) {
    if (!batches.has(shape)) batches.set(shape, [])
    batches.get(shape).push({ node, color })
    return node
  }
  function shape(geometry) {
    return (parent, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) => {
      const node = pivot(parent, x, y, z)
      node.scale.set(w, h, d)
      node.rotation.set(rx, ry, rz)
      return add(geometry, node, color)
    }
  }
  const ball = shape(shapes.ball)
  const box = shape(shapes.box)
  const ring = shape(shapes.ring)
  function link(parent, color, a, b, r, stretch = 0.5) {
    const node = add(shapes.ball, pivot(parent), color)
    const pose = (from, to) => {
      delta.subVectors(to, from)
      node.position.lerpVectors(from, to, 0.5)
      node.scale.set(r, delta.length() / 2 + r * stretch, r)
      node.quaternion.setFromUnitVectors(up, delta.normalize())
    }
    pose(a, b)
    return pose
  }
  function compile() {
    const draws = []
    for (const [geometry, parts] of batches) {
      const mesh = new T.InstancedMesh(geometry, material, parts.length)
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      const tint = new T.Color()
      parts.forEach(({ color }, i) => mesh.setColorAt(i, tint.set(color)))
      group.add(mesh)
      draws.push({ mesh, parts, colors: mesh.instanceColor.array.slice() })
    }
    let warm = true
    return (styled) => {
      rig.updateMatrixWorld()
      for (const { mesh, parts, colors } of draws) {
        for (let i = 0; i < parts.length; i++) {
          mesh.setMatrixAt(i, parts[i].node.matrixWorld)
        }
        mesh.instanceMatrix.needsUpdate = true
        if (!mesh.boundingSphere) {
          mesh.computeBoundingSphere()
          mesh.boundingSphere.radius += 2.5 // allow the first guest to walk through the door
        }
        if (warm !== styled) {
          if (styled) mesh.instanceColor.array.set(colors)
          else mesh.instanceColor.array.fill(0.91)
          mesh.instanceColor.needsUpdate = true
        }
      }
      warm = styled
    }
  }
  return { rig, group, ball, box, ring, link, compile }
}

function outfit(i) {
  return {
    face: skin[i % skin.length],
    cut: i % 7,
    hair: hair[(i * 3 + 2) % hair.length],
    coat: jackets[(i * 5 + 1) % jackets.length],
    accent: trims[i % trims.length],
    glasses: i % 4 === 2,
  }
}

function portrait({ ball, box, ring, link }, parent, look, y, boss = false) {
  const { face, hair, cut, glasses, accent } = look
  const head = pivot(parent, 0, y, 0.046)
  const eyes = pivot(head)
  const lips = ball(head, 0x8e4536, 0, -0.055, 0.107, 0.023, 0.005, 0.006)
  if (boss) head.scale.set(1.16, 1.06, 1.06)
  ball(head, face, 0, 0, 0, 0.113, 0.14, 0.115)
  ball(head, face, 0, -0.05, 0.016, 0.1, 0.081, 0.099)
  ball(head, face, 0, -0.015, 0.108, 0.014, 0.022, 0.02)
  ball(head, hair, 0, 0.043, -0.031, 0.124, 0.13, 0.124)
  for (const s of [-1, 1]) {
    ball(head, face, s * 0.108, -0.01, 0, 0.019, 0.032, 0.019)
    ball(head, hair, s * 0.1, 0.054, 0.025, 0.022, 0.061, 0.044, 0, 0, 0.17 * s)
    ball(eyes, ink, s * 0.044, 0, 0.104, 0.009, 0.013, 0.008)
    ball(eyes, linen, s * 0.044 - 0.002, 0.004, 0.111, 0.0026, 0.0026, 0.0026)
    ball(head, hair, s * 0.044, 0.031, 0.105, 0.029, 0.006, 0.006, 0, s * 0.34, (boss ? 0.21 : -0.08) * s)
    if (boss || cut === 1 || cut === 4) ball(head, brass, 0.113 * s, -0.041, 0.014, 0.008, 0.012, 0.008)
    if (glasses) {
      const frame = boss ? brass : ink
      ring(head, frame, s * 0.044, -0.003, 0.116, 0.037, 0.032, 0.036, 0, s * 0.24)
      link(head, frame, v(s * 0.078, 0.002, 0.105), v(s * 0.115, 0.011, -0.013), 0.004)
    }
    if (boss) {
      ball(head, 0xd37b62, s * 0.065, -0.038, 0.091, 0.021, 0.009, 0.004, 0, 0.62 * s)
      ball(head, 0x786364, s * 0.092, 0.081, 0.059, 0.009, 0.044, 0.014, 0, 0, 0.47 * s)
    }
  }
  if (glasses) box(head, boss ? brass : ink, 0, 0, 0.125, 0.02, 0.005, 0.005)
  if (cut === 2 || cut === 5) {
    ball(head, accent, 0, 0.122, -0.012, 0.139, 0.102, 0.146)
    ball(head, accent, 0, 0.091, 0, 0.143, 0.042, 0.15)
    if (cut === 2) ball(head, accent, 0, 0.079, 0.127, 0.12, 0.013, 0.079, 0.1)
    else ball(head, linen, 0, 0.227, -0.008, 0.04, 0.041, 0.04)
    box(head, linen, 0, 0.091, 0.15, 0.036, 0.024, 0.005)
  } else if (cut === 3) {
    for (let k = 0; k < 15; k++) {
      const a = k * 2.4, r = 0.112 * Math.sqrt(k / 14)
      ball(head, hair, r * cos(a), 0.158 - 0.007 * k, r * sin(a) - 0.015, 0.055, 0.054, 0.055)
    }
  } else {
    ball(head, hair, -0.033, 0.108, 0.064, 0.103, 0.046, 0.062, 0.12, 0, 0.32)
    ball(head, hair, 0.068, 0.093, 0.065, 0.063, 0.038, 0.042, 0.18, 0, -0.51)
    if (cut === 4) {
      ball(head, hair, 0, 0.157, -0.107, 0.093, 0.083, 0.087)
      ball(head, berry, 0, 0.126, -0.09, 0.091, 0.019, 0.086)
      link(head, brass, v(-0.125, 0.111, -0.087), v(0.107, 0.207, -0.089), 0.007)
    }
    if (cut === 1) {
      ball(head, hair, 0, -0.06, -0.097, 0.125, 0.175, 0.084)
      for (const s of [-1, 1]) ball(head, hair, 0.108 * s, -0.047, 0, 0.039, 0.14, 0.076)
    }
    if (cut === 6) {
      ball(head, hair, 0, -0.106, 0.038, 0.094, 0.061, 0.083)
      for (const s of [-1, 1]) ball(head, hair, 0.075 * s, -0.058, 0.059, 0.034, 0.063, 0.039, 0, 0, -s * 0.32)
    }
  }
  return (t, turn, nod, talking = 0) => {
    head.rotation.set(nod, turn, 0.022 * sin(t * 1.6))
    head.position.y = y + 0.005 * sin(t * 2.1)
    eyes.scale.y = 1 - 0.93 * smooth(1 - Math.abs((t % 4.47) - 2.1) / 0.125)
    lips.scale.y = 0.005 + talking * 0.009 * Math.abs(sin(t * 9))
  }
}

// Bodies use metre-scale pivots at the floor or chair centre. A seated
// figure's shins stay under the tabletop while their forearm lifts a bite.
function body({ ball, box, link }, parent, look, seated, boss = false) {
  const { coat, accent, face } = look
  const hip = seated ? 0.52 : 0.87
  const width = boss ? 0.248 : 0.195
  const shoulder = hip + 0.39
  const legs = []
  for (const s of [-1, 1]) {
    const leg = pivot(parent, s * 0.106, hip, 0)
    legs.push(leg)
    const knee = seated ? v(0, -0.014, 0.36) : v(0, -0.408, 0.029)
    const ankle = v(0, 0.09 - hip, seated ? 0.29 + s * 0.034 : 0)
    link(leg, denim, v(), knee, boss ? 0.103 : 0.092)
    link(leg, denim, knee, ankle, 0.079)
    ball(leg, ink, 0, 0.071 - hip, ankle.z + 0.048, 0.067, 0.066, 0.128)
    ball(leg, boss ? ink : linen, 0, 0.024 - hip, ankle.z + 0.048, 0.068, 0.024, 0.129)
  }
  ball(parent, denim, 0, hip, 0, width, 0.099, 0.143)
  ball(parent, coat, 0, hip + 0.174, 0, width, 0.267, boss ? 0.193 : 0.14)
  ball(parent, coat, 0, shoulder, 0.013, width + 0.016, 0.123, 0.143)
  ball(parent, face, 0, shoulder + 0.116, 0.029, 0.071, 0.11, 0.07)
  ball(parent, accent, 0, shoulder + 0.072, 0.021, 0.116, 0.044, 0.125)
  if (!boss) {
    if (look.cut % 2) {
      ball(parent, accent, 0, shoulder + 0.092, 0.03, 0.143, 0.067, 0.141)
      ball(parent, accent, -0.063, shoulder - 0.056, 0.15, 0.047, 0.142, 0.032, 0, 0, -0.27)
    } else {
      box(parent, accent, 0, hip + 0.25, 0.144, 0.011, 0.377, 0.016)
      box(parent, accent, 0.104, shoulder - 0.043, 0.136, 0.066, 0.054, 0.009, 0, 0.38)
      for (let j = 0; j < 4; j++) ball(parent, brass, 0, shoulder - 0.071 * j, 0.156, 0.007, 0.007, 0.006)
    }
  }
  return legs
}

function diner(batch, index, x, z, direction) {
  const { rig, link, ball } = batch
  const person = pivot(rig, x, 0, z)
  person.rotation.y = direction
  const look = outfit(index)
  body(batch, person, look, true)
  const face = portrait(batch, person, look, 1.148 + 0.029 * sin(index * 3.52))
  const rest = v(-0.13, 0.79, 0.383)
  const elbow = v(-0.222, 0.818, 0.201)
  link(person, look.coat, v(-0.164, 0.915, 0.021), elbow, 0.081)
  link(person, look.coat, elbow, rest, 0.064)
  ball(person, look.face, rest.x, rest.y, rest.z, 0.049, 0.036, 0.063)
  const shoulder = v(0.171, 0.909, 0.025), joint = v(0.23, 0.81, 0.172), wrist = v(0.166, 0.906, 0.347)
  const upper = link(person, look.coat, shoulder, joint, 0.081)
  const forearm = link(person, look.coat, joint, wrist, 0.063)
  const hand = ball(person, look.face, wrist.x, wrist.y, wrist.z, 0.044, 0.041, 0.056)
  const tip = v(0.069, 0.83, 0.48), end = v()
  const sticks = [-1, 1].map(() => link(person, linen, wrist, tip, 0.005))
  const bite = ball(person, index % 2 ? 0xc75d2b : 0xffdeb2, tip.x, tip.y, tip.z, 0.017, 0.015, 0.021)
  return (time) => {
    const t = time + index * 3.727
    const phase = t % (6.7 + (index % 5) * 0.813)
    const lift = smooth(phase / 1.18) * (1 - smooth((phase - 1.49) / 1.07))
    const speak = 1 - smooth(Math.abs(phase - 4.5) / 1.6)
    face(t, (0.23 * sin(t * 1.13) + 0.07) * (1 - lift), 0.21 - 0.116 * lift - 0.125 * speak + 0.044 * sin(t * 3), speak)
    joint.y = 0.813 + 0.034 * lift
    wrist.set(0.166 - 0.033 * lift, 0.893 + 0.142 * lift + 0.016 * sin(t * 3), 0.356 - 0.088 * lift)
    tip.set(0.07 - 0.067 * lift, 0.829 + 0.246 * lift, 0.486 - 0.319 * lift)
    upper(shoulder, joint)
    forearm(joint, wrist)
    hand.position.copy(wrist)
    bite.position.copy(tip)
    bite.scale.setScalar(0.018 * (0.01 + smooth((phase - 2.05) / 0.55) + 1 - smooth((phase - 1.2) / 0.2)))
    for (let j = 0; j < 2; j++) {
      end.copy(wrist).lerp(tip, -0.48)
      end.x += (j - 0.5) * 0.026
      sticks[j](end, tip)
    }
  }
}

function hostess(batch) {
  const { rig, ball, box, link } = batch
  const host = pivot(rig, -0.94, 0, -2.99)
  const look = { face: 0xe9aa81, hair: 0x30272c, coat: 0x282638, accent: berry, cut: 4, glasses: true }
  body(batch, host, look, false, true)
  const face = portrait(batch, host, look, 1.506, true)
  // Waist tie, apron bib, stitched pocket and a pencil in a brass clip.
  ball(host, berry, 0, 0.914, 0.072, 0.259, 0.366, 0.174)
  ball(host, 0x802039, 0, 1.029, 0.03, 0.271, 0.046, 0.221)
  box(host, berry, 0, 1.171, 0.173, 0.301, 0.215, 0.051)
  box(host, 0x7e2331, 0.04, 0.869, 0.24, 0.202, 0.117, 0.016)
  box(host, brass, 0.04, 0.922, 0.25, 0.204, 0.008, 0.005)
  for (const s of [-1, 1]) {
    link(host, berry, v(s * 0.088, 1.36, 0.04), v(s * 0.118, 1.261, 0.17), 0.025)
    ball(host, brass, s * 0.118, 1.241, 0.199, 0.009, 0.009, 0.008)
  }
  const book = pivot(host, -0.175, 1.103, 0.302)
  book.rotation.set(0.58, -0.144, 0.115)
  box(book, 0x473132, 0, 0, 0, 0.205, 0.266, 0.019)
  box(book, linen, 0, 0, -0.013, 0.183, 0.242, 0.009)
  box(book, brass, 0, 0.115, 0, 0.104, 0.042, 0.038)
  box(book, 0xf6a941, 0.085, 0.061, 0.014, 0.011, 0.155, 0.012)
  for (let j = 0; j < 8; j++) box(book, ink, -0.007, 0.068 - j * 0.022, -0.019, 0.143, 0.003, 0.002)
  link(host, ink, v(-0.19, 1.26, 0.011), v(-0.293, 1.036, 0.093), 0.085)
  link(host, look.face, v(-0.293, 1.036, 0.093), v(-0.251, 1.058, 0.294), 0.056)
  ball(host, look.face, -0.25, 1.071, 0.316, 0.052, 0.054, 0.038)
  link(host, ink, v(0.204, 1.245, 0.029), v(0.275, 1.055, 0.115), 0.091)
  const arm = pivot(host, 0.275, 1.055, 0.115)
  link(arm, look.face, v(), v(0, 0.213, 0), 0.054)
  ball(arm, brass, 0, 0.189, 0, 0.055, 0.016, 0.047)
  ball(arm, look.face, 0, 0.25, 0, 0.054, 0.073, 0.033)
  ball(arm, look.face, -0.049, 0.256, 0, 0.016, 0.038, 0.02, 0, 0, 0.5)
  for (let j = 0; j < 4; j++) ball(arm, look.face, (j - 1.5) * 0.021, 0.32, 0, 0.012, 0.047 - 0.004 * j, 0.014)
  return (time, progress, seated) => {
    const call = smooth(1 - Math.abs((time % 5.15) - 2.52) / 1.31)
    const beckon = Math.max(call, sin(progress * pi))
    host.position.x = -0.94 - 0.081 * progress
    host.rotation.y = 0.31 + 0.31 * progress
    face(time, -0.21 + 0.224 * beckon + (seated ? 0.5 : 0), 0.42 - 0.461 * beckon, beckon)
    arm.rotation.set(1.86 - beckon * 1.53, -0.14, 0.31 - beckon * (0.52 + 0.39 * sin(time * 9)))
  }
}

export const queuePositions = [[1, 0.95], [1.72, 1.07], [2.38, 0.89], [3.06, 1.04], [3.76, 0.95]]

function waiting(batch, [x, z], index) {
  const { rig, link, ball, box } = batch
  const root = pivot(rig, x, 0, z)
  const look = outfit(index + 18)
  const height = 0.95 + 0.038 * (index % 4)
  const legs = body(batch, root, look, false)
  const face = portrait(batch, root, look, 1.508)
  const phone = index === 1 || index === 4
  for (const s of [-1, 1]) {
    const elbow = v(s * 0.21, 1.047, 0.028)
    const hand = phone ? v(s * 0.049, 1.174, 0.225) : v(s * 0.133, 0.928, 0.141)
    link(root, look.coat, v(s * 0.172, 1.244, 0.014), elbow, 0.081)
    link(root, look.coat, elbow, hand, 0.069)
    ball(root, look.face, hand.x, hand.y, hand.z, 0.039, 0.05, 0.046)
  }
  if (phone) {
    box(root, ink, 0, 1.213, 0.227, 0.084, 0.156, 0.012, 0.63)
    box(root, 0xc5e6eb, 0, 1.219, 0.22, 0.071, 0.135, 0.006, 0.63)
  }
  if (index % 2 === 0) {
    ball(root, look.accent, 0, 1.088, -0.163, 0.186, 0.231, 0.104)
    ball(root, look.coat, 0, 1.007, -0.234, 0.141, 0.112, 0.046)
    for (const s of [-1, 1]) link(root, look.accent, v(0.134 * s, 1.342, -0.057), v(0.145 * s, 1.067, 0.094), 0.031)
  }
  const [tx, tz] = index ? queuePositions[index - 1] : [0.02, -1.74]
  return (time, progress) => {
    const step = smooth((progress - index * 0.082) / (index ? 0.52 : 1))
    const walk = sin(step * pi)
    const t = time + 1.37 * index
    const dx = index ? step : smooth(step * 2.53)
    const dz = index ? step : smooth((step - 0.22) / 0.78)
    const streetY = index ? -0.095 : -0.095 * (1 - smooth((dz - 0.24) / 0.16))
    const bounce = 0.019 * Math.abs(sin(step * pi * 4)) * walk
    root.position.set(x + (tx - x) * dx, streetY + bounce, z + (tz - z) * dz)
    root.rotation.y = index ? -1.72 + 0.17 * sin(t) : -2.31 - dx * 0.83
    // The doorway hides the leading guest before the next party is called.
    root.scale.setScalar(!index && step > 0.98 ? 0 : height)
    legs[0].rotation.x = 0.296 * sin(step * pi * (index ? 3 : 9)) * walk
    legs[1].rotation.x = -legs[0].rotation.x
    face(t, 0.28 * cos(t * 0.88), phone ? 0.521 : 0.066 * sin(t * 1.8), index === 3 ? 0.6 : 0)
  }
}

export function createPeople() {
  const group = new T.Group()
  const shapes = {
    ball: new T.IcosahedronGeometry(1, 1),
    box: new T.BoxGeometry(),
    ring: new T.TorusGeometry(1, 0.093, 5, 17),
  }
  const material = new T.MeshLambertMaterial()
  const inside = crowd(group, 'Pocha diners and host', shapes, material)
  const outside = crowd(group, 'Pocha queue', shapes, material)
  const guests = []
  for (const depth of [4.25, 6.45, 8.65]) {
    for (const table of [-1.98, 1.98]) {
      for (const side of [-1, 1]) {
        for (const seat of [-1, 1]) {
          if (depth === 4.25 && table < 0 && side < 0 && seat > 0) continue
          guests.push(diner(inside, guests.length, table + seat * 0.37, -depth - side * 0.74, side > 0 ? 0 : pi))
        }
      }
    }
  }
  const greet = hostess(inside)
  const line = queuePositions.map((point, i) => waiting(outside, point, i))
  const diningRoom = inside.compile(), street = outside.compile()
  const queue = outside.group
  queue.positions = queuePositions
  let calledAt = null
  function update(time, admitted, seated, styled = true) {
    if (!admitted) calledAt = null
    else if (calledAt === null) calledAt = time
    const progress = calledAt === null ? 0 : T.MathUtils.clamp((time - calledAt) / 2.32, 0, 1)
    for (const guest of guests) guest(time)
    greet(time, progress, seated)
    for (const person of line) person(time, progress)
    diningRoom(styled)
    street(styled)
  }
  update(0, false, false)
  return { group, queue, update }
}
