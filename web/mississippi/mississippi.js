import { cream, wood, iron, half } from '../city/kit.js'
import {
  black,
  enamel,
  silver,
  brass,
  arch,
  sashes,
  globe,
  lamp,
  blade,
  room,
  pane,
  door,
  potted,
  grid,
  bottles,
  bistro,
  chair,
} from './joinery.js'
import { print } from './lettering.js'
import { pubBay } from './district.js'

// The uncorroborated kitchen-store pin is kept as an architectural stop.
// Its porch and short stair flight are outside the rectangular OSM wall.
function gable(f, b, s, near) {
  const w = s.w,
    blue = b.color,
    tile = 0x494946
  f.box(blue, 0, 2.18, -0.02, w, 5.05, 0.14)
  f.box(0x565450, 0, 0.596, 0.076, w, 1.19, 0.165)
  f.box(enamel, 0, 4.426, 0.12, w + 0.24, 0.28, 0.25)
  const top = 8.44,
    g = 4.55
  f.face(blue, [-w / 2, g, 0.09], [w / 2, g, 0.09], [0, top, 0.09])
  f.face(blue, [w / 2, g, -13.78], [-w / 2, g, -13.78], [0, top, -13.78])
  for (const k of [-1, 1]) {
    const a = k * (w * 0.5 + 0.32)
    f.face(tile, [a, g - 0.23, 0.58], [0, top + 0.06, 0.58], [0, top + 0.06, -14.13], [a, g - 0.23, -14.13])
    f.link(enamel, 0.212, [a, g - 0.23, 0.52], [0, top + 0.08, 0.52])
    f.link(0x353639, 0.096, [a, g - 0.15, 0.57], [0, top + 0.164, 0.57])
    f.box(enamel, k * (w / 2 - 0.06), 2.88, 0.127, 0.136, 3.026, 0.155)
  }
  sashes(f, 0.04, 5.97, 1.04, 1.68, 1, enamel, near, enamel, 0.18)
  sashes(f, 1.38, 2.969, 3.32, 1.84, 3, enamel, near, enamel, 0.32)
  f.box(0x363e3b, -2.08, 2.45, 0.101, 1.18, 2.35, 0.115)
  f.box(0xe3c785, -2.08, 2.45, 0.176, 1.005, 2.238, 0.085)
  f.box(0x384649, -2.08, 2.91, 0.241, 0.748, 0.96, 0.083)
  for (const k of [-1, 1]) f.box(enamel, -2.08 + k * 0.571, 2.48, 0.197, 0.116, 2.446, 0.1)
  f.box(0x716056, -2.41, 0.62, 0.978, 3.376, 1.292, 1.956)
  f.box(tile, -2.44, 4.323, 1.03, 3.768, 0.155, 2.233, 0, 0.086)
  f.box(enamel, -2.44, 4.178, 2.086, 3.853, 0.204, 0.162)
  for (const x of [-4, -0.869]) {
    f.box(enamel, x, 2.72, 1.854, 0.163, 2.973, 0.163)
    f.box(enamel, x, 1.484, 1.854, 0.271, 0.422, 0.281)
  }
  for (let k = 0; k < 6; k++) {
    const y = 1.232 - 0.178 * k
    f.box(0x60615a, -2.065, y / 2, 2.07 + k * 0.308, 1.81, y, 0.318)
    f.box(0x9a9990, -2.065, y, 2.07 + k * 0.308, 1.85, 0.044, 0.34)
  }
  if (!near) return
  f.part('tire', enamel, 0, 7.898, 0.129, 0.449, 0.449, 0.076)
  for (let k = 0; k < 22; k++) {
    const y = 4.55 + 0.171 * k
    f.box(0x547e8a, 0, y, 0.116, ((top - y) * w) / (top - g), 0.021, 0.016)
  }
  for (let k = 0; k < 16; k++) f.box(0x547e8a, 0, 1.49 + 0.173 * k, 0.075, w, 0.018, 0.014)
  for (const k of [-1, 1]) {
    const u = -2.065 + k * 0.877
    f.link(black, 0.053, [u, 2.08, 1.98], [u, 0.999, 3.849])
    for (const i of [0, 1, 2]) f.rod(black, u, 1.635 - i * 0.531, 2.01 + 0.903 * i, 0.047, 0.912)
  }
  potted(f, -1.21, 1.27, 1.256, 0.926)
  globe(f, -2.33, 3.927, 0.793, 0.181, 4.24)
}

