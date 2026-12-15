import * as T from 'three'
import { iron } from '../city/kit.js'
import { contacts, flush, instances } from './dynamic.js'
import { walkers } from './footfall.js'

const coats = [
  0x354553, 0xd49b3b, 0x5b4241, 0x42726c, 0x914449, 0x2f3938, 0x50643e, 0xa26b48, 0x37343b, 0x405579,
  0xbdb0a1, 0x893a33, 0x715379, 0x315f77, 0x425842,
]
const hair = [0x261e1c, 0x644531, 0x211d20, 0xb88d58, 0x503023, 0x988f83, 0x342925]
const jeans = [0x323d49, 0x313035, 0x514338, 0x25354a, 0x465776, 0x483d41, 0x2b323a, 0x7e6c55]
const skin = [0xc78b60, 0xeac198, 0xaa7256, 0xd6a180, 0x86563c, 0xe2aa8c, 0xbb805d, 0x815038, 0xe9b592]
const linen = 0xf3e8d3,
  shoe = 0x2b292b,
  trim = 0x252526
const PI = Math.PI
const up = new T.Vector3(0, 1, 0)
const umbrella = new T.LatheGeometry(
  [
    [0, 0.223],
    [0.173, 0.19],
    [0.441, 0.099],
    [0.566, -0.009],
    [0.574, -0.049],
  ].map((p) => new T.Vector2(...p)),
  10,
)

