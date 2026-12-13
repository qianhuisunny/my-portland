import { carts } from './district.js'
import { iron, wood, cream, half } from '../city/kit.js'

const cedar = 0xb57945
const boards = [0xca945b, 0xb57c46, 0xc68c56, 0xb37741]
const trailers = [0xc62429, 0xd89e39, 0x372e2b, 0x3f7060, 0xe0c692, 0x678083, 0xb22224, 0x322d2d, 0xab532f]
function cart(f, shop, i, near) {
  const c = trailers[i]
  f.box(iron, 0, 0.32, 0, 4.76, 0.21, 2.18)
  f.box(c, 0, 0.83, 0, 4.82, 1.01, 2.24)
  f.box(c, 0, 1.89, -1.08, 4.82, 1.31, 0.1)
  f.box(0x323636, 0, 2.56, 0, 4.95, 0.16, 2.39)
  f.box(c, 0, 2.69, 0, 4.86, 0.16, 2.29)
  f.box(iron, -1.37, 2.99, -0.42, 0.74, 0.52, 0.61)
  for (const side of [-1, 1]) {
    f.box(c, side * 2.35, 1.85, 0, 0.12, 1.34, 2.2)
    f.box(c, side * 1.95, 1.9, 1.075, 0.82, 1.25, 0.09)
    f.part('tire', 0x1d2020, side * 1.45, 0.341, 1.078, 0.666, 0.666, 0.186)
    f.part('tire', 0xc2bcb0, side * 1.45, 0.341, 1.178, 0.36, 0.36, 0.068)
    f.link(iron, 0.035, [side * 1.55, 2.56, 2.06], [side * 1.55, 1.75, 1.11])
  }
  f.box(0xd5c6a6, 0, 2.53, 1.62, 3.35, 0.085, 1.17, 0, -0.13)
  f.box(wood, 0, 1.27, 1.23, 3.25, 0.104, 0.58)
  f.box(0x262525, 0, 3.11, 0.985, 3.98, 0.65, 0.115)
  f.brand(shop.name, 0, 3.117, 1.057, 3.86, 0.605)
  if (!near) return
  if (shop.name === 'MidCity SmashedBurger') {
    for (let k = 0; k < 32; k++)
      f.box(cream, (k - 15.5) * 0.149, 0.714 + 0.149 * (k % 2), 1.144, 0.149, 0.149, 0.023)
  } else for (let k = 0; k < 6; k++) f.box(0x514135, 0, 0.535 + k * 0.112, 1.128, 4.8, 0.014, 0.014)
  f.box(0xbeb8ab, 0, 1.42, -0.72, 4.46, 0.2, 0.64)
  f.box(0xabaa9f, -0.65, 1.63, -0.61, 1.23, 0.31, 0.6)
  f.part('lit', 0xffc574, 0, 2.468, 0.22, 3.68, 0.042, 0.09)
  for (let j = 0; j < 8; j++) {
    f.rod(j % 3 === 0 ? 0xbc4730 : cream, 0.3 + j * 0.18, 1.69, -0.55, 0.135, 0.32)
    f.rod(iron, 0.3 + j * 0.18, 1.88, -0.55, 0.06, 0.07)
  }
  f.box(iron, 1.05, 1.51, 1.128, 0.385, 0.363, 0.135)
  f.box(0x262624, -1.944, 1.818, 1.156, 0.661, 0.932, 0.055)
  f.sign('MENU', -1.944, 2.115, 1.192, 0.533, 0.152, '#262624')
  for (let k = 0; k < 5; k++)
    f.box(k % 2 ? cream : 0xffbe46, -2, 1.955 - k * 0.109, 1.189, 0.375 + (k % 3) * 0.045, 0.023, 0.014)
  for (let k = -4; k <= 4; k++) f.part('bulb', 0xffcf81, k * 0.36, 2.516, 2.13, 0.08, 0.098, 0.08)
}

function table(f, color, umbrella) {
  // Bolt-through A-frames, slatted seats and plank tops.
  for (let i = -2; i <= 2; i++) f.box(color || boards[(i + 2) & 3], 0, 0.78, i * 0.156, 2.13, 0.084, 0.148)
  for (const s of [-1, 1]) {
    f.box(0x72513b, s * 0.758, 0.368, 0, 0.105, 0.137, 1.716)
    for (const k of [-1, 1]) {
      f.link(0x795335, 0.102, [s * 0.758, 0.044, k * 0.547], [s * 0.758, 0.747, k * 0.208])
      f.box(cedar, 0, 0.472, s * 0.743 + k * 0.082, 2.13, 0.078, 0.157)
    }
  }
  if (umbrella) {
    f.rod(iron, 0, 1.36, 0, 0.043, 2.72)
    f.part('tent', 0x633c6a, 0, 2.005, 0, 0.416, 1.427, 0.416)
    f.rod(0xd4bc8e, 0, 1.862, 0, 0.25, 0.061)
  }
}

