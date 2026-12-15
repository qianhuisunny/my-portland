import * as T from 'three'
import {
  avenue,
  barnes,
  campus,
  choban,
  crossDrive,
  drive,
  frontLot,
  rearLot,
  restaurant,
} from '../../world/choban/site.js'

export function street(scene, { lettering = true } = {}) {
  const group = new T.Group()
  group.name = 'SW Choban Lane'
  scene.add(group)

  let seed = 11525
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const pick = (items) => items[Math.floor(rand() * items.length)]
  const pi = Math.PI
  const concrete = 0xb9afa0,
    paint = 0xd7d3bc,
    iron = 0x29383d,
    rubber = 0x202328
  const batches = new Map()
  const colliders = []
  function obstacle(x, z, w, d, angle = 0) {
    colliders.push([x, z, w / 2 + 0.26, d / 2 + 0.26, Math.cos(angle), Math.sin(angle)])
  }
  function shape(geometry) {
    const list = []
    batches.set(geometry, list)
    return (color, x, y, z, w, h, d, yaw = 0, tilt = 0, pitch = 0) => {
      const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch, yaw, tilt, 'YXZ'))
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
    const dx = b[0] - a[0],
      dz = b[1] - a[1]
    box(color, a[0] + dx / 2, y, a[1] + dz / 2, Math.hypot(dx, dz) + 0.03, h, width, -Math.atan2(dz, dx))
  }
  function label(text, x, y, z, w, h, yaw, fg, bg, font = 'bold 102px sans-serif') {
    if (!lettering) return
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
  const asphalt = new T.MeshStandardMaterial({ color: 0x6b6968, roughness: 0.48, map: grit })
  const pavement = new T.Mesh(new T.PlaneGeometry(285, 285), asphalt)
  pavement.rotation.x = -pi / 2
  pavement.receiveShadow = true
  group.add(pavement)
  for (let i = 0; i < 48; i++) {
    const x = rand() * 28 - 14,
      z = rand() * 27 - 13
    if (x > -6.6 && x < 2.2 && z < 0.5 && z > -3) continue
    const size = 0.32 + rand() * 1.43
    const wet = pick([0x4c575b, 0x586367, 0x485457])
    for (let j = 0; j < 3; j++)
      rod(
        wet,
        x + j * size * 0.32,
        0.001 + j * 0.0003,
        z + rand() * 0.17,
        size * (0.6 + rand()),
        0.001,
        size * (0.15 + 0.3 * rand()),
        0.13,
      )
  }

  // Taper car glass and pull the roof back from the hood.
  const cab = new T.BoxGeometry()
  const vertices = cab.getAttribute('position')
  for (let i = 0; i < vertices.count; i++) {
    if (vertices.getY(i) > 0) {
      vertices.setX(i, vertices.getX(i) * 0.86)
      vertices.setZ(i, vertices.getZ(i) * 0.69 - 0.055)
    }
  }
  cab.computeVertexNormals()
  const windscreen = shape(cab)
  function car(x, z, color, angle, wagon = false) {
    const c = Math.cos(angle),
      s = Math.sin(angle)
    const part = (shape, col, u, y, d, w, h, l, tilt = 0) =>
      shape(col, x + c * u + s * d, y, z + c * d - s * u, w, h, l, angle, tilt)
    const trim = 0x26343a,
      glass = 0x36444e
    const roof = wagon ? 1.59 : 1.43
    obstacle(x, z, 1.88, 4.42, angle)
    part(rod, 0x404144, 0, 0.01, 0, 2.46, 0.01, 5.1)
    part(box, trim, 0, 0.359, 0, 1.79, 0.28, 4.34)
    part(box, color, 0, 0.659, 0, 1.87, 0.49, 4.25)
    part(box, color, 0, 0.913, 0, 1.79, 0.137, 4.01)
    part(windscreen, glass, 0, (roof + 0.9) / 2, -0.19, 1.674, roof - 0.9, wagon ? 2.91 : 2.41)
    part(box, color, 0, roof, -0.34, 1.47, 0.092, wagon ? 2.08 : 1.71)
    for (const side of [-1, 1]) {
      part(box, color, 0.79 * side, (roof + 0.9) / 2, -0.156, 0.067, roof - 0.9, 0.11, side * 0.18)
      for (const d of [-0.94, 0.19]) part(box, iron, 0.94 * side, 0.844, d, 0.03, 0.042, 0.176)
      part(box, trim, 0.964 * side, 1.021, 0.814, 0.22, 0.115, 0.211)
      part(box, 0xffe2a1, 0.649 * side, 0.731, 2.131, 0.446, 0.147, 0.044)
      part(box, 0xb94437, 0.644 * side, 0.721, -2.131, 0.402, 0.218, 0.059)
      for (const d of [-1.43, 1.43]) {
        part(rod, rubber, 0.875 * side, 0.343, d, 0.674, 0.22, 0.674, pi / 2)
        part(rod, 0xa1a6a1, 0.989 * side, 0.343, d, 0.375, 0.025, 0.375, pi / 2)
        part(rod, iron, 1.004 * side, 0.343, d, 0.149, 0.025, 0.149, pi / 2)
      }
    }
    if (wagon) {
      for (const side of [-1, 1]) part(box, iron, 0.58 * side, roof + 0.08, -0.36, 0.071, 0.09, 1.86)
    }
    part(box, trim, 0, 0.643, 2.134, 0.807, 0.265, 0.033)
    for (const side of [-1, 1]) part(box, paint, 0, 0.433, side * 2.185, 0.351, 0.155, 0.042)
  }

  // Keep measured footprints and traffic lines in the same frame as collision.
  const bearing = (a, b) => Math.atan2(a[1] - b[1], b[0] - a[0])
  const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
  function patch(points, color, height) {
    const shape = new T.Shape(points.map(([x, z]) => new T.Vector2(x, -z)))
    const mesh = new T.Mesh(new T.ShapeGeometry(shape), new T.MeshStandardMaterial({ color }))
    mesh.rotation.x = -pi / 2
    mesh.position.y = height
    mesh.receiveShadow = true
    group.add(mesh)
  }
  function strip(path, width, shade, y) {
    path.slice(1).forEach((b, i) => line(shade, path[i], b, y, width, 0.002))
  }
  function curb(a, b, col = concrete, h = 0.16, w = 0.2) {
    line(col, a, b, h / 2, w, h)
    obstacle((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, distance(a, b), w, bearing(a, b))
  }
  strip(drive, 5.6, 0x636466, 0.001)
  strip(crossDrive, 7.3, 0x636466, 0.002)
  strip(barnes, 17.8, 0x535756, 0.004)
  strip(choban, 13.4, 0x67686a, 0.004)
  strip(avenue, 13.7, 0x505657, 0.006)
  for (const offset of [-3.37, 0, 3.5]) {
    const path = avenue.map(([x, z]) => [x, z + offset])
    if (!offset) strip(path, 0.14, 0xeabb5f, 0.009)
    else
      for (let i = 1; i < path.length; i++) {
        const [x, z] = path[i - 1],
          [u, v] = path[i]
        for (let j = 2; j < u - x - 3; j += 8.4) {
          const px = x + j
          if (Math.abs(px - crossDrive[1][0]) > 5.5)
            box(
              paint,
              px,
              0.009,
              z + (j * (v - z)) / (u - x),
              3.2,
              0.004,
              0.105,
              bearing(path[i - 1], path[i]),
            )
        }
      }
  }
  for (const side of [-1, 1]) {
    for (let i = 1; i < avenue.length; i++) {
      const [x, z] = avenue[i - 1],
        [u, v] = avenue[i]
      const count = Math.ceil((u - x) / 2)
      for (let j = 0; j < count; j++) {
        const t = (j + 0.5) / count,
          px = x + (u - x) * t
        if (Math.abs(px - crossDrive[1][0]) < 4.5) continue
        box(
          concrete,
          px,
          0.066,
          z + (v - z) * t + side * 7.81,
          (u - x) / count - 0.018,
          0.132,
          1.92,
          bearing(avenue[i - 1], avenue[i]),
        )
      }
    }
  }

  // North end is open grass, not another storefront or a through road.
  patch(
    [[84, -84], [frontLot[0][0], -84], frontLot[0], ...frontLot.slice(8).reverse(), [64, 9]],
    0x969158,
    0.022,
  )
  patch([[frontLot[0][0], -84], [-55, -84], [-55, -67], rearLot[3], rearLot[0]], 0x807f49, 0.021)
  patch(
    [
      [-38, -3],
      [-40, -67],
      [-57, -67],
      [-70, -8],
      [-62, -3],
    ],
    0x737847,
    0.025,
  )
  for (let i = 8; i < frontLot.length; i++) curb(frontLot[i], frontLot[(i + 1) % frontLot.length])
  for (let i = 0; i < 155; i++) {
    const x = 4 + rand() * 51,
      z = -rand() * 64 + (x > 7 ? 8 : -5)
    const size = rand() * 1.4 + 0.15
    tuft(pick([0x9d9859, 0xb29c53, 0x718240, 0x777d37]), x, 0.061, z, size, size * 0.32, size * 0.65, i)
  }
  for (let i = 0; i < 6; i++) {
    const z = -3.1 + i * 2
    const x = z < -0.4 ? 3.72 : 6.43
    box(0x70503c, x, 0.36, z, 0.14, 0.72, 0.14)
    if (i !== 1 && i !== 5) box(0x694d38, x, 0.53, z + 1, 0.12, 0.196, 2.09)
  }
  // The restaurant lot has one long row backing onto 116th and a short row
  // along the restaurant. Leave the driveway and the two-window stand clear.
  const paints = [0x343d49, 0x90352e, 0xe4e2da, 0x686b6f, 0xbbc5c7, 0x4c6178, 0x414338]
  function stalls(x, z, n, slope, yaw, occupied, spacing = 2.75) {
    for (let i = 0; i <= n; i++) {
      const u = i * spacing
      box(paint, x + u, 0.009, z + u * slope, 0.091, 0.006, 5.17, yaw)
      if (i < n && occupied.includes(i)) {
        car(x + u + spacing / 2, z + (u + spacing / 2) * slope, pick(paints), yaw + (i % 3 ? pi : 0), i % 2)
      }
    }
  }
  const slope = (frontLot[8][1] - frontLot[7][1]) / (frontLot[8][0] - frontLot[7][0])
  stalls(-28.6, 11.03, 12, slope, 0.048, [0, 1, 4, 11])
  stalls(-66, 12.85, 10, slope, 0.048, [0, 3, 7, 8, 9])
  stalls(-37.91, -0.85, 8, -0.033, 0.032, [1, 3, 5])
  stalls(-60.1, 1.6, 8, -0.017, 0.035, [0, 2, 6])
  stalls(rearLot[3][0] + 3.2, -62.4, 12, -0.029, 0.41, [1, 10])
  stalls(-37, -48.3, 11, -0.03, -0.78, [3, 6])
  stalls(-35, -45, 11, -0.03, -0.78, [2, 8, 9])
  for (let i = 0; i < 5; i++) line(paint, [-16.1 + i * 0.5, -3.67], [-14 + i * 0.5, 0.81], 0.008, 0.1, 0.005)
  for (let i = 0; i < 4; i++)
    stalls(-24 - i * 3.9, 44.8 + i * 12.7, 19, 0.26, -0.255, [0, 1, 3, 4, 5, 7, 10, 12, 13, 16, 17])
  // Leave a gap between the silver hatch and the red wagon for the walk-up.
  car(1.35, 3.35, 0xd6dcdf, pi / 2)
  car(-12.91, 3.85, 0xaa263a, pi / 2 + 0.048, true)
  car(-19.07, 4.22, 0x475363, pi / 2 + 0.045)
  car(-53, 23.98, 0xdcd4cd, pi / 2 + 0.053)
  car(32, 17.33, 0x304957, -pi / 2 + 0.052)

  // Si Señor. Open front bays with tables behind the glass, corrugated awning,
  // raised patio, folded red umbrellas, hedge and red-stained timber balustrade.
  const glazing = new T.BoxGeometry()
  const panes = shape(glazing)
  const [a, b, , e] = restaurant
  const yaw = bearing(a, e),
    width = distance(a, e),
    depth = distance(a, b)
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  const point = (u, v) => [e[0] + u * c + v * s, e[1] - u * s + v * c]
  function face(col, u, y, v, w, h, d, primitive = box, pitch = 0) {
    const [x, z] = point(u, v)
    primitive(col, x, y, z, w, h, d, yaw, 0, pitch)
  }
  obstacle(...point(-width / 2, -depth / 2), width, depth, yaw)
  const clay = 0xc29a69,
    brick = 0x81513d,
    dark = 0x473630
  face(clay, -width / 2, 2.4, -(depth + 3) / 2, width, 4.8, depth - 3)
  face(dark, -width / 2, 2, -3, width, 4, 0.23)
  face(0xd0c3b1, -width / 2, 0.095, 0, width + 0.18, 0.19, 6.5)
  face(0xb44531, -width / 2, 4.2, -1.5, width, 1.2, 3.12)
  face(dark, -width / 2, 4.85, -depth / 2, width + 0.23, 0.2, depth + 0.46)
  for (let i = 0; i <= 8; i++) {
    const u = (-i * (width - 1)) / 8 - 0.5
    face(clay, u, 1.9, -1.46, 1, 3.81, 3.11)
    face(brick, u, 0.44, 0.05, 1.03, 0.82, 0.19)
    if (i === 8) break
    const mid = u - (width - 1) / 16
    face(0x84b1ba, mid, 1.79, -0.08, 2.8, 3.16, 0.047, panes)
    face(dark, mid, 1.81, 0.04, 0.096, 3.22, 0.17)
    face(dark, mid, 2.92, 0.04, 2.8, 0.085, 0.17)
    if (i === 3) {
      for (const j of [-1, 1]) face(0xe2ba7e, mid + j * 0.17, 1.3, 0.15, 0.06, 0.48, 0.05)
    } else {
      face(brick, mid, 0.48, 0, 2.81, 0.92, 0.23)
      face(0xaf422a, mid, 0.8, -1.49, 2.55, 1.25, 1.97)
      face(clay, mid, 1.1, -1.26, 1.98, 0.15, 0.78)
      face(0xffdaa4, mid, 2.87, -1.23, 0.54, 0.59, 0.54, fir)
    }
  }
  face(0xbc4332, -width / 2, 3.54, 0.65, width + 0.19, 0.14, 1.67, box, 0.661)
  for (let i = 0; i < width; i += 0.129) face(0xd05239, -i, 3.626, 0.69, 0.041, 0.066, 1.68, box, 0.661)
  const sign = (name, u, w, fg, bg, font) => {
    const [x, z] = point(u, 0.129)
    label(name, x, 4.31, z, w, 0.834, yaw, fg, bg, font)
  }
  sign('Si Señor', -15.2, 5.72, '#ffdfa1', '#84352b', 'italic bold 149px serif')
  sign('FAMILY  MEXICAN  RESTAURANT', -5.32, 8.58, '#fff4c9', '#23785a')
  for (const u of [-1.87, -4.54, -7.21, -10.03]) {
    obstacle(...point(u, 1.88), 2.13, 1.23, yaw)
    face(iron, u, 0.941, 1.9, 0.91, 0.068, 0.91, rod)
    face(iron, u, 0.56, 1.9, 0.09, 0.75, 0.09, rod)
    face(iron, u, 1.74, 1.9, 0.048, 1.61, 0.048, rod)
    face(0xb53742, u, 2.056, 1.9, 0.48, 1.22, 0.48, fir)
    face(0x772733, u, 1.901, 1.9, 0.33, 0.069, 0.33, rod)
    for (const i of [-1, 1]) {
      face(iron, u + i * 0.735, 0.618, 1.9, 0.416, 0.055, 0.42)
      face(iron, u + i * 0.91, 0.874, 1.9, 0.054, 0.49, 0.45)
      for (const j of [-1, 1]) face(iron, u + i * 0.735, 0.39, 1.9 + j * 0.15, 0.33, 0.43, 0.037)
    }
  }
  for (let i = 0; i < 5; i++) {
    face(0x33522d, -0.59, 1.42, 0.54 + i * 0.55, 1.24, 2.7, 1.11, crown)
    face(0x496b37, -0.51, 2.22, 0.55 + i * 0.55, 1.07, 1.22, 0.89, tuft)
  }
  obstacle(...point(-0.46, 1.56), 1.21, 3.1, yaw)
  // North patio runs west, behind the kiosk.
  box(0x80513c, -3.88, 0.148, -17.7, 3.72, 0.297, 23.1, 0.032)
  for (const x of [-4.92, -2.17]) {
    curb([x, -6.12], [x - 0.75, -29], brick, 0.28)
    for (let i = 0; i <= 113; i++) box(0x793726, x - i * 0.0066, 0.83, -6.12 - i * 0.2, 0.083, 1.09, 0.089)
    box(0x9e4a31, x - 0.37, 1.42, -17.51, 0.139, 0.135, 22.93, 0.032)
  }
  curb([-5.28, -6.07], [-2.19, -6.07], brick, 0.28)
  box(0x8d3526, -3.725, 1.42, -6.06, 3.19, 0.143, 0.129)
  for (let i = 0; i <= 15; i++) box(0x843424, -5.28 + i * 0.206, 0.833, -6.06, 0.1, 1.1, 0.099)

  // Across the avenue and parking lot, two separate blocks of the campus.
  campus.forEach(([south, north], index) => {
    const angle = bearing(north, south),
      w = distance(south, north),
      floors = index ? 3 : 6
    const x = (north[0] + south[0]) / 2,
      z = (north[1] + south[1]) / 2
    const wall = index ? 0xc3b198 : 0xb6afa3
    const part = (col, u, y, v, width, height, depth) =>
      box(
        col,
        x + Math.cos(angle) * u + Math.sin(angle) * v,
        y,
        z + Math.cos(angle) * v - Math.sin(angle) * u,
        width,
        height,
        depth,
        angle,
      )
    part(wall, 0, floors * 2, -25.8, w, floors * 4, 49.8)
    for (let i = 0; i < floors; i++) {
      part(!index && i < 4 ? 0x494441 : 0x577277, 0, 2 + 4 * i, -0.56, w, 3.53, 0.78)
      part(wall, 0, 3.98 + 4 * i, 0, w + 0.52, 0.65, 0.65)
    }
    for (let i = -w / 2; i < w / 2; i += 3.74) part(wall, i, floors * 2, -0.08, 0.31, floors * 4, 0.85)
    label(
      index ? 'L I F E   T I M E' : 'L I F E   T I M E    W O R K',
      x,
      floors * 4 - 2,
      z - 0.77,
      23,
      2.77,
      angle,
      '#f4f3db',
      '#353d40',
    )
  })

  function tree(x, z, h, evergreen = false) {
    obstacle(x, z, 0.42, 0.42)
    rod(0x594631, x, h * 0.34, z, h * 0.046, h * 0.68, h * 0.046)
    if (evergreen) {
      for (let j = 0; j < 6; j++) {
        const w = h * (0.45 - j * 0.052)
        // Stagger the branch tips without changing the seeded street layout.
        for (let side = 0; side < 5; side++) {
          const a = side * 1.257 + j * 2.4 + x,
            r = w * (0.25 + 0.05 * Math.sin(6 * a))
          tuft(
            j < 2 ? 0x2b4a40 : 0x41684f,
            x + r * Math.cos(a),
            h * (0.231 + j * 0.106 + 0.022 * Math.sin(3 * a)),
            z + r * Math.sin(a),
            w * 0.49,
            h * 0.135,
            w * 0.33,
            -a,
          )
        }
        fir(
          [0x29463d, 0x305345, 0x38604d, 0x456853, 0x497159, 0x598263][j],
          x,
          h * (0.31 + j * 0.107),
          z,
          w,
          0.398 * h,
          w,
          rand(),
        )
      }
      return
    }
    const colors = pick([
      [0x863829, 0xb34e29, 0xe18434],
      [0xab672e, 0xd68d35, 0xe5af50],
      [0x5b632e, 0x898439, 0xaea853],
      [0x73303b, 0xa63633, 0xc95935],
    ])
    for (let i = 0; i < 6; i++) {
      const theta = i * 2.4,
        r = h * (0.12 + rand() * 0.104)
      const px = x + Math.cos(theta) * r,
        pz = z + Math.sin(theta) * r
      rod(0x504331, (px + x) / 2, h * 0.476, (pz + z) / 2, 0.128, 0.387 * h, 0.128, -theta, -0.51)
      crown(colors[i % 2], px, h * (0.64 + rand() * 0.075), pz, h * 0.395, h * 0.448, h * 0.39, theta)
      tuft(colors[2], px + 0.18, h * 0.799, pz + 0.32, h * 0.27, h * 0.314, h * 0.3)
    }
    crown(colors[2], x, h * 0.89, z, h * 0.384, h * 0.37, h * 0.424)
  }

  function bed(x, z, w, d) {
    obstacle(x, z, w, d)
    box(concrete, x, 0.12, z, w, 0.24, d)
    box(0x53452f, x, 0.233, z, w - 0.29, 0.04, d - 0.29)
    for (let j = 0; j < w * d * 0.85; j++) {
      const u = x + (rand() - 0.5) * (w - 0.9),
        v = z + (rand() - 0.5) * (d - 0.9)
      const h = 0.54 + rand() * 0.55
      tuft(pick([0x546437, 0x71824b, 0x3d5e45, 0x455233]), u, 0.29 + h * 0.23, v, h * 1.62, h, h * 1.56, j)
      if (j % 2 === 0) tuft(0x8b9545, u, h * 0.778, v + 0.19, h * 0.84, h * 0.55, h * 0.78)
    }
  }

  function lamp(x, z) {
    obstacle(x, z, 0.35, 0.35)
    rod(iron, x, 3.26, z, 0.127, 6.52, 0.127)
    rod(0x646367, x, 0.31, z, 0.36, 0.62, 0.36)
    box(iron, x, 6.38, z - 0.556, 0.1, 0.14, 1.14)
    box(iron, x, 6.32, z - 1.17, 0.41, 0.19, 0.85)
    box(0xffe6ae, x, 6.207, z - 1.17, 0.379, 0.082, 0.764)
  }

  bed(-33, -31.65, 6.44, 2.63)
  bed(-25.7, 12.61, 4.99, 1.38)
  bed(-40.41, 13.7, 5.28, 1.9)
  for (const x of [-44, -49, -55]) {
    for (let i = 0; i < 9; i++) tree(x - rand() * 2, -7 - i * 5, 10 + rand() * 11, true)
  }
  for (let i = 0; i < 36; i++) {
    const z = -94 + i * 5.3
    tree(89 - 0.224 * z + rand() * 6, z, 14 + 19 * rand(), true)
    tree(-80 + i * 4, -91 - 11 * rand(), 12 + 13 * rand(), i % 4 !== 0)
    tree(-104, z, 13 + 9 * rand(), i % 3 !== 0)
  }
  for (let i = 0; i < 12; i++) {
    const x = -22 + i * 6.28
    const z = 29.62 - x * 0.047
    bed(x, z, 6.23, 1.92)
    if (i % 2 === 0) tree(x, z, 5.4 + rand() * 2.33)
  }
  for (const [x, z] of [
    [-38.69, 13.7],
    [-26.37, 12.7],
    [-71.45, 8.78],
    [3.12, -34.5],
  ])
    tree(x, z, 7.5 + rand() * 3.1)
  for (const [x, z] of [
    [-5.07, 12.6],
    [-49, 15.11],
    [-41, -42.2],
    [29.04, 28.5],
    [-20, 30.09],
  ])
    lamp(x, z)
  for (let i = 0; i < 120; i++) {
    const x = rand() * 36 - 28,
      z = rand() * 16 - 3
    tuft(pick([0xa05531, 0xb08437, 0x8e4027, 0x84502d]), x, 0.017, z, 0.128, 0.017, 0.083, rand() * pi)
  }

  const matte = new T.MeshStandardMaterial({ roughness: 0.79, flatShading: true })
  const glass = new T.MeshStandardMaterial({
    roughness: 0.21,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  })
  for (const [geometry, items] of batches) {
    const material = geometry === glazing ? glass : matte
    const mesh = new T.InstancedMesh(geometry, material, items.length)
    mesh.castShadow = mesh.receiveShadow = material !== glass
    const color = new T.Color()
    items.forEach(([matrix, value], i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, color.set(value))
    })
    group.add(mesh)
  }

  return {
    blocked(x, z) {
      if (x < -75 || x > 40 || z < -56 || z > 41) return true
      return colliders.some(
        ([a, b, w, d, c, s]) =>
          Math.abs((x - a) * c - (z - b) * s) < w && Math.abs((z - b) * c + (x - a) * s) < d,
      )
    },
  }
}
