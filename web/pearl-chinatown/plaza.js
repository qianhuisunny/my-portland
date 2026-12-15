import { half, randomStream } from '../city/kit.js'
import { streetFurniture, poles } from '../../world/pearl-chinatown/furniture.js'
import { rise } from './district.js'

const steel = 0x323235,
  bronze = 0x9b5b37,
  umber = 0x674635,
  cedar = 0xb9794c,
  white = 0xc3c1b7,
  clay = 0x28574b,
  olive = 0x526543

function rack(f, blue) {
  const c = blue ? 0x254a80 : 0x869398
  for (const side of [-1, 1]) {
    f.rod(c, 0.445 * side, 0.385, 0, 0.055, 0.77)
    f.rod(c, 0.445 * side, 0.027, 0, 0.116, 0.055)
    const q = (n) => [
      side * (0.335 + Math.sin((n * Math.PI) / 10) * 0.11),
      0.768 + Math.cos((n * Math.PI) / 10) * 0.11,
      0,
    ]
    for (let k = 0; k < 5; k++) f.link(c, 0.055, q(k), q(k + 1))
  }
  f.link(c, 0.055, [-0.335, 0.878, 0], [0.335, 0.878, 0])
}

function chair(f, t, s, dir, near) {
  f.box(clay, t, 0.462, s, 0.404, 0.034, 0.426)
  const z = s + dir * 0.216
  f.box(clay, t, 0.693, z, 0.458, 0.218, 0.014, 0, 0.06 * dir)
  if (!near) return
  for (const u of [-1, 1]) {
    const x = t + u * 0.218
    f.link(clay, 0.022, [x, 0.44, z], [x + u * 0.04, 0.012, z + dir * 0.072])
    f.link(clay, 0.022, [x, 0.44, s - dir * 0.187], [x + u * 0.036, 0.01, s - dir * 0.244])
    f.link(clay, 0.018, [x, 0.445, z], [x + u * 0.015, 0.823, z + dir * 0.018])
    f.link(clay, 0.016, [x, 0.69, z], [x, 0.635, s - dir * 0.054])
    f.link(clay, 0.017, [x, 0.635, s - dir * 0.054], [x, 0.457, s - dir * 0.154])
  }
  for (const h of [0.48, 0.565, 0.815]) f.link(clay, 0.019, [t - 0.226, h, z], [t + 0.226, h, z])
}

