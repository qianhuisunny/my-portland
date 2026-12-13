import { half, iron, wood, cream, gold, randomStream } from '../city/kit.js'
import { windows, along, rise } from './district.js'

const covers = [0xa04435, 0xe3b052, 0x37645e, 0x93abb3, 0xc68053, 0xf0e2b7, 0x4e4350, 0xb44d36]
const light = 0xffcf83
const bays = (f) => Math.max(2, Math.floor(f.w / 3.02))
const door = (f) =>
  f.shop.id === 'powells'
    ? f.id === 681305114 && f.side === 'S'
      ? bays(f) - 2
      : f.id === 681305112 && f.side === 'N'
        ? bays(f) - 2
        : -1
    : f.side === 'W'
      ? 1
      : Math.floor(bays(f) / 2)

// Position the baked cases and the procedural books from the same bay measurements.
export function cases() {
  const list = []
  for (const f of windows.filter((f) => f.shop.kind === 'books')) {
    for (let j = 0; j < bays(f); j++)
      if (j !== door(f)) {
        const [x, z] = along(f.x, f.z, f.a, f.w * ((j + 0.5) / bays(f) - 0.5), -2.22)
        list.push([x, f.base + 0.13, z, f.a])
      }
  }
  return list
}

function books(f, t, rng) {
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
  f.box(wood, t, 0.604, -0.77, 2.2, 0.117, 0.78)
  for (const s of [-0.93, 0.93]) f.box(iron, t + s, 0.302, -0.77, 0.068, 0.59, 0.63)
  for (let k = 0; k < 5; k++) {
    const x = t + (k - 2) * 0.391,
      c = covers[Math.floor(rng() * covers.length)]
    f.box(c, x, 0.852, -0.67, 0.28, 0.397, 0.068, 0, -0.23)
    f.box(0xe5cf9a, x, 0.935, -0.646, 0.215, 0.053, 0.012, 0, -0.23)
    f.box(cream, x, 0.686, -0.46, 0.19, 0.078, 0.041, 0, -0.22)
  }
}

function dining(f, t, kind) {
  const diner = kind === 'diner'
  if (diner) f.box(0x97452d, t, 0.93, -1.65, 3.17, 0.14, 0.59)
  else {
    f.rod(wood, t, 0.789, -1.37, 1.15, 0.071)
    f.rod(iron, t, 0.4, -1.37, 0.14, 0.79)
    for (const s of [-1, 1]) {
      f.rod(cream, t + s * 0.317, 0.842, -1.37, 0.235, 0.025)
      f.rod(0xb6b0a3, t + s * 0.26, 0.927, -1.64, 0.091, 0.18)
    }
    if (kind === 'pizza') f.rod(0xd59149, t, 0.862, -1.31, 0.51, 0.035)
    if (kind === 'cafe') f.rod(0xe4ad70, t, 0.913, -1.37, 0.38, 0.16)
  }
  for (const s of [-1, 1]) {
    const x = t + s * (diner ? 0.58 : 0.877),
      z = diner ? -0.96 : -1.37
    f.rod(iron, x, 0.259, z, 0.102, 0.52)
    f.rod(0x884133, x, 0.54, z, 0.47, 0.09)
    if (!diner) f.box(0x844639, x + 0.2 * s, 0.8, z, 0.06, 0.53, 0.41)
    else f.rod(cream, x, 1.037, -1.5, 0.12, 0.127)
  }
  f.box(wood, t, 1.43, -2.66, 2.82, 0.081, 0.25)
  for (let j = 0; j < 10; j++)
    f.rod(j % 2 ? 0x496146 : 0x91432c, t + (j - 4.5) * 0.215, 1.615, -2.59, 0.092, 0.29)
}