function pure(f, b, s, near) {
  const w = s.w,
    c = 0xddd5c0
  room(f, w, near, { color: 0x6d4837, glow: 0x7c5941, depth: 3.76 })
  // Twin banks of five tall fanlights. Each arch has a separate rim and recess.
  for (const side of [-1, 1]) {
    const center = side * w * 0.25,
      span = w * 0.467,
      step = span / 5
    f.box(0x533a31, center, 3.672, 0.046, span + 0.15, 1.42, 0.114)
    f.box(c, center, 2.89, 0.176, span + 0.164, 0.175, 0.182)
    f.box(0xa58869, center, 2.771, 0.194, span + 0.143, 0.05, 0.211)
    for (let k = 0; k < 5; k++) {
      const x = center + step * (k - 2)
      arch(f, x, 3.796, 0.288, step * 0.472, 0.462, 0.056, c, c, 0x243539)
      pane(f, x, step - 0.052, 2.997, 3.807, c, near, { z: 0.167, bar: 0.061, transom: true })
      if (side === 1 && k > 0) print(f, 'pure-' + 'Pure'[k - 1], x, 3.636, 0.239, 0.625, 0.718)
    }
    pane(f, center, span, 0.49, 2.8, c, near, { n: 5, z: 0.124, bar: 0.062, low: 0.01 })
    f.box(c, center, 0.347, 0.091, span, 0.428, 0.186)
    for (let i = 0; i < 5; i++)
      f.box(0xe2d3b6, center + (i - 2) * step, 0.352, 0.197, step - 0.048, 0.262, 0.049)
    sashes(f, center, 6.897, 2.51, 2.06, 2, 0x403735, near, 0x9b7861)
    for (const k of [-1, 1])
      arch(f, center + k * 0.617, 7.877, 0.138, 0.552, 0.469, 0.085, 0x613e32, b.color, 0x232a2c)
  }
  if (near) {
    for (const side of [-1, 1]) {
      const center = side * w * 0.25
      f.box(0x766953, center, 4.313, 0.165, w * 0.472, 0.087, 0.245)
      f.box(0xb19775, center, 4.37, 0.154, w * 0.482, 0.064, 0.31)
      for (let j = 0; j < 5; j++) {
        const x = center + (j - 2) * w * 0.0934
        f.box(c, x, 3.307, 0.242, 0.136, 0.048, 0.045)
        f.rod(0x79725c, x, 3.222, 0.219, 0.054, 0.136)
      }
      f.box(0x392920, center, 5.799, 0.13, 2.703, 0.109, 0.261)
    }
    for (const x of [-4.29, -3.36]) {
      f.box(0xe1d0ac, x, 1.476, 0.128, 0.756, 1.601, 0.023)
      for (let i = -2; i <= 2; i++) {
        f.box(
          [0xb48865, 0x504431, 0xbcbdb3, 0xbec8bd, 0xd3b491][i + 2],
          x,
          1.51 + i * 0.286,
          0.144,
          0.673,
          0.249,
          0.013,
        )
        for (const k of [-1, 1]) f.box(0xe7dccb, x, 1.52 + i * 0.286 + k * 0.039, 0.154, 0.508, 0.018, 0.01)
      }
    }
  }
  for (const x of [-w * 0.486, 0, w * 0.486])
    f.box(b.color, x, 1.535, 0.038, x === 0 ? 0.321 : 0.179, 3.11, 0.197)
  if (!near) return
  for (const side of [-1, 1]) {
    const x = side * w * 0.256
    const shelf = x + (side < 0 ? 0.775 : 0)
    const width = side < 0 ? 2.179 : 3.473
    f.box(0x2d2a28, shelf, 1.267, -0.662, width, 1.935, 0.266)
    for (let j = 0; j < 4; j++) {
      const h = 0.689 + j * 0.445
      f.box(0x715239, shelf, h, -0.433, width + 0.045, 0.043, 0.28)
      bottles(f, shelf, h + 0.024, -0.419, width - 0.121, side < 0 ? 12 : 19, j + side + 2)
      f.part('lit', 0x9c8062, shelf, h + 0.349, -0.391, width - 0.15, 0.012, 0.037)
    }
    print(f, 'aveda', x, 0.703, 0.155, 1.139, 0.224)
    globe(f, x, 2.53, -1.67)
  }
  for (const x of [-2.84, 0, 2.84]) {
    f.box(brass, x, 1.769, -3.646, 1.25, 1.79, 0.106)
    f.box(0x73848a, x, 1.764, -3.573, 1.171, 1.7, 0.051)
    chair(f, x, 0.175, -2.336, 1, black)
  }
}
function pureCorner(f, w, near) {
  const c = 0xe5d9c1
  arch(f, 0, 3.21, 0.246, 1.03, 0.995, 0.17, c, bpure)
  // The oblique entry opens into the two display bays on either side.
  room(f, w, near, { depth: 1.717, color: 0x735140, glow: 0x94613e })
  door(f, 0, 1.17, c, near, -0.193)
  pane(f, 0, 2.041, 2.553, 3.174, c, near, { z: -0.193 })
  for (const k of [-1, 1]) {
    pane(f, k * 0.811, 0.406, 0.246, 2.531, c, near, { z: -0.193, low: 0.06 })
    f.box(bpure, k * (w * 0.25 + 0.564), 1.626, 0.042, w * 0.5 - 1.128, 3.331, 0.191)
    f.box(c, k * 1.046, 1.684, -0.046, 0.091, 3.312, 0.451)
    if (near) potted(f, k * 1.342, 0.159, 0.271, 0.815, 0x5b4739)
  }
  f.sign('4000', 0, 2.793, -0.097, 0.512, 0.161, '#2d302e', '#fff1e7')
  if (near) globe(f, 0, 2.571, -0.996, 0.269)
  for (const k of [-1, 1]) {
    f.box(c, k * 1.121, 1.674, 0.171, 0.189, 3.24, 0.115)
    f.box(black, k * 1.125, 5.043, 0.381, 0.071, 1.038, 0.094)
  }
  f.box(black, 0, 4.67, 0.38, 2.523, 0.173, 0.799)
  f.box(black, 0, 5.494, 0.741, 2.586, 0.065, 0.076)
  for (let i = -9; i <= 9; i++) f.rod(black, i * 0.138, 5.083, 0.719, 0.029, 0.857)
  sashes(f, 0, 6.108, 1.694, 2.96, 2, black, near)
}
const bpure = 0xbb634a

// Five additional fanlights turn down Shaver, clear of the chamfer.
export function shaverReturn(f, w, near) {
  const trim = 0xd6ceb8,
    x = -w * 0.5 + 2.976
  room(f, w, near, { depth: 2.5, color: 0x684d38, glow: 0x77543e })
  f.box(bpure, 2.867, 1.579, 0.038, w - 5.735, 3.158, 0.178)
  f.box(bpure, -w * 0.5 + 0.205, 1.579, 0.038, 0.412, 3.158, 0.178)
  pane(f, x, 4.815, 0.492, 2.812, trim, near, { n: 5, z: 0.128, low: 0.01 })
  f.box(trim, x, 2.883, 0.174, 5.003, 0.164, 0.181)
  for (let j = -2; j <= 2; j++) {
    const u = x + j * 0.963
    arch(f, u, 3.782, 0.254, 0.43, 0.44, 0.064, trim, trim, 0x273334)
    pane(f, u, 0.903, 2.989, 3.792, trim, near, { z: 0.149, transom: true })
  }
  f.box(trim, x, 4.271, 0.163, 5.194, 0.107, 0.311)
  for (const u of [1.146, 3.926]) sashes(f, u, 1.84, 1.578, 2.357, 2, 0x423837, near, trim, 0.155)
  for (const u of [x, 2.487]) {
    sashes(f, u, 6.897, 2.51, 2.06, 2, 0x403735, near, 0x9b7861)
    for (const k of [-1, 1])
      arch(f, u + k * 0.617, 7.877, 0.138, 0.552, 0.469, 0.085, 0x613e32, bpure, 0x232a2c)
  }
  f.box(0x45342c, 0, 9.253, 0.135, w, 0.216, 0.34)
  if (!near) return
  f.box(wood, x, 0.539, -0.81, 3.88, 0.746, 0.485)
  f.box(trim, x, 0.942, -0.81, 3.951, 0.063, 0.547)
  bottles(f, x, 0.977, -0.759, 3.49, 17)
  for (const k of [-1, 1]) globe(f, x + k * 1.269, 2.402, -1.106)
  print(f, 'salon', x, 1.886, 0.166, 1.536, 0.464)
}