// Articulated locals sit at the same patio tables as the static kit.
// Distances, not the wall clock, drive heel strike, swing and planted feet.
export function streetPeople(root, height, open, terrain, occupied) {
  const field = walkers()
  const cloth = new T.MeshLambertMaterial({ flatShading: true, side: T.DoubleSide })
  const ball = instances(root, new T.IcosahedronGeometry(0.5, 1), cloth, 1580)
  const limb = instances(root, new T.CylinderGeometry(0.46, 0.5, 1, 7), cloth, 2030)
  const cube = instances(root, new T.BoxGeometry(), cloth, 1024)
  const parasol = instances(root, umbrella, cloth, 8)
  const contact = contacts(root, 100, 0.67)
  const list = [ball, limb, cube, parasol, contact]
  const scale = new T.Vector3(),
    point = new T.Vector3(),
    axis = new T.Vector3()
  const m = new T.Matrix4(),
    q = new T.Quaternion(),
    color = new T.Color()
  const euler = new T.Euler()
  let active = false
  return (time, dt, cx, cz, inView) => {
    const show = cx > -314 && cx < -73 && cz > -73 && cz < 207
    if (!active && !show) return false
    active = show
    for (const mesh of list) mesh.count = 0
    const group = show ? field(time, dt, cx, cz, open, terrain.height, occupied) : []
    for (const actor of group) {
      const { x, z, yaw, u, v, style, seat, id, pace, metres } = actor
      const distance = Math.hypot(cx - x, cz - z)
      if (distance < 0.52 || !inView(x, z, 1.85) || occupied(x, z)) continue
      const near = distance < 24,
        detail = distance < 12,
        far = distance > 43
      const size = seat ? 1 : 0.938 + ((id * 71) % 39) / 295
      const origin = height(x, z)
      const coat = coats[(id * 23 + 7) % coats.length],
        pants = jeans[(id * 11 + 5) % jeans.length]
      const head = skin[(id * 7 + 1) % skin.length],
        haircut = hair[(id * 5 + 2) % hair.length]
      const rhythm = time * (1.48 + (id % 5) * 0.22) + id * 9.7
      const step = metres / (1.373 * size) + id * 0.392
      const idle = (1 - pace) * Math.sin(rhythm)
      const bounce = 0.019 * pace * Math.cos(step * 4 * PI)
      const hip = seat ? 0.524 : 0.936 - bounce + idle * 0.005
      const shoulder = hip + 0.461,
        face = hip + 0.661
      const lean = (seat ? 0.111 : 0.031 + 0.014 * pace) + (style === 'phone' ? 0.037 + 0.011 * idle : 0)
      const glance = 0.167 * Math.sin(0.571 * rhythm) + (style === 'talk' ? 0.069 : 0)
      const offset = 0.017 * idle
      function at(t, h, s) {
        point.set(x + size * (t * u - s * v), origin + h * size, z + size * (t * v + s * u))
      }
      function put(mesh, c, w, h, d) {
        mesh.setMatrixAt(mesh.count, m.compose(point, q, scale.set(w * size, h * size, d * size)))
        mesh.setColorAt(mesh.count++, color.set(c))
      }
      function solid(mesh, c, t, y, s, w, h, d, a = 0, tilt = 0) {
        at(t, y, s)
        q.setFromEuler(euler.set(0, -yaw - a, tilt, 'YXZ'))
        put(mesh, c, w, h, d)
      }
      const oval = (...args) => solid(ball, ...args)
      const box = (...args) => solid(cube, ...args)
      function bone(c, x1, h1, s1, x2, h2, s2, d) {
        at((x1 + x2) * 0.5, (h1 + h2) * 0.5, (s1 + s2) * 0.5)
        axis.set((x2 - x1) * u - (s2 - s1) * v, h2 - h1, (x2 - x1) * v + (s2 - s1) * u)
        const length = axis.length()
        q.setFromUnitVectors(up, axis.normalize())
        put(limb, c, d, length + 0.012, d)
      }
      at(0, 0.014, 0)
      q.setFromAxisAngle(up, -yaw)
      contact.setMatrixAt(contact.count++, m.compose(point, q, scale.set(0.992, 1, 0.846)))
      const winter = style === 'coat' || style === 'umbrella' || style === 'phone'
      solid(limb, coat, lean * 0.5, hip + 0.195, offset, 0.328, winter ? 0.65 : 0.532, 0.461)
      oval(coat, lean, shoulder - 0.028, offset, 0.309, 0.211, 0.501)
      if (near) {
        bone(head, lean, shoulder, offset, lean + 0.022, face - 0.047, offset, 0.128)
        oval(id % 3 ? coat : 0x8d503f, lean - 0.057, shoulder + 0.013, offset, 0.328, 0.104, 0.401)
        box(trim, lean + 0.156, hip + 0.215, offset, 0.015, 0.41, 0.013)
        if (id % 4 === 1) {
          const wool = coats[(id + 4) % coats.length]
          oval(wool, lean + 0.031, shoulder + 0.041, offset, 0.316, 0.129, 0.413)
          box(wool, lean + 0.163, shoulder - 0.104, offset + 0.089, 0.053, 0.342, 0.109, 0, 0.024)
        }
      }
      oval(head, lean + 0.034, face, offset, 0.221, 0.279, 0.214, glance)
      oval(haircut, lean - 0.012, face + 0.064, offset, 0.256, 0.208, 0.253, glance)
      if (id % 4 === 0 || id % 9 === 2) {
        oval(haircut, lean - 0.076, face - 0.034, offset, 0.173, 0.307, 0.246)
        if (id % 4 === 0) oval(haircut, lean - 0.111, face + 0.124, offset, 0.139, 0.131, 0.131)
      }
      if (id % 5 === 1 || id % 7 === 3) {
        const cap = id % 5 === 1 ? coats[(id + 6) % coats.length] : 0x303c47
        oval(cap, lean + 0.017, face + 0.103, offset, 0.269, 0.193, 0.276)
        if (near) solid(limb, cap, lean + 0.021, face + 0.077, offset, 0.273, 0.058, 0.268)
        if (id % 7 === 3) oval(cap, lean + 0.16, face + 0.081, offset, 0.175, 0.024, 0.195, glance)
      }
      if (detail) {
        const nose = lean + 0.034 + 0.103 * Math.cos(glance)
        oval(head, nose, face - 0.015, offset + 0.113 * Math.sin(glance), 0.054, 0.05, 0.046, glance)
        const glasses = id % 3 === 1
        for (const s of [-1, 1]) {
          oval(
            haircut,
            nose - 0.002 - s * 0.044 * Math.sin(glance),
            face + 0.016,
            offset + 0.112 * Math.sin(glance) + s * 0.045,
            glasses ? 0.021 : 0.012,
            glasses ? 0.039 : 0.014,
            glasses ? 0.078 : 0.018,
            glance,
          )
          oval(head, lean + 0.007, face - 0.012, s * 0.105 + offset, 0.049, 0.064, 0.035)
        }
        if (distance < 7) {
          const lip = id % 6 === 1 ? 0x51352a : 0x914f43
          const speech = style === 'talk' ? 0.005 * (1 + Math.sin(rhythm * 4)) : 0
          oval(
            lip,
            nose - 0.002,
            face - 0.054,
            offset + 0.103 * Math.sin(glance),
            0.018,
            0.009 + speech,
            0.046,
            glance,
          )
          if (!glasses)
            for (const s of [-1, 1]) {
              oval(
                haircut,
                nose - 0.009 - s * 0.044 * Math.sin(glance),
                face + 0.036,
                offset + 0.11 * Math.sin(glance) + s * 0.044,
                0.01,
                0.007,
                0.03,
                glance,
              )
            }
        }
        if (glasses)
          box(trim, nose + 0.001, face + 0.023, offset + 0.1 * Math.sin(glance), 0.012, 0.009, 0.069, glance)
        if (id % 6 === 1) oval(haircut, lean + 0.072, face - 0.091, offset, 0.158, 0.113, 0.176)
      }
      if (style === 'pack' || (style === 'coat' && id % 2 === 1)) {
        const bag = jeans[(id + 3) % jeans.length]
        oval(bag, -0.171, hip + 0.205, offset, 0.281, 0.478, 0.365)
        if (near) {
          box(bag, -0.278, hip + 0.137, offset, 0.104, 0.207, 0.269)
          box(0xc5a677, -0.335, hip + 0.171, offset, 0.016, 0.051, 0.089)
          for (const s of [-1, 1])
            bone(bag, -0.14, shoulder - 0.014, 0.104 * s, lean + 0.084, shoulder - 0.026, 0.187 * s, 0.051)
        }
      }
      for (const s of [-1, 1]) {
        // During stance move the shoe backwards at exactly walking speed.
        const f = (step + (s > 0 ? 0.5 : 0)) % 1
        const back = f > 0.5
        const swing = back ? -Math.cos((f - 0.5) * 2 * PI) : 1 - 4 * f
        const lift = (back ? Math.sin((f - 0.5) * 2 * PI) : 0) * pace
        const reach = seat ? 0.445 : 0.34325 * swing * pace + 0.044 * s * (1 - pace)
        const foot = 0.082 + 0.131 * lift
        const leg = s * 0.094,
          ankle = s * 0.106
        const dy = hip - foot
        const chord = Math.hypot(dy, reach)
        const k = Math.sqrt(Math.max(0, 0.454 ** 2 - chord * chord * 0.25)) / chord
        const knee = reach * 0.5 + dy * k
        const bend = (hip + foot) * 0.5 + reach * k
        bone(pants, 0, hip, leg, knee, bend, leg, 0.163)
        bone(pants, knee, bend, leg, reach, foot, ankle, 0.124)
        if (!far) {
          oval(pants, knee, bend, leg, 0.139, 0.143, 0.143)
          oval(
            id % 5 === 0 ? linen : shoe,
            reach + 0.052,
            foot - 0.008,
            ankle,
            0.248,
            0.124,
            0.131,
            0,
            -lift * 0.242,
          )
          if (near)
            box(
              id % 3 === 1 ? 0x53483d : 0xdbd4c1,
              reach + 0.043,
              foot - 0.055,
              ankle,
              0.224,
              0.032,
              0.124,
              0,
              -lift * 0.242,
            )
        }
        const carry = s === 1 && ['books', 'coffee', 'umbrella', 'phone', 'talk'].includes(style)
        const wave = style === 'talk' ? Math.sin(rhythm) * 0.072 : 0
        const sip = style === 'coffee' && s === 1 ? Math.max(0, Math.cos(time * 0.718 + id * 3.1)) ** 7 : 0
        const phone = style === 'phone' && s === 1 ? 0.5 + 0.5 * Math.sin(rhythm * 0.499) : 0
        const low = seat
          ? 1.002 + wave
          : carry
            ? hip + 0.283 + wave + idle * 0.034
            : hip - 0.03 + Math.abs(swing) * pace * 0.071
        const hand = T.MathUtils.lerp(
          seat ? 0.37 : carry ? 0.306 : 0.061 - swing * 0.224 * pace,
          lean + 0.174,
          sip,
        )
        const handY = T.MathUtils.lerp(low + 0.092 * phone, face - 0.175, sip)
        const elbow = T.MathUtils.lerp(
          seat ? 0.21 : carry ? 0.076 : -swing * 0.128 * pace - 0.016,
          lean + 0.171,
          sip,
        )
        const elbowY = hip + (seat ? 0.246 : 0.168) + 0.076 * sip + 0.038 * phone
        const handZ =
          (style === 'umbrella' ? 0.224 : carry ? 0.136 - 0.11 * sip - 0.06 * phone : 0.266) * s + offset
        bone(coat, lean, shoulder - 0.02, 0.207 * s + offset, elbow, elbowY, 0.248 * s + offset, 0.133)
        bone(coat, elbow, elbowY, 0.248 * s + offset, hand, handY, handZ, 0.107)
        if (!far) oval(head, hand + 0.012, handY - 0.01, handZ, 0.101, 0.129, 0.085)
        if (s === -1) continue
        if (style === 'umbrella') {
          const canopy = coats[(id + 2) % coats.length]
          bone(iron, hand, handY, handZ, 0.125, 2.104, 0.114, 0.016)
          solid(parasol, canopy, 0.125, 1.959, 0.114, 1, 1, 1)
          if (near) oval(iron, 0.125, 2.184, 0.114, 0.055, 0.046, 0.055)
        } else if (!far) {
          if (style === 'bag' || style === 'tote') {
            const tote = style === 'tote',
              shade = tote ? 0xe3cba1 : id % 2 ? 0x774137 : 0xc09262
            box(shade, hand, handY - 0.318, 0.32, 0.322, 0.344, tote ? 0.146 : 0.192)
            if (near) {
              for (const i of [-1, 1])
                bone(shade, hand, handY, 0.272, hand + i * 0.093, handY - 0.158, 0.32, 0.024)
              box(0x8c4739, hand, handY - 0.294, tote ? 0.395 : 0.42, 0.148, 0.071, 0.01)
            }
          }
          if (style === 'coffee') {
            const cup = (color, h, diameter, depth) => {
              const tilt = 0.392 * sip
              solid(
                limb,
                color,
                hand + 0.031 - h * Math.sin(tilt),
                handY + h * Math.cos(tilt),
                handZ,
                diameter,
                depth,
                diameter,
                0,
                tilt,
              )
            }
            cup(linen, 0.057, 0.084, 0.127)
            cup(0x422c26, 0.125, 0.093, 0.016)
            if (near) cup(0x946445, 0.052, 0.088, 0.048)
          } else if (style === 'books') {
            box(0x773536, 0.251, handY - 0.044, 0.111, 0.228, 0.055, 0.284, 0, 0.179)
            box(linen, 0.254, handY - 0.043, 0.112, 0.232, 0.039, 0.277, 0, 0.179)
            box(0x284759, 0.255, handY + 0.002, 0.118, 0.211, 0.031, 0.261, 0, 0.179)
          } else if (style === 'phone')
            box(trim, hand + 0.014, handY + 0.078, handZ, 0.016, 0.158, 0.077, 0, 0.255)
        }
      }
    }
    for (const mesh of list) flush(mesh)
    return true
  }
}
