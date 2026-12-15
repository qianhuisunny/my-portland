import { plan } from './layout.js'
import * as T from 'three'

// All the small details are modelled in millimetres below a single scaled
// root. The counter faces local +Z, the window seat faces the other way.
const { PI, sin, cos, sqrt } = Math
const sea = 0x8bd0c8, glaze = 0xb5e7dd, porcelain = 0xfffcf1, pool = 0x357c7c
const linen = 0xefe5c9, indigo = 0x28354a, leather = 0xa06339, brass = 0xe1ae55
const skin = 0xc3815a, hair = 0x452c29, ink = 0x2f2430, steel = 0xbecbd0
const v = (...args) => new T.Vector3(...args)
const up = v(0, 1, 0)
const ease = T.MathUtils.smoothstep
const oval = new T.IcosahedronGeometry(1, 1)
const soft = new T.SphereGeometry(1, 26, 17)
const box = new T.BoxGeometry()
const band = new T.CylinderGeometry(1, 1, 1, 40)
const circle = new T.TorusGeometry(1, 0.074, 7, 36)
const trim = new T.TorusGeometry(1, 0.017, 6, 64)
function lathe(profile) {
  return new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(r, y)), 64)
}
function node(parent, name, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.name = name
  g.position.set(x, y, z)
  parent.add(g)
  return g
}

// Merge the rigid parts of the character, crockery and tools separately.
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
      tint.set(color)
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


// A little asymmetry in the microfoam, seven pairs of curved leaves and
// a central pull-through. Generate the crema locally, without an image URL.
function rosetta() {
  const n = 320, pixels = new Uint8Array(n * n * 4)
  let seed = 12345
  function noise() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const x = 2 * (i + 0.5) / n - 1, y = 2 * (j + 0.5) / n - 1
      const r = Math.hypot(x, y)
      // Jitter must not make the distance negative at the centre of the stem.
      const u = Math.max(0, Math.abs(x - 0.022 * sin(6 * y)) + 0.007 * (noise() - 0.5))
      const hx = u / 0.197, hy = (y - 0.536) / 0.208
      let milk = (hx * hx + hy * hy - 1) ** 3 < hx * hx * hy ** 3 ? 1 : 0
      if (y > -0.81 && y < 0.409 && u < 0.032 + y * 0.023) milk = 1
      for (let k = 0; k < 7; k++) {
        const reach = 0.715 - 0.024 * (k - 2.3) ** 2
        const along = u / reach
        if (along > 1) continue
        const mid = -0.647 + k * 0.144 + 0.137 * along + 0.146 * along ** 4
        const width = 0.019 + 0.049 * sqrt(sin(PI * along))
        const gap = Math.abs(y - mid)
        milk = Math.max(milk, 1 - ease(gap, width * 0.81, width + 0.012))
      }
      const swirl = r + 0.018 * sin(9 * x + y * 4) + 0.032 * sin(y * 7)
      const foam = 0.26 * sin(swirl * 23) + 0.12 * sin(swirl * 65)
      const edge = ease(r, 0.89, 0.977) - ease(r, 0.977, 1)
      const grain = (noise() - 0.5) * 11 + (r > 0.87 && noise() > 0.84 ? 43 : 0)
      const crema = 0.31 + foam * 0.38 + edge * 0.53
      const c = crema + milk * (1 - crema)
      const k = (j * n + i) * 4
      pixels[k] = Math.min(255, 159 + 96 * c + grain)
      pixels[k + 1] = Math.min(255, 68 + 178 * c + grain)
      pixels[k + 2] = Math.min(255, 22 + 190 * c + grain)
      pixels[k + 3] = 255
    }
  }
  const texture = new T.DataTexture(pixels, n, n)
  texture.colorSpace = T.SRGBColorSpace
  texture.generateMipmaps = true
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.magFilter = T.LinearFilter
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