function rite(f, b, s, near) {
  const w = s.w,
    olive = 0x554e38,
    gold = 0xd0c18d
  room(f, w, near, { depth: 3.64, glow: 0x655139 })
  for (const k of [-1, 1]) {
    const x = k * w * 0.32,
      span = w * 0.335
    pane(f, x, span, 0.584, 2.543, olive, near, { z: 0.105, n: 3, low: 0.029 })
    f.box(0x333536, x, 0.277, 0.117, span + 0.22, 0.465, 0.205)
    f.box(olive, k * 1.427, 1.461, 0.017, 0.5, 2.46, 0.21)
    f.box(olive, k * 1.084, 1.397, -0.459, 0.14, 2.51, 1.13)
    f.box(olive, k * 0.634, 1.366, -0.907, 0.42, 2.42, 0.173)
    f.box(0x352d27, k * 1.26, 0.295, -0.405, 0.633, 0.47, 1.09)
    f.part('pane', 0xffffff, k * 1.309, 1.508, -0.373, 1.143, 1.922, 1, k * 1.126)
    f.box(olive, k * 1.311, 0.544, -0.373, 1.166, 0.121, 0.105, k * 1.126)
    f.box(olive, k * 1.311, 2.466, -0.373, 1.166, 0.114, 0.153, k * 1.126)
  }
  door(f, 0, 1.39, black, near, -0.907)
  f.box(olive, 0, 2.786, 0.05, w, 0.466, 0.134)
  f.box(0x3b3631, 0, 2.605, 0.172, w, 0.094, 0.187)
  pane(f, 0, w - 0.342, 2.684, 3.7, olive, near, { n: 12, bar: 0.039, z: 0.186, transom: true })
  f.box(0x3f392f, 0, 3.759, 0.156, w, 0.105, 0.202)
  f.box(gold, 0, 4.457, 0.146, w - 0.337, 1.36, 0.279)
  f.box(0x91836b, 0, 4.273, 0.242, 7.984, 0.952, 0.45)
  print(f, 'rite', 0, 4.273, 0.476, 6.48, 0.926)
  for (const k of [-1, 1]) {
    print(f, 'wheat', k * 3.629, 4.273, 0.474, 0.757, 0.926)
    const x = k * (w / 2 - 0.172)
    f.box(gold, x, 2.762, 0.128, 0.414, 5.526, 0.267)
    f.box(0x3c382e, x, 0.321, 0.189, 0.536, 0.622, 0.312)
    f.box(0xa78957, x, 5.632, 0.183, 0.479, 0.758, 0.321)
    if (near) for (let i = -1; i <= 1; i++) f.box(0xe5c584, x + i * 0.124, 2.633, 0.273, 0.056, 3.9, 0.074)
  }
  f.box(0x916b43, 0, 5.01, 0.186, w, 0.095, 0.224)
  f.box(gold, 0, 5.106, 0.194, w, 0.076, 0.255)
  if (!near) return
  for (let j = -12; j <= 12; j++) {
    const x = j * 0.399
    f.part('tire', 0xa68557, x, 5.245, 0.148, 0.213, 0.213, 0.152)
    f.part('tire', 0xd0b880, x, 5.245, 0.239, 0.126, 0.126, 0.066)
  }
  for (const x of [-3.66, 0, 3.66]) lamp(f, x, 5.185, 0.177, 0.67)
  f.box(0x252827, 0, 2.276, -0.971, 1.16, 0.299, 0.052)
  f.sign('3965', 0, 2.245, -0.934, 0.447, 0.186, '#292822', '#e9d8ae')
  for (let k = 0; k < 12; k++)
    if (k < 4 || k > 7)
      print(f, 'drink' + ((k * 7) % 9), ((k - 5.5) * (w - 0.342)) / 12, 3.195, 0.226, 0.795, 0.87)
  for (const k of [-1, 1]) {
    const x = k * 3.333
    for (let j = 0; j < 15; j++) f.rod(0x7d7b68, x + (j - 7) * 0.215, 1.535, 0.081, 0.021, 1.888)
    for (let j = 0; j < 5; j++) {
      const y = 0.39 + j * 0.427
      f.box(0x918572, x, y, -0.643, 3.169, 0.063, 0.422)
      bottles(f, x, y + 0.036, -0.525, 3.06, 14, j + 2)
      f.box(0x725039, x, y, -2.831, 2.83, 0.055, 0.37)
      bottles(f, x, y + 0.03, -2.71, 2.688, 10, 6 - j)
    }
    f.part('lit', 0xffecc5, x, 2.823, -1.443, 2.96, 0.045, 0.087)
    for (let j = 0; j < 3; j++)
      print(
        f,
        'drink' + (j + (k < 0 ? 4 : 0)),
        x + (j - 1) * 1.124,
        1.235 + 0.31 * ((j + (k > 0 ? 1 : 0)) % 2),
        0.156,
        0.91,
        0.979,
      )
  }
  f.box(0x32312a, -2.517, 1.913, 0.141, 1.041, 0.378, 0.04)
  print(f, 'open', -2.517, 1.914, 0.167, 0.984, 0.336)
  // Partly folded grille at each side of the recess.
  for (const k of [-1, 1])
    for (let j = 0; j < 6; j++)
      f.rod(0x7d7568, k * (0.71 + j * 0.047), 1.355, -0.266 - j * 0.095, 0.027, 2.201)
}

