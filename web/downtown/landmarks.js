import * as T from 'three'
import { cream, glass, gold, half, iron, randomStream, wood } from '../city/kit.js'
import { drape } from '../city/grade.js'
import { WALK } from '../terrain.js'

// OSM positions in a street-aligned frame centred on Pioneer Courthouse Square.
// A positive second coordinate follows Broadway towards PSU. Widths, rises and
// architectural profiles below are visual estimates, not a survey.
const angle = 0.367,
  u = Math.cos(angle),
  v = Math.sin(angle)
const point = (t, s) => [-180 + u * t - v * s, -1320 + v * t + u * s]
const sides = [-1, 1]
const brick = 0xa7573c,
  granite = 0x68655c,
  bronze = 0x43635c,
  stone = 0xcabda7

// A repeating running bond in metre UVs. Split exactly on the DEM triangles
// so the paving stays flush with the walk surface, including at the corners.
function paving(group, rise, step) {
  const positions = [],
    uv = [],
    colors = []
  function surface(points, y, tint) {
    const color = new T.Color(tint)
    drape(
      points.map(([t, s]) => {
        const [x, z] = point(t, s)
        return [x, y, z]
      }),
      (...tri) => {
        for (const [x, h, z] of tri) {
          positions.push(x, rise(x, z) + h, z)
          uv.push(((x + 180) * u + (z + 1320) * v) / 6.4, ((z + 1320) * u - (x + 180) * v) / 6.4)
          colors.push(...color.toArray())
        }
      },
      step,
    )
  }
  surface(
    [
      [-33, -32],
      [-33, 32],
      [33, 32],
      [33, -32],
    ],
    WALK + 0.012,
    0xffffff,
  )
  for (const r of [15.75, 18.05]) {
    const arc = (a, d) => [Math.cos(a) * d - 2.5, Math.sin(a) * d - 0.8]
    for (let i = 0; i < 80; i++) {
      const a = (i * Math.PI) / 40,
        b = ((i + 1) * Math.PI) / 40
      surface([arc(a, r), arc(b, r), arc(b, r + 0.32), arc(a, r + 0.32)], WALK + 0.021, 0xc29d8b)
    }
  }
  const mesh = new T.BufferGeometry()
  mesh.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  mesh.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  mesh.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  mesh.computeVertexNormals()
  const material = new T.MeshPhongMaterial({
    vertexColors: true,
    color: brick,
    specular: 0x3c3733,
    shininess: 42,
  })
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1024
    const ctx = canvas.getContext('2d'),
      random = randomStream(701)
    ctx.fillStyle = '#806456'
    ctx.fillRect(0, 0, 1024, 1024)
    for (let j = 0; j < 64; j++) {
      for (let i = -1; i < 32; i++) {
        const x = i * 32 + (j % 2) * 16,
          y = j * 16
        ctx.fillStyle = `hsl(${10 + 9 * random()}, ${30 + 12 * random()}%, ${39 + 13 * random()}%)`
        ctx.fillRect(x + 0.6, y + 0.6, 30.8, 14.8)
        ctx.fillStyle = '#fee1ac44'
        ctx.fillRect(x + 1, y + 1, 29, 0.75)
        ctx.fillStyle = '#41221266'
        ctx.fillRect(x + 1, y + 14, 30, 1)
      }
    }
    const map = new T.CanvasTexture(canvas)
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.anisotropy = 4
    map.colorSpace = T.SRGBColorSpace
    material.color.setHex(0xffffff)
    material.map = map
  }
  const floor = new T.Mesh(mesh, material)
  floor.receiveShadow = true
  group.add(floor)
}