function retail(f, t, kind, rng) {
  for (let k = 0; k < 3; k++) {
    const y = 0.56 + k * 0.621
    f.box(wood, t, y, -2.46, 2.64, 0.073, 0.5)
    for (let j = 0; j < 6; j++) {
      const c = covers[Math.floor(rng() * covers.length)]
      f.box(c, t + (j - 2.5) * 0.423, y + 0.198, -2.41, 0.327, 0.321, 0.273)
    }
  }
  for (const s of [-1, 1]) {
    const x = t + s * 0.59,
      y = 0.747 + s * 0.121
    f.box(0x986340, x, y / 2, -0.84, 0.81, y, 0.7)
    f.box(cream, x, y, -0.84, 0.89, 0.056, 0.78)
    if (kind === 'leather') {
      f.box(0x874427, x, y + 0.24, -0.84, 0.62, 0.42, 0.21)
      for (let k = 0; k < 7; k++) {
        const pt = (j) => [x + 0.16 * Math.cos(j * 0.449), y + 0.42 + 0.17 * Math.sin(j * 0.449), -0.83]
        f.link(0x71371d, 0.027, pt(k), pt(k + 1))
      }
    } else
      for (let j = -1; j < 2; j++) {
        f.rod(j ? 0xd8ad71 : 0x548470, x + j * 0.231, y + 0.139, -0.84, 0.155, 0.25)
        f.rod(cream, x + j * 0.231, y + 0.26, -0.84, 0.158, 0.032)
      }
  }
}

function special(f, t, kind) {
  if (kind === 'arcade') {
    for (const s of [-1, 1]) {
      const x = t + s * 0.57,
        c = s === 1 ? 0x4dc5b5 : 0xef7651
      f.box(0x282231, x, 0.881, -1.35, 0.91, 1.76, 0.81)
      f.part('lit', c, x, 1.293, -0.93, 0.69, 0.536, 0.033)
      f.box(iron, x, 0.947, -0.78, 0.929, 0.101, 0.392)
      f.rod(0xd1322a, x - 0.24, 1.047, -0.72, 0.066, 0.169)
      f.part('lit', c, x, 1.808, -1.296, 0.94, 0.172, 0.894)
    }
  } else {
    f.box(wood, t, 0.42, -1.33, 1.38, 0.81, 0.64)
    for (let j = -1; j < 2; j++) {
      f.box(0x582e22, t + j * 0.72, 1.73, -2.48, 0.65, 0.94, 0.09)
      f.box(0xf2daac, t + j * 0.72, 1.73, -2.42, 0.563, 0.87, 0.055)
      f.box(0xae4b31, t + j * 0.72, 1.84, -2.378, 0.38, 0.39, 0.032)
    }
    f.rod(0x83473f, t, 1.03, -1.33, 0.35, 0.4)
  }
}