function fare(f, b, s, near) {
  room(f, s.w, near, { depth: 3.74, color: 0x755544, glow: 0x745345 })
  const c = 0x392e29,
    w = s.w
  for (const k of [-1, 1]) {
    const x = k * w * 0.316
    pane(f, x, w * 0.326, 0.516, 2.654, c, near, { z: 0.071, n: 2, low: 0.072 })
    f.box(0x39312f, x, 0.328, 0.104, w * 0.346, 0.376, 0.143)
    f.box(b.color, k * (w * 0.5 - 0.091), 1.54, 0.037, 0.203, 3.155, 0.172)
    f.box(c, k * w * 0.133, 1.48, 0.042, 0.252, 2.554, 0.197)
  }
  door(f, 0, 1.138, 0x6b2821, near, -0.17)
  pane(f, 0, w - 0.272, 2.656, 3.569, c, near, { n: 5, transom: true, z: 0.147 })
  f.box(0x77634c, 0, 3.623, 0.459, w, 0.095, 0.973, 0, 0.157)
  f.box(c, 0, 2.63, 0.154, w, 0.117, 0.166)
  f.sign('3966', 0, 2.64, 0.25, 0.397, 0.144, '#ede3c6', '#332c23')
  print(f, 'fare', -w * 0.303, 1.826, 0.132, 1.214, 0.54)
  if (!near) return
  for (let k = 0; k < 10; k++)
    globe(f, (k - 4.5) * 0.484, 3.317 + Math.cos(k * 1.257) * 0.066, 0.757, 0.074, 3.579)
  for (let i = 0; i < 6; i++) {
    const x = ((i % 3) - 1) * 1.375,
      y = 1.433 + Math.floor(i / 3) * 0.91
    f.box(black, x, y, -3.634, 1.194, 0.782, 0.112)
    f.box(cream, x, y, -3.559, 1.094, 0.693, 0.063)
    print(f, ['flash', 'raven', 'mary'][i % 3], x, y, -3.522, 0.935, 0.557)
  }
  for (const x of [-1.489, 1.249]) {
    f.rod(silver, x, 0.598, -1.702, 0.106, 0.854)
    f.rod(black, x, 0.215, -1.702, 0.598, 0.128)
    f.box(black, x, 1, -1.702, 0.647, 0.187, 1.39)
    f.box(0x47382f, x, 1.262, -2.398, 0.645, 0.18, 0.632, 0, 0.706)
    globe(f, x, 2.383, -1.735, 0.231)
  }
  for (let i = 0; i < 10; i++)
    f.box(0x928370, 1.732 + 0.097 * (i - 4), 1.525, -0.273, 0.104, 2.28, 0.073 + 0.036 * Math.sin(i * 2))
}

// The blue pub bay occupies just the middle of the white-trimmed building.
// The maroon 3950 bay is shown architecturally only (Miss Delta closed).
function crow(f, b, s, near) {
  const blue = 0x344959,
    w = s.w,
    { center: a, span } = pubBay(w)
  room(f, w, near, { color: 0x614431, glow: 0x613821, depth: 4.33 })
  const entry = a - 0.284
  for (const [x, D, c] of [
    [a, span, blue],
    [w * 0.274, w * 0.413, 0x672b34],
  ]) {
    const c0 = x - D / 2
    for (const k of [-1, 1]) {
      f.box(enamel, x + (k * D) / 2, 1.946, 0.091, 0.153, 3.878, 0.237)
      f.box(0xa39c89, x + k * D * 0.323, 0.36, 0.021, D * 0.319, 0.62, 0.212)
      pane(f, x + k * D * 0.323, D * 0.296, 0.684, 2.641, c, near, { bar: 0.078 })
    }
    pane(f, x, D - 0.156, 2.678, 3.718, c, near, { z: 0.136, n: 4, transom: true })
    door(f, x, D * 0.326, c, near, -0.311)
    f.box(c, x, 2.644, 0.106, D - 0.135, 0.165, 0.205)
    f.box(enamel, x, 3.798, 0.116, D, 0.143, 0.181)
    if (!near) continue
    for (const j of [-1, 1]) lamp(f, x + 0.287 * j * D, 4.125, 0.239, 0.667)
    if (c === blue) {
      f.sign('3954', a, 2.637, 0.212, 0.473, 0.129, '#2d383e')
      blade(f, 'crow-blade', c0 + D - 0.125, 3.505, 0.85, 0.61, 0x292d30, near, 0.736)
      print(f, 'crow', a - 0.876, 2.083, 0.128, 1.349, 0.406)
      print(f, 'raven', a + 1.447, 3.194, 0.18, 0.73, 0.527)
      grid(f, a, 1.39, 0.158, D * 0.371, 2.376, 5, 3, 0x939493)
    } else {
      const hanger = x + D * 0.429
      f.box(black, hanger, 3.681, 0.618, 0.05, 0.044, 1.33)
      for (const k of [-1, 1]) {
        f.rod(iron, hanger, 3.567, 0.736 + k * 0.18, 0.019, 0.181)
        print(f, 'delta-archive', hanger + k * 0.016, 3.337, 0.736, 0.924, 0.455, -k * half)
      }
      grid(f, x, 1.39, 0.157, D * 0.354, 2.376, 4, 3, 0x908878)
      f.box(0x6e5c52, x, 1.467, -0.668, D - 0.095, 2.586, 0.082)
      for (let j = 0; j < 10; j++)
        f.box(0x513d36, c0 + 0.224 + (j * D) / 10, 1.467, -0.614, 0.029, 2.544, 0.036)
    }
  }
  if (near) {
    for (let j = 0; j < 4; j++) {
      const y = 1.084 + j * 0.381
      f.box(0x744325, a, y, -3.884, span - 0.28, 0.045, 0.41)
      bottles(f, a, y + 0.023, -3.736, span - 0.58, 16, j)
    }
    f.box(0x593420, a, 0.612, -2.139, span - 0.239, 0.928, 0.693)
    f.box(0x955832, a, 1.122, -2.139, span - 0.126, 0.126, 0.769)
    for (const i of [-1, 0, 1]) {
      const x = entry + i * 1.178
      f.rod(black, x, 0.532, -1.401, 0.046, 0.812)
      f.rod(0x663425, x, 0.949, -1.401, 0.359, 0.104)
      globe(f, x, 2.414, -1.901, 0.185)
    }
  }
}
// The Sippi frontage straddles adjacent outlines. Keep the seam and the
// individual collision planes. The small annex has no additional directory pin.
export function sippiSide(f, w, near) {
  room(f, w, near, { depth: 2.727, color: 0x735746, glow: 0x5b4736 })
  const trim = 0x362d2c
  f.box(0x59473f, -0.81, 1.584, 0.032, 2.587, 3.254, 0.212)
  for (let j = 0; j < 16; j++)
    f.box(j % 3 ? 0x685243 : 0x705748, -0.838, 0.233 + j * 0.198, 0.146, 2.535, 0.151, 0.027)
  const x = w * 0.298
  pane(f, x, 1.408, 0.174, 2.655, trim, near, { n: 2, z: 0.127, low: 0.079 })
  f.box(trim, x, 2.886, 0.086, 1.679, 0.468, 0.217)
  f.box(0x4a392f, x - 0.795, 1.558, 0.106, 0.211, 3.133, 0.157)
  f.box(0x4a392f, x + 0.766, 1.558, 0.106, 0.174, 3.133, 0.175)
  if (!near) return
  f.sign('3885', x - 0.746, 2.801, 0.206, 0.331, 0.112, '#40332e', '#d7cbb7')
  for (let j = 0; j < 2; j++) {
    print(f, 'polish' + j, x + (j - 0.5) * 0.719, 1.426, 0.145, 0.556, 0.988)
    f.box(0x69594f, x + (j - 0.5) * 0.719, 0.451, 0.148, 0.593, 0.127, 0.054)
  }
  for (let i = 0; i < 10; i++)
    f.box([0x978673, 0xb9aa9b, 0x82776d][i % 3], x + (i - 4.5) * 0.143, 1.497, -0.884, 0.143, 2.117, 0.233)
  f.rod(0x423935, x, 2.78, -0.436, 0.046, 0.413)
  f.part('bulb', 0xf1d5ae, x, 2.493, -0.436, 0.159, 0.187, 0.159)
}

