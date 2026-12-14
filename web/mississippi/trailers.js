import { black, enamel, silver, brass, bottles, potted } from './joinery.js'
import { print } from './lettering.js'
import './podSigns.js'
import { iron, half } from '../city/kit.js'

// base, folded roof trim, hatch, sign width, sign height
const finishes = [
  [0xbb2428, 0xd2c8b6, 0xbf262a, 2.452, 0.953],
  [0x536f83, 0xeee8dc, 0x294761, 3.164, 0.649],
  [0xb82023, 0x26252a, 0x303032, 3.37, 0.723],
  [0x64a698, 0xaf2429, 0xae2534, 3.177, 0.747],
  [0xe2d7be, 0x2b5044, 0x315e49, 2.403, 0.826],
  [0xcbd1bc, 0x2e585a, 0x284f51, 2.687, 0.847],
  [0xb8ac9a, 0x792721, 0x882b25, 2.323, 0.838],
  [0x88502b, 0x42332a, 0x55372a, 3.753, 0.823],
  [0x1a2826, 0xecd193, 0x624022, 3.369, 0.926],
]
const reds = [0xb1271d, 0xbf762b, 0xe8d3a6]
const timber = [0x724627, 0x89542d, 0x996136, 0x65442e, 0xac6936]

export function condiments(f, x, y, z, count = 3) {
  f.box(0x42372c, x, y + 0.027, z, count * 0.094 + 0.05, 0.047, 0.144)
  for (let j = 0; j < count; j++) {
    const u = x + (j - (count - 1) / 2) * 0.091
    f.rod(reds[j % 3], u, y + 0.121, z, 0.079, 0.177)
    f.rod(enamel, u, y + 0.215, z, 0.064, 0.021)
    f.rod(reds[(j + 1) % 3], u, y + 0.245, z, 0.017, 0.049)
  }
}

function hatch(f, i, tint, near) {
  const w = i === 8 ? 3.199 : 3.451
  const y = i % 2 ? 2.598 : 2.531
  f.box(tint, 0, y, 1.695, w, 0.078, 1.23, 0, -0.112)
  f.box(silver, 0, y + 0.049, 2.311, w + 0.028, 0.058, 0.055)
  f.box(silver, 0, 1.242, 1.307, w + 0.04, 0.096, 0.54)
  f.box(black, 0, 1.186, 1.49, w + 0.023, 0.049, 0.103)
  for (const k of [-1, 1]) {
    const x = k * (w / 2 - 0.077)
    f.link(silver, 0.036, [x, y + 0.043, 2.241], [x, 1.735, 1.119])
    f.box(silver, x, 1.921, 1.121, 0.068, 1.263, 0.068)
    f.box(silver, x, 0.991, 1.178, 0.06, 0.426, 0.122)
    f.link(silver, 0.041, [x, 0.823, 1.12], [x, 1.2, 1.497])
  }
  if (!near) return
  f.part('lit', 0xffdc98, 0, y - 0.082, 1.977, w - 0.423, 0.042, 0.061)
  if ([1, 3, 4, 5].includes(i)) {
    for (let j = 0; j < 13; j++) {
      const step = w / 13,
        u = (j - 6) * step,
        c = j % 2 ? enamel : tint
      if (j % 2) f.box(c, u, y + 0.046, 1.693, step, 0.02, 1.221, 0, -0.112)
      f.box(c, u, y - 0.037, 2.303, step, 0.197, 0.039)
      f.part('tire', c, u, y - 0.131, 2.305, step, 0.132, 0.033)
    }
  }
  for (let k = -3; k <= 3; k++) {
    f.rod(black, k * 0.391, y - 0.092, 2.13, 0.039, 0.139)
    f.part('bulb', 0xffda98, k * 0.391, y - 0.178, 2.13, 0.074, 0.091, 0.074)
  }
  for (const j of [-1, 0, 1]) f.box(silver, j * 1.368, y - 0.029, 1.657, 0.041, 0.042, 1.218, 0, -0.112)
}

