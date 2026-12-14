import { cream, wood, iron, half } from '../city/kit.js'
import {
  black,
  enamel,
  brass,
  silver,
  room,
  door,
  pane,
  globe,
  blade,
  potted,
  lamp,
  chair,
  bistro,
  bottles,
  sashes,
} from './joinery.js'
import { print } from './lettering.js'

function studio(f, b, s, near) {
  const w = s.w,
    red = b.color
  room(f, w, near, { glow: 0x825b44, floor: 0xba845e, color: 0x8d6045, depth: 4.071 })
  const right = s.name === 'barre3'
  const x = right ? 0.46 : -0.597,
    span = w * 0.618
  // A rectangular portal recessed into a long oxblood stucco street wall.
  for (const side of [-1, 1]) {
    const left = side < 0 ? -w * 0.5 : x + span / 2,
      rightEdge = side < 0 ? x - span / 2 : w * 0.5
    const m = (left + rightEdge) / 2,
      d = rightEdge - left
    f.box(red, m, 1.783, 0.058, d, 3.644, 0.178)
    f.box(0x3e3632, m, 0.352, 0.078, d, 0.763, 0.209)
    f.box(0xeece9b, m, 0.806, 0.119, d, 0.151, 0.202)
    f.box(red, x + (side * span) / 2, 1.764, -0.579, 0.119, 3.496, 1.341)
  }
  f.box(0x35312f, x, 3.129, -0.526, span, 0.317, 1.19)
  f.box(0x6b6050, x, 0.155, -0.475, span, 0.152, 1.319)
  f.box(0xe8ae4d, x, 0.212, 0.166, span, 0.039, 0.084)
  f.box(enamel, x - span * 0.5 + 0.095, 1.731, -1.074, 0.146, 2.945, 0.103)
  door(f, x - span * 0.339, 1.105, enamel, near, -1.083, { base: 0.237 })
  const win = x + 0.627
  pane(f, win, span - 0.141 - 1.142, 0.807, 2.896, enamel, near, { z: -1.091, n: 3, bar: 0.058, low: 0.241 })
  for (let j = 0; j < 6; j++) f.box(enamel, win, 1.005 + 0.288 * j, -1.034, span - 1.274, 0.049, 0.092)
  if (right) {
    print(f, 'b3', win, 2.64, -1.002, 0.434, 0.434)
    print(f, 'barre', x - span * 0.339, 1.766, -1.003, 0.723, 0.234)
    blade(f, 'barre', -w / 2 + 0.477, 3.157, 0.879, 0.407, 0xba4334, near, 0.611)
  } else f.brand(s.name, win, 1.732, -0.996, 2.59, 0.623)
  if (!near) return
  for (const side of [-1, 1]) {
    globe(f, x + side * 1.473, 2.69, -0.602, 0.113, 2.988)
    if (!right) {
      const u = side * 1.67
      f.box(wood, u, 2.078, -2.374, 2.231, 0.048, 0.056)
      for (let k = -4; k <= 4; k++) {
        const v = u + 0.206 * k
        f.rod(brass, v, 1.951, -2.374, 0.019, 0.253)
        f.box(
          [0x794333, 0xb59762, 0x435455, 0x824447, 0x3a4441][(k + 5) % 5],
          v,
          1.342,
          -2.374,
          0.112,
          1.057,
          0.493,
          0.24,
        )
      }
    }
  }
  if (!right) return
  for (let i = -2; i <= 2; i++) {
    const u = i * 1.34
    f.box(0x9d9381, u, 1.644, -3.972, 1.341, 2.407, 0.069)
    f.box(0x697d7b, u, 1.657, -3.906, 1.314, 2.341, 0.066)
    f.box(0x524235, u, 1.043, -3.691, 0.037, 0.244, 0.443)
    f.part('crown', 0xc45336, u, 0.435, -2.872, 0.473, 0.469, 0.469)
    f.box(0x8d7770, u, 0.268, -2.266, 0.649, 0.069, 1.333)
  }
  for (const h of [1.014, 1.246]) f.link(0xc2955b, 0.054, [-3.21, h, -3.471], [3.21, h, -3.471])
}
function roastery(f, b, s, near) {
  const w = s.w,
    c = 0xcdd1c9
  room(f, w, near, { color: 0x5b574e, floor: 0x524c42, glow: 0x5a4834, depth: 4.35 })
  f.box(b.color, -w * 0.397, 1.651, 0.043, w * 0.211, 3.506, 0.173)
  const start = -w * 0.292,
    end = w * 0.493,
    span = end - start,
    mid = (start + end) / 2,
    step = span / 4
  pane(f, mid, span, 3.423, 5.033, c, near, { n: 4, bar: 0.131, z: 0.142, transom: true })
  f.box(c, mid, 3.217, 0.115, span, 0.427, 0.214)
  f.box(0x455c70, mid - 0.644, 0.465, 0.031, span - 1.288, 0.957, 0.211)
  f.box(b.color, w * 0.493, 1.681, 0.019, 0.219, 3.452, 0.16)
  for (let i = 0; i < 4; i++) {
    const x = start + (i + 0.5) * step
    if (i < 3) {
      pane(f, x, step, 0.938, 3.025, c, near, { n: 2, z: 0.104, bar: 0.061 })
      if (near) {
        for (let j = 0; j < 24; j++) f.box(0x48564e, x, 1.026 + j * 0.083, -0.109, step - 0.066, 0.05, 0.014)
      }
    } else {
      pane(f, x - 0.653, step - 1.299, 0.791, 3.044, c, near, { z: 0.11 })
      door(f, x + 0.838, 1.203, c, near, 0.172)
      print(f, 'roastery', x + 0.697, 2.843, 0.2, 1.364, 0.248)
    }
    f.box(c, x - step / 2, 2.221, 0.089, 0.137, 2.821, 0.172)
  }
  // Dark projecting roastery blade with a small gold device on the narrow face.
  const x = end - 2.182
  f.box(black, x, 5.428, 1.438, 0.241, 1.127, 2.919)
  f.box(black, x, 5.383, 1.141, 0.273, 0.609, 2.934, 0, -0.511)
  f.box(black, x, 5.443, 2.967, 0.346, 0.653, 0.091)
  for (const k of [-1, 1]) {
    print(f, 'mary', x + k * 0.143, 5.582, 1.492, 0.839, 0.706, -k * half)
    print(f, 'roastery', x + k * 0.148, 5.276, 2.137, 1.417, 0.275, -k * half)
  }
  if (!near) return
  print(f, 'mary', x, 5.446, 3.019, 0.221, 0.224)
  for (let j = 0; j < 12; j++) f.box(0x2a3941, -w * 0.473, 0.546 + j * 0.479, 0.192, 0.458, 0.046, 0.369)
  for (const j of [-1, 1]) {
    const u = mid + 1.81 * j
    f.rod(0x363939, u, 1.542, -2.92, 1.198, 2.612)
    f.part('tire', 0xb39563, u, 1.38, -2.291, 0.941, 0.94, 0.23)
    f.part('tire', 0x282d2c, u, 1.38, -2.158, 0.806, 0.806, 0.115)
    f.rod(0x999995, u, 2.673, -2.889, 0.514, 0.731)
    f.rod(0xb6b4a6, u, 0.804, -1.938, 1.33, 0.353)
  }
  for (let j = 0; j < 6; j++) {
    const u = end - 0.994 - (j % 3) * 1.134,
      y = 0.161 + 0.854 * Math.floor(j / 3)
    f.box(wood, u, y + 0.12, -1.287, 1.045, 0.117, 1.029)
    for (let k = 0; k < 3; k++) {
      const x = u + (k - 1) * 0.316
      f.rod([0x904335, 0xb49e60, 0x607354][(j + k) % 3], x, y + 0.469, -1.287, 0.302, 0.597)
      f.rod(0x1c2724, x, y + 0.785, -1.287, 0.325, 0.043)
      f.box(cream, x, y + 0.471, -1.133, 0.166, 0.09, 0.014)
    }
  }
  f.part('lit', 0xffe1b1, mid, 2.934, -2.388, 7.761, 0.048, 0.085)
}
function hypnos(f, b, s, near, installed = false) {
  // The coffee shop and the residential vestibule share a yellow canopy.
  const w = s.w,
    c = 0x393837,
    yellow = 0xdbb733
  room(f, w, near, { color: 0xd0b48b, floor: 0x90755d, depth: 4.981, glow: 0xb49774 })
  f.box(0x292b2b, 0, 3.359, 0.047, w, 0.626, 0.149)
  f.box(yellow, 0, 3.061, 0.795, w + 0.123, 0.081, 1.718)
  for (const x of [-6.89, -3.758, 3.758, 6.89]) {
    f.box(0x686156, x, 1.562, 0.058, 0.311, 3.139, 0.222)
    f.link(c, 0.017, [x, 3.732, 0.137], [x, 3.084, 1.558])
  }
  // Lobby to the south, recessed dark service bay to the north.
  f.box(0x765f34, -5.336, 1.55, 0.016, 2.947, 3.156, 0.12)
  door(f, -5.286, 1.073, yellow, near, 0.112, { kick: 1.011 })
  for (const x of [-6.223, -4.351]) pane(f, x, 0.721, 0.252, 2.588, yellow, near, { z: 0.144 })
  f.sign('SOLETA', -5.329, 2.749, 0.184, 1.827, 0.279, '#eadba7', '#53462d')
  f.box(0x2b2b2a, 5.344, 1.541, 0.037, 2.983, 3.159, 0.176)
  for (let i = 0; i < 14; i++) f.box(0x535453, 5.335, 0.374 + i * 0.174, 0.138, 2.734, 0.065, 0.031)
  pane(f, -2.052, 3.127, 0.243, 2.978, c, near, { z: 0.115, n: 2, bar: 0.052 })
  pane(f, 2.212, 2.756, 0.243, 2.978, c, near, { z: 0.115, n: 2, bar: 0.052 })
  door(f, 0.157, 1.238, c, near, 0.115, { height: 2.497, kick: 0.111, handle: brass })
  pane(f, 0.157, 1.242, 2.682, 2.976, c, near, { z: 0.119, bar: 0.049 })
  print(f, 'hypnos', -1.387, 1.982, 0.158, 1.513, 0.344)
  if (!near) return
  for (const k of [-1, 1]) {
    f.box(0x52453a, k * 3.645, 1.551, -2.495, 0.117, 3.185, 5.103)
    potted(f, k * 3.504, 0.17, 0.586, 1.391, 0x383831)
  }
  if (installed) {
    f.part('pane', 0xffffff, 1.214, 1.485, -2.489, 1.1, 0.478, 1)
    return
  }
  // Procedural fallback while the insert is loading.
  f.box(0xbb8653, -0.126, 0.72, -2.838, 4.4, 1.133, 0.773)
  f.box(0xe4d6b8, -0.126, 1.309, -2.838, 4.478, 0.073, 0.854)
  for (let j = 0; j < 61; j++) f.box(0xd3a268, -2.288 + j * 0.072, 0.718, -2.437, 0.042, 1.063, 0.054)
  f.box(0x272525, -1.283, 1.497, -2.965, 0.931, 0.383, 0.387)
  f.box(0xbeb9ad, -1.273, 1.668, -2.925, 0.959, 0.148, 0.514)
  for (const k of [-1, 0, 1]) {
    f.box(0x544230, -1.273 + k * 0.268, 1.554, -2.61, 0.113, 0.059, 0.227)
    f.rod(cream, -1.28 + k * 0.169, 1.825, -2.837, 0.114, 0.164)
    globe(f, k * 1.86, 2.413, -2.027, 0.316)
  }
  for (let j = 0; j < 2; j++) {
    const y = 1.682 + j * 0.607
    f.box(0xb99870, 0, y, -4.672, 5.28, 0.055, 0.333)
    for (let k = 0; k < 6; k++)
      f.rod(k % 3 ? cream : 0x796149, (k - 2.5) * 0.697, y + 0.129, -4.553, 0.184, 0.209)
  }
  potted(f, -1.283, 1.714, -4.498, 0.589)
  print(f, 'cafe-board', 2.317, 1.939, -4.758, 0.747, 0.869)
  for (let j = 0; j < 7; j++) f.rod(cream, 0.196 + 0.119 * j, 1.412, -2.57, 0.096, 0.138)
  for (const k of [-1, 1]) bistro(f, k * 2.497, 0.164, -1.109)
}
function mauis(f, b, s, near) {
  const w = s.w,
    wall = b.color,
    left = -w / 2 + 0.563
  room(f, w, near, { depth: 3.982, glow: 0x60412d, color: 0x5b3929 })
  f.box(wall, 0, 0.547, 0.039, w, 1.162, 0.14)
  f.box(wall, 0, 3.089, 0.053, w, 0.193, 0.152)
  for (let j = 0; j < 4; j++) {
    const x = left + 1.027 + j * 2.446
    pane(f, x, 1.872, 1.134, 3.031, 0x595851, near, { z: 0.11, topBar: 2.405, bar: 0.064 })
    f.box(0x636660, x, 1.083, 0.129, 2.044, 0.066, 0.21)
    f.box(wall, x - 1.232, 2.036, 0.054, 0.587, 2.149, 0.17)
    if (!near) continue
    if (j !== 2) print(f, 'drink' + [0, 1, 4, 2][j], x - 0.25, 2.691, 0.151, 0.53, 0.467)
    bistro(f, x, 0.174, -1.745, 0x634832)
    globe(f, x, 2.313, -2.591, 0.171)
    f.box(0x39251e, x, 1.119, -3.293, 2.479, 0.087, 0.496)
    bottles(f, x, 1.177, -3.151, 2.259, 10, j)
  }
  const stop = left + 9.379
  f.box(wall, (stop + w / 2) / 2, 1.609, 0.053, w / 2 - stop, 3.254, 0.162)
  print(f, 'mauis', left + 0.968, 3.584, 0.093, 1.744, 0.42)
  if (near) {
    sashes(f, stop + 2.402, 2.718, 1.853, 0.503, 1, 0x544d45, near, wall, 0.166)
    f.box(0x373333, -w / 2 + 0.054, 1.38, -1.033, 0.172, 2.492, 1.205)
    f.box(0x6f4030, -w / 2 - 0.037, 1.375, -1.033, 0.022, 2.31, 1.053)
    f.box(0x212727, -w / 2 - 0.061, 1.689, -1.033, 0.037, 1.238, 0.869)
  }
}
function market(f, b, s, near) {
  const w = s.w,
    gray = 0x818782,
    c = 0xd4d2c2
  room(f, w, near, { depth: 3.917, glow: 0x797463 })
  const front = w - 0.287,
    n = 10,
    step = front / n
  f.box(c, 0, 3.166, 0.123, w, 0.35, 0.201)
  f.box(c, 0, 0.376, 0.064, w, 0.782, 0.15)
  for (let i = 0; i < n; i++) {
    const x = (i - 4.5) * step
    if (i === 3) continue
    pane(f, x, step, 0.792, 2.933, c, near, { z: 0.131, bar: 0.037, topBar: 1.854 })
    if (near) {
      const a = i > 3 ? i - 1 : i
      print(f, 'drink' + a, x, 1.334, 0.157, step * 0.953, 1.021)
      if (i !== 1)
        print(
          f,
          'drink' + ((i + 5) % 9),
          x,
          2.348,
          0.157,
          step * (i % 2 ? 0.83 : 0.706),
          i % 2 ? 0.894 : 0.642,
        )
    }
  }
  const u = -1.5 * step
  door(f, u, step + 0.061, c, near, 0.162, { height: 2.285, kick: 0.118 })
  pane(f, u, step, 2.426, 2.939, c, near, { z: 0.145, transom: true })
  print(f, 'open', u, 2.73, 0.207, 0.805, 0.217)
  print(f, 'williams', w * 0.319, 3.173, 0.234, w * 0.336, 0.266)
  for (const j of [-1, 0, 1]) {
    const x = j * w * 0.337
    f.box(gray, x, 4.254, 0.309, 0.285, 0.135, 0.548, 0, 0.37)
    f.part('lit', 0xffeebf, x, 4.152, 0.434, 0.223, 0.029, 0.214, 0, 0.37)
  }
  if (!near) return
  for (let j = 0; j < 5; j++) {
    f.rod(gray, u + (j - 2) * 0.159, 1.347, 0.218, 0.018, 2.019)
    f.box(gray, u, 1.049 + j * 0.297, 0.053, w - 0.107, 0.096, 0.23)
  }
  for (let j = 0; j < 6; j++) {
    const y = 0.377 + j * 0.409
    f.box(0x9b917b, 0, y, -1.902, w - 0.184, 0.053, 0.375)
    for (let k of [-1, 1]) bottles(f, k * 2.352, y + 0.03, -1.785, 3.08, 16, j)
  }
  for (const x of [-3.1, 0.783]) potted(f, x, 0.154, 0.512, 1.469, 0xb0a287)
  f.part('lit', 0xffe7ad, 0, 2.859, -1.477, 6.326, 0.038, 0.085)
}
function bikes(f, b, s, near) {
  room(f, s.w, near, { depth: 3.14, glow: 0x856340 })
  const c = 0xd6d1bd,
    w = s.w
  pane(f, 0, w - 0.276, 0.69, 2.917, c, near, { n: 6, topBar: 2.372, low: 0.15 })
  f.box(c, 0, 3.166, 0.123, w, 0.35, 0.201)
  f.box(b.color, -w * 0.334, 1.533, 0.121, w * 0.337, 3.115, 0.317)
  f.box(c, w * 0.386, 1.657, 0.136, w * 0.213, 3.079, 0.274)
  door(f, w * 0.376, 0.989, 0x5e201b, near, 0.31)
  f.box(0x302621, w * 0.376, 1.358, 0.413, 0.803, 2.113, 0.121)
  print(f, 'bike', 0.271, 3.167, 0.239, w * 0.609, 0.251)
  if (near)
    for (const n of [-1, 1]) {
      const u = n * 0.859 + 0.31
      for (const k of [-1, 1]) {
        f.part('tire', black, u + k * 0.483, 0.877, -0.659, 0.637, 0.637, 0.066)
        f.part('tire', silver, u + k * 0.483, 0.877, -0.623, 0.551, 0.551, 0.024)
      }
      for (const side of [-1, 1]) {
        f.link(
          n > 0 ? 0xca5832 : 0x2e7575,
          0.051,
          [u + side * 0.474, 0.877, -0.55],
          [u + side * 0.245, 1.338, -0.55],
        )
        f.link(
          n > 0 ? 0xca5832 : 0x2e7575,
          0.047,
          [u + side * 0.46, 0.892, -0.55],
          [u - side * 0.248, 1.338, -0.55],
        )
      }
      f.box(black, u, 1.33, -0.546, 0.519, 0.048, 0.051)
    }
}
export const williamsFronts = {
  barre3: studio,
  'Workshop Vintage': studio,
  'Proud Mary Roastery': roastery,
  'Hypnos Coffee': hypnos,
  'Maui’s': mauis,
  'Williams St. Market': market,
  'Abraham Fixes Bikes': bikes,
}