function nails(f, b, s, near) {
  const w = s.w,
    c = 0x2c2928
  room(f, w, near, { depth: 3.24, color: 0x70584b, glow: 0x8a6354 })
  f.box(0x382e29, 0, 2.831, 0.053, w, 0.422, 0.126)
  for (const k of [-1, 1]) {
    f.box(0x493933, k * w * 0.46, 1.466, 0.053, 0.414, 3.176, 0.196)
    pane(f, k * w * 0.218, w * 0.387, 0.233, 2.687, c, near, { n: 2, low: 0.037 })
    for (const i of [-1, 1]) {
      const x = k * w * 0.218 + i * w * 0.097
      if (near) print(f, 'polish' + ((k === -1 ? 0 : 2) + (i === 1 ? 1 : 0)), x, 1.441, 0.11, 0.563, 0.924)
    }
  }
  door(f, 0.541, 0.748, black, near, 0.108)
  f.box(0x2c2422, -0.942, 2.365, 0.126, 1.638, 0.414, 0.067)
  print(f, 'boise', -1.316, 2.374, 0.171, 0.815, 0.319)
  print(f, 'nail', -0.532, 2.374, 0.171, 0.684, 0.312)
  print(f, 'sippi', 0, 10.047, 0.197, 3.996, 0.542)
  if (!near) return
  for (const k of [-1, 1]) {
    f.box(0xa07055, k * 1.111, 0.803, -1.583, 1.079, 0.158, 0.621)
    f.box(cream, k * 1.111, 0.913, -1.583, 1.144, 0.054, 0.675)
    chair(f, k * 1.111, 0.17, -2.141, -1, 0x86534f)
    globe(f, k * 1.111, 2.458, -1.417, 0.264)
  }
  for (let k = 0; k < 5; k++) {
    f.box(cream, 0, 1.273 + 0.259 * k, -3.007, 3.776, 0.054, 0.208)
    bottles(f, 0, 1.296 + 0.259 * k, -2.973, 3.609, 20, k)
  }
}
// The adjacent residential lobby has its own entrance, not another shop.
export function tupelo(f, w, near) {
  const metal = 0xb4b7b4,
    x = w * 0.155,
    span = w * 0.666
  room(f, w, near, { depth: 3.579, color: 0x745039, glow: 0x604733 })
  f.box(0x614330, -w * 0.343, 1.977, 0.084, w * 0.322, 4.092, 0.197)
  f.box(0xbaa05f, 0, 4.302, 0.316, w, 0.941, 0.115)
  door(f, x, 1.874, metal, near, 0.026, { double: true, height: 2.396 })
  pane(f, x, span, 2.64, 4.019, metal, near, { z: 0.079, n: 4, transom: true })
  const side = (span - 1.93) * 0.5
  for (const k of [-1, 1]) {
    const u = x + k * (0.966 + side * 0.5)
    pane(f, u, side, 0.265, 2.58, metal, near, { z: 0.046, low: 0.093 })
    f.box(0x687776, u, 1.546, 0.054, side - 0.042, 0.493, 0.026)
    if (near) globe(f, x + k * 1.288, 2.423, -1.736, 0.357)
  }
  if (!near) return
  for (let j = 0; j < 18; j++)
    f.box(j % 2 ? 0x916543 : 0x815637, -w * 0.497 + w * 0.0177 * j, 1.979, 0.219, w * 0.0142, 4.044, 0.102)
  print(f, 'tupelo', x, 3.409, 0.202, 2.593, 0.603)
  potted(f, -w * 0.336, 0.17, 0.428, 1.258, 0x343536)
  f.box(0x583b2e, x - 0.226, 0.575, -2.746, 2.595, 0.838, 0.659)
  f.box(0xbeac95, x - 0.226, 1.028, -2.746, 2.639, 0.072, 0.702)
}
function optik(f, b, s, near) {
  const c = 0xb8bab6,
    w = s.w,
    x = -0.136,
    span = w * 0.639
  room(f, w, near, { depth: 4.153, glow: 0x786754, color: 0x756b59 })
  f.box(0xbcb092, -w * 0.414, 2.12, 0.061, w * 0.172, 4.341, 0.196)
  f.box(0xbcb092, w * 0.403, 2.12, 0.061, w * 0.194, 4.341, 0.196)
  f.box(0xbaa05f, 0.917, 4.302, 0.316, w + 1.834, 0.941, 0.115)
  f.box(0x4a5350, x, 3.552, 0.058, span, 1.427, 0.132)
  for (const k of [-1, 1]) {
    const u = x + k * (span / 4 + 0.464)
    pane(f, u, span * 0.5 - 0.937, 0.653, 3.015, c, near, { n: 2, low: 0.156 })
    print(f, 'optik', u, 1.684, 0.109, 1.183, 0.244)
    pane(f, u + k * 0.451, 1.691, 3.055, 4.113, c, near, { z: 0.149, transom: true, bar: 0.072 })
    f.box(0xb5aa92, u, 0.385, 0.052, span * 0.5 - 0.937, 0.455, 0.165)
    if (near)
      for (let j = 0; j < 3; j++)
        print(f, 'portrait' + (k > 0 ? j : 2 - j), u + (j - 1) * 0.82, 0.942, 0.106, 0.761, 0.513)
  }
  door(f, x, 1.819, c, near, 0.065, { double: true, base: 0.115, height: 2.231 })
  pane(f, x, 1.799, 2.328, 3.012, c, near, { z: 0.067, transom: true })
  for (let j = 0; j < 6; j++)
    f.box(j % 2 ? 0x757976 : 0x8d948f, x, 3.286 + j * 0.149, 0.171, 3.818, 0.098, 0.157, 0, 0.298)
  f.box(0x282b28, x, 3.147, 0.663, 4.001, 0.091, 1.312)
  if (!near) return
  for (let j = 0; j < 9; j++) {
    const y = 0.132 + 0.467 * j
    for (const k of [-1, 1])
      f.box(0x968870, k < 0 ? -w * 0.414 : w * 0.403, y, 0.162, w * (k < 0 ? 0.171 : 0.193), 0.018, 0.02)
  }
  f.box(silver, x, 2.055, 0.117, span, 0.048, 0.077)
  for (let k = -1; k <= 1; k++) f.box(c, x + k * 1.723, 3.611, 0.258, 0.068, 1.024, 0.091)
  f.sign('3838', x, 2.559, 0.141, 0.561, 0.149, '#363d39', '#f2e7d1')
  f.box(0x78897c, 1.3, 0.761, -2.651, 2.125, 1.165, 0.639)
  f.box(0xd9c6a0, 1.3, 1.377, -2.651, 2.186, 0.073, 0.689)
  for (const [i, u] of [-1.287, -0.744, -0.047, 0.524, 1.213].entries())
    globe(f, x + u, 2.635 - (i % 2) * 0.236, -2.061, 0.182 + (i % 3) * 0.071)
  // Separate temple arms, bridge and round wire-front spectacle frames.
  for (const k of [-1, 1]) {
    const u = x + k * 2.317
    f.box(0x825f49, u, 0.97, -0.979, 2.173, 0.859, 0.493)
    f.box(enamel, u, 1.418, -0.979, 2.243, 0.079, 0.594)
    const display = (t, y, z, cols) => {
      f.box(0xb69e77, t, y, z, 2.138, 0.028, 0.22)
      for (let i = 0; i < cols; i++) {
        const v = t + ((i - (cols - 1) / 2) * 1.931) / cols
        const frame = [0x31211a, 0x692c25, 0x1b2422, 0x98712c][(i + (k === 1 ? 1 : 0)) % 4]
        for (const side of [-1, 1]) {
          f.part('tire', frame, v + side * 0.039, y + 0.052, z + 0.074, 0.073, 0.056, 0.019)
          f.part('tire', 0x7a968f, v + side * 0.039, y + 0.052, z + 0.086, 0.057, 0.043, 0.007)
          f.box(frame, v + side * 0.073, y + 0.058, z, 0.009, 0.011, 0.139)
        }
        f.box(frame, v, y + 0.054, z + 0.077, 0.021, 0.012, 0.014)
      }
    }
    for (let j = 0; j < 3; j++) display(u, 1.48 + j * 0.186, -0.923 - j * 0.106, 7)
    for (let j = 0; j < 5; j++) display(u, 0.999 + j * 0.267, -3.673, 7)
    for (const j of [-1, 1]) globe(f, u + j * 0.713, 2.597, -1.32, 0.167)
  }
}

