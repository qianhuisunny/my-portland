import { iron, wood, cream, randomStream } from '../city/kit.js'
import { blocks, windows, along, rise } from './district.js'

const covers = [0xa04435, 0xe3b052, 0x37645e, 0x93abb3, 0xc68053, 0xf0e2b7, 0x4e4350, 0xb44d36]
const ink = 0x2c2c2d

function display(front, bay) {
  const { x, z, a, base, book } = front
  const { t, width, unit } = bay
  const local = rise(...along(x, z, a, t)) + 0.195 - base
  const podium = book.style === 'arches' ? 0.82 : 0.43
  const sill = Math.max(local + 0.34, podium)
  // The exit replaces the rightmost light of one group. Centre its
  // shelf between the remaining two panes, away from the exit.
  const shift = unit === 2 ? -(width - 0.76) / 6 : width > 4.5 ? Math.sin(t * 1.58) * 0.682 : 0
  const center = t + shift
  return { center, sill, level: base + sill - 0.35 }
}

// Position the baked cases and the procedural books from the same bay measurements.
export function cases() {
  const list = []
  for (const o of windows) {
    if (!o.book) continue
    for (const bay of o.book.items) {
      if (typeof bay.unit !== 'number') continue
      const { center, level } = display(o, bay)
      const [x, z] = along(o.x, o.z, o.a, center, -2.22)
      list.push([x, level + 0.13, z, o.a])
    }
  }
  return list
}

function books(f, t, rng, variant, offset) {
  for (let row = 0; row < 5; row++)
    for (const side of [-1, 1]) {
      for (let j = 0; j < 9; j++) {
        const h = 0.2 + rng() * 0.19,
          x = t + side * (0.115 + j * 0.132),
          y = 0.245 + row * 0.45
        f.box(covers[Math.floor(rng() * covers.length)], x, y + h / 2, -2.19, 0.119, h, 0.239)
        if (j % 3 === 0) f.box(cream, x, y + h * 0.66, -2.061, 0.105, 0.032, 0.018)
      }
    }
  // Vary the window tables independently of the case and keep a
  // clear sightline through to the timber frame and spines.
  t += offset
  const count = variant === 0 ? 3 : 5
  f.box(wood, t, 0.604, -0.77, 2.2, 0.117, 0.78)
  for (const s of [-0.93, 0.93]) f.box(iron, t + s, 0.302, -0.77, 0.068, 0.59, 0.63)
  for (let k = 0; k < count; k++) {
    const x = t + (k - (count - 1) / 2) * (count === 3 ? 0.658 : 0.391)
    const c = covers[Math.floor(rng() * covers.length)]
    const cover = (k + variant + Math.abs(Math.floor(t))) % 5
    const pile = (k + variant) % 4
    for (let j = 0; j < pile; j++) {
      f.box(c, x, 0.683 + j * 0.046, -0.744, 0.303, 0.044, 0.363, 0.06 * j)
      f.box(cream, x, 0.683 + j * 0.046, -0.561, 0.278, 0.029, 0.012, 0.06 * j)
    }
    const y = 0.862 + pile * 0.046
    f.box(0xf0e7d1, x, y, -0.712, 0.264, 0.38, 0.053)
    f.box(c, x - 0.134, y, -0.71, 0.017, 0.391, 0.076)
    f.brand('cover' + cover, x, y, -0.679, 0.278, 0.393)
    f.box(cream, x, 0.686, -0.46, 0.19, 0.078, 0.041, 0, -0.22)
    for (let j = 0; j < 3; j++) f.box(0x4c4337, x, 0.67 + j * 0.016, -0.436, 0.113 - j * 0.014, 0.004, 0.006)
  }
}

