// Category-specific three-dimensional stock. The offsets are design
// estimates inside the existing lease line; they never move the shop.
const ink = 0x17181b,
  bone = 0xfff4dd,
  brass = 0xba8a3d,
  oak = 0xb68154,
  nickel = 0xbabfc2
const both = [-1, 1]
const caps = [0x242431, 0x911e26, 0x174675, 0xddd0b9, 0x326050, 0x211d20, 0x942c2b]
function cap(f, t, y, s, index, front) {
  const c = caps[index % caps.length],
    peak = caps[(index + 2) % caps.length]
  f.detail('visor', c, t, y + 0.066, s, 0.204, 0.134, 0.221)
  f.detail('pearl', peak, t, y + 0.018, s + 0.102, 0.183, 0.036, 0.154)
  if (!front) return
  f.rod(c, t, y + 0.137, s, 0.018, 0.011)
  f.part('tire', peak, t, y + 0.069, s + 0.097, 0.052, 0.053, 0.016)
  f.part('tire', bone, t, y + 0.069, s + 0.106, 0.031, 0.032, 0.006)
  f.link(peak, 0.003, [t, y + 0.139, s], [t, y + 0.088, s + 0.089])
  f.link(peak, 0.003, [t, y + 0.045, s + 0.111], [t, y + 0.013, s + 0.111])
}
function hatRail(f, t, s, i) {
  f.box(ink, t, 0.448, s, 1.334, 0.541, 0.514)
  f.veneer('mineral', 0x282931, t, 0.453, s + 0.26, 1.318, 0.53)
  for (let j = 0; j < 4; j++) {
    const y = 0.729 + 0.288 * j
    f.box(nickel, t, y, s, 1.371, 0.034, 0.461)
    for (let k = -2; k <= 2; k++) cap(f, t + k * 0.254, y + 0.017, s, i * 8 + (j + 1) * 2 + k, true)
  }
  for (const k of both) f.box(ink, t + k * 0.642, 1.071, s - 0.115, 0.046, 1.312, 0.046)
}
function cooler(f, t, y, s, c) {
  f.detail('cushion', c, t, y + 0.207, s, 0.691, 0.396, 0.411)
  f.detail('cushion', c, t, y + 0.424, s, 0.718, 0.082, 0.424)
  f.box(ink, t, y + 0.242, s + 0.206, 0.162, 0.077, 0.008)
  f.brand('YETI', t, y + 0.242, s + 0.212, 0.138, 0.05)
  for (const k of both) {
    f.box(ink, t + k * 0.23, y + 0.344, s + 0.217, 0.045, 0.134, 0.033)
    f.part('tire', nickel, t + k * 0.23, y + 0.285, s + 0.23, 0.036, 0.036, 0.026)
    f.box(ink, t + k * 0.352, y + 0.331, s, 0.041, 0.041, 0.178)
  }
}
function luggage(f, t, s, i) {
  const c = [0x283244, 0xccae80, 0x587365, 0x392326, 0x232325, 0xc28276][i % 6]
  const h = 0.602 + 0.083 * (i % 4)
  const w = h * 0.66
  for (const k of both) {
    for (const j of both) f.part('tire', ink, t + k * w * 0.403, 0.239, s + j * 0.116, 0.082, 0.089, 0.054)
    f.rod(nickel, t + k * 0.085, h + 0.376, s - 0.108, 0.021, 0.389)
    f.box(ink, t + k * (w / 2 - 0.02), h * 0.5 + 0.253, s + 0.13, 0.009, h * 0.825, 0.013)
  }
  f.detail('cushion', c, t, 0.263 + h * 0.5, s, w, h, 0.276)
  for (let k = -2; k <= 2; k++) f.box(c, t + w * 0.132 * k, 0.263 + h * 0.5, s + 0.14, 0.021, h * 0.824, 0.014)
  f.box(ink, t, h + 0.573, s - 0.108, 0.224, 0.031, 0.04)
  f.box(ink, t + w * 0.161, h + 0.163, s + 0.15, 0.091, 0.041, 0.012)
  f.box(brass, t + w * 0.161, h + 0.163, s + 0.159, 0.069, 0.011, 0.003)
}
function seat(f, t, s, i) {
  const upholstery = [0x969288, 0xb9b6ad, 0xe4d7c7, 0x869597, 0xb0a194][i % 5]
  f.box(0x3c2922, t, 0.239, s, 1.236, 0.112, 0.887)
  f.detail('cushion', upholstery, t, 0.382, s, 1.362, 0.23, 0.99)
  f.detail('cushion', upholstery, t, 0.666, s - 0.402, 1.354, 0.771, 0.232, 0, -0.073)
  for (const k of both) {
    f.detail('cushion', upholstery, t + k * 0.294, 0.579, s + 0.066, 0.606, 0.204, 0.703)
    f.detail('cushion', upholstery, t + k * 0.605, 0.64, s, 0.181, 0.364, 0.916)
    f.detail(
      'cushion',
      k === 1 ? 0xeee9dd : 0x46575e,
      t + k * 0.248,
      0.881,
      s - 0.158,
      0.427,
      0.41,
      0.167,
      -0.08 * k,
      -0.223,
    )
  }
}
const candy = [0xeeaf51, 0xfa8178, 0xa8cbe0, 0xa7c973, 0xe78ea2, 0xdcca96, 0x8385a2]
function bath(f, t, s, i) {
  for (let row = 0; row < 3; row++) {
    const y = 0.695 + 0.227 * row,
      z = s + 0.202 - 0.193 * row
    f.box(0x74462c, t, (y + 0.179) / 2, z, 1.339, y - 0.179, 0.332)
    f.veneer('oak', 0xab7447, t, (y + 0.179) / 2, z + 0.168, 1.329, y - 0.179)
    f.box(ink, t, y, z, 1.367, 0.046, 0.343)
    for (let u = -4; u <= 4; u++) {
      const x = t + 0.146 * u
      const c = candy[(row + i + Math.floor((u + 4) * 0.333)) % candy.length]
      if ((row + i) % 2) {
        f.detail('sphere', c, x, y + 0.092, z, 0.139, 0.14, 0.139)
        f.detail('pearl', bone, x + 0.025, y + 0.151, z + 0.018, 0.055, 0.027, 0.052)
      } else {
        for (const j of both) f.box(c, x, y + 0.064, z + j * 0.054, 0.14, 0.079, 0.096)
        f.box(c, x, y + 0.133, z, 0.071, 0.061, 0.141, 0.162)
      }
    }
    for (let u = -1; u <= 1; u++) {
      const x = t + 0.421 * u
      f.box(ink, x, y + 0.066, z + 0.114, 0.203, 0.109, 0.021)
      f.brand('LUSH', x, y + 0.073, z + 0.126, 0.148, 0.057)
    }
  }
}
function cosmetics(f, t, s, index, brand) {
  const apothecary = brand === 'Kiehl’s',
    candle = brand === 'Yankee Candle'
  const bottles = apothecary ? [0x593419, 0xdbc082, 0xe5dbcb, 0x3b5045, 0x59431e] : candy
  f.box(apothecary ? 0x553b2a : 0xddc4a4, t, 0.429, s, 1.329, 0.513, 0.526)
  f.veneer(apothecary ? 'walnut' : 'reeds', apothecary ? 0x7a4d2f : 0xf1e0bf, t, 0.477, s + 0.265, 1.321, 0.413)
  for (let row = 0; row < 3; row++) {
    const y = 0.697 + row * 0.344
    f.box(apothecary ? 0x7a502b : bone, t, y, s, 1.328, 0.039, 0.419)
    f.part('lit', 0xffedcc, t, y - 0.022, s + 0.149, 1.278, 0.016, 0.018)
    const n = candle ? 7 : 9
    for (let j = 0; j < n; j++) {
      const x = t + (j - (n - 1) / 2) * (1.245 / n)
      const u = index + row * 2 + Math.floor(j / 3)
      const c = bottles[u % bottles.length]
      const h = candle ? 0.143 : [0.133, 0.198, 0.106, 0.169][u % 4]
      const d = candle ? 0.123 : h < 0.14 ? 0.105 : 0.076
      if (!apothecary && !candle && u % 3 === 0) {
        f.box(c, x, y + 0.123, s, 0.103, 0.216, 0.114)
        f.print('box-' + (u % 16), x, y + 0.123, s + 0.058, 0.101, 0.209)
        continue
      }
      f.rod(c, x, y + 0.019 + h * 0.5, s, d, h)
      f.rod(
        candle ? nickel : apothecary ? ink : brass,
        x,
        y + h + 0.034,
        s,
        candle ? d + 0.006 : d * (h > 0.15 ? 0.68 : 1),
        0.033,
      )
      if (h > 0.157) {
        f.rod(ink, x, y + h + 0.062, s, 0.016, 0.035)
        f.box(ink, x + 0.015, y + h + 0.083, s, 0.047, 0.01, 0.023)
      }
      const z = s + d * 0.5
      if (apothecary) {
        f.rod(bone, x, y + h * 0.547, s, d + 0.003, h * 0.611)
        f.box(ink, x, y + h * 0.653, z + 0.003, d * 0.601, 0.009, 0.005)
        f.box(0x62392b, x, y + h * 0.461, z + 0.003, d * 0.528, 0.004, 0.006)
      } else f.print('box-' + (u % 16), x, y + h * 0.617, z + 0.001, d * 0.716, h * 0.637)
    }
  }
  for (const k of both) f.rod(apothecary ? ink : brass, t + k * 0.648, 1.082, s - 0.089, 0.028, 0.804)
}

