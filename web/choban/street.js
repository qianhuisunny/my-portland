import * as T from 'three'
import { avenue, choban, restaurant } from '../../world/choban/site.js'

export function street(scene) {
  const group = new T.Group()
  group.name = 'SW Choban Lane'
  scene.add(group)

  let seed = 11525
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const pick = (items) => items[Math.floor(rand() * items.length)]
  const pi = Math.PI
  const concrete = 0xb9afa0, paint = 0xd7d3bc, iron = 0x29383d, rubber = 0x202328
  const batches = new Map()
  const solids = []
  const signs = []
  const colliders = []
  function obstacle(x, z, w, d, angle = 0) {
    colliders.push([x, z, w / 2 + 0.26, d / 2 + 0.26, Math.cos(angle), Math.sin(angle)])
  }
  function shape(geometry) {
    const list = []
    batches.set(geometry, list)
    return (color, x, y, z, w, h, d, yaw = 0, tilt = 0) => {
      const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(0, yaw, tilt, 'YXZ'))
      m.scale(new T.Vector3(w, h, d)).setPosition(x, y, z)
      list.push([m, color])
    }
  }
  const box = shape(new T.BoxGeometry())
  const rod = shape(new T.CylinderGeometry(0.5, 0.5, 1, 10))
  const fir = shape(new T.ConeGeometry(0.5, 1, 9))
  const tuft = shape(new T.IcosahedronGeometry(0.5, 0))
  const crown = shape(new T.IcosahedronGeometry(0.5, 1))
  const line = (color, a, b, y, width, h) => {
    const dx = b[0] - a[0], dz = b[1] - a[1]
    box(color, a[0] + dx / 2, y, a[1] + dz / 2, Math.hypot(dx, dz) + 0.03, h, width, -Math.atan2(dz, dx))
  }
  function label(text, x, y, z, w, h, yaw, fg, bg, font = 'bold 102px sans-serif') {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 160
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 1024, 160)
    ctx.fillStyle = fg
    ctx.font = font
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, 512, 87, 956)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    const panel = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }))
    panel.rotation.y = yaw
    panel.position.set(x, y, z)
    signs.push(panel)
    group.add(panel)
  }

  // Rough, wet pavement. Generate the fine aggregate once, independently of prop positions.
  const pixels = new Uint8Array(256 * 256 * 4)
  for (let i = 0; i < pixels.length; i += 4) {
    const k = 160 + rand() * 94
    pixels.set([k, k, k, 255], i)
  }
  const grit = new T.DataTexture(pixels, 256, 256)
  grit.wrapS = grit.wrapT = T.RepeatWrapping
  grit.repeat.set(39, 39)
  grit.generateMipmaps = true
  grit.needsUpdate = true
  grit.minFilter = T.LinearMipmapLinearFilter
  const asphalt = new T.MeshStandardMaterial({ color: 0x5c6264, roughness: 0.48, map: grit })
  const lot = new T.Mesh(new T.PlaneGeometry(285, 285), asphalt)
  lot.rotation.x = -pi / 2
  lot.receiveShadow = true
  group.add(lot)
  for (let i = 0; i < 48; i++) {
    const x = rand() * 28 - 14, z = rand() * 27 - 13
    if (Math.abs(x) < 3.8 && z < 1.5 && z > -5.1) continue
    const size = 0.32 + rand() * 1.43
    const wet = pick([0x4c575b, 0x586367, 0x485457])
    for (let j = 0; j < 3; j++)
      rod(wet, x + j * size * 0.32, 0.001 + j * 0.0003, z + rand() * 0.17,
        size * (0.6 + rand()), 0.001, size * (0.15 + 0.3 * rand()), 0.13)
  }

  function road(nodes, width) {
    for (let i = 1; i < nodes.length; i++) {
      const a = nodes[i - 1], b = nodes[i]
      const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz)
      const point = (s, t) => [a[0] + (dx * s - dz * t) / length, a[1] + (dz * s + dx * t) / length]
      line(0x42494b, a, b, 0.003, width, 0.004)
      for (const side of [-1, 1]) {
        const edge = (width / 2 - 0.3) * side
        line(paint, point(1, edge), point(length - 1, edge), 0.008, 0.096, 0.004)
        line(0xe1b764, point(1, side * 0.1), point(length - 1, side * 0.1), 0.008, 0.085, 0.004)
        for (let j = 5; j < length - 4; j += 2) {
          if (Math.abs(j - length / 2) < 4 && i === 1) continue
          const curb = (width / 2 + 0.91) * side
          line(concrete, point(j - 0.985, curb), point(j + 0.985, curb), 0.066, 1.82, 0.132)
        }
      }
    }
  }
  road(avenue, 10.8)
  road(choban, 8)
  for (let i = -4; i <= 4; i++) box(paint, 24, 0.012, 26 + i * 1.06, 2.78, 0.004, 0.55)
  for (const z of [-11.4, 11.7]) {
    for (let i = -6; i <= 6; i++) box(paint, i * 2.84, 0.008, z + 2.65 * Math.sign(z), 0.092, 0.006, 5.3)
    for (let i = -6; i < 6; i++) {
      const x = (i + 0.5) * 2.84, end = z + 4.62 * Math.sign(z)
      box(concrete, x, 0.071, end, 1.58, 0.142, 0.18)
      obstacle(x, end, 1.58, 0.18)
    }
  }

  function car(x, z, color, angle, wagon = false) {
    const c = Math.cos(angle), s = Math.sin(angle)
    const part = (shape, col, u, y, d, w, h, l, tilt = 0) =>
      shape(col, x + c * u + s * d, y, z + c * d - s * u, w, h, l, angle, tilt)
    const trim = 0x26343a, glass = 0x435960
    const roof = wagon ? 1.59 : 1.43
    obstacle(x, z, 1.88, 4.42, angle)
    part(rod, 0x363b3c, 0, 0.01, 0, 2.46, 0.01, 5.1)
    part(box, trim, 0, 0.359, 0, 1.79, 0.28, 4.34)
    part(box, color, 0, 0.659, 0, 1.87, 0.49, 4.25)
    part(box, color, 0, 0.913, 0, 1.79, 0.137, 4.01)
    part(box, glass, 0, (roof + 0.9) / 2, -0.19, 1.674, roof - 0.9, wagon ? 2.91 : 2.41)
    part(box, color, 0, roof, -0.21, 1.687, 0.105, wagon ? 2.96 : 2.49)
    for (const side of [-1, 1]) {
      part(box, color, 0.836 * side, (roof + 0.9) / 2, -0.156, 0.067, roof - 0.9, 0.11)
      part(box, trim, 0.964 * side, 1.021, 0.814, 0.22, 0.115, 0.211)
      part(box, 0xffe2a1, 0.649 * side, 0.731, 2.131, 0.446, 0.147, 0.044)
      part(box, 0xb94437, 0.644 * side, 0.721, -2.131, 0.402, 0.218, 0.059)
      for (const d of [-1.43, 1.43]) {
        part(rod, rubber, 0.875 * side, 0.343, d, 0.674, 0.22, 0.674, pi / 2)
        part(rod, 0xa1a6a1, 0.989 * side, 0.343, d, 0.375, 0.025, 0.375, pi / 2)
        part(rod, iron, 1.004 * side, 0.343, d, 0.149, 0.025, 0.149, pi / 2)
      }
    }
    part(box, trim, 0, 0.643, 2.134, 0.807, 0.265, 0.033)
    for (const side of [-1, 1]) part(box, paint, 0, 0.433, side * 2.185, 0.351, 0.155, 0.042)
  }
  car(-7.1, -13.74, 0x59766e, -0.03, true)
  car(-1.42, -13.86, 0xd9d4c9, pi)
  car(9.94, -13.68, 0x974332, 0.023)
  car(15.62, -13.7, 0x343c47, pi, true)
  car(12.78, 14.05, 0xc4a167, pi, true)
  car(-12.78, 14.05, 0x52627b, 0)
  car(-4.26, 14.15, 0xd4d2c8, pi + 0.026)

  // Window bays are open through the facade. Recessed floors, furniture and mullions
  // sit behind the glass so the view changes when walking alongside a shop.
  const glazing = new T.BoxGeometry()
  const panes = shape(glazing)
  function shop(x, z, width, height, depth, angle, gym) {
    const c = Math.cos(angle), s = Math.sin(angle)
    const front = depth / 2
    const facade = (color, u, y, d, w, h, l, part = box) =>
      part(color, x + c * u + s * (front + d), y, z + c * (front + d) - s * u, w, h, l, angle)
    const wall = gym ? 0xa59784 : 0xd0a574, frame = gym ? iron : 0x453b33
    const caption = gym ? 'L I F E   T I M E' : 'Si Señor'
    obstacle(x, z, width, depth, angle)
    facade(wall, 0, height / 2, -(depth + 3) / 2, width, height, depth - 3)
    facade(frame, 0, height * 0.5, -2.9, width, height, 0.13)
    const levels = gym ? 3 : 1
    for (let floor = 0; floor < levels; floor++) {
      const base = floor * 4.3
      const bays = gym ? 14 : 6
      const module = (width - 0.28) / bays
      facade(concrete, 0, base + 0.14, -1.39, width, 0.28, 3.3)
      for (let i = 0; i <= bays; i++) {
        const u = (i - bays / 2) * module
        facade(wall, u, base + 2, -1.37, 0.28, 4, 3.24)
        if (i === bays) break
        const mid = u + module / 2
        facade(0x87a9ae, mid, base + 1.89, 0, module - 0.21, 3.49, 0.036, panes)
        facade(frame, mid, base + 1.89, 0.038, 0.088, 3.59, 0.097)
        facade(frame, mid, base + 2.84, 0.038, module, 0.106, 0.1)
        facade(0xf5c98a, mid, base + 3.25, -1.17, module * 0.61, 0.123, 0.44)
        facade(0x815b43, mid, base + 1.02, -1.52, 1.69, 0.15, 0.78)
        for (const side of [-1, 1]) {
          facade(frame, mid + side * 0.61, base + 0.633, -1.52, 0.096, 0.775, 0.57)
          if (!gym) facade(0x824c32, mid + side * 1.18, 0.83, -1.57, 0.164, 1.2, 0.68)
        }
      }
      facade(wall, 0, base + 3.93, -1.2, width, 0.72, 3.05)
    }
    const upper = levels * 4.3
    facade(wall, 0, (height + upper) / 2, -1.3, width, height - upper, 3.42)
    facade(frame, 0, height, -depth / 2, width + 0.57, 0.32, depth + 1.34)
    facade(gym ? iron : 0x88402e, 0, 3.55, 0.61, width + 0.34, 0.39, 2.08)
    if (gym) {
      for (let i = 0; i < 16; i++) facade(iron, -22 + i * 0.46, height / 2, 0.69, 0.162, height, 0.594)
      facade(0x374244, 4, 14.69, 0.48, 26.5, 3.01, 0.28)
    } else {
      for (let i = -29; i <= 29; i++)
        facade(i % 2 ? 0xa95439 : 0xb96039, i * 0.429, 3.75, 0.53, 0.39, 0.21, 2.3)
      facade(0x295b48, 0, 5.05, 0.5, 10.1, 2.1, 0.35)
    }
    const offset = gym ? 4 : 0
    label(caption, x + c * offset + s * (front + 0.7), gym ? 14.69 : 5.05,
      z + c * (front + 0.7) - s * offset, gym ? 26 : 10, gym ? 2.91 : 2,
      angle, '#fff5d7', gym ? '#374244' : '#295b48', gym ? '600 115px sans-serif' : 'bold italic 138px serif')
  }
  const [a, b, c, d] = restaurant
  const span = (u, v) => Math.hypot(v[0] - u[0], v[1] - u[1])
  const mid = (i) => (a[i] + b[i] + c[i] + d[i]) / 4
  shop(mid(0), mid(1), span(a, b), 6.56, span(b, c), Math.atan2(a[1] - b[1], b[0] - a[0]), false)
  shop(-13, 78, 56, 16.8, 37, pi, true)
  // Background massing beyond the pedestrian area.
  for (const [x, z, w, d, h] of [[12, -53, 45, 22, 6.2], [-42, -63, 35, 28, 8.4],
    [-77, -10, 39, 64, 8.6], [54, -6, 22, 60, 7.4], [51, 51, 21, 28, 10.2]]) {
    box(0xb6a894, x, h / 2, z, w, h, d)
    box(0x605e54, x, h, z, w + 0.61, 0.38, d + 0.61)
    for (let i = -w / 2 + 2; i < w / 2 - 1; i += 3.75)
      box(0x57635e, x + i, 2.1, z + d / 2, 2.89, 2.8, 0.28)
    for (let i = -d / 2 + 2; i < d / 2 - 1; i += 4.11)
      box(0x766d5e, x - w / 2, h / 2, z + i, 0.28, h, 0.44)
    obstacle(x, z, w, d)
  }

  function tree(x, z, h, evergreen = false) {
    obstacle(x, z, 0.42, 0.42)
    rod(0x594631, x, h * 0.34, z, h * 0.046, h * 0.68, h * 0.046)
    if (evergreen) {
      for (let j = 0; j < 6; j++) {
        const w = h * (0.45 - j * 0.052)
        fir([0x29463d, 0x305345, 0x38604d, 0x456853, 0x497159, 0x598263][j],
          x, h * (0.31 + j * 0.107), z, w, 0.398 * h, w, rand())
      }
      return
    }
    const colors = pick([[0x863829, 0xb34e29, 0xe18434], [0xab672e, 0xd68d35, 0xe5af50],
      [0x5b632e, 0x898439, 0xaea853], [0x73303b, 0xa63633, 0xc95935]])
    for (let i = 0; i < 6; i++) {
      const theta = i * 2.4, r = h * (0.12 + rand() * 0.104)
      const px = x + Math.cos(theta) * r, pz = z + Math.sin(theta) * r
      rod(0x504331, (px + x) / 2, h * 0.476, (pz + z) / 2, 0.128, 0.387 * h, 0.128, -theta, -0.51)
      crown(colors[i % 2], px, h * (0.64 + rand() * 0.075), pz, h * 0.395, h * 0.448, h * 0.39, theta)
      tuft(colors[2], px + 0.18, h * 0.799, pz + 0.32, h * 0.27, h * 0.314, h * 0.30)
    }
    crown(colors[2], x, h * 0.89, z, h * 0.384, h * 0.37, h * 0.424)
  }

  function bed(x, z, w, d) {
    obstacle(x, z, w, d)
    box(concrete, x, 0.12, z, w, 0.24, d)
    box(0x53452f, x, 0.233, z, w - 0.29, 0.04, d - 0.29)
    for (let j = 0; j < w * d * 0.85; j++) {
      const u = x + (rand() - 0.5) * (w - 0.9), v = z + (rand() - 0.5) * (d - 0.9)
      const h = 0.54 + rand() * 0.55
      tuft(pick([0x546437, 0x71824b, 0x3d5e45, 0x455233]), u, 0.29 + h * 0.23, v, h * 1.62, h, h * 1.56, j)
      if (j % 2 === 0) tuft(0x8b9545, u, h * 0.778, v + 0.19, h * 0.84, h * 0.55, h * 0.78)
    }
  }

  for (const side of [-1, 1]) {
    bed(side * 12.43, -2.08, 2.21, 9.8)
    tree(side * 12.38, -4.16, 7 + rand())
    tree(side * 12.49, 0.6, 6 + rand())
    bed(side * 9.42, -18.67, 13.54, 2.33)
    for (let i = 0; i < 3; i++) tree(side * (4.55 + 4.77 * i), -18.74, 8.1 + rand() * 1.86, i === 1)
    bed(side * 10, 18.22, 16.8, 1.66)
    // Keep a clear sightline from the window to the gym across SW 116th.
    for (let i = 0; i < 3; i++) tree(side * (7.85 + i * 4.5), 18.31, 6.4 + rand() * 1.93)
  }
  for (let i = 0; i < 23; i++) {
    tree(-52 + i * 4.11, -37 - rand() * 3, 9 + rand() * 9, true)
    if (i < 8 || i > 13) tree(-53 + i * 4.21, 43 + rand() * 4, 6 + rand() * 4, i % 3 === 0)
  }
  for (let i = 0; i < 12; i++) tree(34 + rand() * 3, -34 + i * 4.21, 7 + rand() * 6, true)

  function lamp(x, z) {
    obstacle(x, z, 0.35, 0.35)
    rod(iron, x, 3.26, z, 0.127, 6.52, 0.127)
    rod(0x646367, x, 0.31, z, 0.36, 0.62, 0.36)
    box(iron, x, 6.38, z + 0.556, 0.1, 0.14, 1.14)
    box(iron, x, 6.32, z + 1.17, 0.41, 0.19, 0.85)
    box(0xffe6ae, x, 6.207, z + 1.17, 0.379, 0.082, 0.764)
  }
  lamp(-11.74, -6.18)
  lamp(13.05, -6.18)
  lamp(6.88, 18.27)
  lamp(-17, 18.27)
  for (let i = 0; i < 145; i++) {
    const x = (rand() - 0.5) * 28, z = rand() * 19 - 8
    if (Math.abs(x) < 3.7 && z < 1.6 && z > -5.2) continue
    tuft(pick([0xa05531, 0xb08437, 0x8e4027, 0x84502d]), x, 0.017, z, 0.128, 0.017, 0.083, rand() * pi)
  }

  const model = new T.MeshStandardMaterial({ color: 0xe9e7df, roughness: 0.86, flatShading: true })
  const matte = new T.MeshStandardMaterial({ roughness: 0.79, flatShading: true })
  const glass = new T.MeshStandardMaterial({ roughness: 0.21, transparent: true, opacity: 0.38, depthWrite: false })
  for (const [geometry, items] of batches) {
    const material = geometry === glazing ? glass : matte
    const mesh = new T.InstancedMesh(geometry, material, items.length)
    mesh.castShadow = mesh.receiveShadow = material !== glass
    const color = new T.Color()
    items.forEach(([matrix, value], i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, color.set(value))
    })
    solids.push([mesh, material, mesh.instanceColor])
    group.add(mesh)
  }

  return {
    blocked(x, z) {
      return colliders.some(([a, b, w, d, c, s]) =>
        Math.abs((x - a) * c - (z - b) * s) < w && Math.abs((z - b) * c + (x - a) * s) < d)
    },
    style(styled) {
      lot.material = styled ? asphalt : model
      for (const [mesh, normal, colors] of solids) {
        mesh.instanceColor = styled ? colors : null
        mesh.material = styled ? normal : model
      }
      for (const sign of signs) sign.visible = styled
    },
  }
}