// The south and east signs meet at the same building corner and datum.
// Project along the two actual walls. The soffit turns the corner once.
function marquee(batch, near) {
  const b = blocks.find((o) => o.id === 681305114)
  const south = b.sides.find((e) => e.side === 'S')
  const east = b.sides.find((e) => e.side === 'E')
  const [x, z] = along(south.x, south.z, south.a, south.w / 2)
  const y = rise(x, z) + 0.195,
    depth = 1.367,
    length = 11.28
  const steel = 0x3f4243,
    lip = 0x77726d
  for (const [e, sign] of [
    [south, -1],
    [east, 1],
  ]) {
    const f = batch.frame(x, z, e.a, y)
    const t = sign * (length / 2 - depth)
    const w = sign > 0 ? length - depth : length
    const mid = sign > 0 ? w / 2 : t
    f.box(steel, mid, 4.15, depth / 2, w, 2.82, depth)
    f.box(0xe3d9c3, mid, 2.731, depth / 2, w - 0.01, 0.048, depth - 0.05)
    for (const [id, h, cy] of [
      ['marquee', 1.042, 4.963],
      ['used', 0.731, 4.06],
      ['books', 0.811, 3.278],
    ])
      f.brand(id, t, cy, depth + 0.026, length - 0.174, h)
    for (const h of [2.822, 3.693, 4.442, 5.539]) f.box(steel, t, h, depth + 0.041, length, 0.061, 0.101)
    for (const k of [-1, 1])
      f.box(steel, t + k * (length / 2 - 0.041), 4.171, depth + 0.04, 0.087, 2.707, 0.102)
    if (!near) continue
    f.box(lip, t, 5.587, depth + 0.001, length + 0.03, 0.052, 0.162)
    for (let i = 0; i < Math.round(w / 0.55); i++) {
      const u = mid + w * ((i + 0.5) / Math.round(w / 0.55) - 0.5)
      f.rod(steel, u, 2.687, depth - 0.217, 0.138, 0.04)
      f.part('bulb', 0xffeab2, u, 2.643, depth - 0.217, 0.098, 0.089, 0.098)
      if (i % 2 === 0) f.box(lip, u, 2.699, depth / 2, 0.028, 0.019, depth - 0.16)
    }
    for (let i = 0; i < 5; i++) {
      f.box(lip, t, 2.905 + i * 0.181, depth + 0.033, length - 0.168, 0.011, 0.016)
    }
    for (const offset of [-0.36, 0.36])
      f.box(steel, t + offset * length, 5.57, depth * 0.48, 0.104, 0.086, depth)
  }
}

function entrance(f, t, near, south) {
  // Wood double doors behind the glazed corner, with angled display
  // windows returning from the street to the recessed threshold.
  const bronze = 0x855436
  const d = 3.18
  f.box(0x50443d, t, 3.151, -0.82, d, 0.701, 1.872)
  f.box(0xb3a18d, t, 0.021, -0.642, d, 0.083, 1.783)
  f.box(0x423c35, t, 0.076, -0.873, 1.987, 0.026, 0.798)
  f.box(ink, t, 2.669, -0.656, d, 0.203, 1.383)
  if (near) {
    for (const side of [-1, 1]) f.part('bulb', 0xfbe2ae, t + 0.68 * side, 2.531, -0.715, 0.13, 0.045, 0.131)
  }
  for (const side of [-1, 1]) {
    const c = t + side * 0.574
    f.box(bronze, c, 1.307, -1.251, 1.134, 2.526, 0.151)
    f.box(0x353837, c, 1.541, -1.154, 0.904, 1.691, 0.062)
    f.part('pane', 0x89b8c4, c, 1.541, -1.104, 0.841, 1.616, 0.027)
    f.box(0x704934, c, 0.397, -1.171, 0.893, 0.495, 0.053)
    f.box(0xa7744c, c, 0.397, -1.131, 0.789, 0.419, 0.049)
    f.box(ink, t + side * 1.201, 1.348, -1.161, 0.107, 2.674, 0.133)
    const angle = side > 0 ? -1.253 : 1.253
    f.part('pane', 0xf7ead2, t + side * 1.39, 1.371, -0.573, 1.244, 2.742, 0.055, angle)
    for (const y of [0.343, 2.481]) f.box(iron, t + side * 1.39, y, -0.573, 1.257, 0.078, 0.118, angle)
    f.rod(0xad8857, t + side * 0.164, 1.278, -1.039, 0.036, 0.679)
    f.box(0x9a733c, t + side * 0.164, 1.278, -1.089, 0.127, 0.498, 0.034)
    if (near) {
      f.box(0xf1edd6, c, 1.439, -1.066, 0.319, 0.383, 0.014)
      for (let i = 0; i < 7; i++)
        f.box(iron, c, 1.568 - i * 0.042, -1.051, i % 3 ? 0.212 : 0.252, 0.015, 0.009)
    }
  }
  if (south) f.sign('1005', t, 2.354, -1.062, 0.417, 0.182, '#282727', '#fff3dd')
  for (const s of [-1, 1]) f.box(ink, t + (s * d) / 2, 1.336, -0.022, 0.105, 2.67, 0.18)
}