function bicycle(f, t, s) {
  // Side view with flywheel, crank, seat post and handlebar display.
  const red = 0xbb1e29
  f.box(ink, t, 0.094, s, 1.198, 0.098, 0.103)
  for (const k of both) {
    f.box(ink, t + 0.487 * k, 0.052, s, 0.098, 0.09, 0.67)
    for (const j of both) f.rod(nickel, t + 0.487 * k, 0.028, s + 0.281 * j, 0.058, 0.052)
  }
  f.part('tire', ink, t + 0.327, 0.419, s, 0.487, 0.487, 0.054)
  f.detail('oval', red, t + 0.327, 0.419, s + 0.02, 0.448, 0.448, 0.129)
  f.detail('oval', red, t + 0.327, 0.419, s - 0.02, 0.448, 0.448, 0.129)
  f.part('tire', 0x414141, t - 0.139, 0.363, s, 0.261, 0.261, 0.139)
  f.part('tire', nickel, t - 0.139, 0.363, s, 0.081, 0.081, 0.155)
  for (const k of both) {
    const A = [t - 0.139, 0.363, s + k * 0.089],
      B = [t - 0.139 - 0.096 * k, 0.363 + 0.111 * k, s + k * 0.089]
    f.link(nickel, 0.038, A, B)
    f.box(ink, B[0], B[1], s + k * 0.142, 0.086, 0.034, 0.126)
    f.link(ink, 0.052, [t + 0.327, 0.419, s + k * 0.068], [t + 0.352, 0.796, s + k * 0.044])
    f.link(ink, 0.042, [t - 0.139, 0.363, s + k * 0.06], [t + 0.327, 0.419, s + k * 0.06])
  }
  for (const [ax, ay, bx, by] of [
    [-0.497, 0.123, 0.397, 0.912],
    [-0.139, 0.363, -0.352, 0.996],
    [0.426, 0.123, 0.306, 1.059],
    [-0.341, 0.869, 0.329, 0.818],
  ]) {
    f.link(ink, 0.083, [t + ax, ay, s], [t + bx, by, s])
  }
  f.rod(red, t + 0.02, 0.617, s, 0.041, 0.126)
  f.detail('cushion', ink, t - 0.339, 1.013, s, 0.281, 0.071, 0.199)
  f.link(ink, 0.039, [t + 0.31, 1.059, s - 0.248], [t + 0.31, 1.059, s + 0.248])
  for (const k of both) f.link(ink, 0.038, [t + 0.31, 1.059, s + 0.248 * k], [t + 0.251, 1.202, s + 0.174 * k])
  f.link(ink, 0.033, [t + 0.302, 1.037, s], [t + 0.471, 1.427, s])
  f.detail('cushion', ink, t + 0.461, 1.404, s, 0.549, 0.321, 0.039, 1.23, -0.089)
  f.print('screen-6', t + 0.43, 1.404, s + 0.013, 0.506, 0.283, 1.23, 1.17)
}
export function cycleStand(f, w, d, near) {
  f.box(ink, 0, 0.029, 0, w, 0.053, d)
  f.box(0x27282a, 0, 1.131, 0, w * 0.938, 2.211, 0.139)
  for (const k of both) {
    const b = k === 1 ? 0 : Math.PI
    f.brand('Peloton', 0, 1.826, 0.081 * k, w * 0.772, 0.487, b, near ? 0.029 : 0)
    f.part('lit', 0xee2d3c, 0, 1.492, k * 0.079, w * 0.907, 0.015, 0.019)
    f.box(0x2d2f31, -k * w * 0.313, 0.607, k * (d / 2 - 0.348), 0.582, 1.107, 0.48)
    f.brand('Peloton', -k * w * 0.313, 0.936, k * (d / 2 - 0.103), 0.499, 0.145, b)
    if (!near) continue
    bicycle(f, -0.611 * k, k * 0.798)
    bicycle(f, 0.973 * k, k * 1.603)
  }
}
function softToy(f, t, y, s, c, k) {
  f.detail('sphere', c, t, y + 0.122, s, 0.197, 0.249, 0.169)
  f.detail('sphere', c, t, y + 0.274, s, 0.219, 0.185, 0.214)
  f.detail('pearl', bone, t, y + 0.242, s + k * 0.088, 0.114, 0.077, 0.068)
  f.detail('pearl', ink, t, y + 0.256, s + k * 0.117, 0.033, 0.021, 0.038)
  for (const j of both) {
    f.detail('pearl', c, t + j * 0.08, y + 0.343, s, 0.079, 0.081, 0.056)
    f.detail('pearl', ink, t + j * 0.045, y + 0.285, s + k * 0.091, 0.018, 0.023, 0.023)
    f.detail('pearl', c, t + j * 0.103, y + 0.137, s + 0.024 * k, 0.083, 0.124, 0.096)
    f.detail('sphere', c, t + j * 0.064, y + 0.056, s + k * 0.064, 0.096, 0.092, 0.143)
  }
}
function bricks(f, t, s, i) {
  const roof = [0x194d81, 0xc5352f, 0xd4a431][i % 3]
  f.box(0x354539, t, 0.755, s, 0.812, 0.044, 0.484)
  for (const j of [-1, 0, 1]) {
    const x = t + j * 0.224,
      n = j === 0 ? 7 : 4 + ((i + 1) % 2)
    for (let l = 0; l < n; l++) {
      for (const k of both) {
        const shade = l === 2 && j === 0 ? 0x347fba : l % 3 === 0 ? 0xffd45a : bone
        f.box(shade, x + k * 0.056, 0.819 + l * 0.081, s, 0.109, 0.079, 0.206)
      }
      if (l >= 1 && l % 3 === 1) f.box(ink, x, 0.822 + l * 0.081, s + 0.107, 0.061, 0.066, 0.021)
    }
    for (let u = 0; u < 3; u++)
      f.box(roof, x, 0.806 + n * 0.081 + u * 0.06, s, 0.292 - 0.077 * u, 0.059, 0.26 - 0.051 * u)
    for (let u = -1; u <= 1; u++) f.rod(roof, x + 0.037 * u, 0.973 + n * 0.081, s, 0.033, 0.027)
  }
}
function toyShelf(f, t, s, brand, i) {
  const lego = brand === 'LEGO'
  f.box(lego ? 0xf1bd26 : bone, t, 0.418, s, 1.283, 0.499, 0.661)
  f.box(lego ? 0x132742 : 0xcd8167, t, 0.695, s, 1.351, 0.069, 0.683)
  if (lego) {
    f.brand('LEGO', t, 0.466, s + 0.335, 0.282, 0.282)
    return bricks(f, t, s, i)
  }
  for (let j = -1; j <= 1; j++) {
    const x = t + j * 0.39
    if (brand === 'Build-A-Bear' || brand === 'Plush Dolls')
      softToy(f, x, 0.729, s, [0xb78253, 0xf4e3c0, 0x8e6044][j + 1], 1)
    else {
      f.box(candy[(i + j + 7) % 7], x, 0.957, s, 0.318, 0.448, 0.327)
      f.box(ink, x, 0.977, s + 0.163, 0.251, 0.299, 0.007)
      f.brand(brand, x, 0.777, s + 0.168, 0.243, 0.067)
      softToy(f, x, 0.818, s + 0.19, candy[(i + j + 3) % 7], 1)
    }
  }
}
function mobile(f, t, y, s, i, k) {
  const b = k === 1 ? 0 : Math.PI
  f.rod(nickel, t, y + 0.04, s, 0.116, 0.076)
  f.detail('cushion', ink, t, y + 0.16, s, 0.12, 0.205, 0.02, b)
  f.print('screen-' + (i % 8), t, y + 0.16, s + k * 0.011, 0.11, 0.188, b, 1.264)
  f.box(ink, t, y + 0.247, s + k * 0.013, 0.04, 0.007, 0.003)
}
function coffeeMachine(f, t, y, s, c) {
  f.detail('cushion', c, t, y + 0.171, s, 0.228, 0.342, 0.308)
  f.box(ink, t, y + 0.14, s + 0.155, 0.19, 0.213, 0.014)
  f.part('tire', 0x7e7c79, t, y + 0.277, s + 0.172, 0.056, 0.056, 0.051)
  f.rod(ink, t, y + 0.02, s + 0.164, 0.167, 0.032)
  f.rod(bone, t, y + 0.091, s + 0.179, 0.094, 0.111)
  f.detail('loop', bone, t + 0.059, y + 0.098, s + 0.173, 0.054, 0.069, 0.079)
}
function coffee(f, t, s, i) {
  const walnut = 0x4a2b1e
  f.box(walnut, t, 0.506, s, 1.316, 0.666, 0.678)
  f.veneer('walnut', 0x805538, t, 0.504, s + 0.342, 1.305, 0.648)
  f.box(ink, t, 0.854, s, 1.358, 0.056, 0.689)
  for (const j of [-1, 0, 1])
    coffeeMachine(f, t + 0.364 * j, 0.886, s, [0xa43b29, bone, 0x434749][(j + i + 1) % 3])
}

