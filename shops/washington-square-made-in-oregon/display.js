import { at, contact, glass, turn, sides } from '../../web/tigard/fixtures.js'

const spruce = 0x254336,
  fir = 0x213a2e,
  honey = 0xc79c66,
  oak = 0x956039,
  ivory = 0xf2e3bc,
  iron = 0x403936,
  berry = 0x773140
const fabrics = [0x26656b, 0xad392c, 0xc48b3e, 0x365450, 0x513540, 0xe4cda6]
function fascia(f, side, near) {
  const span = side ? 5.11 : 8.2
  const s = side ? 0.105 : 0.201
  f.veneer('walnut', spruce, 0, 3.621, s, span, 1.159)
  f.box(honey, 0, 4.137, s + 0.02, span, 0.041, 0.034)
  f.box(honey, 0, 3.116, s + 0.021, span, 0.034, 0.031)
  f.brand(
    'Oregon letters',
    side ? 0 : 0.425,
    3.647,
    s + 0.047,
    side ? 3.856 : 5.843,
    0.704,
    0,
    near ? 0.059 : 0,
  )
  if (!side) {
    f.detail('lens', honey, -3.187, 3.64, s + 0.021, 0.957, 0.957, 0.058)
    f.brand('MADE IN OREGON', -3.187, 3.64, s + 0.054, 0.907, 0.891, 0, near ? 0.018 : 0)
  }
  for (const k of sides) {
    const t = k * (side ? 1.259 : 2.809)
    const w = side ? 2.312 : 2.01
    glass(f, t, 1.736, -0.076, w, 2.467)
    f.box(honey, t, 2.956, -0.079, w, 0.032, 0.058)
    f.veneer('walnut', oak, t, 0.224, side ? 0.027 : 0.065, w, 0.395)
    if (near) f.box(0xffedcd, t, 2.952, -0.126, w - 0.016, 0.014, 0.012)
  }
}

// Woven throws hang behind a pile of individually folded wool blankets.
function throwPanel(f, x, y, z, w, h, n) {
  const c = fabrics[n % 6],
    accent = fabrics[(n + 3) % 6]
  f.box(c, x, y, z, w, h, 0.056)
  f.veneer('linen', c, x, y, z + 0.031, w, h)
  for (const k of sides) {
    f.box(ivory, x, y + k * h * 0.348, z + 0.034, w, 0.02, 0.012)
    f.box(accent, x, y + k * h * 0.378, z + 0.034, w, 0.019, 0.012)
    for (let i = -2; i < 3; i++) {
      const t = x + i * w * 0.196
      f.box(accent, t, y + k * h * 0.175, z + 0.037, w * 0.14, h * 0.088, 0.01)
      f.box(accent, t, y + k * h * 0.136, z + 0.037, w * 0.077, h * 0.252, 0.011)
      f.box(ivory, t, y + k * h * 0.175, z + 0.045, w * 0.074, h * 0.044, 0.008)
    }
  }
  for (let j = 0; j < 19; j++) f.box(ivory, x + (w * (j - 9)) / 19, y - h / 2 - 0.031, z, 0.013, 0.071, 0.016)
}