// Curved banks follow the inside of the path (way 392891386). Leave aisles
// at the diagonals, the Yamhill gate and the entrance to the TriMet centre.
function seating(place) {
  for (const [begin, end, rows, inner = 19] of [
    [0.92, 1.2, 4],
    [1.65, 2.23, 5],
    [2.49, 2.75, 3],
    // The small bank ends well short of the diagonal cafe frontage.
    [3.58, 3.83, 3, 13.15],
    [4.31, 4.73, 5],
  ]) {
    const n = Math.ceil((end - begin) / 0.13)
    const delta = (end - begin) / n
    for (let i = 0; i < n; i++) {
      const a = begin + (i + 0.5) * delta,
        mid = inner + 0.4 * rows
      const span = (r) => 2 * r * Math.tan(delta / 2)
      place(
        -2.5 + mid * Math.cos(a),
        -0.8 + mid * Math.sin(a),
        a - half,
        span(mid),
        rows * 0.8,
        rows * 0.34,
        (f, near) => {
          for (let k = 0; k < rows; k++) {
            const h = (k + 1) * 0.34,
              s = 0.4 + k * 0.8 - rows * 0.4
            const w = span(mid + s + 0.4)
            f.box(k % 2 ? 0x944937 : brick, 0, h / 2 - 0.24, s, w, h + 0.48, 0.81)
            if (near) f.box(0xd59872, 0, h - 0.04, s - 0.4, w, 0.08, 0.09)
          }
        },
      )
    }
  }
}

function column(f, near) {
  f.box(0xa66d53, 0, 0.25, 0, 0.91, 0.68, 0.91)
  f.rod(0xc08e70, 0, 2.79, 0, 0.63, 4.6)
  for (const y of [0.64, 4.88, 5.14]) f.rod(0xe3ba96, 0, y, 0, 0.87, 0.18)
  f.box(0xb98664, 0, 5.31, 0, 1.04, 0.21, 1.04)
  if (!near) return
  for (let y = 1; y < 4.85; y += 0.49) f.rod(0x975d40, 0, y, 0, 0.642, 0.032)
  for (let j = 0; j < 6; j++) {
    const a = (j * Math.PI) / 3
    f.part('crown', gold, 0.38 * Math.cos(a), 5, 0.38 * Math.sin(a), 0.27, 0.29, 0.27)
  }
}

function weather(f, near) {
  f.rod(granite, 0, 0.18, 0, 1.52, 0.44)
  f.rod(bronze, 0, 0.67, 0, 1.02, 0.58)
  f.rod(iron, 0, 4.62, 0, 0.44, 7.7)
  f.rod(bronze, 0, 7.96, 0, 1.08, 0.3)
  f.rod(gold, 0, 8.15, 0, 0.85, 0.1)
  f.part('crown', 0xcad5dc, 0, 9.08, 0, 1.95, 1.96, 1.95)
  f.rod(iron, 0, 9.08, 0, 1.86, 0.07)
  if (!near) return
  for (let j = 0; j < 6; j++) {
    const a = (j * Math.PI) / 3
    f.rod(bronze, Math.cos(a) * 0.32, 4.44, Math.sin(a) * 0.32, 0.085, 7.03)
  }
  for (let j = 0; j < 27; j++) {
    const y = 1.27 + j * 0.23
    f.rod(0xaba68a, 0, y, 0, 0.55, 0.041)
    f.part('bulb', j < 15 ? 0xffb34f : 0x9fbea8, 0, y, 0.29, 0.11, 0.11, 0.11)
  }
  for (const side of sides) {
    f.link(bronze, 0.1, [0, 6.48, 0], [side * 1.33, 7.6, 0])
    f.part('crown', bronze, side * 1.39, 7.74, 0, 0.5, 0.65, 0.99, -0.33)
  }
}