export function bookColumn(batch) {
  const f = batch.frame(-232.15, 18.8, 0, rise(-232.15, 18.8) + 0.195)
  for (let j = 0; j < 8; j++) {
    const a = Math.sin(j * 2.6) * 0.37
    f.box(0xb59c78, 0, 0.177 + j * 0.34, 0, 1.08, 0.333, 0.811, a)
    f.box(0xdacaaa, 0, 0.177 + j * 0.34, 0, 1.09, 0.241, 0.822, a)
    f.box(0x806d57, 0, 0.31 + j * 0.34, 0, 1.093, 0.017, 0.833, a)
  }
}
function canopy(f, t, near) {
  const canvas = 0xa02d2d
  const center = t + 0.366
  f.box(canvas, center, 3.889, 1.062, 6.854, 0.144, 2.741, 0, 0.487)
  f.box(0xa72b2d, center, 3.119, 2.242, 6.891, 0.445, 0.115)
  f.box(0x75232a, center, 2.874, 2.241, 6.928, 0.047, 0.129)
  f.brand('powellsCouch', center, 3.127, 2.307, 3.467, 0.438)
  for (const side of [-1, 1]) {
    const x = center + side * 3.397
    f.link(ink, 0.063, [x, 2.477, 0.041], [x, 3.035, 2.226])
    f.link(ink, 0.075, [x, 4.548, 0.042], [x, 3.201, 2.231])
    f.box(ink, x, 3.142, 1.136, 0.089, 0.071, 2.241)
    for (let k = 0; k < 15; k++) {
      const h = 1.279 * (1 - (k + 0.5) / 15)
      f.box(canvas, x, 3.188 + h / 2, 0.069 + k * 0.148, 0.082, h, 0.154)
    }
  }
  if (near)
    for (let k = -3; k <= 3; k++)
      f.part('bulb', 0xffdfa5, center + k * 0.92, 3.203, 1.152, 0.094, 0.072, 0.098)
}