function placeSetting(root, ceramic, metal) {
  const setting = node(root, 'Window latte')
  const saucer = batch()
  saucer.put(lathe([[0,1],[59,1],[83,6],[119,20],[122,25],[119,28],[107,26],[72,13],[46,9],[0,9]]), glaze, 0, 0, 0, 1, 1, 1)
  saucer.put(trim, pool, 0, 26, 0, 112, 112, 54, PI / 2)
  saucer.put(trim, sea, 0, 11, 0, 52, 52, 61, PI / 2)
  saucer.mesh(setting, ceramic)
  const napkin = batch()
  napkin.put(box, linen, -170, 3, 0, 82, 6, 194)
  napkin.put(box, porcelain, -167, 7, 1, 77, 3, 191)
  for (let k = 0; k < 3; k++) napkin.put(box, pool, -167, 9, 66 + k * 6, 77, 1, 2)
  napkin.put(soft, steel, -170, 17, -43, 18, 5, 28, 0.06)
  napkin.put(soft, steel, -170, 14, 23, 5, 3, 56)
  napkin.put(soft, brass, -170, 14, 67, 7, 3, 18)
  napkin.mesh(setting, metal)
  const cup = node(setting, 'Celadon cup')
  const shell = batch()
  shell.put(lathe([[0,0],[38,0],[40,6],[51,9],[64,20],[74,36],[81,56],[84,81],[84,91],[83,95],[80,96]]), sea, 0, 0, 0, 1, 1, 1)
  shell.put(lathe([[80,96],[77,94],[76,90],[76,77],[73,54],[67,38],[55,24],[40,17],[0,17]]), porcelain, 0, 0, 0, 1, 1, 1)
  shell.put(circle, porcelain, 0, 94, 0, 80, 80, 30, PI / 2)
  shell.put(trim, glaze, 0, 86, 0, 84, 84, 81, PI / 2)
  shell.put(circle, pool, 0, 6, 0, 40, 40, 13, PI / 2)
  const loop = new T.CubicBezierCurve3(v(77, 75, 0), v(151, 103, 0), v(128, 25, 0), v(66, 33, 0))
  shell.put(new T.TubeGeometry(loop, 26, 8, 12), glaze, 0, 0, 0, 1, 1, 1)
  // A tiny three-leaf stamp beneath the rim.
  for (const s of [-1, 1]) shell.put(soft, pool, s * 6, 55, 81, 4, 8, 2, 0, 0, s * 0.77)
  shell.put(soft, pool, 0, 64, 82, 3, 7, 2)
  shell.mesh(cup, ceramic)
  const coffee = node(cup, 'Espresso and rosetta')
  const liquid = new T.Mesh(new T.CircleGeometry(1, 64), new T.MeshPhongMaterial({ color: 0x74320f }))
  const art = new T.Mesh(new T.CircleGeometry(1, 64), new T.MeshPhongMaterial({
    map: rosetta(), shininess: 7, specular: 0x12100e,
  }))
  art.position.y = 0.6
  liquid.rotation.x = art.rotation.x = -PI / 2
  coffee.add(liquid, art)
  return (phase, progress, pass) => {
    const windowSeat = phase === 'seat' || phase === 'sip' || phase === 'done'
    const pour = phase === 'pour' ? progress : phase === 'idle' ? 0 : 1
    const lift = phase === 'sip' ? ease(progress, 0, 0.39) * (1 - ease(progress, 0.62, 1)) : 0
    const tilt = phase === 'sip' ? ease(progress, 0.24, 0.49) * (1 - ease(progress, 0.58, 0.78)) : 0
    const drunk = phase === 'done' ? 1 : phase === 'sip' ? ease(progress, 0.4, 0.66) : 0
    setting.visible = phase !== 'carry'
    if (windowSeat) setting.position.set(0, 750, -(plan.seat[0]+4.88)*1000)
    else setting.position.set(0, 1020, -5705 + 465 * pass)
    if (windowSeat) setting.position.x = (plan.windowCup[2]-plan.counterCup[2])*1000
    setting.rotation.y = windowSeat ? -PI/2 : 0
    cup.position.set(23 * sin(lift * PI), 10 + 210 * lift + 35 * sin(lift * PI), 303 * lift)
    cup.rotation.x = 0.307 * tilt
    coffee.position.y = 39 + 49 * ease(pour, 0.16, 0.73) - 22 * drunk - 6 * tilt
    coffee.rotation.x = -0.21 * tilt
    const radius = 67 + 10 * ease(coffee.position.y, 38, 75)
    liquid.scale.setScalar(radius)
    const foam = ease(pour, 0.28, 0.749)
    art.visible = foam > 0
    art.scale.setScalar(radius * foam)
  }
}

