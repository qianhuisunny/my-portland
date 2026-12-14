// Beams are installed at their own ground heights to follow the curb. Roof
// faces share one datum so the two sheds meet exactly along their clerestory.
import { half, iron, wood } from '../city/kit.js'
import { black, enamel, silver, potted } from './joinery.js'
import { print } from './lettering.js'
const cedar = [0xaa6d3c, 0x995734, 0x965c32, 0x774024, 0xb37742]
const timber = 0x694027
const roofTin = 0x615a4e

function rail(f, w, near, check) {
  const n = Math.ceil(w / 1.57)
  f.box(timber, 0, 0.997, 0, w + 0.09, 0.113, 0.158)
  f.box(cedar[0], 0, 1.063, 0, w + 0.116, 0.046, 0.174)
  f.box(cedar[3], 0, 0.096, 0, w, 0.136, 0.089)
  for (let j = 0; j <= n; j++) {
    const x = (j / n - 0.5) * w
    f.box(cedar[j % 3], x, 0.51, 0, 0.115, 0.987, 0.143)
    f.box(black, x, 0.11, 0.011, 0.133, 0.21, 0.173)
    if (check && j < n) {
      print(f, 'bavaria', x + w / n / 2, 0.563, 0.081, w / n - 0.101, 0.742)
      print(f, 'bavaria', x + w / n / 2, 0.563, -0.081, w / n - 0.101, 0.742, Math.PI)
    }
  }
  if (!near || check) return
  for (let i = 0; i < 7; i++) f.box(0x827d6e, 0, 0.225 + i * 0.106, 0, w, 0.012, 0.012)
  for (let k = 0; k < 2; k++) f.box(0x99907c, 0, 0.833 + k * 0.098, 0.082, w, 0.011, 0.014)
}

function marquee(f, near) {
  // White fabric tent beside the pub, with gable ends and valance seams.
  const cloth = 0xe6dece,
    edge = 0xc3bba9
  const top = 3.631,
    low = 2.642,
    d = 2.65,
    m = 5.197
  for (const k of [-1, 1]) {
    const z = k * d
    f.face(cloth, [-m, low, z], [m, low, z], [m, top, 0], [-m, top, 0])
    const x = k * m
    f.face(cloth, [x, top, 0], [x, low, d], [x, low, -d])
    f.box(edge, 0, low - 0.128, z, 2 * m, 0.258, 0.047)
    f.box(cloth, x, low - 0.127, 0, 0.042, 0.261, 2 * d)
    f.box(black, 0, low - 0.266, z, 2 * m, 0.031, 0.065)
    f.link(edge, 0.077, [x, low, z], [x, top, 0])
    if (near) {
      for (let i = 0; i < 8; i++) {
        const u = m * (i * 0.25 - 0.875)
        f.link(0xb2ab95, 0.021, [u, low, z], [u, top + 0.003, 0])
        f.box(cloth, u, low - 0.162, z * 1.01, 1.266, 0.224, 0.014)
      }
      for (const u of [-4.98, 0, 4.98]) {
        f.link(0xb2a794, 0.054, [u, low, z], [u, top - 0.076, 0])
        f.link(0xb2a794, 0.039, [u, low, z], [u, low + 0.027, 0])
      }
    }
  }
}

function stool(f, near) {
  f.rod(black, 0, 0.076, 0, 0.328, 0.055)
  f.rod(0x48413a, 0, 0.387, 0, 0.063, 0.749)
  f.rod(black, 0, 0.741, 0, 0.368, 0.078)
  f.rod(0xb87943, 0, 0.793, 0, 0.387, 0.052)
  if (!near) return
  for (let j = 0; j < 10; j++) {
    const p = (t) => [0.177 * Math.sin(t * 0.628), 0.263, 0.177 * Math.cos(t * 0.628)]
    f.link(silver, 0.023, p(j), p(j + 1))
    if (j % 3 === 0) f.link(iron, 0.022, p(j), [0, 0.297, 0])
  }
}