function mobileKitchen(f, i, near) {
  f.box(0x524c45, 0, 1.621, -0.939, 4.58, 1.842, 0.05)
  f.box(0x63615d, 0, 1.205, -0.631, 4.6, 0.102, 0.665)
  f.box(silver, 0.803, 2.288, -0.517, 2.458, 0.255, 0.798)
  f.part('lit', 0xffd788, 0.844, 2.143, -0.431, 2.096, 0.073, 0.078)
  f.box(silver, 0.726, 1.357, -0.603, 1.936, 0.246, 0.597)
  f.box(black, 0.726, 1.482, -0.603, 1.86, 0.028, 0.567)
  if (!near) return
  for (let j = 0; j < 7; j++) f.box(0xbdb3a1, -0.062 + j * 0.239, 2.282, -0.109, 0.154, 0.112, 0.033)
  for (let j = 0; j < 6; j++) {
    f.part('tire', j % 3 ? black : 0x8d2421, 0.047 + j * 0.274, 1.362, -0.281, 0.083, 0.083, 0.054)
    f.box(j % 2 ? 0xd1b590 : 0x929389, -1.735 + j * 0.113, 1.379, -0.522, 0.085, 0.251, 0.262)
  }
  f.box(silver, -1.455, 1.958, -0.707, 1.184, 0.052, 0.44)
  bottles(f, -1.474, 1.995, -0.616, 1.081, 7, i)
  if (i === 4) {
    // Pizza trailer, two decks and long-handled peels.
    for (const s of [-1, 1]) {
      const x = 0.812 + s * 0.516
      f.box(0xb6ac9f, x, 1.759, -0.57, 0.991, 0.501, 0.599)
      f.box(black, x, 1.754, -0.25, 0.835, 0.296, 0.076)
      f.part('lit', 0xeb944a, x, 1.664, -0.209, 0.592, 0.049, 0.024)
      f.box(brass, x, 1.552, -0.174, 0.811, 0.047, 0.094)
    }
    f.rod(0xe5ae64, -0.432, 1.309, 1.203, 0.514, 0.028)
    for (let j = 0; j < 11; j++)
      f.rod(
        0x973c25,
        -0.432 + Math.cos(j * 2.4) * 0.175,
        1.327,
        1.203 + Math.sin(j * 2.4) * 0.174,
        0.058,
        0.011,
      )
  } else if (i === 1) {
    f.rod(silver, 0.741, 1.807, -0.308, 0.049, 0.683)
    for (let j = 0; j < 16; j++)
      f.rod([0x8a4927, 0xb07a43, 0x864421][j % 3], 0.741, 1.521 + j * 0.033, -0.308, 0.239 + j * 0.014, 0.039)
  } else if (i === 6) {
    f.part('tire', 0x353632, 0.772, 1.712, -0.43, 0.647, 0.635, 0.752)
    f.box(iron, 0.772, 1.581, -0.098, 1.399, 0.11, 0.35)
    f.box(0xc0a46b, 0.772, 1.688, -0.019, 1.156, 0.035, 0.078)
  } else {
    for (let j = 0; j < 3; j++) {
      const x = 0.24 + j * 0.49
      f.rod(0x999994, x, 1.56, -0.56, 0.312, 0.134)
      f.rod(0x56504b, x, 1.653, -0.56, 0.36, 0.054)
      f.rod(black, x, 1.699, -0.56, 0.087, 0.062)
    }
  }
  // Cash terminal, roll, squeeze bottles and folded paper bags.
  f.rod(black, 1.127, 1.41, 1.218, 0.061, 0.242)
  f.box(black, 1.127, 1.514, 1.268, 0.302, 0.23, 0.068, 0, -0.372)
  f.box(0x425959, 1.127, 1.519, 1.307, 0.268, 0.189, 0.021, 0, -0.372)
  f.rod(enamel, -1.131, 1.4, 1.249, 0.133, 0.22)
  f.rod(0x7b6153, -1.131, 1.52, 1.249, 0.044, 0.054)
  condiments(f, -0.8, 1.291, 1.338)
  for (let k = 0; k < 3; k++) {
    f.box(k % 2 ? 0xb39167 : 0xc8aa7a, 0.4 + k * 0.107, 1.417, 1.163, 0.097, 0.248, 0.145)
    f.box(0xad8b66, 0.4 + k * 0.107, 1.538, 1.207, 0.101, 0.043, 0.075)
  }
}
function wheels(f, near, i, c) {
  for (const s of [-1, 1])
    for (const k of [-1, 1]) {
      const x = i === 4 ? k * 0.389 : k * 1.472
      f.part('tire', 0x1d2121, x, 0.344, 1.051 * s, 0.681, 0.681, 0.249)
      f.part('tire', silver, x, 0.344, 1.183 * s, 0.381, 0.381, 0.055)
      if (!near) continue
      f.part('tire', 0x555651, x, 0.344, 1.211 * s, 0.253, 0.253, 0.064)
      f.part('tire', silver, x, 0.344, 1.242 * s, 0.129, 0.129, 0.033)
      for (let m = 0; m < 5; m++) {
        const a = m * Math.PI * 0.4
        f.part(
          'tire',
          silver,
          x + Math.cos(a) * 0.091,
          0.344 + Math.sin(a) * 0.091,
          1.25 * s,
          0.023,
          0.023,
          0.014,
        )
      }
      f.box(c, x, 0.741, 1.124 * s, 0.715, 0.068, 0.278)
      for (const t of [-1, 1])
        f.link(silver, 0.041, [x + t * 0.327, 0.73, s * 1.237], [x + t * 0.434, 0.437, s * 1.237])
    }
}