function kimchee(f, b, s, near) {
  const c = 0x252727,
    w = s.w
  room(f, w, near, { depth: 4.123, glow: 0xb0754d, color: 0x966a49 })
  f.box(0x333638, 0, 3.137, 0.043, w, 0.289, 0.14)
  for (const k of [-1, 1]) {
    const x = k * w * 0.443
    f.box(0xc8cdcb, x, 1.648, 0.044, 0.694, 3.432, 0.185)
    for (let j = 0; j < 4; j++) f.box(0xb9c0ba, x, 0.723 + j * 0.665, 0.145, 0.676, 0.024, 0.024)
  }
  pane(f, -1.151, 3.557, 0.552, 3.028, c, near, { n: 2, low: 0.078 })
  door(f, 1.46, 1.265, c, near, 0.048, { height: 2.57 })
  pane(f, 2.61, 0.955, 0.38, 2.943, c, near, { low: 0.118 })
  pane(f, 0, w - 0.773, 3.226, 3.833, c, near, { z: 0.115, transom: true, n: 6 })
  f.box(0xf1e7d4, 0, 4.846, 0.192, 5.06, 1.051, 0.134)
  print(f, 'kimchee', -1.774, 4.858, 0.277, 0.964, 0.965)
  print(f, 'kimchee-long', 0.485, 4.854, 0.278, 3.511, 0.865)
  for (const x of [-1.625, 1.625]) lamp(f, x, 5.594, 0.188, 0.843)
  if (!near) return
  print(f, 'rice-menu', 2.618, 1.376, 0.099, 0.846, 1.05)
  print(f, 'open', 2.628, 2.236, 0.098, 0.724, 0.246)
  print(f, 'kimchee', -0.416, 1.563, 0.096, 0.687, 0.687)
  for (let j = 0; j < 3; j++) {
    const x = (j - 1) * 2.176
    f.box(black, x, 1.88, -4.012, 1.555, 0.98, 0.078)
    f.box(cream, x, 1.88, -3.962, 1.48, 0.921, 0.034)
    print(f, 'rice-menu', x, 1.88, -3.932, 1.415, 0.824)
    bistro(f, x, 0.17, -2.133)
    globe(f, x, 2.362, -2.181, 0.254)
  }
  f.box(0x504338, -2.885, 0.774, -2.01, 0.427, 1.263, 3.519)
}
function hard(f, b, s, near) {
  const w = s.w,
    c = 0xe6d3aa,
    pink = 0xd6a59e
  room(f, w, near, { color: 0x5f4638, glow: 0x684633, depth: 3.148 })
  f.box(b.color, 0, 2.801, 0.079, w, 0.524, 0.199)
  for (const k of [-1, 1]) {
    const x = k * 1.962
    f.box(b.color, x, 0.487, 0.038, 2.705, 1.044, 0.169)
    pane(f, x, 2.246, 1.046, 2.518, c, near, { z: 0.132, bar: 0.104 })
    f.box(b.color, k * 3.225, 1.592, 0.024, 0.227, 3.345, 0.18)
    f.box(b.color, k * 0.713, 1.49, 0.029, 0.224, 3.087, 0.199)
    f.box(0xd8cbaa, x, 1.003, 0.176, 2.444, 0.09, 0.178)
    if (near) {
      // Translucent effect from gaps between individual mint blind slats.
      for (let j = 0; j < 24; j++)
        f.box(0x8ab6a3, x, 1.108 + j * 0.059, -0.258, 2.182, 0.037, 0.045, 0, 0.365)
      print(f, k > 0 ? 'hard' : 'flash', x, 1.776, 0.169, 1.717, 0.771)
      for (let i = 0; i < 7; i++) f.box(0x424d56, x, 0.124 + i * 0.125, 0.128, 2.692, 0.014, 0.014)
      chair(f, x, 0.178, -1.203, 1, 0x623430)
      f.box(0x946746, x, 1.139, -2.563, 2.262, 0.125, 0.581)
      f.box(cream, x, 1.997, -2.986, 1.556, 1.109, 0.047)
      print(f, 'flash', x, 1.988, -2.947, 1.477, 0.878)
      globe(f, x, 2.413, -1.688)
    }
  }
  door(f, 0, 1.008, pink, near, 0.114, { kick: 0.61 })
  f.box(0x49352c, 0, 0.527, 0.236, 0.422, 0.073, 0.014)
  f.box(0x1b2424, 0, 1.571, -0.005, 0.829, 1.575, 0.036)
  print(f, 'tattoo-door', 0, 1.583, 0.184, 0.352, 1.421)
  const span = w * 0.916,
    pitch = span / 8
  f.box(0x252729, 0, 3.434, 0.084, span, 0.867, 0.168)
  for (let j = 0; j < 8; j++) {
    const x = (j - 3.5) * pitch
    pane(f, x, pitch - 0.011, 3.036, 3.832, c, near, { z: 0.208, bar: 0.066, transom: true })
    if (j > 0 && j < 7) print(f, 'tat-' + 'TATTOO'[j - 1], x, 3.431, 0.24, pitch - 0.121, 0.656)
  }
  f.box(c, 0, 4.207, 0.138, w, 0.098, 0.217)
  for (const k of [-1, 1]) f.box(c, k * (w / 2 - 0.073), 2.165, 0.132, 0.117, 4.193, 0.18)
}