function canopy(f, near, lights) {
  // local X runs from the back carts to the sidewalk, Z points south
  for (const [north, south, h1, h2, back, front] of [
    [-5.754, 0.033, 4.041, 3.568, -8.98, 8.923],
    [-0.249, 3.505, 4.484, 4.066, -8.98, 8.923],
    [3.465, 5.74, 4.07, 3.815, -8.98, 3.92],
  ]) {
    const mid = (back + front) / 2,
      width = front - back,
      span = Math.hypot(south - north, h2 - h1),
      a = Math.atan2(h1 - h2, south - north),
      hz = (h1 + h2) * 0.5,
      z = (north + south) * 0.5
    f.box(0x634332, mid, hz, z, width, 0.135, span, 0, a)
    f.box(roofTin, mid, hz + 0.087, z, width + 0.084, 0.061, span + 0.051, 0, a)
    for (const k of [-1, 1]) {
      const x = k > 0 ? front - 0.03 : back + 0.03
      f.box(cedar[2], x, hz - 0.092, z, 0.173, 0.343, span + 0.067, 0, a)
      f.box(0x533f32, x, hz + 0.115, z, 0.236, 0.082, span + 0.149, 0, a)
      if (near) f.box(0xb68859, x, hz + 0.061, z, 0.222, 0.053, span, 0, a)
    }
    if (!near) continue
    const n = Math.ceil(width / 0.626)
    for (let j = 0; j < n; j++) {
      const x = back + 0.147 + (j * width) / n
      f.box(cedar[j % 5], x, hz - 0.112, z, 0.079, 0.186, span + 0.026, 0, a)
      if (j % 3 === 0) f.box(0x463b34, x, hz + 0.123, z, 0.063, 0.04, span, 0, a)
    }
    for (let j = 0; j < 7; j++) {
      const t = (j + 0.5) / 7
      f.box(0x503422, mid, h1 + (h2 - h1) * t - 0.067, north + (south - north) * t, width, 0.034, 0.037)
    }
  }
  for (const [z, h, a, b] of [
    [-5.53, 4.023, -8.531, 8.697],
    [-0.119, 4.459, -8.531, 8.697],
    [3.194, 4.103, -8.531, 8.697],
    [5.295, 3.865, -8.531, 3.836],
  ]) {
    f.box(0x653f2a, (a + b) / 2, h - 0.287, z, b - a, 0.293, 0.178)
    f.box(0x986041, (a + b) / 2, h - 0.465, z, b - a, 0.069, 0.203)
  }
  // A narrow run of clerestory lights under the higher, southern pitch.
  f.box(0x756958, 0, 3.981, -0.143, 17.872, 0.825, 0.058)
  for (let i = -6; i <= 6; i++) {
    const x = i * 1.338
    f.box(0x9c7550, x, 3.921, -0.166, 1.325, 0.667, 0.107)
    f.box(0x5e6157, x, 3.934, -0.167, 1.21, 0.499, 0.146)
    f.box(0x92a5a4, x, 3.945, -0.166, 1.116, 0.404, 0.162)
  }
  for (const x of [-8.449, -4.2, 0, 4.2, 8.409]) f.box(cedar[2], x, 3.944, -0.076, 0.113, 0.723, 0.105)
  if (near) {
    for (const z of [-4.854, -2.38, 0.447, 2.743]) lights(f, 16.941, z < -0.5 || z > 2 ? 2.942 : 3.475, z)
    // Under-eave heaters and conduits, suspended clear of the aisle.
    for (const side of [-1, 1])
      for (const j of [-1, 1]) {
        const x = side * 4.116,
          z = j > 0 ? 2.719 : -3.418
        f.box(black, x, 2.865, z, 1.572, 0.173, 0.367)
        for (const k of [-1, 1]) f.rod(black, x + k * 0.514, 3.464, z, 0.018, 1.147)
        f.box(0x42332b, x, 2.779, z, 1.395, 0.041, 0.304)
        f.part('lit', 0xd76933, x, 2.753, z, 1.265, 0.022, 0.087)
      }
  }
}