function stack(f, t, y, s, i, amount = 3) {
  const base = fabrics[i % 6]
  for (let j = 0; j < amount; j++) {
    const u = t + 0.012 * Math.sin(i + 2 * j),
      h = y + 0.038 + j * 0.073
    const c = fabrics[(i + j) % 6]
    f.detail('cushion', c, u, h, s, 0.371, 0.081, 0.316)
    f.box(c === base ? ivory : base, u - 0.089, h, s + 0.159, 0.016, 0.064, 0.005)
    f.box(ivory, u + 0.091, h, s + 0.159, 0.035, 0.064, 0.006)
    f.box(c === ivory ? berry : ivory, u + 0.059, h, s + 0.16, 0.009, 0.066, 0.007)
    f.detail('bezel', 0xe5cba1, u + 0.016, h, s + 0.16, 0.069, 0.037, 0.004)
  }
}
function jars(f, t, y, s, i) {
  const paint = [0x4e2431, 0x97603c, 0x522c17, 0xe3d9ca][i % 4]
  const w = i === 0 ? 0.101 : 0.119,
    h = i === 0 ? 0.13 : 0.162
  contact(f, t, y, s, w, w)
  f.rod(paint, t, y + h / 2, s, w, h)
  f.detail('round', 0xb49a67, t, y + h + 0.003, s, w + 0.002, 0.021, w + 0.002)
  f.rod(ivory, t, y + h * 0.446, s, w + 0.002, h * 0.597)
  f.print('local-' + (i % 4), t, y + h * 0.476, s + w * 0.534, w * 0.733, h * 0.681)
}
function sack(f, t, y, s, i) {
  contact(f, t, y, s, 0.143, 0.101)
  const tint = [berry, honey, 0x79563d, 0xabc6c1][i]
  f.detail('bezel', tint, t, y + 0.117, s, 0.143, 0.232, 0.095)
  f.box(tint, t, y + 0.234, s, 0.15, 0.029, 0.03)
  f.box(fir, t, y + 0.242, s, 0.134, 0.006, 0.033)
  f.print('local-' + i, t, y + 0.122, s + 0.048, 0.127, 0.158)
}
function mug(f, t, y, s, i) {
  contact(f, t, y, s, 0.107, 0.107)
  const tone = [spruce, berry, ivory, 0x446580][i % 4]
  f.detail('round', tone, t, y + 0.061, s, 0.103, 0.121, 0.103)
  f.rod(ivory, t, y + 0.121, s, 0.101, 0.004)
  f.rod(iron, t, y + 0.124, s, 0.09, 0.002)
  f.detail('loop', tone, t + 0.062, y + 0.059, s, 0.057, 0.09, 0.062)
  f.print('post-' + (i % 8), t, y + 0.066, s + 0.053, 0.079, 0.066)
}
function vintage(f, t, y, s, i) {
  contact(f, t, y, s, 0.089, 0.089)
  const color = i % 2 ? 0x27311c : 0x362126
  f.rod(color, t, y + 0.115, s, 0.087, 0.231)
  f.detail('visor', color, t, y + 0.228, s, 0.087, 0.048, 0.087)
  f.rod(color, t, y + 0.268, s, 0.031, 0.071)
  f.rod([berry, iron, honey][i % 3], t, y + 0.297, s, 0.033, 0.05)
  f.rod(ivory, t, y + 0.112, s, 0.09, 0.115)
  f.print('post-' + (i % 8), t, y + 0.127, s + 0.046, 0.074, 0.065)
}
function cards(f, t, y, s, columns, rows) {
  const w = columns * 0.204
  f.box(fir, t, y + rows * 0.093, s, w, 0.188 * rows, 0.041)
  for (let j = 0; j < rows; j++) {
    const h = y + 0.105 + j * 0.18
    f.box(honey, t, h - 0.077, s + 0.041, w, 0.017, 0.088)
    for (let i = 0; i < columns; i++) {
      const x = t + 0.204 * (i - (columns - 1) / 2)
      f.box(ivory, x, h, s + 0.051, 0.182, 0.145, 0.038)
      f.print('post-' + ((j * columns + i) % 8), x, h, s + 0.072, 0.179, 0.142)
    }
    f.box(honey, t, h - 0.053, s + 0.079, w, 0.009, 0.011)
  }
}