// Adjacent fronts share party walls and the lintel line with the reviewed shops.
function neighbors(f, b, s, near) {
  const w = s.w,
    name = s.name
  room(f, w, near, { depth: 2.93, glow: 0x936646 })
  if (name === 'Soda Pop Piercing') {
    const archX = w * 0.237,
      c = 0x8e815f
    const a = -w * 0.252
    pane(f, a, w * 0.448, 0.462, 2.844, black, near, { n: 4, low: 0.114 })
    door(f, a - 0.107, 1.11, black, near, 0.117)
    f.box(c, archX, 3.879, 0.086, w * 0.473, 1.02, 0.192)
    for (const k of [-1, 1]) {
      f.box(c, archX + 1.526 * k, 1.72, 0.124, 0.741, 3.575, 0.252)
      globe(f, archX + k * 1.298, 2.648, 0.354, 0.231, 2.827)
    }
    f.box(0x4a3230, a, 0.282, 0.11, w * 0.453, 0.443, 0.226)
    f.box(0x433833, a, 2.669, 0.224, w * 0.477, 0.186, 0.479)
    pane(f, a, w * 0.446, 2.794, 3.562, black, near, { z: 0.077, bar: 0.052, n: 3, transom: true })
    arch(f, archX, 2.753, 0.279, 1.128, 1.068, 0.092, c, c)
    door(f, archX, 1.149, black, near, 0.093)
    pane(f, archX, 2.239, 2.484, 2.769, black, near, { transom: true, z: 0.127 })
    blade(f, 'soda', archX - 0.057, 3.39, 0.921, 0.613, 0xdec595, near)
    print(f, 'soda', -1.094, 1.591, 0.167, 0.957, 0.709, 0, 0xb2a893)
    if (near)
      for (let i = -7; i <= 7; i++)
        f.box(0x987c69, a + 0.154 * i, 1.615, -0.317, 0.164, 2.275, 0.08 + 0.035 * Math.cos(i * 3))
    return
  }
  const rudy = name === 'Rudy’s',
    wagon = name === 'Black Wagon',
    vintage = name === 'Dustbunny Vintage',
    gravy = name === 'Gravy',
    moloko = name === 'Moloko',
    broder = name === 'Broder Nord',
    optical = b.id === 266956718
  const frame = rudy ? 0xe3ad35 : broder ? enamel : 0x342f29
  const center = rudy ? 0.511 : 0
  const span = w - 0.42
  pane(f, 0, span, 0.465, 2.79, frame, near, { n: 4, low: 0.049 })
  door(f, center, 1.083, wagon ? 0x712d29 : frame, near, 0.118)
  pane(f, 0, span, 2.755, 3.688, frame, near, { n: 4, z: 0.16, transom: true })
  for (const k of [-1, 1])
    f.box(rudy ? enamel : b.color, k * (w * 0.5 - 0.11), 1.605, 0.016, 0.254, 3.225, 0.194)
  if (wagon || vintage) {
    f.box(0x907552, 0, 3.711, 0.461, w, 0.077, 1.081, 0, 0.143)
    print(f, wagon ? 'black-wagon' : 'vintage', -w * 0.268, 2.311, 0.105, 1.243, 0.363)
    f.box(0xd6cca7, -w * 0.268, 2.311, 0.077, 1.29, 0.406, 0.024)
    if (wagon) grid(f, 0, 1.391, 0.246, 2.469, 2.44, 6, 3)
    for (let j = 0; j < 8 && near; j++)
      globe(f, (j - 3.5) * w * 0.121, 3.439 + 0.047 * Math.sin(j), 0.861, 0.071, 3.609)
  } else if (rudy) {
    print(f, 'rudy', 1.282, 3.115, 0.201, 1.241, 0.367)
    blade(f, 'rudy', 1.687, 3.252, 0.841, 0.425, black, near)
  } else if (gravy) {
    print(f, 'gravy', 0, 4.13, 0.118, 3.216, 0.725)
    if (near) f.sign('3957', 0, 2.827, 0.283, 0.468, 0.131, '#332721')
  } else if (moloko) print(f, 'moloko', 0, 4.198, 0.136, w - 0.273, 0.673)
  else {
    if (optical) f.box(0xbaa05f, 0.917, 4.302, 0.316, w + 1.834, 0.941, 0.115)
    const [W, H] = f.brand(name, 0, 2.266, 0.207, Math.min(3, w * 0.6), 0.449)
    f.box(black, 0, 2.266, 0.154, W + 0.097, H + 0.076, 0.091)
  }
  if (near)
    for (const k of [-1, 1]) {
      const x = k * w * 0.292
      globe(f, x, 2.433, -1.373)
      if (wagon || vintage || optical) {
        f.box(wood, x, 2.061, -1.382, w * 0.325, 0.042, 0.054)
        for (let j = -2; j <= 2; j++) {
          const u = x + w * 0.056 * j
          f.rod(black, u, 1.922, -1.382, 0.019, 0.276)
          f.box(
            [0x6f4940, 0x506569, 0xe1c78c, 0x3f423c, 0x844841][j + 2],
            u,
            1.387,
            -1.382,
            0.092,
            0.886,
            0.44,
            0.48,
          )
        }
      } else if (rudy) chair(f, x, 0.173, -1.122)
      else bistro(f, x, 0.165, -1.37)
    }
}
function prost(f, b, s, near) {
  const w = s.w,
    c = 0x4c5148
  room(f, w, near, { color: 0x543d2b, depth: 3.347, glow: 0x594332 })
  door(f, 0, 1.131, 0x6f3823, near, -0.645)
  f.box(0x827f72, 0, 0.125, 0.352, w * 0.306, 0.104, 1.261)
  f.box(0x47413d, 0, 0.183, 0.385, 1.421, 0.018, 0.971)
  for (const k of [-1, 1]) {
    f.box(c, k * 0.838, 1.522, -0.315, 0.447, 2.833, 0.705)
    f.box(0x413a30, k * 0.855, 1.552, -0.736, 0.431, 2.789, 0.178)
  }
  for (const t of [4.502, 4.624, 4.878]) f.box(c, 0, t, 0.194, w + 0.094, 0.09, 0.431)
  f.sign('4237', -2.343, 3.217, 0.179, 0.513, 0.205, '#303633', '#e3debf')
  for (const k of [-1, 1]) {
    const y = 4.998
    f.box(0x4a4b43, k * w * 0.424, y, -0.644, 0.901, 1.538, 1.561)
    f.box(0x343930, k * w * 0.424, y + 0.767, -0.644, 1.071, 0.132, 1.721)
  }
  f.part('tire', 0x9a653d, 0, 1.41, -0.458, 0.633, 1.62, 0.081)
  f.part('tire', 0x435352, 0, 1.41, -0.401, 0.542, 1.48, 0.048)
  for (const k of [-1, 1]) {
    const x = k * w * 0.312
    pane(f, x, w * 0.323, 0.529, 2.893, c, near, { z: 0.124, bar: 0.107, n: 2, low: 0.039 })
    f.box(0x252823, x, 0.255, 0.103, w * 0.341, 0.486, 0.257)
    f.box(0x262a26, k * w * 0.154, 1.639, 0.059, 0.17, 2.923, 0.223)
    f.box(c, k * w * 0.497, 2.537, 0.105, 0.131, 5.017, 0.211)
    if (near) {
      for (let j = 0; j < 13; j++)
        f.box(
          j % 2 ? 0x51423a : 0x5c4b43,
          x + (j - 6) * 0.159,
          1.799,
          -0.415,
          0.161,
          2.358,
          0.062 + Math.sin(j * 1.61) * 0.034,
        )
      bistro(f, x, 0.153, -1.469)
    }
  }
  pane(f, 0, w - 0.573, 2.879, 3.491, c, near, { n: 3, bar: 0.113, transom: true, z: 0.118 })
  f.box(c, 0, 3.706, 0.157, w, 0.152, 0.22)
  for (let i = -1; i < 2; i++) {
    f.box(0x353832, i * 2.019, 4.148, 0.144, 1.893, 0.601, 0.175)
    f.box(c, i * 2.019, 4.148, 0.229, 1.774, 0.516, 0.061)
  }
  for (let j = 0; j < 4; j++) {
    const x = (j - 1.5) * 1.913
    f.box(black, x, 3.615, 0.332, 0.074, 0.114, 0.545)
    f.part('bulb', 0xffedc4, x, 3.666, 0.621, 0.284, 0.284, 0.284)
  }
  blade(f, 'prost', 2.264, 3.216, 1.094, 0.797, 0xe5d6a9, near, 0.959)
  f.link(0x857347, 0.045, [2.268, 2.817, 0.268], [2.268, 4.448, 1.751])
  for (const k of [-1, 1])
    print(f, 'bavaria', 2.119 + k * 0.021, 3.629, 1.279, 1.014, 1.13, k > 0 ? -1.287 : Math.PI - 1.287)
}
export const mississippiFronts = {
  '4035 · 蓝山墙': gable,
  'Pure Salon Spa': pure,
  'Nu Rite Way Food Center': rite,
  'Fare Well Tattoo': fare,
  'Boise Nail & Spa': nails,
  'Optik PDX': optik,
  'Crow Bar': crow,
  'Kimchee & Rice': kimchee,
  'Hard Case Tattoo': hard,
  'Prost!': prost,
  'Soda Pop Piercing': neighbors,
  'Rudy’s': neighbors,
  'Black Wagon': neighbors,
  'Dustbunny Vintage': neighbors,
  Gravy: neighbors,
  Moloko: neighbors,
  'Broder Nord': neighbors,
  Sloan: neighbors,
}
export { pureCorner }