export function beerGarden(install, seat, lights) {
  install(-58.7, -374.91, 0, 0, 0, 0, (f, near) => canopy(f, near, lights))
  for (const [z, h, offsets] of [
    [-380.44, 3.746, [-67.03, -62.01, -57.88, -54.05, -50.32]],
    [-371.82, 3.831, [-67.03, -62.01, -57.88]],
    [-369.6, 3.57, [-67.03, -62.01, -57.88]],
    [-372.49, 3.895, [-50.32]],
  ]) {
    for (const x of offsets)
      install(x, z, 0, 0.176, 0.176, h, (f, near) => {
        f.box(cedar[0], 0, h / 2, 0, 0.174, h, 0.174)
        f.box(iron, 0, 0.175, 0, 0.204, 0.361, 0.204)
        const s = x > -51 ? -1 : 1
        f.link(timber, 0.135, [0, h - 1.055, 0], [s * 0.85, h - 0.168, 0])
        if (!near) return
        f.link(cedar[3], 0.082, [0, h - 0.65, 0], [0, h + 0.023, z < -375 ? 0.781 : -0.616])
        for (let j = 0; j < 3; j++) f.part('tire', silver, 0, 0.092 + j * 0.101, 0.103, 0.035, 0.035, 0.021)
      })
  }
  // Rail openings at street and west end are kept wider than the walking radius.
  install(-50.312, -378.081, -half, 4.628, 0.167, 1.086, (f, near) => {
    rail(f, 4.628, near, false)
    f.box(0x87806e, 0, 0.126, 0.031, 4.67, 0.226, 0.348)
    if (near) {
      for (let j = -10; j <= 10; j++) f.rod(0x4c5149, j * 0.211, 0.568, 0.068, 0.019, 0.804)
      f.box(timber, 1.813, 0.652, 0.115, 0.819, 0.314, 0.064)
      print(f, 'market-arrow', 1.813, 0.652, 0.154, 0.78, 0.271)
    }
  })
  install(-50.295, -372.865, -half, 0.846, 0.147, 1.086, (f, near) => rail(f, 0.846, near, false))
  for (const x of [-64.35, -60.2, -56.05, -52.326]) {
    seat(x, -378.47)
    if (x < -54) seat(x, -371.94)
  }
  for (const x of [-53.922, -52.988, -51.233, -50.622]) install(x, -371.992, 0, 0.396, 0.404, 0.826, stool)
  seat(-72.35, -376.25, half)
  seat(-72.35, -371.61, half)
  for (const x of [-59.9, -56.8, -53.7]) seat(x, -384.54, half)
  install(-56.425, -384.789, 0, 0, 0, 0, (f, near) => {
    marquee(f, near)
    if (near) for (const z of [-1.475, 1.476]) lights(f, 9.952, 2.765, z)
  })
  for (const x of [-61.47, -56.46, -51.38])
    for (const z of [-387.3, -382.21])
      install(x, z, 0, 0.099, 0.099, 2.642, (f) => f.rod(silver, 0, 1.33, 0, 0.082, 2.65))
  // Leave a pedestrian gap between the two courts.
  for (const [x, z, a, w] of [
    [-55.709, -382.12, 0, 9.955],
    [-50.919, -384.742, -half, 5.162],
  ]) {
    install(x, z, a, w, 0.157, 1.084, (f, near) => {
      rail(f, w, near, true)
      f.box(cedar[2], 0, 1.094, 0.063, w + 0.118, 0.071, 0.351)
    })
  }
  // Pitch-side menu, Bavarian trim and short fabric pennants.
  install(-51.217, -384.754, -half, 0, 0, 0, (f, near) => {
    if (!near) return
    for (let q = -5; q < 6; q++) {
      const x = q * 0.442,
        y = 2.438 - 0.201 * Math.cos(q * 0.387)
      const low = y - 0.309 - 0.055 * Math.sin(q * 2)
      f.face(q % 2 ? 0x7191ac : 0xddd7bc, [x - 0.198, y, 0.042], [x + 0.198, y, 0.042], [x, low, 0.091])
    }
    f.box(0xb0a589, 0, 2.757, 0.076, 1.632, 0.529, 0.039)
    print(f, 'prost', 0, 2.771, 0.107, 1.404, 0.474)
  })
  for (const z of [-386.319, -385.331, -384.416, -383.509]) install(-51.477, z, 0, 0.41, 0.41, 0.818, stool)
  for (const [x, z] of [
    [-50.155, -381.325],
    [-50.025, -376.092],
    [-50.195, -373.126],
    [-62.345, -381.049],
  ]) {
    install(x, z, 0, 0.517, 0.448, 1.124, (f, near) => {
      if (near) potted(f, 0, 0, 0, 1.341, 0x784f36)
      else f.rod(cedar[2], 0, 0.244, 0, 0.44, 0.49)
    })
  }
}