function patioTable(f, bench, near) {
  const top = bench ? 0x999080 : 0xb3aaa0
  const width = bench ? 2.38 : 2.76
  f.box(0x55483b, 0, 0.707, 0, width, 0.061, 0.84)
  const n = near ? 8 : 1
  for (let j = 0; j < n; j++)
    f.box(top, 0, 0.752, ((j - (n - 1) / 2) * 0.846) / n, width, 0.037, 0.846 / n - 0.008)
  for (const s of [-1, 1]) {
    if (bench) {
      for (let k = -1; k <= 1; k++) f.box(top, 0, 0.443, s * (0.692 + 0.106 * k), width, 0.062, 0.102)
      f.box(0x64625e, 0, 0.388, s * 0.695, width - 0.224, 0.069, 0.17)
      for (const j of [-1, 1]) {
        f.link(0x676b69, 0.119, [0.814 * j, 0.711, 0.263 * s], [0.814 * j, 0.041, -0.632 * s])
        f.box(0x83857d, 0.81 * j, 0.345, 0, 0.095, 0.095, 1.58)
      }
    } else {
      for (const k of [-1, 1]) f.box(white, s * (width / 2 - 0.06), 0.36, 0.354 * k, 0.084, 0.716, 0.091)
      for (let j = -1; j < 2; j++) chair(f, j * 0.841, s * 0.746, s, near)
    }
  }
}
function tableTennis(f, near) {
  f.box(0x524f4e, 0, 0.694, 0, 1.52, 0.097, 2.72)
  f.box(0x869199, 0, 0.754, 0, 1.525, 0.031, 2.74)
  f.box(0xe8e7d4, 0, 0.777, 0, 0.01, 0.009, 2.72)
  for (const side of [-1, 1]) {
    f.box(0xe8e7d4, side * 0.748, 0.775, 0, 0.027, 0.009, 2.74)
    f.box(0xe8e7d4, 0, 0.775, side * 1.357, 1.526, 0.009, 0.027)
    f.box(0xb0aca1, 0, 0.315, side * 0.8, 0.976, 0.646, 0.305)
    f.box(white, side * 0.788, 0.842, 0, 0.039, 0.18, 0.039)
  }
  f.box(0xf9f5ee, 0, 0.932, 0, 1.622, 0.021, 0.024)
  if (near) {
    for (let k = -22; k <= 22; k++) f.box(white, 0.035 * k, 0.846, 0, 0.009, 0.159, 0.011)
    for (let j = 1; j <= 4; j++) f.box(white, 0, 0.775 + j * 0.031, 0, 1.59, 0.008, 0.009)
  }
}
function bed(f, width, depth, near, concrete, random) {
  const h = concrete ? 0.635 : 0.815
  f.box(concrete ? 0xada093 : steel, 0, h * 0.44 - 0.064, 0, width - 0.037, h + 0.08, depth - 0.034)
  f.box(concrete ? 0xb8ad98 : olive, 0, h * 0.52 + 0.034, 0, width, h - 0.088, depth)
  f.box(concrete ? 0xdecfba : bronze, 0, h - 0.014, 0, width + 0.055, 0.045, depth + 0.054)
  f.box(0x3f3426, 0, h + 0.007, 0, width - 0.14, 0.03, depth - 0.14)
  const long = Math.max(width, depth),
    n = Math.floor(long / 0.23),
    wide = width > depth
  if (near && !concrete)
    for (let i = 0; i < n; i++) {
      let p = long * ((i + 0.5) / n - 0.5)
      for (const s of [-1, 1]) {
        const x = wide ? p : s * (width * 0.5),
          z = wide ? s * (depth * 0.5) : p
        f.box(
          [0x4d6244, 0x576d4b, 0x5f6d47, 0x586d46][i % 4],
          x,
          h * 0.55,
          z,
          wide ? long / n - 0.006 : 0.012,
          h - 0.123,
          wide ? 0.012 : long / n - 0.006,
        )
      }
    }
  for (let i = 0; i < (near ? n : Math.ceil(n / 3)); i++) {
    let x = (random() - 0.5) * (width - 0.196),
      z = (random() - 0.5) * (depth - 0.196),
      r = 0.32 + random() * 0.324
    const color = [0x47613c, 0x66824d, 0x88944c, 0x3e6942, 0x645b43][i % 5]
    for (let j = 0; j < 3; j++) f.leaf(7, x, h + r * 0.343, z, r * 1.4, r, i + 1.03 * j, color)
    if (near && random() > 0.48)
      for (let j = 0; j < 3; j++) {
        const u = x + 0.112 * (random() - 0.5),
          v = z + 0.16 * (random() - 0.5)
        f.rod(0x53732d, u, h + 0.226, v, 0.012, 0.48)
        f.part('crown', i % 2 ? 0xb27097 : 0xe59060, u, h + 0.504 + random() * 0.091, v, 0.09, 0.18, 0.093)
      }
  }
}
function pot(f, r, random) {
  for (let k = 0; k < 8; k++) {
    const size = r * (0.775 + k * 0.033)
    f.rod(0xbdb9a6, 0, 0.047 + 0.104 * k, 0, size, 0.107)
    f.rod(0xd9d3bb, 0, 0.102 + 0.104 * k, 0, size + 0.043, 0.037)
  }
  for (let k = 0; k < 13; k++) {
    let x = Math.cos(k * 1.764) * 0.352,
      z = Math.sin(k * 1.764) * 0.362
    const c = [0x244835, 0x5e7040, 0x89934b, 0x527149][k % 4]
    for (const a of [0, half]) f.leaf(7, x, 0.89 + 0.204 * random(), z, 0.596, 0.67 + a * 0.012, a + k, c)
  }
}
function chairBench(f, low, near, w) {
  for (const s of [-1, 1]) f.box(low ? umber : steel, w * 0.376 * s, 0.223, 0, 0.087, 0.441, 0.376)
  if (low) {
    for (let i = 0; i < 5; i++) f.box(cedar, 0, 0.45, (i - 2) * 0.085, w, 0.097, 0.079)
    return
  }
  if (!near) {
    f.box(0x254338, 0, 0.45, 0, w, 0.068, 0.55)
    return
  }
  for (let i = 0; i <= 29; i++) {
    const t = w * (i / 29 - 0.5)
    f.link(0x1c423a, 0.033, [t, 0.504, -0.245], [t, 0.936, -0.323])
    f.link(0x254c46, 0.035, [t, 0.452, 0.258], [t, 0.498, -0.26])
  }
  for (const s of [-1, 1]) f.link(0x253d34, 0.065, [s * 0.883, 0.473, 0.211], [s * 0.883, 0.731, -0.248])
  f.link(0x213e38, 0.051, [-0.968, 0.915, -0.321], [0.968, 0.915, -0.321])
}

