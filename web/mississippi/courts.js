import { carts } from './district.js'
import { iron, wood, cream, half } from '../city/kit.js'
import { cart, condiments } from './trailers.js'
import { parklets } from './parklets.js'
import { beerGarden } from './shelters.js'
import { enamel } from './joinery.js'

const cedar = 0xb57945
const boards = [0xca945b, 0xb57c46, 0xc68c56, 0xb37741]

function table(f, color, umbrella, service) {
  // Bolt-through A-frames, slatted seats and plank tops.
  for (let i = -2; i <= 2; i++) f.box(color || boards[(i + 2) & 3], 0, 0.78, i * 0.156, 2.13, 0.084, 0.148)
  for (const s of [-1, 1]) {
    f.box(0x72513b, s * 0.758, 0.368, 0, 0.105, 0.137, 1.716)
    for (const k of [-1, 1]) {
      f.link(0x795335, 0.102, [s * 0.758, 0.044, k * 0.547], [s * 0.758, 0.747, k * 0.208])
      f.box(cedar, 0, 0.472, s * 0.743 + k * 0.082, 2.13, 0.078, 0.157)
    }
  }
  if (service) {
    const x = service % 2 ? 0.718 : -0.673
    condiments(f, x, 0.825, -0.071)
    f.rod(enamel, x - 0.227, 0.935, -0.081, 0.116, 0.22)
    f.rod(0x574138, x - 0.227, 1.051, -0.081, 0.04, 0.074)
    if (service % 3) {
      f.rod(0x352d27, -x, 0.847, 0.163, 0.109, 0.018)
      f.rod(0xc78b42, -x, 0.941, 0.163, 0.093, 0.182)
      f.rod(0xe9dac0, -x, 1.045, 0.163, 0.091, 0.029)
      f.box(0xad8a66, -x * 0.51, 0.851, -0.095, 0.266, 0.048, 0.189)
      f.box(enamel, -x * 0.51, 0.879, -0.095, 0.243, 0.012, 0.157)
      for (let i = 0; i < 6; i++)
        f.box(
          0xd5a650,
          -x * 0.51 - 0.064 + i * 0.026,
          0.905,
          -0.095,
          0.019,
          0.026,
          0.11 + (i % 3) * 0.021,
          i * 0.077,
        )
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
    install(x, z, a, 2.17, 1.82, 0.82, (f, near) =>
      table(f, c, umbrella, near && z < -300 ? Math.abs(Math.round(x * 3 + z * 7)) + 1 : 0),
    )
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
    install(s.cx, s.cz, s.a, s.w + 0.01, s.d + 0.05, s.name === 'Bloodbuzz' ? 3.78 : 2.77, (f, near) =>
      cart(f, s, i, near),
    )
  beerGarden(install, seat, stringLights)
  parklets(install, stringLights)
  roof(-27, 173, 7.7, 7.33, 3.14)
  for (const x of [-29.1, -25]) for (const z of [171.25, 174.88]) seat(x, z)
  for (const z of [32.05, 34.97, 39.31, 42.44]) seat(654.82, z, 0, 0x7ead9f, true)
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