function gift(f, x, y, z, i) {
  contact(f, x, y, z, 0.359, 0.28)
  const color = [berry, 0x314639, honey, 0x314659][i % 4]
  f.detail('bezel', color, x, y + 0.144, z, 0.352, 0.285, 0.272)
  f.box(ivory, x, y + 0.272, z, 0.362, 0.042, 0.279)
  f.box(honey, x - 0.079, y + 0.148, z, 0.024, 0.291, 0.282)
  for (const k of sides) {
    f.detail('loop', honey, x - 0.078 + k * 0.041, y + 0.314, z, 0.084, 0.049, 0.098, k * 0.237, -0.421)
    f.print('local-' + i, x + 0.041, y + 0.135, z + k * 0.141, 0.142, 0.177, k === 1 ? 0 : Math.PI)
  }
}
function front(f, k) {
  if (k < 0) {
    f.box(honey, 0, 1.659, -0.421, 1.431, 2.247, 0.064)
    f.print('post-0', 0, 1.968, -0.383, 1.367, 1.037)
    f.print('post-2', 0, 1.968, -0.458, 1.367, 1.037, Math.PI)
    f.sign('T A S T E   O R E G O N', 0, 1.304, -0.382, 1.297, 0.218, '#234338', '#f4e8bf')
    f.box(oak, 0, 0.639, -0.102, 1.453, 0.309, 0.451)
    for (let i = 0; i < 3; i++) gift(f, (i - 1) * 0.426, 0.794, -0.081, i)
    for (let i = 0; i < 9; i++) jars(f, (i - 4) * 0.154, 0.486, 0.29, i % 4)
  } else {
    f.box(iron, 0, 2.644, -0.225, 1.43, 0.042, 0.045)
    for (const k of sides) f.rod(iron, k * 0.63, 3.051, -0.224, 0.032, 0.825)
    for (let i = -1; i <= 1; i++) {
      throwPanel(f, i * 0.459, 1.873, -0.215, 0.427, 1.537, i + 1)
      stack(f, i * 0.469, 0.485, 0.201, (i + 2) % 5, i === 0 ? 7 : 4)
    }
  }
}
function shelving(f, kind, w, len, y) {
  const names = {
    tee: 'OREGON APPAREL',
    souvenir: 'MUGS & KEEPSAKES',
    pantry: 'OREGON PANTRY',
    blanket: 'WOOL BLANKETS',
    wine: 'WILLAMETTE VALLEY',
  }
  f.veneer('walnut', spruce, 0, 2.451, w / 2 + 0.003, len - 0.022, 0.442)
  f.sign(names[kind], 0, 2.461, w / 2 + 0.009, 2.132, 0.272, '#1c3b32', '#f7e4bd')
  for (let row = 0; row < 5; row++) {
    const h = y + row * 0.439 + 0.029
    for (let bay = -1; bay <= 1; bay++) {
      const t = (len / 3) * bay
      const i = (bay + 3 + row) % 4
      if (kind === 'tee' || kind === 'blanket') {
        for (const k of sides) stack(f, t + k * 0.241, h, 0.032, i + (k > 0 ? 1 : 3), kind === 'tee' ? 3 : 4)
      } else {
        for (let j = 0; j < 6; j++) {
          const x = t + (j - 2.5) * 0.182
          if (kind === 'wine') vintage(f, x, h, 0.105, i)
          else if (kind === 'pantry') {
            if (row === 0 || row === 3 || bay === 0) jars(f, x, h, 0.143, i)
            else sack(f, x, h, 0.105, i)
          } else mug(f, x, h, 0.164, i)
        }
      }
      f.box(ivory, t, h - 0.024, w * 0.5 + 0.004, 0.163, 0.043, 0.006)
    }
  }
}
function barrel(f) {
  for (const [y, d, h] of [
    [0.261, 0.864, 0.452],
    [0.465, 0.929, 0.396],
    [0.698, 0.872, 0.297],
  ]) {
    f.detail('round', oak, 0, y, 0, d, h, d)
  }
  for (const y of [0.151, 0.446, 0.766]) {
    const d = y > 0.2 && y < 0.7 ? 0.955 : 0.902
    f.detail('round', iron, 0, y, 0, d, 0.052, d)
  }
  f.detail('round', honey, 0, 0.843, 0, 1.006, 0.075, 1.006)
  f.rod(iron, 0, 1.438, 0, 0.057, 1.145)
  for (let j = 0; j < 4; j++) {
    const a = j * turn
    f.box(fir, -0.257 * Math.sin(a), 1.428, 0.257 * Math.cos(a), 0.52, 0.847, 0.061, a)
    for (let row = 0; row < 4; row++)
      for (const k of sides) {
        const t = k * 0.118
        const x = t * Math.cos(a) - 0.302 * Math.sin(a),
          z = t * Math.sin(a) + 0.302 * Math.cos(a),
          h = 1.135 + row * 0.201
        f.box(ivory, x, h, z, 0.206, 0.159, 0.03, a)
        f.box(honey, x, h - 0.083, z, 0.219, 0.009, 0.054, a)
        f.box(
          iron,
          t * Math.cos(a) - 0.328 * Math.sin(a),
          h - 0.062,
          t * Math.sin(a) + 0.328 * Math.cos(a),
          0.217,
          0.003,
          0.005,
          a,
        )
        f.print(
          'post-' + ((row * 2 + (k > 0 ? 1 : 0) + j * 2) % 8),
          t * Math.cos(a) - 0.318 * Math.sin(a),
          1.135 + row * 0.201,
          t * Math.sin(a) + 0.318 * Math.cos(a),
          0.204,
          0.158,
          a,
        )
      }
  }
  f.rod(honey, 0, 1.869, 0, 0.885, 0.056)
  f.brand('MADE IN OREGON', 0, 2.061, 0, 0.339, 0.329, 0, 0.024)
  f.brand('MADE IN OREGON', 0, 2.061, -0.011, 0.339, 0.329, Math.PI)
}