function stringLights(f, span, y, z) {
  let prev
  const n = Math.ceil(span / 0.56)
  for (let k = 0; k <= n; k++) {
    const t = k / n,
      p = [span * (t - 0.5), y - 1.5 * t * (1 - t), z]
    if (prev) f.link(iron, 0.017, prev, p)
    if (k % 2) {
      f.rod(iron, p[0], p[1] - 0.063, z, 0.05, 0.128)
      f.part('bulb', 0xffdf9a, p[0], p[1] - 0.17, z, 0.135, 0.176, 0.135)
    }
    prev = p
  }
}

// All furniture and its collision volume are registered together and remain
// in the same positions when near-field geometry is unloaded.
export function courtyards(index, obstacles) {
  function install(x, z, a, w, d, h, draw) {
    if (w) obstacles.rect(x, z, a, w, d, h)
    index(x, z, (frame, near) => draw(frame(x, z, a), near))
  }
  function seat(x, z, a = 0, c, umbrella = false) {
    install(x, z, a, 2.17, 1.82, 0.82, (f) => table(f, c, umbrella))
  }
  function roof(x, z, w, d, h) {
    install(x, z, 0, 0, 0, 0, (f, near) => {
      for (const k of [-1, 1]) {
        f.box(0x795231, 0, h - 0.184, k * (d / 2 - 0.32), w, 0.261, 0.177)
        f.box(0x665343, k * (w / 2 - 0.21), h - 0.085, 0, 0.181, 0.145, d)
      }
      f.box(0x56594f, 0, h + 0.071, 0, w + 0.44, 0.108, d + 0.42, 0, 0.035)
      if (!near) return
      for (let i = -w / 2; i <= w / 2; i += 0.71)
        f.box(0x97643c, i, h - 0.056, 0, 0.081, 0.184, d + 0.36, 0, 0.035)
      for (const s of [-1, 1]) stringLights(f, w - 0.5, h - 0.23, s * (d / 2 - 0.6))
    })
    for (const side of [-1, 1])
      for (const k of [-1, 0, 1]) {
        const u = x + (w / 2 - 0.23) * k,
          v = z + (d / 2 - 0.32) * side
        install(u, v, 0, 0.17, 0.17, h, (f) => {
          f.box(cedar, 0, h / 2, 0, 0.17, h, 0.17)
          f.box(iron, 0, 0.159, 0, 0.205, 0.34, 0.205)
          f.link(wood, 0.134, [0, h - 0.946, 0], [k > 0 ? -0.8 : 0.8, h - 0.244, 0])
        })
      }
  }
  for (const [i, s] of carts.entries())
    install(s.cx, s.cz, s.a, 4.86, 2.33, 2.77, (f, near) => cart(f, s, i, near))
  roof(-58.7, -374.91, 17, 11.52, 3.72)
  for (const x of [-64.35, -60.2, -56.05, -52]) {
    seat(x, -378.47)
    if (x < -54) seat(x, -371.72)
  }
  seat(-72.35, -376.25, half)
  seat(-72.35, -371.61, half)
  // The beer garden occupies the recess inside the L-shaped pub.
  for (const x of [-59.9, -56.8, -53.7]) seat(x, -384.54, half)
  install(-55.8, -382.12, 0, 10, 0.13, 1.11, (f) => {
    for (let i = 0; i < 4; i++) f.box(cedar, 0, 0.23 + i * 0.213, 0, 10, 0.182, 0.113)
    for (let x = -4.9; x < 5; x += 2.45) f.box(iron, x, 0.555, 0, 0.112, 1.11, 0.152)
  })
  roof(-27, 173, 7.7, 7.33, 3.14)
  for (const x of [-29.1, -25]) for (const z of [171.25, 174.88]) seat(x, z)
  for (const z of [33.74, 37, 40.25, 43.2]) seat(654.82, z, 0, 0x7ead9f, true)
  // Two wooden parklets along the outer curb in front of Studios and BAR BAR.
  for (const [mid, len] of [
    [-49.63, 12.02],
    [-62.77, 10.32],
  ]) {
    const n = 6,
      span = len / n
    install(-46.49, mid, -half, len, 1.96, 2.91, (f, near) => {
      f.box(0x715344, 0, 0.114, 0, len, 0.224, 2.08)
      f.box(0x695746, 0, 2.86, 0, len + 0.25, 0.11, 2.35)
      for (const s of [-1, 1]) f.box(0x905a34, 0, 2.74, s * 0.946, len, 0.17, 0.131)
      for (let j = 0; j <= n; j++) {
        const t = -len / 2 + span * j
        for (const s of [-1, 1]) f.box(cedar, t, 1.476, s * 0.94, 0.119, 2.75, 0.141)
        if (j < n) {
          f.link(cedar, 0.1, [t, j % 2 ? 1.09 : 2.674, 0.945], [t + span, j % 2 ? 2.674 : 1.09, 0.945])
          if (near) f.box(wood, t, 2.795, 0, 0.101, 0.116, 2.28)
        }
      }
      for (let j = 0; j < 9; j++) f.box(boards[j % 4], 0, 0.238 + j * 0.099, 1, len, 0.093, 0.089)
      for (const side of [-1, 1]) f.box(cedar, 0, 0.51, side * 0.63, len - 0.3, 0.095, 0.32)
      f.box(wood, 0, 0.917, 0, len - 0.33, 0.074, 0.714)
      stringLights(f, len - 0.24, 2.62, -0.796)
    })
  }
}