// Pair of granite cascades on either side of the visitor-centre walkway.
// The narrow walk is open all the way to the recessed ticket-office doors.
function fountain(place) {
  place(-20.58, -0.26, -half, 8.1, 2.67, 3.56, (f) => {
    f.box(granite, 0, 1.41, 0, 8.1, 4.12, 2.67)
    f.box(glass, 0, 1.32, 1.36, 2.82, 2.69, 0.13)
    for (const x of [-1.39, 0, 1.39]) f.box(iron, x, 1.34, 1.45, 0.11, 2.7, 0.12)
    f.box(cream, 0, 2.97, 1.43, 3.44, 0.65, 0.34)
    f.sign('TriMet', 0, 2.97, 1.615, 2.62, 0.53, '#214778', '#fff')
    f.box(stone, 0, 3.53, 0, 8.29, 0.16, 3.19)
  })
  for (const side of sides) {
    place(-14.4, -0.26 + side * 3.72, -half, 4.52, 9.71, 1.7, (f, near) => {
      f.box(granite, 0, -0.16, 0, 4.52, 0.71, 9.71)
      f.box(0x537c83, 0, 0.208, 0, 4.18, 0.043, 9.44)
      for (const edge of sides) f.box(stone, edge * 2.18, 0.14, 0, 0.21, 0.54, 9.71)
      for (let j = 0; j < 8; j++) {
        const z = j * 0.79 - 4.5,
          h = 3.26 - j * 0.37
        f.box(granite, 0, h / 2, z, 4.39, h, 0.8)
        f.box(0x67969d, 0, h, z, 3.87, 0.075, 0.81)
        f.box(0x9bc7c8, 0, h - 0.17, z + 0.41, 3.87, 0.41, 0.045)
        if (near) {
          f.box(0xd0e5d8, 0, h - 0.325, z + 0.44, 3.86, 0.091, 0.24)
          for (let k = 0; k < 11; k++)
            f.box(0xcce6e0, Math.sin(k * 33 + j * 11) * 1.82, h - 0.14, z + 0.45, 0.064, 0.36, 0.056)
        }
      }
    })
  }
  for (const [t, s] of [
    [-21.09, -4.95],
    [-25.03, -0.66],
    [-21.61, 4.25],
  ]) {
    place(t, s, 0, 0.3, 0.3, 11, (f) => {
      f.rod(0x9a927e, 0, 5.5, 0, 0.16, 11)
      f.part('crown', gold, 0, 11, 0, 0.29, 0.31, 0.29)
    })
  }
}

function cart(f, near, name, color) {
  f.box(iron, 0, 0.32, 0, 4.3, 0.18, 2.04)
  f.box(color, 0, 0.79, 0, 4.31, 0.94, 2.06)
  f.box(color, 0, 1.87, -0.98, 4.31, 1.29, 0.11)
  f.box(iron, 0, 2.57, 0, 4.42, 0.19, 2.16)
  for (const s of sides) {
    f.box(color, 2.1 * s, 1.85, 0, 0.11, 1.31, 2.05)
    f.box(color, 1.85 * s, 1.85, 0.99, 0.54, 1.31, 0.11)
    f.part('tire', 0x252929, 1.28 * s, 0.32, 1, 0.62, 0.62, 0.21)
    f.part('tire', granite, 1.28 * s, 0.32, 1.11, 0.33, 0.33, 0.06)
    f.link(iron, 0.034, [1.54 * s, 2.09, 1], [1.54 * s, 2.49, 1.86])
  }
  f.box(wood, 0, 1.23, 1.15, 3.18, 0.115, 0.52)
  f.box(cream, 0, 2.49, 1.45, 3.44, 0.09, 0.98, 0, 0.11)
  f.box(color, 0, 2.91, 0.83, 3.96, 0.69, 0.14)
  f.sign(name, 0, 2.91, 0.91, 3.85, 0.61, '#263633', '#ffe5ac')
  if (!near) return
  f.box(granite, 0, 1.35, -0.46, 4, 0.21, 0.92)
  f.box(iron, -0.85, 1.57, -0.45, 1.21, 0.22, 0.62)
  for (let k = 0; k < 6; k++) f.rod(k % 2 ? cream : 0xc33b27, k * 0.19 + 0.15, 1.65, -0.18, 0.13, 0.4)
  f.box(iron, 1.24, 1.41, 0.97, 0.45, 0.31, 0.12)
  f.box(iron, -1.84, 1.84, 1.06, 0.48, 0.84, 0.03)
  for (let k = 0; k < 8; k++) {
    f.box(cream, -1.84, 1.58 + 0.08 * k, 1.08, 0.31 + 0.044 * (k % 3), 0.018, 0.01)
    f.part('bulb', 0xffd09c, k * 0.44 - 1.54, 2.39, 1.85, 0.079, 0.09, 0.079)
  }
}

