import * as T from 'three'
import { drinks } from './menu.js'
import { plan } from './layout.js'
import { finishCoffee } from './surface.js'

const pi = Math.PI
const vec = (...xyz) => new T.Vector3(...xyz)
const up = vec(0, 1, 0)
const sat = (x) => Math.max(0, Math.min(1, x))
function smooth(x) {
  const t = sat(x)
  return t * t * (3 - 2 * t)
}

// Bake each articulated part into a single vertex-coloured mesh. These are
// fictional regulars, sharing the faceted, warm palette of the barista.
const ink = 0x30262a,
  brass = 0xefb25e,
  paper = 0xffecc7,
  navy = 0x313a48
const ball = new T.IcosahedronGeometry(1, 1),
  cube = new T.BoxGeometry().toNonIndexed()
const hoop = new T.TorusGeometry(1, 0.072, 6, 22).toNonIndexed()
const skinShape = new T.IcosahedronGeometry(1, 2)
const identity = new T.Quaternion()
const rot = (x = 0, y = 0, z = 0) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z))

export function part(material) {
  const positions = [],
    normals = [],
    colors = []
  const p = vec(),
    n = vec(),
    matrix = new T.Matrix4(),
    normalMatrix = new T.Matrix3()
  function put(geo, color, center, scale, q = identity) {
    const c = new T.Color(color)
    const a = geo.attributes.position,
      b = geo.attributes.normal
    matrix.compose(center, q, scale)
    normalMatrix.getNormalMatrix(matrix)
    for (let i = 0; i < a.count; i++) {
      p.fromBufferAttribute(a, i).applyMatrix4(matrix)
      n.fromBufferAttribute(b, i).applyNormalMatrix(normalMatrix)
      positions.push(p.x, p.y, p.z)
      normals.push(n.x, n.y, n.z)
      const value = 0.9 + 0.1 * n.y
      colors.push(value * c.r, value * c.g, value * c.b)
    }
  }
  function oval(c, x, y, z, rx, ry, rz, q, shape = ball) {
    put(shape, c, vec(x, y, z), vec(rx, ry, rz), q)
  }
  function box(c, x, y, z, w, h, d, q) {
    put(cube, c, vec(x, y, z), vec(w, h, d), q)
  }
  function link(c, a, b, width, thick = width) {
    const delta = b.clone().sub(a)
    const half = delta.length() / 2
    put(
      ball,
      c,
      a.clone().lerp(b, 0.5),
      vec(width, half + width * 0.6, thick),
      new T.Quaternion().setFromUnitVectors(up, delta.normalize()),
    )
  }
  function build(parent, x = 0, y = 0, z = 0) {
    const g = new T.BufferGeometry()
    for (const [name, array] of [
      ['position', positions],
      ['normal', normals],
      ['color', colors],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(array, 3))
    const obj = new T.Mesh(g, material)
    obj.position.set(x, y, z)
    parent.add(obj)
    return obj
  }
  return { oval, box, link, put, build }
}

function portrait(root, mat, style) {
  const { skin, hair, cut, hat, glasses } = style
  const face = part(mat)
  const { oval, link } = face
  oval(skin, 0, 0, 0, 0.108, 0.139, 0.112, undefined, skinShape)
  oval(skin, 0, -0.053, 0.014, 0.095, 0.084, 0.097, undefined, skinShape)
  oval(skin, 0, -0.014, 0.11, 0.014, 0.022, 0.018)
  oval(style.lips, 0, -0.057, 0.104, 0.022, 0.0042, 0.004)
  oval(hair, 0, 0.048, -0.022, 0.119, 0.127, 0.124, undefined, skinShape)
  for (const k of [-1, 1]) {
    oval(skin, 0.103 * k, -0.009, -0.002, 0.02, 0.032, 0.02)
    oval(hair, 0.097 * k, 0.054, 0.028, 0.021, 0.061, 0.044, rot(0, 0, 0.16 * k))
    oval(hair, 0.043 * k, 0.029, 0.105, 0.026, 0.005, 0.006, rot(0, 0.35 * k, -0.065 * k))
    oval(style.lips, 0.067 * k, -0.031, 0.087, 0.018, 0.006, 0.003, rot(0, k * 0.57, 0))
    if (glasses) {
      oval(glasses, 0.045 * k, -0.001, 0.113, 0.038, 0.034, 0.038, rot(0, 0.2 * k), hoop)
      link(glasses, vec(k * 0.081, 0.005, 0.105), vec(k * 0.109, 0.013, -0.007), 0.0034)
    } else {
      oval(brass, k * 0.109, -0.039, 0.012, 0.007, 0.011, 0.006)
    }
  }
  if (glasses) link(glasses, vec(-0.011, 0.008, 0.123), vec(0.011, 0.008, 0.123), 0.0037)
  if (cut === 'curls') {
    for (let i = 0; i < 30; i++) {
      const a = i * 2.39996,
        v = 0.12 + Math.sqrt(i / 29) * 1.34
      const r = 0.047 + 0.011 * Math.sin(i * 11)
      oval(
        hair,
        0.108 * Math.cos(a) * Math.sin(v),
        0.047 + 0.109 * Math.cos(v),
        -0.016 + 0.109 * Math.sin(a) * Math.sin(v),
        r,
        r,
        r,
      )
    }
  } else if (!hat) {
    oval(hair, -0.026, 0.105, 0.063, 0.109, 0.051, 0.059, rot(0.15, -0.06, 0.33))
    oval(hair, 0.069, 0.087, 0.071, 0.057, 0.038, 0.036, rot(0.21, 0.26, -0.35))
  }
  if (cut === 'bob' || cut === 'bun') {
    oval(hair, 0, -0.014, -0.074, 0.122, 0.153, 0.066)
    if (cut === 'bob') {
      for (const k of [-1, 1])
        oval(hair, 0.105 * k, -0.02, -0.021, 0.034, 0.127, 0.091, rot(-0.13, 0, 0.08 * k))
    } else {
      oval(hair, 0, 0.157, -0.104, 0.088, 0.089, 0.092)
      oval(brass, 0, 0.126, -0.104, 0.088, 0.014, 0.074)
    }
  }
  if (cut === 'beard') {
    oval(hair, 0, -0.101, 0.037, 0.092, 0.058, 0.083)
    for (const k of [-1, 1]) {
      link(hair, vec(k * 0.092, -0.01, 0.035), vec(k * 0.067, -0.094, 0.061), 0.029)
      oval(hair, k * 0.021, -0.046, 0.107, 0.029, 0.01, 0.009, rot(0, 0.13 * k, -0.16 * k))
    }
  }
  if (hat) {
    oval(hat, 0, 0.121, -0.022, 0.135, 0.111, 0.136)
    oval(hat, 0, 0.086, -0.001, 0.139, 0.055, 0.139)
    if (cut === 'cap') oval(hat, 0, 0.072, 0.113, 0.124, 0.015, 0.096, rot(0.053))
    else {
      const cuff = new T.CylinderGeometry(0.134, 0.137, 0.065, 42).toNonIndexed()
      face.put(cuff, hat, vec(0, 0.084, 0), vec(1, 1, 1))
      for (let i = 0; i < 40; i++) {
        const a = (2 * pi * i) / 40
        oval(hat, 0.135 * Math.cos(a), 0.084, 0.135 * Math.sin(a), 0.009, 0.034, 0.009)
      }
      face.box(paper, -0.065, 0.08, 0.131, 0.031, 0.037, 0.003, rot(0, -0.45))
    }
  }
  const head = face.build(root)
  const eyes = part(mat)
  for (const k of [-1, 1]) {
    eyes.oval(ink, k * 0.045, 0, 0.104, 0.009, 0.012, 0.006)
    eyes.oval(paper, k * 0.045 - 0.002, 0.004, 0.11, 0.0027, 0.0028, 0.0022)
  }
  const gaze = eyes.build(head)
  return { head, gaze }
}

function seated(root, mat, style, h) {
  const { coat, accent, skin, cut, activity } = style
  const body = part(mat)
  const { oval, box, link } = body
  for (const k of [-1, 1]) {
    const knee = vec(k * 0.102, 0.075, 0.38)
    const foot = vec(k * 0.111, -0.366, 0.286 + 0.065 * k)
    link(navy, vec(0.085 * k, 0.09, 0.006), knee, 0.095, 0.089)
    link(navy, knee, foot, 0.067, 0.078)
    oval(navy, knee.x, knee.y, knee.z, 0.086, 0.083, 0.084)
    oval(ink, foot.x, -0.391, foot.z + 0.047, 0.061, 0.059, 0.122)
    oval(paper, foot.x, -0.431, foot.z + 0.047, 0.064, 0.015, 0.125)
    for (let j = 0; j < 3; j++)
      box(accent, foot.x, -0.352 - 0.004 * j, foot.z + 0.046 + j * 0.022, 0.074, 0.004, 0.008)
  }
  oval(navy, 0, 0.084, -0.002, 0.197, 0.102, 0.165)
  oval(coat, 0, 0.288, 0.013, 0.193, 0.245, 0.134, rot(0.085), skinShape)
  oval(coat, 0, 0.441, 0.018, 0.212, 0.126, 0.136)
  oval(skin, 0, 0.558, 0.037, 0.066, 0.113, 0.064)
  oval(accent, 0, 0.517, 0.017, 0.122, 0.045, 0.129)
  if (cut === 'bob' || cut === 'beard') {
    oval(accent, 0, 0.541, 0.028, 0.143, 0.069, 0.144, rot(-0.076, 0, 0.1))
    oval(accent, -0.07, 0.399, 0.143, 0.056, 0.133, 0.029, rot(0.08, 0, -0.195))
    for (let i = 0; i < 3; i++)
      box(paper, -0.074, 0.33 + i * 0.023, 0.17, 0.084, 0.007, 0.007, rot(0, 0, -0.17))
  } else {
    box(accent, 0, 0.337, 0.147, 0.009, 0.332, 0.019)
    box(accent, 0.109, 0.406, 0.127, 0.072, 0.065, 0.014, rot(0, 0.38))
    for (let j = 0; j < 4; j++) oval(brass, 0, 0.434 - j * 0.063, 0.16, 0.006, 0.006, 0.005)
  }
  // Non-drinking arm rests on a page, keyboard or the table.
  const elbow = vec(-0.217, h + 0.035, 0.23),
    hand = vec(-0.119, h + (activity === 'read' ? 0.072 : 0.036), 0.413)
  link(coat, vec(-0.172, 0.453, 0.016), elbow, 0.079)
  link(coat, elbow, hand, 0.065)
  oval(skin, hand.x, hand.y, hand.z, 0.049, 0.032, 0.064)
  if (activity === 'read') {
    for (const k of [-1, 1]) {
      const x = 0.081 * k - 0.058
      const q = rot(0.08, 0, -k * 0.08)
      box(0x973e2e, x, h + 0.019, 0.509, 0.161, 0.014, 0.219, q)
      box(paper, x, h + 0.032, 0.509, 0.154, 0.016, 0.211, q)
      for (let i = 0; i < 10; i++)
        box(
          0xa78461,
          x,
          h + 0.036 + i * 0.00136,
          0.592 - i * 0.017,
          0.108 + 0.019 * Math.cos(i * 3),
          0.0017,
          0.003,
          q,
        )
    }
  } else if (activity === 'work') {
    const q = rot(0.194)
    box(0x7b8080, -0.071, h + 0.006, 0.531, 0.321, 0.01, 0.222)
    box(0x43434a, -0.071, h + 0.013, 0.547, 0.296, 0.005, 0.121)
    box(0x868580, -0.071, h + 0.116, 0.657, 0.325, 0.219, 0.014, q)
    box(0xb2dbdf, -0.071, h + 0.119, 0.648, 0.308, 0.193, 0.007, q)
    oval(paper, -0.071, h + 0.116, 0.669, 0.021, 0.021, 0.005, q)
    for (let j = 0; j < 6; j++)
      box(0x56808a, -0.103, h + 0.169 - j * 0.018, 0.651 - j * 0.0036, 0.143 - 0.021 * (j % 3), 0.004, 0.004, q)
  } else if (activity === 'journal') {
    box(0x436956, -0.076, h + 0.017, 0.533, 0.147, 0.024, 0.203, rot(0, 0.22))
    box(paper, -0.076, h + 0.033, 0.533, 0.141, 0.011, 0.195, rot(0, 0.22))
    link(brass, vec(-0.024, h + 0.046, 0.458), vec(-0.152, h + 0.042, 0.615), 0.006)
  }
  // Small cork coaster stays put when a cup is lifted.
  body.put(
    new T.CylinderGeometry(0.071, 0.071, 0.004, 24).toNonIndexed(),
    0xae7845,
    vec(0.151, h + 0.002, 0.523),
    vec(1, 1, 1),
  )
  body.build(root)
}

// Build the drinking arm as a two-link chain. Solve its elbow from the
// shoulder and handle, with a pole below & outside the body.
function drinker(root, mat, style, h, foam) {
  const profile = [
    [0, 0],
    [0.03, 0],
    [0.047, 0.015],
    [0.054, 0.046],
    [0.055, 0.077],
    [0.051, 0.078],
    [0.05, 0.067],
    [0, 0.067],
  ]
  const mug = part(mat)
  const drink = drinks[style.drink]
  mug.put(
    new T.LatheGeometry(
      profile.map((p) => new T.Vector2(...p)),
      24,
    ).toNonIndexed(),
    drink.vessel,
    vec(),
    vec(1, 1, 1),
  )
  mug.oval(
    drink.vessel,
    0.057,
    0.039,
    0,
    0.024,
    0.022,
    0.024,
    undefined,
    new T.TorusGeometry(1, 0.22, 6, 16).toNonIndexed(),
  )
  mug.oval(style.skin, 0.08, 0.037, 0.006, 0.04, 0.041, 0.039)
  for (let i = 0; i < 3; i++) mug.oval(style.skin, 0.067, 0.052 - i * 0.013, 0.032, 0.026, 0.009, 0.011)
  mug.oval(style.skin, 0.064, 0.068, 0.016, 0.028, 0.013, 0.013, rot(0, 0, 0.21))
  const cup = mug.build(root)
  const surface = new T.Mesh(
    finishCoffee(new T.CircleGeometry(0.051, 26), drink),
    new T.MeshBasicMaterial({ map: foam }),
  )
  surface.rotation.x = -pi / 2
  surface.position.y = 0.072
  cup.add(surface)
  const upper = part(mat),
    lower = part(mat)
  upper.oval(style.coat, 0, 0.49, 0, 0.084, 0.65, 0.08)
  upper.oval(style.coat, 0, 0.966, 0, 0.071, 0.245, 0.074)
  lower.oval(style.coat, 0, 0.45, 0, 0.068, 0.63, 0.068)
  lower.oval(style.accent, 0, 0.86, 0, 0.055, 0.135, 0.055)
  lower.oval(style.skin, 0, 0.946, 0, 0.036, 0.119, 0.042)
  const a = upper.build(root),
    b = lower.build(root)
  const shoulder = vec(0.177, 0.459, 0.034)
  const wrist = vec(),
    ray = vec(),
    elbow = vec(),
    pole = vec()
  const origin = vec(0.151, h + 0.004, 0.523)
  function segment(obj, from, to) {
    obj.position.copy(from)
    ray.subVectors(to, from)
    obj.scale.y = ray.length()
    obj.quaternion.setFromUnitVectors(up, ray.normalize())
  }
  return (head, lift, tilt) => {
    const angle = -0.56 * tilt
    cup.rotation.x = angle
    cup.position.set(0, -0.06, 0.111).applyQuaternion(head.quaternion).add(head.position)
    // Bring the near lip, not the centre of the mug, to the lips.
    cup.position.sub(ray.set(0, 0.078, -0.052).applyQuaternion(cup.quaternion))
    cup.position.lerp(origin, 1 - lift)
    cup.position.y += 0.066 * Math.sin(lift * pi)
    wrist.set(0.084, 0.037, -0.014).applyQuaternion(cup.quaternion).add(cup.position)
    ray.subVectors(wrist, shoulder)
    const length = ray.length()
    ray.normalize()
    pole.set(0.3, -1, -0.15)
    pole.addScaledVector(ray, -ray.dot(pole)).normalize()
    elbow
      .copy(shoulder)
      .lerp(wrist, 0.5)
      .addScaledVector(pole, Math.sqrt(Math.max(0, 0.268 ** 2 - length ** 2 / 4)))
    segment(a, shoulder, elbow)
    segment(b, elbow, wrist)
  }
}

const outfits = [
  {
    coat: 0x465f57,
    accent: 0xd3ac78,
    skin: 0xe7ad88,
    lips: 0xaa5c4c,
    hair: 0x472723,
    cut: 'beard',
    hat: 0xa64632,
    glasses: ink,
    activity: 'read',
    drink: 0,
  },
  {
    coat: 0x974941,
    accent: 0xefae5d,
    skin: 0xab6745,
    lips: 0x863833,
    hair: 0x271d21,
    cut: 'curls',
    activity: 'chat',
    drink: 3,
  },
  {
    coat: 0x436074,
    accent: 0xe6cdc0,
    skin: 0xf0b58d,
    lips: 0xb25c4c,
    hair: 0x8c4825,
    cut: 'bob',
    activity: 'chat',
    drink: 4,
  },
  {
    coat: 0xe5a635,
    accent: 0x3a443b,
    skin: 0xd19362,
    lips: 0x9c4b35,
    hair: 0x272023,
    cut: 'cap',
    hat: 0x374e49,
    activity: 'journal',
    drink: 2,
  },
  {
    coat: 0x6e4641,
    accent: 0xd79671,
    skin: 0xe5b598,
    lips: 0xb65c4f,
    hair: 0x302525,
    cut: 'bun',
    glasses: brass,
    activity: 'work',
    drink: 0,
  },
  {
    coat: 0x506c85,
    accent: 0xede0cf,
    skin: 0x8d5538,
    lips: 0x6d3526,
    hair: 0x353036,
    cut: 'curls',
    glasses: ink,
    activity: 'read',
    drink: 6,
  },
]
export function customers(parent, foam) {
  const group = new T.Group()
  group.name = 'Watson regulars'
  parent.add(group)
  const mat = new T.MeshLambertMaterial({ vertexColors: true })
  const animate = plan.guests.map(({ x, d, seat, table, yaw, phase }, i) => {
    const style = outfits[i]
    const root = new T.Group()
    root.position.set(x, seat, -d)
    root.rotation.y = (yaw * pi) / 180
    group.add(root)
    seated(root, mat, style, table - seat)
    const { head, gaze } = portrait(root, mat, style)
    const reach = drinker(root, mat, style, table - seat, foam)
    const chat = style.activity === 'chat'
    return (time) => {
      const t = time + phase
      const sip = t % (12.7 + i * 1.17)
      const lift = smooth(sip / 1.16) * (1 - smooth((sip - 2.09) / 1.29))
      const tilt = smooth((sip - 0.94) / 0.54) * (1 - smooth((sip - 1.86) / 0.4))
      const breathing = Math.sin(t * 1.53)
      const turn = chat ? 0.15 * Math.sin(t * 1.24) : 0.17 * Math.sin(t * 0.56)
      const nod = chat ? 0.047 * Math.cos(3.7 * t) : 0.028 * Math.cos(1.7 * t)
      head.position.set(
        0,
        0.707 + 0.02 * Math.sin(i * 4) + 0.005 * breathing - 0.012 * lift,
        0.067 + 0.021 * lift,
      )
      head.rotation.set(
        ((chat ? 0.042 : 0.35) + nod) * (1 - lift) - 0.095 * tilt,
        turn * (1 - lift),
        0.024 * breathing,
      )
      gaze.scale.y = 1 - 0.94 * Math.max(smooth(1 - Math.abs((t % 4.17) - 2.4) / 0.113), tilt)
      reach(head, lift, tilt)
    }
  })
  return {
    group,
    animate(time) {
      if (group.visible) for (const move of animate) move(time)
    },
  }
}