function lightbox(f) {
  const c = 0x262729
  f.box(c, 0, 1.55, 0, 0.234, 3.09, 0.201)
  f.box(c, 0, 3.545, 0, 2.45, 1.244, 0.281)
  f.box(0xcfcfc8, 0, 3.545, 0, 2.348, 1.156, 0.301)
  for (const side of [-1, 1]) {
    f.brand('shackPole', 0, 3.545, 0.155 * side, 2.319, 1.125, side < 0 ? Math.PI : 0)
  }
  f.box(c, 0, 2.891, 0, 0.417, 0.113, 0.288)
}

function publicTable(f, near) {
  const blue = 0x138a9e
  for (const end of [-1, 1]) {
    f.box(0x115d76, end * 0.623, 0.072, 0, 0.105, 0.138, 1.491)
    f.box(blue, end * 0.623, 0.396, 0, 0.12, 0.657, 0.103)
    f.box(blue, end * 0.623, 0.368, 0, 0.092, 0.072, 1.342)
    for (const side of [-1, 1]) {
      f.link(blue, 0.066, [end * 0.62, 0.7, side * 0.263], [end * 0.62, 0.093, side * 0.681])
      f.box(blue, end * 0.621, 0.251, 0.602 * side, 0.084, 0.323, 0.093)
    }
  }
  for (const k of [-1, 0, 1]) {
    const n = near ? (k ? 4 : 7) : 1,
      d = k ? 0.296 : 0.724,
      h = k ? 0.446 : 0.748
    for (let i = 0; i < n; i++)
      f.box(
        i % 2 ? 0x28a7b6 : 0x259ead,
        0,
        h,
        0.603 * k + d * ((i + 0.5) / n - 0.5),
        1.826,
        0.049,
        d / n - 0.004,
      )
    f.box(0x107f99, 0, h - 0.038, 0.603 * k, 1.823, 0.055, d - 0.019)
  }
}

function strand(f, ax, az, bx, bz, base, sag) {
  const n = Math.max(3, Math.ceil(Math.hypot(bx - ax, bz - az) * 1.23))
  const pt = (i) => {
    const u = i / n
    return [ax + (bx - ax) * u, base - sag * 4 * u * (1 - u), az + (bz - az) * u]
  }
  for (let i = 0; i < n; i++) {
    const p = pt(i)
    f.link(0x1d2022, 0.018, p, pt(i + 1))
    f.rod(steel, p[0], p[1] - 0.049, p[2], 0.04, 0.116)
    f.part('bulb', 0xffe5a0, p[0], p[1] - 0.148, p[2], 0.091, 0.119, 0.091)
  }
}