// Doors and glazed returns belong to the corner vestibule. Their top
// rail sits well below the heads of the four main window groups.
function vestibule(f, o, bay, near) {
  const { t, width, unit } = bay
  const { entry, style } = o.book
  const south = style === 'corner'
  const y = south ? 2.69 : 3.46
  const left = t - width / 2,
    right = t + width / 2
  const door = unit === 'entry'
  f.box(0x312d26, t, (y + o.lintel) / 2, -0.02, width, o.lintel - y + 0.04, 0.31)
  f.box(0x80796d, t, -0.372, -0.75, width, 0.81, 1.5)
  f.box(0xb6ada0, t, 0.028, -0.761, width, 0.052, 1.573)
  f.box(ink, t, y, -0.67, width, 0.11, 1.38)
  const glass = (a, b) => {
    const n = Math.max(1, Math.round((b - a) / 1.57))
    const span = (b - a) / n
    for (let i = 0; i < n; i++) {
      const u = a + (i + 0.5) * span
      f.part('pane', 0xcad3d2, u, y / 2, -0.31, span - 0.041, y - 0.05, 0.04)
      f.box(ink, u - span / 2, y / 2, -0.248, 0.072, y, 0.137)
      f.box(ink, u, 0.164, -0.245, span, 0.298, 0.145)
      f.box(ink, u, 2.186, -0.241, span, 0.074, 0.138)
      if (near) {
        if (south && ((unit === 'foyer' && i === 0) || (door && i === n - 1 && a > entry))) continue
        f.box(0x6e4932, u, 0.957, -1.54, span - 0.093, 1.95, 0.557)
        for (let k = 0; k < 4; k++) {
          f.box(0x422d27, u, 0.35 + k * 0.39, -1.242, span - 0.156, 0.321, 0.12)
          for (let j = 0; j < 7; j++)
            f.box(
              covers[(i + j + k) % covers.length],
              u + (j - 3) * span * 0.106,
              0.344 + k * 0.39,
              -1.163,
              span * 0.088,
              0.265 - (j % 3) * 0.024,
              0.056,
            )
        }
      }
    }
    f.box(ink, b, y / 2, -0.242, 0.073, y, 0.133)
  }
  if (door) {
    entrance(f, entry, near, south)
    glass(left, entry - 1.59)
    glass(entry + 1.59, right)
    if (!south) {
      f.part('pane', 0xe6e1ce, entry, 3.061, -0.292, 3.13, 0.77, 0.03)
      canopy(f, entry, near)
    }
  } else {
    glass(left, right)
    f.brand('cityOfBooks', t + 0.826, 1.481, -0.171, 1.416, 0.48)
  }
  if (unit === 'foyer') {
    // A short return parallel to 10th, clear of the main threshold.
    for (const s of [-1, 1]) {
      const u = t + s * (width / 2 - 0.33)
      f.rod(ink, u, 0.447, 0.355, 0.055, 0.964)
      f.link(ink, 0.047, [u, 0.887, 0.355], [u, 0.887, -0.019])
    }
    f.box(ink, t, 0.887, 0.355, width - 0.64, 0.05, 0.049)
    f.box(ink, t, 0.496, 0.355, width - 0.64, 0.034, 0.039)
  }
}

function service(f, t, w, h, near, exit = false) {
  f.box(0x533b31, t, h / 2 - 0.431, -0.202, w, h + 0.922, 0.291)
  const d = exit ? w - 0.06 : Math.min(w - 0.12, 3.04)
  f.box(0x312f2e, t, 1.466, -0.046, d, 3.105, 0.156)
  f.box(exit ? 0x494c49 : 0x776d60, t, 1.386, 0.042, d - 0.138, 2.836, 0.073)
  if (!exit) f.box(0x413e3b, t, 1.403, 0.09, 0.05, 2.793, 0.035)
  if (!near) return
  if (exit) {
    f.sign('EXIT ONLY', t, 1.64, 0.093, 0.693, 0.169, '#a33129', '#fff8e5')
    for (let i = 0; i < 9; i++) f.box(ink, t, 0.432 + 0.063 * i, 0.093, d * 0.65, 0.034, 0.071)
  } else {
    for (let i = 0; i < 13; i++) f.box(0x393837, t, 2.66 - 0.058 * i, 0.103, d - 0.38, 0.032, 0.063)
    for (const s of [-1, 1]) f.rod(iron, t + s * 0.173, 1.123, 0.105, 0.046, 0.354)
  }
}