export function display(batch, room, near, face) {
  const f = batch.frame(face.x, face.z, face.a)
  const side = face === room.side
  fascia(f, side, near)
  if (side || !near) return
  for (const [i, [kind, t, d, w, len, y]] of room.plan.fixtures.entries()) {
    const k = Math.sign(t),
      spot = at(batch, room, t, d)
    const wall = at(batch, room, t, d, k * turn)
    switch (kind) {
      case 'front':
        front(spot, k)
        break
      case 'view': {
        const outward = at(batch, room, t, d, turn)
        cards(outward, 0, y, 0, 11, 5)
        for (let j = 0; j < 12; j++) mug(outward, (j - 5.5) * 0.199, y, 0.331, j)
        spot.print('oregon-mural', 0.034, 1.173, 0, 2.18, 0.675, -turn)
        break
      }
      case 'tee':
      case 'wine':
      case 'blanket':
      case 'pantry':
      case 'souvenir':
        shelving(wall, kind, w, len, y)
        break
      case 'barrel':
        barrel(spot)
        break
      case 'market':
        for (const j of [-1, 0, 1]) {
          const unit = at(
            batch,
            room,
            t + (w > len ? j * 0.427 : 0),
            d + (w < len ? j * 0.487 : 0),
            w < len ? turn : 0,
          )
          gift(unit, 0, y + 0.333, 0, (i + j) % 4)
          for (const k of sides) {
            const face =
              w < len
                ? at(batch, room, t, d + j * 0.487, k * turn)
                : at(batch, room, t + j * 0.427, d, k > 0 ? 0 : Math.PI)
            for (let a = -1; a <= 1; a++)
              jars(face, a * 0.134, y + 0.003, Math.min(w, len) / 2 - (w > len ? 0.117 : 0.088), (i + j) % 4)
          }
        }
        break
      case 'wrap':
        spot.veneer('walnut', spruce, 0, 0.539, len / 2 + 0.003, w - 0.061, 0.691)
        spot.brand('MADE IN OREGON', 0, 0.519, len / 2 + 0.018, 0.617, 0.603, 0, 0.03)
        spot.box(iron, 0.787, y + 0.116, 0.037, 0.083, 0.216, 0.076)
        spot.detail('bezel', iron, 0.789, y + 0.276, 0.038, 0.37, 0.234, 0.033, 0, 0.221)
        for (let j = 0; j < 4; j++) sack(spot, -1.359 + j * 0.196, y, 0.15, 1)
        break
    }
  }
  f.veneer('brick', 0x87543e, 0.94, 1.749, -17.256, 6.272, 3.448)
  f.box(honey, 0.934, 2.062, -17.208, 4.371, 1.386, 0.086)
  f.print('oregon-mural', 0.934, 2.063, -17.16, 4.29, 1.311, 0, 0.989)
  f.veneer('oak', 0xb48867, 4.082, 1.752, -0.897, 1.787, 3.45, turn)
  f.veneer('reeds', 0xbd8253, -3.164, 1.74, -5.05, 1.846, 3.451)
  f.print('post-1', -3.164, 2.14, -5.04, 1.401, 1.094)
  for (let i = 0; i < 5; i++)
    for (const k of sides) {
      const t = 0.942 + 1.777 * k,
        d = 1.531 + i * 3.446
      for (const j of sides) {
        f.rod(iron, t, 3.191, -d + j * 0.26, 0.135, 0.185)
        f.part('bulb', 0xffe6bd, t, 3.094, -d + j * 0.26, 0.114, 0.039, 0.119)
      }
    }
}