export function storefront(batch, front, near) {
  const {
    x,
    z,
    a,
    w,
    base,
    shop: { id, kind },
    side,
  } = front
  const f = batch.frame(x, z, a, base)
  const trim =
    {
      republic: 0x94392e,
      golden: 0x273137,
      pizza: 0x826747,
      hello: 0x204d35,
      deschutes: 0xd2cbbb,
      fullers: 0x61352d,
      museum: 0x686852,
    }[id] ?? iron
  const n = bays(front),
    d = w / n,
    entrance = door(front),
    rng = randomStream(front.id)
  f.box(0x503c32, 0, 1.73, -2.9, w, 3.73, 0.12)
  f.box(0x916a4c, 0, 0, -1.431, w, 0.15, 2.96)
  f.box(0x34302d, 0, 3.44, -1.431, w, 0.19, 2.96)
  f.box(trim, 0, 3.483, 0.028, w, 0.17, 0.23)
  f.box(0x4a4239, 0, -0.383, 0.027, w, 0.813, 0.192)
  for (const s of [-1, 1]) f.box(0x704c38, s * (w / 2 - 0.05), 1.58, -1.41, 0.1, 3.83, 2.91)
  for (let j = 0; j < n; j++) {
    const t = d * (j + 0.5) - w / 2
    const entry = j === entrance
    const depth = entry ? -0.31 : 0.005
    f.part(
      'bounce',
      kind === 'books' ? 0xd1a982 : kind === 'arcade' ? 0x303541 : kind === 'gallery' ? 0x868873 : 0xb9906a,
      t,
      1.674,
      -2.832,
      d - 0.06,
      3.32,
      0.01,
    )
    f.part('pane', 0xffffff, t, 1.75, depth, d - 0.104, 3.31, 0.02)
    f.box(trim, t - d / 2, 1.72, 0.034, 0.113, 3.5, 0.169)
    f.box(trim, t, 2.773, depth + 0.04, d, 0.1, 0.123)
    if (entry) {
      for (const s of [-1, 1]) {
        f.box(trim, t + s * 0.06, 1.41, -0.271, 0.089, 2.774, 0.113)
        f.box(trim, t + s * d * 0.48, 1.41, -0.111, 0.12, 2.85, 0.48)
        f.rod(gold, t + s * 0.161, 1.17, -0.159, 0.04, 0.699)
        f.box(trim, t + s * d * 0.25, 0.178, -0.25, d * 0.47, 0.278, 0.091)
      }
      f.box(0x907e68, t, 0.051, -0.19, d, 0.09, 0.62)
      f.box(0x4d4133, t, 1.217, -2.677, d * 0.91, 2.58, 0.145)
      for (const s of [-1, 1]) {
        f.box(0x91633b, t + s * 0.66, 1.375, -2.504, 0.116, 2.731, 0.17)
        f.box(0x463835, t + s * 0.389, 1.077, -2.433, 0.414, 1.532, 0.154)
      }
      f.box(cream, t, 2.32, -0.177, 0.43, 0.24, 0.03)
      f.box(0x744d33, t, 0.534, -1.71, d * 0.76, 0.94, 0.488)
      f.box(wood, t, 1.013, -1.71, d * 0.82, 0.076, 0.529)
      if (near) {
        f.box(iron, t + 0.38, 1.177, -1.72, 0.455, 0.307, 0.075, 0, 0.18)
        f.box(0xead2a3, t + 0.38, 1.192, -1.675, 0.39, 0.231, 0.032, 0, 0.18)
        f.rod(0xa35c42, t - 0.61, 1.17, -1.77, 0.247, 0.26)
        for (let i = 0; i < 4; i++) f.leaf(7, t - 0.61, 1.43, -1.77, 0.67, 0.55, i * 0.9, 0x72874d)
      }
    } else {
      f.box(trim, t, 0.19, 0.03, d, 0.37, 0.14)
      f.box(0x999388, t, 0.353, 0.118, d, 0.074, 0.264)
      if (!near) continue
      if (kind === 'books') books(f, t, rng)
      else if (['diner', 'pizza', 'pub', 'cafe'].includes(kind)) dining(f, t, kind)
      else if (['goods', 'leather'].includes(kind)) retail(f, t, kind, rng)
      else special(f, t, kind)
    }
    if (near) {
      f.rod(iron, t, 3.075, -1.43, 0.025, 0.71)
      f.part('bulb', light, t, 2.679, -1.43, 0.389, 0.237, 0.389)
      f.rod(0x96542b, t, 2.802, -1.43, 0.421, 0.132)
      if (id === 'deschutes') {
        for (let k = 1; k < 6; k++) f.box(trim, t + d * (k / 6 - 0.5), 1.79, 0.054, 0.046, 3.16, 0.082)
        for (let k = 1; k < 6; k++) f.box(trim, t, k * 0.522, 0.056, d, 0.051, 0.079)
      }
    }
  }
  f.box(trim, w / 2, 1.72, 0.034, 0.12, 3.5, 0.171)
  const doorX = d * (entrance + 0.5) - w / 2
  if (id === 'powells') {
    if (front.id === 681305114) {
      // Align both ends with the outer corner of the L-shaped marquee.
      const t = side === 'S' ? 11.1 : -10.71
      // Light box returns on 10th. Content is permanent lettering, never a fake event schedule.
      f.box(0x392e28, t, 4.04, 1.2, 12.42, 2.61, 2.54)
      f.brand('marquee', t, 4.704, 2.48, 12.04, 1.34)
      f.brand('used', t, 3.788, 2.48, 12.04, 0.56)
      f.brand('books', t, 3.161, 2.48, 12.04, 0.71)
      for (let k = -10; k <= 10; k++) f.part('bulb', light, t + k * 0.556, 2.707, 2.21, 0.094, 0.095, 0.094)
    } else if (front.id === 681305112) f.brand('powells', 0, 3.94, 0.177, 8.5, 1.17)
  } else if (id === 'madehere') {
    f.box(iron, doorX, 4.44, 0.66, 0.11, 1.94, 1.18)
    for (const s of [-1, 1]) f.brand(id, doorX + s * 0.062, 4.44, 0.66, 1.14, 1.85, -s * half)
    f.brand(id, doorX, 1.71, -0.204, 0.52, 0.56)
  } else if (id === 'hello') {
    f.box(0xdcd7c9, doorX, 4.323, 0.12, 3.62, 1.62, 0.23)
    f.brand(id, doorX, 4.21, 0.249, 2.31, 1.236)
  } else if (id === 'fullers') {
    f.box(0x252326, 0, 3.16, 0.568, w, 0.171, 1.46, 0, 0.36)
    f.box(0x252326, 0, 2.76, 1.221, w, 0.379, 0.099)
  } else if (id === 'deschutes') {
    f.box(iron, 0, 4.38, 0.068, w, 0.467, 0.205)
    if (side === 'W') {
      f.box(iron, doorX, 4.66, 1, 0.19, 1.4, 1.89)
      for (const s of [-1, 1]) f.brand(id, doorX + s * 0.106, 4.66, 1, 1.86, 1.35, -s * half)
      f.brand('deschutes', doorX, 4.264, 0.21, 3.22, 1.24)
    }
  } else if (id === 'pizza') {
    const t = 1.3
    f.box(0x3a2b27, t, 3.991, 0.816, 0.153, 1.411, 1.379)
    for (const s of [-1, 1]) {
      f.brand('pizza', t + s * 0.082, 3.991, 0.816, 1.26, 1.287, -s * half)
      for (let i = 0; i < 9; i++)
        f.part('bulb', 0xffe1a7, t + s * 0.091, 3.339 + i * 0.165, 1.47, 0.045, 0.071, 0.053)
    }
  } else if (kind === 'cafe') {
    const color = id === 'golden' ? 0x882b29 : 0x3f4938
    f.box(color, 0, 3.404, 0.62, w + 0.119, 0.109, 1.46, 0, 0.312)
    f.box(color, 0, 3.013, 1.298, w + 0.111, 0.46, 0.11)
    f.brand(id, 0, 3.008, 1.358, w * 0.94, 0.413)
    for (const s of [-1, 1]) f.box(trim, s * (w * 0.5 - 0.24), 1.437, 0.128, 0.509, 2.91, 0.248)
  } else if (id === 'museum' || id === 'arcade' || id === 'armory') {
    if (id === 'armory') f.box(iron, 0, 3.02, 0.293, 5.22, 0.58, 0.208)
    f.brand(
      id === 'museum' ? 'gallery' : id,
      0,
      id === 'museum' ? 3.917 : id === 'armory' ? 3.02 : 2.821,
      id === 'armory' ? 0.409 : 0.158,
      id === 'museum' ? 6.8 : id === 'armory' ? 5.14 : 4.38,
      id === 'museum' ? 0.68 : id === 'armory' ? 0.53 : 0.37,
    )
  } else {
    f.brand(id, 0, 3.965, 0.184, Math.min(9, w * 0.9), 0.89)
  }
}

export function bookColumn(batch) {
  const f = batch.frame(-231.25, 19.75, 0, rise(-231.25, 19.75) + 0.195)
  for (let j = 0; j < 8; j++) {
    const a = Math.sin(j * 2.6) * 0.37
    f.box(0xb59c78, 0, 0.177 + j * 0.34, 0, 1.08, 0.333, 0.811, a)
    f.box(0xdacaaa, 0, 0.177 + j * 0.34, 0, 1.09, 0.241, 0.822, a)
    f.box(0x806d57, 0, 0.31 + j * 0.34, 0, 1.093, 0.017, 0.833, a)
  }
}