export function capsuleWall(f, t, w, depth) {
  const z = 0.331 - depth
  f.box(ink, t, 1.447, z, w - 0.09, 2.528, 0.32)
  const colors = [0xc6a050, 0x732530, 0x31405a, 0x553034, 0x5b7650, 0x8a627e, 0xcf6a39]
  for (let j = 0; j < 7; j++) {
    const x = t + ((w - 0.222) * (j - 3)) / 7
    for (let i = 0; i < 8; i++) {
      const y = 0.485 + i * 0.273
      f.box(colors[j], x, y, z + 0.201, (w - 0.299) / 7, 0.251, 0.131)
      f.box(0x342721, x, y + 0.023, z + 0.268, 0.097, 0.09, 0.016)
      f.box(brass, x, y + 0.021, z + 0.281, 0.052, 0.014, 0.007)
    }
  }
  f.brand('Nespresso', t, 2.529, z + 0.181, w * 0.736, 0.274)
}

function flower(f, t, y, s, c, k) {
  f.detail('taper', 0xac8355, t, y + 0.103, s, 0.181, 0.207, 0.181)
  f.rod(brass, t, y + 0.208, s, 0.182, 0.018)
  for (let j = 0; j < 4; j++) {
    const u = t + 0.101 * Math.sin(j * 2.52),
      z = s + 0.081 * k * Math.cos(j * 2.52)
    const p = y + 0.396 + 0.071 * (j % 3)
    f.link(0x265331, 0.009, [t, y + 0.192, s], [u, p, z])
    f.detail('pearl', 0x43724b, u - 0.033, p - 0.113, z, 0.106, 0.037, 0.047)
    for (let i = 0; i < 5; i++) {
      const angle = i * 1.25664
      f.detail('pearl', c, u + 0.036 * Math.cos(angle), p + 0.036 * Math.sin(angle), z, 0.073, 0.071, 0.046)
    }
    f.detail('pearl', 0xf2b855, u, p, z + 0.023 * k, 0.034, 0.038, 0.03)
  }
}
export function islandDisplay(f, s, k, foot) {
  const { w, d, kind, brand } = s
  const z = k * (d * 0.5 - foot * 0.51)
  const b = k === 1 ? 0 : Math.PI
  if (!['tech', 'flower', 'beauty', 'toy', 'gift', 'wear'].includes(kind) && brand !== 'Superfeet') return false
  const n = Math.floor((w - 0.201) / (kind === 'flower' ? 0.389 : 0.366))
  for (let i = 0; i < n; i++) {
    const t = (w - 0.258) * ((i + 0.5) / n - 0.5)
    const c = candy[(i + (k + 1) * 2) % candy.length]
    if (kind === 'tech') mobile(f, t, 1.009, z, i, k)
    else if (kind === 'flower') flower(f, t, 1.005, z, c, k)
    else if (kind === 'toy') softToy(f, t, 1.008, z, c, k)
    else if (brand === 'Olive Grove') {
      for (let j = 0; j < 3; j++) {
        f.detail('taper', j % 2 ? oak : 0x945c2c, t, 1.043 + j * 0.052, z, 0.248, 0.078, 0.248)
        f.rod(0xdfb17f, t, 1.079 + j * 0.052, z, 0.204, 0.011)
      }
    } else if (kind === 'wear') {
      f.box(ink, t, 1.225, z, 0.24, 0.043, 0.26)
      for (let j = 0; j < 5; j++)
        f.box(j % 3 ? 0x93252c : 0x2f3a42, t, 1.035 + j * 0.044, z, 0.242, 0.042, 0.266)
      cap(f, t, 1.249, z, i, true)
    } else if (brand === 'Superfeet') {
      for (const p of both) {
        const x = t + 0.067 * p
        f.detail('pearl', c, x, 1.046, z, 0.104, 0.041, 0.289)
        f.detail('pearl', ink, x, 1.025, z, 0.109, 0.029, 0.293)
      }
    } else if (kind === 'beauty') {
      f.box(c, t, 1.129, z, 0.137, 0.246, 0.109)
      f.print('box-' + (i % 16), t, 1.136, z + k * 0.056, 0.124, 0.231, b)
      f.rod(brass, t + 0.119, 1.073, z, 0.077, 0.131)
      f.rod(ink, t + 0.119, 1.165, z, 0.041, 0.051)
    } else if (/Ornaments|Joyful/.test(brand)) {
      f.rod(brass, t, 1.261, z, 0.013, 0.519)
      f.box(brass, t, 1.506, z, 0.293, 0.012, 0.019)
      for (const p of both) {
        f.rod(brass, t + p * 0.081, 1.454, z, 0.008, 0.112)
        f.detail('sphere', p > 0 ? c : 0xb62d2c, t + p * 0.081, 1.329, z, 0.131, 0.139, 0.131)
      }
    } else if (/3D|Crystals/.test(brand)) {
      f.box(ink, t, 1.041, z, 0.201, 0.064, 0.179)
      f.part('lit', 0xdee8e9, t, 1.076, z, 0.162, 0.016, 0.126)
      f.detail('pearl', 0xb8d5d8, t, 1.181, z, 0.171, 0.193, 0.146)
    } else {
      f.box(c, t, 1.128, z, 0.231, 0.238, 0.198)
      f.box(bone, t, 1.234, z, 0.241, 0.044, 0.211)
      f.box(brass, t + 0.061, 1.138, z, 0.019, 0.259, 0.213)
      f.box(bone, t - 0.026, 1.119, z + k * 0.101, 0.104, 0.061, 0.006)
    }
  }
  return true
}