function barista(root, cloth) {
  const base = node(root, 'Barista', 0, 0, -6380)
  const clothes = batch()
  for (const s of [-1, 1]) {
    clothes.put(oval, ink, s * 113, 480, 0, 103, 478, 94)
    clothes.put(oval, leather, s * 113, 68, 52, 72, 69, 128)
    clothes.put(oval, ink, s * 113, 24, 52, 73, 24, 126)
  }
  clothes.put(oval, indigo, 0, 858, 0, 207, 156, 158)
  clothes.mesh(base, cloth)
  const bib = batch()
  bib.put(soft, linen, 0, 273, 0, 201, 329, 141)
  bib.put(soft, linen, 0, 503, 12, 232, 126, 138)
  bib.put(soft, skin, 0, 621, 16, 69, 111, 69)
  bib.put(oval, indigo, 0, 588, 11, 126, 48, 135)
  bib.put(soft, pool, 0, 23, 46, 208, 276, 136)
  bib.put(box, pool, 0, 320, 134, 292, 397, 50)
  bib.put(box, indigo, 0, 322, 162, 165, 100, 7)
  bib.put(box, leather, 0, 360, 166, 164, 12, 5)
  bib.put(box, brass, 50, 382, 164, 9, 58, 6, 0, 0, -0.13)
  for (const s of [-1, 1]) {
    bib.put(oval, leather, s * 116, 548, 109, 22, 101, 23, -0.67, 0, -0.12 * s)
    bib.put(oval, brass, s * 117, 492, 161, 9, 9, 5)
    bib.put(oval, glaze, s * 8, 439, 161, 6, 17, 5, 0, 0, -0.5)
  }
  const trunk = bib.mesh(base, cloth, 0, 878, 0)
  const head = batch()
  head.put(soft, skin, 0, 0, 0, 115, 141, 117)
  head.put(soft, skin, 0, -54, 12, 96, 87, 105)
  head.put(oval, skin, 0, -14, 114, 15, 22, 16)
  head.put(soft, hair, 0, 51, -31, 122, 124, 121)
  head.put(box, brass, 0, -3, 129, 23, 6, 6)
  const eyes = batch()
  for (const s of [-1, 1]) {
    head.put(oval, skin, 109 * s, -11, 0, 21, 33, 23)
    head.put(oval, hair, 102 * s, 46, 25, 24, 65, 48, 0, 0, 0.17 * s)
    head.put(oval, hair, 43 * s, 34, 107, 28, 6, 7, 0, 0.33 * s, -0.13 * s)
    head.put(circle, brass, 46 * s, -4, 122, 38, 35, 40, 0, s * 0.201)
    head.put(box, brass, 97 * s, 2, 55, 4, 5, 124, 0, -s * 0.25)
    head.put(oval, brass, 110 * s, -41, 12, 6, 7, 6)
    eyes.put(oval, ink, 44 * s, 0, 109, 9, 13, 7)
    eyes.put(oval, porcelain, 44 * s - 2, 4, 115, 3, 3, 3)
    for (let k = 0; k < 4; k++) head.put(oval, 0x995c44, s * (54 + 6 * k), -35 + k % 2 * 6, 103 - k * 4, 2, 2, 2)
  }
  for (let i = -5; i <= 5; i++) head.put(oval, 0x873831, 6 * i, -61 + i * i * 0.57, 118 - 0.15 * i * i, 5, 4, 4)
  for (let i = 0; i < 27; i++) {
    const a = i * 2.4, r = 111 * sqrt(i / 26)
    head.put(oval, i % 3 ? hair : 0x603730, r * cos(a), 162 - i * 3.05, r * sin(a) - 14, 48, 41, 44)
  }
  const face = head.mesh(trunk, cloth, 0, 760, 44)
  const gaze = eyes.mesh(face, cloth)
  const arms = [-1, 1].map((s) => {
    const sleeve = batch(), lower = batch(), palm = batch()
    sleeve.put(soft, linen, 0, 0.47, 0, 84, 0.702, 83)
    sleeve.put(oval, indigo, 0, 0.83, 0, 78, 0.097, 77)
    lower.put(soft, skin, 0, 0.457, 0, 57, 0.659, 55)
    if (s < 0) lower.put(oval, leather, 0, 0.83, 0, 54, 0.069, 52)
    palm.put(oval, skin, 0, 0, 0, 47, 53, 44)
    palm.put(oval, skin, -33 * s, 28, 12, 20, 33, 27)
    for (let i = 0; i < 4; i++) palm.put(oval, skin, -15 * s, 26 - i * 18, 33, 39, 13, 18)
    const upper = sleeve.mesh(base, cloth), forearm = lower.mesh(base, cloth), hand = palm.mesh(base, cloth)
    const shoulder = v(), wrist = v(), elbow = v(), delta = v(), pole = v()
    function segment(mesh, a, b) {
      delta.subVectors(b, a)
      mesh.position.copy(a)
      mesh.scale.y = delta.length()
      mesh.quaternion.setFromUnitVectors(up, delta.normalize())
    }
    return (target) => {
      shoulder.set(188 * s, 514, 21).applyQuaternion(trunk.quaternion).add(trunk.position)
      wrist.subVectors(target, base.position)
      delta.subVectors(wrist, shoulder)
      const half = delta.length() * 0.5
      delta.normalize()
      pole.set(s * 0.64, -0.8, -0.43)
      pole.addScaledVector(delta, -pole.dot(delta)).normalize()
      elbow.lerpVectors(shoulder, wrist, 0.5).addScaledVector(pole, sqrt(Math.max(0, 333 ** 2 - half ** 2)))
      elbow.y = Math.max(1104, elbow.y)
      segment(upper, shoulder, elbow)
      segment(forearm, elbow, wrist)
      hand.position.copy(wrist)
    }
  })
  const guide = v()
  return (t, pouring, pass, grip) => {
    base.position.z = -6380 + 126 + 126 * pass
    trunk.rotation.x = 0.138 + 0.186 * pouring + 0.345 * pass
    face.rotation.set(0.154 + 0.32 * pouring - 0.391 * pass + 0.022 * sin(t * 3), 0.077 * sin(t * 1.26), -0.038)
    gaze.scale.y = 1 - 0.92 * (1 - ease(Math.abs(t % 4.18 - 1.82), 0, 0.127))
    guide.set(-117, 1083, -5786 + 435 * pass)
    arms[0](guide)
    arms[1](grip)
  }
}