function mobile(f, i, near) {
  const [c, trim, shade, w, h] = finishes[i]
  const W = i === 4 ? 4.877 : 4.82,
    D = i === 4 ? 2.438 : 2.24
  f.box(black, 0, 0.33, 0, W - 0.071, 0.191, D - 0.06)
  f.box(c, 0, 0.821, 0, W, 0.922, D)
  f.box(c, 0, 1.81, -D / 2 + 0.055, W, 1.525, 0.108)
  f.box(0x343532, 0, 2.558, 0, W + 0.049, 0.167, D + 0.053)
  f.box(trim, 0, 2.647, 0, W + 0.102, 0.092, D + 0.091)
  for (const side of [-1, 1]) {
    f.box(c, side * (W * 0.5 - 0.049), 1.875, 0, 0.098, 1.355, D - 0.14)
    f.box(c, side * 2.003, 1.89, D / 2 - 0.058, 0.822, 1.297, 0.104)
    f.box(silver, side * (W * 0.5 - 0.026), 1.496, 0, 0.073, 2.243, 0.062)
    for (const t of [-1, 1])
      f.box(silver, side * (W * 0.5 - 0.036), 1.491, t * (D * 0.5 - 0.033), 0.084, 2.3, 0.085)
  }
  f.box(i === 8 ? 0x242222 : trim, 0, 2.71 + h / 2, 0.901, w + 0.086, h + 0.063, 0.131)
  print(f, 'cart' + i, 0, 2.71 + h / 2, 0.978, w, h)
  if (i === 0) print(f, 'cart0', 0, 2.71 + h / 2, 0.827, w, h, Math.PI)
  wheels(f, near, i, trim)
  hatch(f, i, shade, near)
  mobileKitchen(f, i, near)
  if (!near) return
  // Rolled steel edges, countersunk rivets, extractor and roof grating.
  f.box(silver, -1.366, 2.888, -0.341, 1.171, 0.433, 0.809)
  for (let j = 0; j < 7; j++) f.box(0x55534c, -1.366, 2.732 + j * 0.048, 0.074, 1.079, 0.021, 0.029)
  f.rod(silver, 1.431, 2.87, -0.715, 0.242, 0.519)
  f.rod(iron, 1.431, 3.133, -0.715, 0.318, 0.062)
  for (let k = 0; k < 13; k++) {
    f.box(trim, 0, 2.698, -1.02 + k * 0.168, W, 0.039, 0.041)
    for (const s of [-1, 1])
      f.part('tire', silver, s * (W * 0.5 - 0.047), 0.449 + k * 0.164, D / 2 + 0.019, 0.026, 0.026, 0.016)
  }
  for (let k = 0; k < 7; k++) f.box(trim, 0, 0.435 + k * 0.108, D / 2 + 0.002, W - 0.161, 0.018, 0.012)
  f.box(0x755234, -1.991, 1.824, D / 2 + 0.047, 0.722, 1.051, 0.104)
  print(f, 'board' + i, -1.991, 1.824, D / 2 + 0.106, 0.679, 0.984)
  print(f, 'open', 1.985, 2.181, D / 2 + 0.021, 0.654, 0.256)
  for (let j = 0; j < 4; j++)
    f.part(
      'tire',
      [enamel, 0xae3e2e, 0x447082, 0xb97035][j],
      1.864 + 0.222 * (j % 2),
      1.512 + Math.floor(j / 2) * 0.22,
      D / 2 + 0.023,
      0.183,
      0.183,
      0.019,
    )
  if (i === 0) {
    for (let j = 0; j < 29; j++)
      for (let k = 0; k < 2; k++) {
        f.box((k + j) % 2 ? enamel : black, (j - 14) * 0.161, 0.857 + k * 0.161, 1.147, 0.161, 0.165, 0.029)
      }
    for (const s of [-1, 1]) print(f, 'cart0', s * 2.423, 1.691, 0, 1.714, 0.92, -s * half)
  }
  if (i === 3) f.box(0xb22e31, 0, 0.523, 1.147, 4.597, 0.131, 0.022)
  if (i === 8) {
    for (const s of [-1, 1]) print(f, 'papel', s * 2.418, 1.594, 0, 2.124, 1.655, -s * half)
    print(f, 'papel', 0, 0.871, 1.154, 4.592, 0.531)
    for (let j = 0; j < 12; j++) {
      const x = (j - 5.5) * 0.38
      const y = 2.685 + 0.019 * x * x
      const c = [0xe5a62b, 0xb32257, 0x368c86, 0x83467a, 0xa5291f][j % 5]
      f.face(c, [x - 0.174, y, 2.358], [x + 0.167, y, 2.358], [x, y - 0.301, 2.358])
      f.link(iron, 0.014, [x - 0.197, y, 2.358], [x + 0.199, y + 0.016 * x, 2.358])
    }
  }
}
function bloodbuzz(f, near) {
  f.box(0x362f29, 0, 0.511, 0, 4.799, 1.031, 2.238)
  f.box(0x493320, 0, 1.452, -1.054, 4.811, 2.921, 0.139)
  f.box(0x473125, 0, 2.967, 0, 4.94, 0.26, 2.439)
  f.box(0x49453b, 0, 3.694, 0.233, 5.216, 0.145, 3.673, 0, -0.149)
  for (const k of [-1, 1]) {
    f.box(0x905329, k * 2.347, 1.695, 0, 0.122, 3.31, 2.251)
    f.box(0x4c3020, k * 2.342, 1.659, 1.174, 0.166, 3.298, 0.176)
    f.box(0x6b432c, k * 1.654, 2.977, 0.469, 0.161, 0.182, 3.237, 0, -0.149)
    f.link(0x613b24, 0.098, [k * 2.348, 2.117, 1.167], [k * 2.348, 3.137, 1.977])
  }
  f.box(0x392b26, 0, 3.165, 1.172, 4.838, 0.991, 0.149)
  f.box(0x6f432a, 0, 2.624, 1.086, 4.741, 0.15, 0.428)
  f.box(0x95592d, 0, 1.12, 1.255, 4.956, 0.163, 0.691)
  f.box(0x4c2d23, 0, 0.996, 1.358, 4.792, 0.079, 0.472)
  f.box(0x775139, 0, 1.767, -0.688, 4.632, 0.117, 0.48)
  f.box(0x493426, 0, 1.159, -0.624, 4.632, 0.104, 0.628)
  if (near) {
    for (let i = 0; i < 36; i++) {
      const x = (i - 17.5) * 0.13
      f.box(timber[(i * 17) % 5], x, 0.526, 1.133, 0.121, 1.051, 0.072)
      f.box(timber[(i * 11 + 3) % 5], x, 3.155, 1.256, 0.124, 0.958, 0.074)
    }
    for (const k of [-1, 1]) {
      for (let i = 0; i < 18; i++) {
        const z = (i - 8.5) * 0.125
        const h = 3.6 + z * 0.144
        f.box(timber[(i * 13 + 3) % 5], k * 2.429, h * 0.5, z, 0.078, h, 0.118)
      }
      for (let j = 0; j < 3; j++) f.box(0x613824, k * 2.459, 0.125 + j * 1.55, 0, 0.063, 0.143, 2.348)
      f.box(0x563f2f, k * 2.504, 2.345, -0.056, 0.07, 0.893, 1.595)
      print(f, 'supply', k * 2.547, 2.345, -0.056, 1.498, 0.806, -k * half)
      f.box(0x232728, k * 2.508, 1.114, -0.056, 0.087, 1.289, 1.044)
      print(f, 'tap-list', k * 2.562, 1.113, -0.056, 1.014, 1.248, -k * half)
      f.box(0x31271f, k * 1.761, 1.958, 1.234, 0.809, 1.183, 0.109)
      print(f, k > 0 ? 'tap-list' : 'board7', k * 1.761, 1.958, 1.305, 0.783, 1.124)
    }
    bottles(f, 0, 1.825, -0.635, 3.989, 24, 4)
    bottles(f, 0, 1.223, -0.512, 4.1, 18, 0)
    // Two banks of taps and a stainless drip tray.
    f.box(silver, 0, 1.219, 1.271, 1.86, 0.035, 0.223)
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * 0.214
      f.rod(brass, x, 1.384, 1.249, 0.052, 0.369)
      f.box(brass, x, 1.556, 1.307, 0.078, 0.053, 0.185)
      f.rod(black, x, 1.492, 1.399, 0.033, 0.131)
      f.rod([0x713c2b, 0x315468, 0xceb19f, 0x313231][i % 4], x, 1.669, 1.26, 0.074, 0.217)
      f.part('tire', enamel, x, 1.773, 1.26, 0.123, 0.123, 0.059)
    }
    for (const k of [-1, 1]) {
      f.part('lit', 0xffc969, k * 0.961, 2.497, 0.727, 1.861, 0.036, 0.087)
      f.part('bulb', 0xffcd83, k * 1.341, 2.287, 0.896, 0.176, 0.17, 0.177)
      f.rod(black, k * 1.341, 2.511, 0.896, 0.035, 0.331)
      f.rod(black, k * 1.341, 2.387, 0.896, 0.351, 0.058)
      potted(f, k * 2.131, 1.2, 1.292, 0.573)
    }
    f.box(0x3a2a22, 0, 0.131, 1.298, 4.561, 0.061, 0.074)
    for (let j = -2; j <= 2; j++) f.box(iron, j * 0.918, 0.133, 1.239, 0.037, 0.062, 0.267)
  }
  print(f, 'cart7', 0, 3.182, 1.307, 3.912, 0.851)
}

export function cart(f, shop, i, near) {
  if (shop.name === 'Bloodbuzz') bloodbuzz(f, near)
  else mobile(f, i, near)
}