// The returned boolean indicates that this bay is fully furnished.
export function feature(f, brand, kind, t, s, i) {
  if (brand === 'Lids') hatRail(f, t, s, i)
  else if (brand === 'YETI') {
    for (const j of both) cooler(f, t + j * 0.389, 0.196, s, j === 1 ? 0xd9c59e : 0x526c6c)
    cooler(f, t, 0.663, s, 0x31535a)
  } else if (brand === 'TUMI' || brand === 'Portland Luggage') {
    for (const j of both) luggage(f, t + j * 0.333, s, i + (j + 1))
  } else if (brand === 'LOVESAC' || (brand === 'Pottery Barn' && i % 2 === 0)) seat(f, t, s, i)
  else if (brand === 'LUSH') bath(f, t, s, i)
  else if (kind === 'beauty') cosmetics(f, t, s, i, brand)
  else if (kind === 'toy') toyShelf(f, t, s, brand, i)
  else if (kind === 'coffee') coffee(f, t, s, i)
  else if (kind === 'tech') {
    f.box(0xd6cbbd, t, 0.562, s, 1.32, 0.762, 0.648)
    f.box(0xf6f5e7, t, 0.942, s, 1.373, 0.076, 0.665)
    for (let u = -2; u <= 2; u++) mobile(f, t + 0.249 * u, 0.983, s, i + u + 2, 1)
  } else return false
  return true
}
export function stock(f, brand, kind, x, y, s, i, j) {
  if (brand === 'Lids') cap(f, x, y, s, i * 3 + j, false)
  else if (kind === 'tech') mobile(f, x, y, s, (i + j) % 8, 1)
  else if (kind === 'shoes') {
    const c = caps[(i + j * 2) % 7]
    f.detail('pearl', bone, x, y + 0.034, s, 0.296, 0.063, 0.119, 0.204)
    f.detail('pearl', c, x, y + 0.074, s, 0.277, 0.107, 0.113, 0.204)
    f.detail('pearl', c, x + 0.074, y + 0.112, s + 0.016, 0.116, 0.111, 0.117, 0.204)
  } else return false
  return true
}