function milkPitcher(root, metal) {
  const jug = batch()
  jug.put(lathe([[0,0],[53,0],[60,6],[64,27],[51,123],[50,132],[47,132],[47,120],[0,108]]), steel, 0, 0, 0, 1, 1, 1)
  jug.put(band, 0x777f88, 0, 121, 0, 47, 3, 47)
  jug.put(oval, steel, -52, 126, 0, 28, 5, 18, 0, 0, -0.235)
  jug.put(box, steel, 74, 104, 0, 52, 9, 19)
  jug.put(box, steel, 95, 66, 0, 9, 84, 19)
  jug.put(box, steel, 76, 27, 0, 45, 9, 19)
  const pitcher = jug.mesh(root, metal)
  pitcher.name = 'Milk pitcher'
  const milk = batch()
  milk.put(band, porcelain, 0, 0.5, 0, 1, 1, 1)
  const stream = milk.mesh(root, metal)
  stream.name = 'Milk stream'
  const lip = v(), end = v(), grip = v(), delta = v(), aim = v(), rest = v(267, 1021, -5745)
  return (p) => {
    const lift = ease(p, 0, 0.181) * (1 - ease(p, 0.749, 0.89))
    const tilt = ease(p, 0.118, 0.248) * (1 - ease(p, 0.706, 0.803))
    const flow = ease(p, 0.175, 0.217) * (1 - ease(p, 0.708, 0.755))
    pitcher.rotation.z = 0.986 * tilt
    end.set(31 * sin(55 * p) * flow, 1067 + 49 * ease(p, 0.16, 0.73), -5705 + 48 * (p - 0.46))
    lip.set(-78, 132, 0).applyQuaternion(pitcher.quaternion)
    aim.copy(end).sub(lip)
    aim.y += 202 - 84 * tilt - 42 * ease(p, 0.28, 0.74)
    pitcher.position.lerpVectors(rest, aim, lift)
    lip.add(pitcher.position)
    delta.subVectors(end, lip)
    stream.visible = flow > 0
    stream.position.copy(lip)
    stream.scale.set(4.5 * flow, delta.length(), 4.5 * flow)
    stream.quaternion.setFromUnitVectors(up, delta.normalize())
    return grip.set(103, 65, 0).applyQuaternion(pitcher.quaternion).add(pitcher.position)
  }
}