function square(place) {
  seating(place)
  fountain(place)
  place(-7.27, -13.44, -half, 1.37, 1.37, 10.06, weather)
  // The south colonnade shelters three segments. Only four columns stand
  // on the north edge, leaving the mid-block crossing open on both sides.
  for (const t of [-26.87, -2.43, 1.2, 25.57]) place(t, -30, 0, 0.91, 0.91, 5.42, column)
  for (const t of [-26.52, -21.51, -16.74, -11.85, -6.92, -2.06, 1.71, 6.59, 11.23, 16.37, 21.34, 26.18])
    place(t, 29.34, 0, 0.91, 0.91, 5.42, column)
  for (const [t, width] of [
    [-14.21, 15.1],
    [-0.18, 4.28],
    [13.96, 15.25],
  ]) {
    place(t, 29.12, 0, 0, 0, 0, (f, near) => {
      f.box(bronze, 0, 5.57, 0, width, 0.31, 3.92)
      for (const side of sides) {
        f.box(0x738783, 0, 5.98, side * 0.95, width, 0.14, 2.04, 0, side * 0.24)
        f.box(iron, 0, 5.56, side * 1.92, width, 0.13, 0.16)
        if (near)
          for (let x = -width / 2; x <= width / 2; x += 0.89)
            f.box(iron, x, 6.07, side * 0.95, 0.065, 0.077, 2.04, 0, side * 0.24)
      }
    })
  }
  // OSM cart pins: 12026564970, 12308502027, 12308502026.
  for (const [t, s, a, name, color] of [
    [-20.23, 23.84, Math.PI + 0.22, 'Fried Egg I’m in Love', 0xf1b621],
    [-10.53, 24.96, Math.PI, 'Rollin’ Fresh', 0x29827e],
    [9.94, 25.27, Math.PI, 'The Block', 0x88382d],
  ])
    place(t, s, a, 4.31, 2.21, 2.81, (f, near) => cart(f, near, name, color))
}