export function plaza(batch, near, terrain) {
  const random = randomStream(5440)
  for (const [kind, x, z, a, w, d] of streetFurniture) {
    const f = batch.frame(x, z, a, rise(x, z) + terrain.height(x, z) + 0.004)
    if (kind === 'rack' || kind === 'blue') rack(f, kind === 'blue')
    else if (kind === 'planter' || kind === 'concrete') bed(f, w, d, near, kind === 'concrete', random)
    else if (kind === 'shackPole') lightbox(f)
    else if (kind === 'public') publicTable(f, near)
    else if (kind === 'ping') tableTennis(f, near)
    else if (kind === 'table' || kind === 'picnic') patioTable(f, kind === 'picnic', near)
    else if (kind === 'rock') {
      for (let j = 0; j < 7; j++) {
        const r = Math.sqrt(1 - (j / 7) ** 2)
        f.part('rod', 0xc9c0ac, 0.025 * j, 0.054 * j + 0.041, 0, w * r, 0.104, d * r)
      }
    } else if (kind === 'bus') {
      f.rod(0x264d93, 0, 1.28, 0, 0.079, 2.56)
      for (const k of [-1, 1]) f.brand('bus20', 0, 2.33, 0.048 * k, 0.622, 0.916, k === 1 ? 0 : Math.PI)
    } else if (kind === 'pot') pot(f, w, random)
    else if (kind === 'bench' || kind === 'seat') chairBench(f, kind === 'seat', near, w)
    else if (kind === 'bin') {
      f.box(steel, 0, 0.6, 0, 0.68, 1.17, 0.686)
      f.box(0x17191a, 0, 0.926, 0, 0.526, 0.242, 0.712)
      for (let k = -4; k <= 4; k++) f.box(0x555650, k * 0.071, 0.441, 0.352, 0.033, 0.636, 0.018)
    } else if (kind === 'stand') {
      for (const j of [-1, 1]) {
        f.box(steel, 0, 0.489, j * 0.121, w, 0.97, 0.045, 0, j * 0.262)
        f.box(j === 1 ? 0xd98954 : 0xefe1c9, 0, 0.54, j * 0.142, w * 0.91, 0.688, 0.02, 0, j * 0.262)
        for (let k = 0; k < 5; k++)
          f.box(0x422d20, 0, 0.431 + k * 0.067, j * (0.18 - k * 0.016), 0.285, 0.015, 0.016)
      }
    }
  }
  // A level roof and wires on a sloping plaza require variable posts.
  const datum = rise(-182.65, 110.28) + terrain.height(-182.65, 110.28)
  for (const [x, z] of poles) {
    const base = rise(x, z) + terrain.height(x, z)
    const h = datum + 3.768 - base
    batch.frame(x, z, 0, base).box(steel, 0, h / 2 - 0.017, 0, 0.141, h + 0.053, 0.144)
  }
  const f = batch.frame(-182.65, 110.28, -0.028, datum)
  for (const y of [0.89, 1.06]) f.box(umber, 0, y, 4.75, 0.08, 0.072, 9.06)
  // Horizontal battens are staggered, revealing the planter and glazed dining room.
  for (let k = 0; k < 7; k++) {
    for (let i = 0; i < 3; i++) {
      if (k > 5 && i === 1) continue
      f.box(k % 2 ? cedar : bronze, 0, 3.477 - 0.21 * k, 1.885 + i * 2.786, 0.107, 0.117, 2.714)
    }
  }
  const t = batch.frame(0, 0, 0, datum)
  const lines = [
    [-182.56, 111.13],
    [-170.54, 115.1],
    [-182.34, 119.47],
    [-169.53, 121.13],
    [-182.25, 122.86],
    [-169.24, 131.21],
    [-181.96, 131.91],
  ]
  for (let j = 1; j < lines.length; j++) strand(t, ...lines[j - 1], ...lines[j], 3.616, 0.338)
  strand(t, ...lines[1], ...lines[5], 3.666, 0.411)
  // A row of coloured circles at the Union Way threshold.
  for (let j = 0; j < 9; j++) {
    const x = -206.56 + (j % 3) * 1.52 + Math.floor(j / 3) * 0.353,
      z = 98.35 + (j % 3) * 0.56 + Math.floor(j / 3) * 0.92
    const card = batch.frame(x, z, 0, rise(x, z) + 0.222)
    card.part(
      'disc',
      [0xd86d68, 0x4c6098, 0x617c89, 0x94ac57, 0xd79e4e, 0xbf7490][j % 6],
      0,
      0,
      0,
      0.468,
      0.012,
      0.468,
    )
  }
}