export function service(room) {
  const root = node(room, 'Symposium Coffee')
  // Service faces out over the rounded west end of the bar.
  root.scale.setScalar(0.001)
  root.rotation.y = -PI/2
  root.position.set(-4.88, 0, plan.counterCup[2])
  const finish = (shininess, specular) => new T.MeshPhongMaterial({ vertexColors: true, shininess, specular })
  const cup = placeSetting(root, finish(54, 0x666666), finish(78, 0x797979))
  const attendant = node(root, 'Counter walk')
  const pose = barista(attendant, finish(12, 0x1b1918))
  const setting = root.getObjectByName('Window latte')
  let atRegister=1, last=0
  const pitcher = milkPitcher(root, finish(74, 0x7e8083))
  function animate(time, phase = 'idle', progress = 0, camera) {
    // Move between the till and the curved handoff, pivoting around the feet.
    const dt = Math.min(.1, Math.max(0,time-last))
    last = time
    atRegister = phase==='idle' ? Math.min(1,atRegister+dt*.84) : Math.max(0,atRegister-dt*.84)
    const turn = ease(atRegister, 0, .82)*PI/2
    attendant.rotation.y=turn
    attendant.position.set(733*ease(atRegister,.41,1)+6254*sin(turn), 0,
      -6254-1244*ease(atRegister,0,.77)+6254*Math.cos(turn))

    const p = phase === 'pour' ? progress : 0
    const pass = phase === 'ready' ? 1 : ease(p, 0.793, 1)
    cup(phase, progress, pass)
    if (phase==='carry' && camera) {
      const yaw=camera.rotation.y
      const reach=.557, side=.276
      setting.visible=true
      setting.position.set(
        camera.position.z+6.55-Math.cos(yaw)*reach-sin(yaw)*side,
        camera.position.y-.319+.012*sin(time*7.9),
        -camera.position.x-4.88+sin(yaw)*reach-Math.cos(yaw)*side,
      ).multiplyScalar(1000)
      setting.rotation.y=yaw+PI/2
    }
    pose(time, ease(p, 0, 0.215) * (1 - ease(p, 0.69, 0.799)), pass, pitcher(p))
  }
  animate(0)
  return animate
}