// Three sandstone storeys. The western wings project towards Sixth Avenue.
// The GIS footprint supplies ground collision and the white-model envelope.
function courthouse(place) {
  const sand = 0xd6bf9b,
    trim = 0xeee1bd,
    roof = 0x5a655d
  place(77.32, -0.78, 0, 0, 0, 0, (f, near) => {
    f.box(granite, 0, -0.46, 0, 36.96, 3.5, 38.2)
    f.box(sand, 0, 8.18, 0, 36.82, 13.88, 38)
    for (const y of [1.35, 6.1, 14.86, 15.34]) f.box(trim, 0, y, 0, 37.72, 0.33, 38.88)
    f.part('tent', roof, 0, 18.01, 0, 38.31, 5.12, 39.69)
    for (const side of sides) {
      for (const x of [-14, -7.6, 7.6, 14]) {
        f.box(sand, x, 17.51, 13.1 * side, 1.43, 4.37, 1.3)
        f.box(trim, x, 19.71, 13.1 * side, 1.73, 0.4, 1.61)
      }
    }
    for (const a of [0, half, Math.PI, -half]) {
      const s = Math.abs(Math.cos(a)) > 0.5 ? 19 : 18.41
      const box = (c, x, y, z, w, h, d) =>
        f.box(c, Math.cos(a) * x - Math.sin(a) * z, y, Math.sin(a) * x + Math.cos(a) * z, w, h, d, a)
      box(sand, 0, 8.04, s + 0.31, 10.74, 14.69, 0.75)
      box(trim, 0, 6.03, s + 0.29, 11.12, 0.36, 1.42)
      box(trim, 0, 15.34, s + 0.56, 12.38, 0.41, 1.63)
      f.part('tent', trim, -Math.sin(a) * s, 16.77, Math.cos(a) * s, 12.68, 2.63, 4.41, a)
      for (let i = -4; i <= 4; i++) {
        const x = i * 3.95,
          z = s + (Math.abs(i) <= 1 ? 0.69 : 0)
        const door = i === 0
        box(glass, x, door ? 3.25 : 3.62, z, 2.14, door ? 4.19 : 3.24, 0.15)
        box(glass, x, 8.85, z, 1.91, 3.81, 0.14)
        box(glass, x, 12.97, z, 1.8, 1.69, 0.14)
        box(trim, x, 11.05, z + 0.09, 2.53, 0.32, 0.54)
        box(trim, x + 1.84, 10.56, z, 0.51, 8.36, 0.45)
        if (!near) continue
        const X = Math.cos(a) * x - Math.sin(a) * z,
          Z = Math.sin(a) * x + Math.cos(a) * z
        f.part('tire', glass, X, 4.99, Z, 2.14, 1.43, 0.13, a)
        box(trim, x, 6.87, z + 0.1, 2.36, 0.22, 0.49)
        box(trim, x, 8.87, z + 0.1, 0.075, 3.87, 0.09)
        box(trim, x, 9.2, z + 0.1, 1.99, 0.07, 0.09)
        box(stone, x, 3.66, z + 0.1, 0.11, 3.85, 0.11)
        box(stone, x, 4.29, z + 0.1, 2.15, 0.09, 0.11)
        for (const side of sides) box(trim, x + side * 0.84, 10.7, z + 0.22, 0.2, 0.44, 0.24)
      }
    }
    // Octagonal lantern, arched openings, flared eaves, cupola and finial.
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        x = -Math.sin(a),
        z = Math.cos(a)
      f.box(trim, x * 2.58, 21.94, z * 2.58, 2.27, 6.21, 0.45, a)
      f.box(glass, x * 2.82, 22.12, z * 2.82, 1.26, 2.88, 0.18, a)
      f.part('tire', glass, x * 2.82, 23.56, z * 2.82, 1.26, 1.26, 0.18, a)
      f.box(roof, x * 2.91, 25.02, z * 2.91, 2.76, 0.37, 0.81, a)
    }
    f.part('crown', roof, 0, 25.06, 0, 6.67, 5.04, 6.67)
    f.rod(iron, 0, 27.65, 0, 0.2, 2.07)
    f.part('crown', gold, 0, 28.42, 0, 0.52, 0.52, 0.52)
  })
  place(57.62, -0.78, half, 9.06, 5, 1.44, (f) => {
    for (let j = 0; j < 8; j++)
      f.box(stone, 0, 0.075 * j - 0.15, 2.18 - j * 0.625, 8.27, j * 0.15 + 0.61, 0.63)
    for (const side of sides) f.box(sand, side * 4.14, 0.48, 0, 0.54, 2.14, 5)
  })
}

// The tree point (OSM 4129299782) already supplies the trunk and collider.
// Extend its copper canopy inside the concave glass wall of Millar Library.
function library(place) {
  place(-178.17, 952.55, 0, 0, 0, 0, (f, near) => {
    const colors = [0x974834, 0xc16c37, 0x9b4435, 0xcc8449]
    f.rod(0x5f4637, 0, 5.2, 0, 0.61, 10.6)
    for (let j = 0; j < (near ? 20 : 9); j++) {
      const a = j * 2.4,
        r = 3 + (j % 3) * 2,
        y = 10 + (j % 7)
      const x = Math.cos(a) * r,
        z = Math.sin(a) * r
      f.link(0x695142, 0.23, [0, 5.11 + (j % 5), 0], [x, y, z])
      for (let k = 0; k < 3; k++) f.leaf(3 + (j % 4), x, y, z, 9, 10.5, a + (k * Math.PI) / 3, colors[j % 4])
    }
  })
  place(-179.46, 951.62, 0, 0, 0, 0, (f, near) => {
    for (let i = 0; i < 20; i++) {
      const a = half + ((i + 0.5) * Math.PI) / 20,
        heading = a + half
      const x = 13.44 * Math.cos(a),
        z = 13.44 * Math.sin(a)
      f.box(iron, x, 8.74, z, 2.23, 17.57, 0.17, heading)
      if (!near) continue
      for (let l = 0; l < 5; l++) {
        const y = 1.95 + l * 3.45
        f.pane((l + i) % 2, x * 0.99, y, z * 0.99, 2.05, 3.2, heading, 0xb7d1dc)
        f.box(0x87999e, x * 0.99, y + 1.65, z * 0.99, 2.18, 0.12, 0.15, heading)
      }
    }
  })
}