// Meshes all share the district's instanced glass and bookcase assets.
function shopWindow(batch, f, o, bay, j, near, rng) {
  const { t, width, unit } = bay
  const { style } = o.book
  const gray = style === 'corner',
    sash = style === 'sash',
    east = style === 'arches'
  const { center, sill, level } = display(o, bay)
  const trim = gray ? 0x494648 : ink,
    surround = gray ? 0x726f70 : sash ? 0x706955 : east ? 0x804032 : 0x433934
  const pier = gray ? 0.5 : sash ? 0.57 : 0.76
  const w = width - pier,
    d = w / 3,
    head = o.lintel - 0.098
  const bar = gray ? 3.02 : sash ? 3.048 : east ? 3.07 : 3.228
  const left = t - w / 2
  f.box(surround, t, (sill - 0.94) / 2, -0.064, w + 0.01, sill + 0.94, 0.24)
  f.box(east ? 0x512e2a : trim, t, sill - 0.049, 0.053, w + 0.085, 0.106, 0.172)
  f.box(trim, t, head + 0.036, -0.036, w + 0.073, 0.123, 0.21)
  f.box(0x5a4131, t, level - o.base - 0.038, -1.475, w + 0.32, 0.097, 2.775)
  f.box(0x644f40, t, head, -1.453, w + 0.288, 0.102, 2.868)
  for (let k = 0; k < 3; k++) {
    const c = left + (k + 0.5) * d
    if (k === unit) {
      service(f, c, d, head, near, true)
      break
    }
    const g = d - 0.067
    f.part('pane', 0xf2f2f2, c, (sill + bar) / 2, -0.087, g, bar - sill - 0.044, 0.025)
    f.part('pane', 0xe0e8e8, c, (head + bar) / 2, -0.088, g, head - bar - 0.05, 0.024)
    f.box(trim, c, bar, -0.021, d + 0.017, gray ? 0.177 : 0.121, 0.16)
    if (east) f.box(0x8a4435, c, sill / 2, 0.084, d - 0.122, sill - 0.234, 0.067)
    if (gray && o.side === 'S' && j === 0 && k === 0)
      f.box(0x827f79, c, (sill + bar) / 2, -0.192, g, bar - sill, 0.028)
    if (!near) continue
    if (east || style === 'canopy')
      f.box((j + k) % 3 === 1 ? 0xbfb9a5 : 0xaaa699, c, head - 0.33, -0.182, g - 0.055, 0.62, 0.072)
    if (sash || gray) {
      f.link(0xb2a38c, 0.052, [c, head - 0.178, -0.196], [c + d * 0.49, bar + 0.07, -1.451])
      f.box(0x71675d, c, head - 0.112, -1.32, 0.057, 0.098, 2.426)
    }
  }
  for (let k = 0; k <= 3; k++) f.box(trim, left + k * d, (head + sill) / 2, -0.026, 0.084, head - sill, 0.133)
  if (!near) return
  const shift = unit === 2 ? 0 : (t - center) * 1.73
  books(batch.frame(o.x, o.z, o.a, level), center, rng, j % 3, shift)
  f.part('lit', 0xffdf99, t, head - 0.186, -1.25, w * 0.83, 0.041, 0.065)
  if (gray || sash) {
    const title = ['FICTION', 'TRAVEL', 'ART', 'POETRY', 'HISTORY', 'OREGON'][j % 6]
    const top = level - o.base + 2.537
    f.box(0x312e26, center, top, -2.117, 1.14, 0.24, 0.081)
    f.sign(title, center, top, -2.065, 1.09, 0.184, '#302924', '#fff0d7')
    if (j % 3 === 1) {
      const u = t + (center > t ? -d : d)
      f.box(0x322d2c, u, 1.884, -0.43, 0.798, 1.132, 0.083)
      f.brand('cover' + (j % 5), u, 1.884, -0.381, 0.742, 1.046)
      for (const s of [-1, 1]) f.rod(iron, u + s * 0.321, (2.451 + bar) / 2, -0.436, 0.014, bar - 2.451)
    }
  } else {
    for (let i = 0; i < unit; i++) {
      if ((j + i) % 3 === 0) continue
      const c = left + (i + 0.5) * d
      f.box(ink, c, 1.919, -0.409, 0.786, 1.093, 0.062)
      f.brand('cover' + ((j * 2 + i) % 5), c, 1.919, -0.369, 0.747, 1.033)
      for (const k of [-1, 1]) f.rod(iron, c + k * 0.311, (2.462 + bar) / 2, -0.416, 0.012, bar - 2.462)
    }
  }
}

function lintels(f, o, top, near) {
  const { style } = o.book
  const low = style === 'corner',
    west = style === 'sash',
    width = o.w + 0.12
  const c = low ? 0x686565 : west ? 0x986441 : 0x74392c
  f.box(low ? 0x565354 : west ? 0x6b624b : 0x493833, 0, o.lintel - 0.031, 0.063, width, 0.184, 0.318)
  for (let k = 0; k < 3; k++)
    f.box(
      k === 1 ? c : low ? 0x464442 : west ? 0x957050 : 0x612f26,
      0,
      top - 0.387 + 0.16 * k,
      0.126,
      width + 0.067,
      0.164,
      0.328 + 0.12 * k,
    )
  if (!west) return
  f.box(0x80533a, 0, top + 0.086, 0.005, width * 0.427, 0.439, 0.494)
  f.box(0xa17b57, 0, top + 0.308, 0.074, width * 0.434, 0.099, 0.579)
  f.box(0xa37853, 0, top - 0.861, 0.116, width, 0.131, 0.285)
  if (near) for (let j = -36; j <= 36; j++) f.box(0xab7c53, j * 0.41, top - 0.598, 0.15, 0.179, 0.288, 0.227)
}