function skybridges(place, rise) {
  // Elevated OSM footways around Smith, Cramer, Lincoln and the two garages.
  // Use one level across adjoining spans and leave street-level passage clear.
  const parts = [
    [-94.77, 761.54, -94.9, 742.44, true],
    [-80.9, 822.9, -80.66, 840.93, true],
    [-80.81, 837.12, 7.23, 836.42],
    [7.23, 836.42, 7.2, 822.42],
    [-11, 836.55, -11, 844.4],
    [-83.11, 902.21, -82.44, 920.06, true],
    [-83, 906.46, -0.07, 906.04],
    [-0.07, 906.04, 0, 900.38],
    [-23.56, 905.98, -23.5, 920.35],
  ]
  for (const [t0, s0, t1, s1, enclosed] of parts) {
    const w = Math.hypot(t1 - t0, s1 - s0) + 0.7
    const a = Math.atan2(s1 - s0, t1 - t0)
    const t = (t0 + t1) / 2,
      s = (s0 + s1) / 2
    const h = 7.65
    const datum = rise(...point(-45, s < 800 ? 752 : s < 872 ? 837 : 906))
    place(
      t,
      s,
      a,
      0,
      0,
      0,
      (f, near) => {
        f.box(stone, 0, h, 0, w, 0.71, 3.33)
        const count = Math.ceil(w / 2.43)
        if (enclosed) {
          f.box(glass, 0, h + 1.73, 0, w, 3.1, 3.02)
          f.box(stone, 0, h + 3.38, 0, w, 0.27, 3.44)
        }
        for (const side of sides) {
          const z = side * 1.53
          f.box(iron, 0, h + 1.43, z, w, 0.12, 0.13)
          f.box(0x716e65, 0, h - 0.57, z, w, 0.64, 0.28)
          if (!near) continue
          for (let j = 0; j < count; j++) {
            const x = ((j + 0.5) * w) / count - w / 2
            f.box(iron, x, h + (enclosed ? 1.76 : 0.89), z, 0.105, enclosed ? 3 : 1.13, 0.12)
            if (!enclosed) f.link(iron, 0.076, [x, h + 0.3, z], [x + w / count, h + 1.44, z])
          }
        }
        if (w > 40) {
          // Read southbound on Broadway, looking at the bridge over Harrison.
          const harrison = s > 872
          const text = harrison ? 'LET KNOWLEDGE SERVE THE CITY' : 'PORTLAND STATE UNIVERSITY'
          const bg = harrison ? '#c3b59f' : '#16483d',
            ink = harrison ? '#323735' : '#f3ebc4'
          f.box(harrison ? stone : 0x16483d, 0, h + 0.51, 0, 15.54, 1.64, 3.48)
          f.sign(text, 0, h + 0.51, -1.75, 15.2, 1.49, bg, ink, Math.PI)
        }
      },
      datum,
    )
  }
}

// Upper classroom boxes of the cedar-clad north pavilion. Keep the first
// storey open for the independent storefronts and the public passage.
function karlMiller(place, rise) {
  const base = rise(...point(2.3, 873.08))
  for (const [x, z, a, w] of [
    [-1, 844.08, Math.PI, 38.48],
    [-20.14, 854.46, half, 20.53],
    [18.11, 850.89, -half, 13.87],
  ]) {
    place(
      x,
      z,
      a,
      0,
      0,
      0,
      (f, near) => {
        for (let i = 0; i < 4; i++) {
          const h = 6.61 + i * 4.36,
            d = [1.31, 0.71, 1.87, 0.93][i]
          f.box(0xb88953, 0, h, d / 2, w, 4.36, d)
          f.box(glass, 0, h + 0.14, d, w - 1.34, 2.52, 0.12)
          if (!near) continue
          const n = Math.ceil((w - 1.35) / 2.6),
            pitch = (w - 1.35) / n
          for (let j = 0; j < n; j++) {
            f.pane(
              (i + j) % 2,
              pitch * (j + 0.5 - n / 2),
              h + 0.14,
              d + 0.09,
              pitch - 0.09,
              2.41,
              0,
              0xd1dce2,
            )
          }
          for (let j = 0; j < 5; j++) f.box(0x906038, 0, h - 2.11 + j * 0.205, d, w, 0.031, 0.04)
        }
      },
      base,
    )
  }
}

function campus(place, rise) {
  karlMiller(place, rise)
  library(place)
  skybridges(place, rise)
  for (const [x, z, a, name] of [
    [-52.38, 871.39, -half, 'SMITH MEMORIAL STUDENT UNION'],
    [-113.41, 873.26, half, 'SMITH MEMORIAL STUDENT UNION'],
    [-52.33, 713.18, -half, 'LINCOLN HALL'],
    [-175.12, 928.28, -half, 'MILLAR LIBRARY'],
  ]) {
    place(x, z, a, 0, 0, 0, (f) => {
      const w = name.length > 15 ? 10.12 : 6.54
      f.box(iron, 0, 3.26, 0.72, w, 0.88, 2)
      f.sign(name, 0, 3.26, 1.74, w - 0.1, 0.77, '#194238', '#f7eed6')
      for (const side of sides) {
        f.box(glass, side * 0.82, 1.48, 0.39, 1.54, 2.91, 0.16)
        f.box(gold, side * 0.24, 1.16, 0.5, 0.055, 0.67, 0.089)
        f.link(iron, 0.06, [side * 2.89, 4.41, 0], [side * 2.89, 3.55, 1.61])
      }
    })
  }
  // PSU Urban Plaza, on opposite sides of the east–west streetcar tracks.
  for (const [t, s, a, w, d] of [
    [85.61, 813.25, half, 8.68, 2.37],
    [66.24, 834.09, 0, 17.25, 2.77],
  ]) {
    place(t, s, a, w, d, 0.53, (f, near) => {
      f.box(granite, 0, 0.15, 0, w, 0.72, d)
      f.box(0x598996, 0, 0.53, 0, w - 0.5, 0.06, d - 0.46)
      for (let x = 1.18 - w / 2; x < w / 2 - 0.6; x += 1.86) {
        f.rod(0x9ec3cc, x, 0.92, 0, 0.13, 0.8)
        if (near)
          for (let j = 0; j < 6; j++) {
            const q = (j * Math.PI) / 3
            f.link(0xbadad7, 0.037, [x, 1.31, 0], [x + 0.31 * Math.cos(q), 0.54, 0.31 * Math.sin(q)])
          }
      }
    })
  }
}

export function landmarks(index, { rect, group, step }, rise) {
  function place(t, s, a, w, d, h, draw, datum) {
    const [x, z] = point(t, s)
    if (w) rect(x, z, angle + a, w, d, h)
    if (Math.abs(t) < 33 && Math.abs(s) < 32) datum = rise(x, z) + WALK + 0.012
    index(x, z, (frame, near, batch) => {
      draw(datum == null ? frame(x, z, angle + a) : batch.frame(x, z, angle + a, datum), near)
    })
  }
  paving(group, rise, step)
  square(place)
  courthouse(place)
  campus(place, rise)
}