function doubleHung(f, t, y, j, near) {
  const w = 1.42,
    h = 2.277
  f.box(0x42342a, t, y, 0.061, w + 0.184, h + 0.169, 0.093)
  f.brand('sash' + (j % 2), t, y, 0.117, w, h)
  f.box(0x835337, t, y + h / 2 + 0.111, 0.086, w + 0.367, 0.196, 0.205)
  f.box(0x9f886a, t, y - h / 2 - 0.072, 0.101, w + 0.339, 0.147, 0.28)
  if (!near) return
  f.box(ink, t, y + 0.021, 0.169, w, 0.096, 0.135)
  for (const s of [-1, 1]) {
    f.box(ink, t + (s * w) / 2, y, 0.157, 0.083, h, 0.101)
    f.box(ink, t + (s * w) / 6, y + 0.58, 0.163, 0.048, 1.116, 0.076)
  }
  f.box(ink, t, y + 0.565, 0.153, w, 0.038, 0.083)
}

function triplet(f, t, y, w, h, index, near) {
  f.box(0x3d302c, t, y, 0.039, w + 0.18, h + 0.074, 0.073)
  for (let j = 0; j < 3; j++) {
    const x = t + ((j - 1) * w) / 3
    f.pane((index + j + 1) % 8, x, y, 0.083, w / 3 - 0.071, h - 0.142)
    if (near) f.box(ink, x, y + 0.313 * h, 0.115, w / 3, 0.061, 0.091)
  }
  f.box(0x532d28, t, y - h / 2, 0.103, w + 0.21, 0.157, 0.284)
  if (near) for (let j = 0; j < 4; j++) f.box(ink, t + w * (j / 3 - 0.5), y, 0.142, 0.089, h, 0.119)
}

function arch(f, t, y, w, blind, near) {
  const r = w / 2,
    accent = 0x723b2e
  // A blind brick arch occupies the service bay next to the other wing.
  // Glass stops at the curved opening. The spandrel and the brick band
  // under the arch are solid even when viewed obliquely.
  if (!blind) {
    const count = near ? 25 : 13
    for (let k = 0; k < count; k++) {
      const u = ((k + 0.5) / count - 0.5) * w
      const h = Math.sqrt(r * r - u * u)
      f.box(k % 4 === 0 ? 0x38454c : 0x33404a, t + u, y + h / 2, 0.069, w / count + 0.002, h, 0.078)
    }
    for (const s of [-1, 1]) {
      const h = r * 0.943
      f.box(ink, t + (s * w) / 6, y + h / 2, 0.146, 0.096, h, 0.132)
    }
    f.box(ink, t, y, 0.153, w, 0.106, 0.14)
  }
  const point = (j, r) => [t + Math.cos((Math.PI * j) / 19) * r, y + Math.sin((Math.PI * j) / 19) * r, 0.129]
  for (let k = 0; k < 19; k++) {
    f.link(k % 3 ? accent : 0x8b4936, 0.264, point(k, r + 0.14), point(k + 1, r + 0.14))
    if (near) f.link(blind ? accent : ink, 0.107, point(k, r), point(k + 1, r))
  }
}

function upper(f, o, bay, j, top, near) {
  const { t, width, unit } = bay,
    { style } = o.book
  if (style === 'corner') return
  if (style === 'sash') {
    for (const y of [5.989, 9.557]) for (const s of [-1, 1]) doubleHung(f, t + (s * width) / 4, y, j, near)
    if (j === 0) {
      f.box(0x352f2a, t, 3.756, 0.186, width - 0.178, 1.374, 0.347)
      f.brand('marquee', t, 3.983, 0.375, width - 0.324, 0.796)
      f.brand('used', t, 3.342, 0.376, width - 0.324, 0.444)
    }
    return
  }
  const w = width - 0.94
  if (style === 'arches') {
    const blind = unit === 'blind',
      spring = top - 3.217
    if (!blind) {
      triplet(f, t, 5.919, w, 3.063, j, near)
      f.box(0x53372a, t, 8.118, 0.083, w, 1.389, 0.173)
      for (let k = -1; k <= 1; k++)
        f.box(0x644233, t + (k * w) / 3, 8.118, 0.161, w / 3 - 0.114, 1.184, 0.074)
      triplet(f, t, (spring + 8.82) / 2, w, spring - 8.82, j + 3, near)
    }
    arch(f, t, spring, w, blind, near)
    return
  }
  const pitch = (top - o.lintel - 1.079) / 3
  for (let k = 0; k < 3; k++) triplet(f, t, o.lintel + (k + 0.515) * pitch, w, pitch * 0.732, j + k, near)
  if (near) {
    for (const s of [-1, 1]) {
      f.link(0xb38164, 0.119, [t + s * 0.284, top - 1.024, 0.129], [t, top - 0.748, 0.129])
      f.link(0xb38164, 0.119, [t + s * 0.284, top - 1.024, 0.129], [t, top - 1.301, 0.129])
    }
  }
}

function pier(f, t, o, top, near) {
  const { style } = o.book
  const gray = style === 'corner',
    sash = style === 'sash'
  const width = gray ? 0.492 : sash ? 0.562 : 0.753
  const c = gray ? 0x69686a : sash ? 0x69614c : 0x88462e
  const high = gray || sash ? o.lintel : top - 0.403
  f.box(c, t, (high - 0.95) / 2, -0.084, width, high + 0.95, 0.453)
  f.box(gray ? 0x494849 : c, t, (o.lintel - 0.824) / 2, 0.151, width * 0.829, o.lintel + 0.774, 0.096)
  if (!near) return
  if (gray || sash) {
    f.box(c, t, 0.091, 0.151, width + 0.055, 1.48, 0.188)
    f.box(c, t, o.lintel - 0.267, 0.167, width + 0.208, 0.296, 0.237)
    for (const s of [-1, 1])
      for (const y of [0.847, 3.807]) f.box(0x3b3936, t + s * 0.144, y, 0.291, 0.051, 0.047, 0.046)
  } else {
    for (const y of [o.lintel, high - 0.398]) f.box(0xa57255, t, y, 0.088, width + 0.168, 0.16, 0.367)
  }
}

export function powells(batch, b, o, near) {
  const { x, z, a, base, w, book } = o
  const f = batch.frame(x, z, a, base)
  const top = b.h + b.base - base
  const rng = randomStream(o.id + o.side.charCodeAt(0))
  const corner = book.style === 'corner'
  // Two perpendicular rear panels stop where they meet. This keeps
  // the glass at the turn under the marquee clear on both streets.
  const offset = corner ? (o.side === 'S' ? -1 : 1) * 1.411 : 0
  const back = w - 2 * Math.abs(offset)
  f.box(0x31281f, offset, 1.715, -2.922, back, 5.196, 0.154)
  f.part('bounce', 0x765746, offset, 1.887, -2.833, back, 4.916, 0.013)
  lintels(f, o, top, near)
  for (const [i, bay] of book.items.entries()) {
    const { t, width, unit } = bay
    if (typeof unit === 'number') shopWindow(batch, f, o, bay, i, near, rng)
    else if (unit === 'blind') service(f, t, width, o.lintel, near)
    else vestibule(f, o, bay, near)
    if (i || unit !== 'foyer') pier(f, t - width / 2, o, top, near)
    upper(f, o, bay, i, top, near)
  }
  if (!corner || o.side !== 'S') pier(f, w / 2, o, top, near)
  if (corner && o.side === 'S') {
    f.box(ink, w / 2, 1.143, 0.021, 0.173, 3.158, 0.173)
    marquee(batch, near)
  }
  if (book.style === 'west') f.brand('powellsCouch', -4.6, 3.77, 0.219, 3.83, 0.573)
}
