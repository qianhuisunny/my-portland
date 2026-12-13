import { brandAtlas, lettering } from '../city/marks.js'
import { storefront } from '../city/storefront.js'
import { iron, glass, cream, half, wood } from '../city/kit.js'
import { building } from '../city/buildings.js'
import { edges } from '../city/blocks.js'
import { rise, shops, windows } from './district.js'

const signs = {
  Starbucks: ['STARBUCKS', '#174c39', '#fff5e8', 'bold', '', 'COFFEE'],
  Nordstrom: ['N O R D S T R O M', '#282826', '#fff9e5', 'roman'],
  'Apple Pioneer Place': ['Apple', null, '#fffef6', 'bold'],
  'Best Baguette': ['Best Baguette', '#813324', '#ffe7a2', 'script'],
  'Café Yumm!': ['Café Yumm!', '#f6be42', '#432c25', 'heavy'],
  'PSU Bike Hub': ['BIKE HUB', '#144f43', '#ffeb9a', 'bold', '', 'PORTLAND STATE'],
  'The Portland Wine Bar': ['PORTLAND', '#58283a', '#fff6dc', 'roman', '', 'W I N E   B A R'],
  'Il Terrazzo': ['Il Terrazzo', '#43312b', '#f7dec0', 'script'],
  'Little River Café': ['Little River', '#d9e6dd', '#283c39', 'roman', '', 'C A F É'],
  'Cha Cha Cha': ['CHA CHA CHA', '#8b3025', '#ffdc8a', 'slab'],
  'Daily Cafe': ['DAILY CAFE', '#30494c', '#ffecc1', 'slab'],
  'Blue Star Donuts': ['BLUE STAR', '#1c4c74', '#ffffff', 'heavy', '', 'D O N U T S'],
  'Frank Wine Bar': ['frank', '#552538', '#ffebd3', 'roman', '', 'WINE BAR'],
}
const design = (name) =>
  name.startsWith('Coco Donuts')
    ? ['COCO DONUTS', '#f1b8cd', '#442e3d', 'heavy']
    : (signs[name] ?? lettering(name))
export const makeAtlas = () =>
  brandAtlas(
    shops.map((s) => s.name),
    design,
  )

function sign(f, b, shop, near, high, trim) {
  const { name, t, w, kind } = shop
  const large = name === 'Nordstrom'
  const y = large ? 3.82 : kind === 'restaurant' || kind === 'wine' ? 3.73 : 3.32
  const [width, height] = f.brand(name, t, y, 0.23, Math.min(w - 0.2, large ? 15 : 6), large ? 1.32 : 0.69)
  f.box(trim, t, y, 0.1, width + 0.14, height + 0.1, 0.23)
  if (large) {
    f.box(0x736b61, t, 3.01, 1.06, w, 0.13, 2.28)
    for (let i = -4; i <= 4; i++) f.part('lit', 0xffdf9b, t + i * 3.23, 2.936, 1.13, 1.5, 0.03, 0.41)
    return
  }
  if (kind === 'restaurant' || kind === 'wine') {
    const cloth = kind === 'wine' ? 0x753548 : 0x2d584b
    const n = near ? Math.ceil(w / 0.42) : 1
    for (let i = 0; i < n; i++) {
      const x = t - w / 2 + ((i + 0.5) * w) / n
      const color = i % 2 ? 0xe1caa0 : cloth
      f.box(color, x, 2.92, 0.63, w / n, 0.072, 1.36, 0, 0.19)
      f.box(color, x, 2.715, 1.27, w / n, 0.19, 0.074)
    }
  } else if (near && w > 4) {
    const x = t - w / 2 + 0.18
    f.box(iron, x, 3.13, 0.71, 0.09, 0.1, 1.53)
    f.box(iron, x, 2.78, 0.83, 0.13, 0.6, 1.34)
    for (const side of [-1, 1]) f.brand(name, x + side * 0.072, 2.78, 0.83, 1.29, 0.55, -side * half)
  }
}

function showcase(f, shop, x, span, depth, j) {
  if (span < 1.21) return false
  if (shop.kind === 'wine') {
    for (let i = 0; i < 4; i++) {
      const y = 0.51 + i * 0.46,
        z = -depth + 0.31
      f.box(wood, x, y, z, span * 0.92, 0.067, 0.43)
      for (let k = -3; k <= 3; k++) {
        const t = x + span * k * 0.115,
          c = (k + i + j) % 3 ? 0x2b4939 : 0x602e32
        f.rod(c, t, y + 0.167, z, 0.115, 0.273)
        f.rod(c, t, y + 0.336, z, 0.05, 0.107)
        f.rod(cream, t, y + 0.148, z, 0.119, 0.096)
      }
    }
    f.rod(wood, x, 0.612, -0.73, 0.64, 0.92)
    f.rod(iron, x, 0.89, -0.73, 0.65, 0.062)
    f.rod(0x5a2a31, x, 1.21, -0.73, 0.124, 0.31)
    f.rod(0x5a2a31, x, 1.403, -0.73, 0.061, 0.13)
  } else if (shop.kind === 'bike' && span > 1.65) {
    const z = -0.91 - j * 0.123
    for (const s of [-1, 1]) {
      const t = x + s * 0.491
      for (let i = 0; i < 16; i++) {
        const pt = (i) => [
          t + Math.cos((i * Math.PI) / 8) * 0.324,
          0.793 + Math.sin((i * Math.PI) / 8) * 0.324,
          z,
        ]
        f.link(iron, 0.043, pt(i), pt(i + 1))
        f.link(0xa29d92, 0.009, [t, 0.793, z], pt(i))
      }
    }
    const pts = [
      [-0.491, 0.793],
      [-0.12, 1.251],
      [0.362, 1.227],
      [0.491, 0.793],
      [0.362, 1.227],
      [0.01, 0.775],
      [-0.491, 0.793],
      [0.01, 0.775],
      [-0.14, 1.37],
    ]
    for (let i = 1; i < pts.length; i++) {
      const at = ([t, y]) => [x + t, y, z + 0.04]
      f.link(j % 2 ? 0xbb4637 : 0xe9aa39, 0.051, at(pts[i - 1]), at(pts[i]))
    }
    f.box(iron, x - 0.14, 1.37, z, 0.26, 0.069, 0.11)
    f.box(wood, x, 0.39, z, 1.85, 0.09, 0.56)
  } else if (shop.name.includes('Donuts')) {
    const w = Math.min(span * 0.88, 2.1)
    f.box(wood, x, 0.59, -0.98, w, 0.88, 0.84)
    for (let k = 0; k < 3; k++) {
      const y = 1.06 + k * 0.278,
        z = -0.73 - k * 0.23
      f.box(cream, x, y, z, w, 0.043, 0.34)
      for (let i = -2; i <= 2; i++) {
        const t = x + i * w * 0.186
        f.rod(0xdb8741, t, y + 0.092, z, 0.22, 0.127)
        f.rod([0xf6bdb8, 0x74412e, 0xffe4bf][(i + k + 3) % 3], t, y + 0.149, z, 0.221, 0.049)
        f.rod(0x76462d, t, y + 0.176, z, 0.066, 0.009)
      }
    }
    f.part('pane', 0xffffff, x, 1.36, -0.535, w, 0.75, 1)
    f.part('lit', 0xffd9ad, x, 1.75, -0.58, w, 0.038, 0.16)
  } else return false
  return true
}

export const facade = { windows, storefront: (f, b, s, near) => storefront(f, b, s, near, sign, showcase) }

// Three glazed sides, freestanding rows of maple tables and a recessed video wall.
function pavilion(batch, b, near) {
  const s = shops.find((s) => s.building === b.id)
  const f = batch.frame(s.x, s.z, s.a, rise(s.x, s.z))
  const w = 55,
    d = 14.3
  f.box(0xb3aca3, 0, -0.26, -d / 2, w, 1.18, d)
  f.box(0xd8d5cb, 0, 6.12, -d / 2, w + 0.66, 0.62, d + 0.76)
  f.box(0x797974, 0, 6.42, -d / 2, w + 0.32, 0.111, d + 0.38)
  f.box(0xbdb4a0, 0, 3, -d + 0.12, w, 6, 0.36)
  f.box(iron, 0, 3.1, -d + 0.37, 12, 5, 0.1)
  f.part('lit', 0x8ebbbf, 0, 3.1, -d + 0.43, 11.8, 4.8, 0.021)
  for (let i = 0; i < 8; i++)
    f.part(
      'lit',
      i % 2 ? 0xd7cbd6 : 0x637aaa,
      0,
      3.12,
      -d + 0.46 + i * 0.015,
      9 - i * 0.81,
      4.3 - i * 0.44,
      0.021,
    )
  for (const side of [-1, 1]) {
    f.box(0xdad6cf, side * 26.33, 3, 0, 2.36, 5.9, 0.1)
    f.part('pane', 0xffffff, side * 27.5, 3.07, -d / 2, d, 5.67, 1, -side * half)
    for (let i = 0; i <= 5; i++) f.box(0xa7afb1, side * 27.51, 3, (-i * d) / 5, 0.067, 5.77, 0.068)
    for (let k = 0; k < 4; k++) f.box(wood, side * 16, 1.1 + k * 0.59, -d + 0.53, 16, 0.11, 0.48)
  }
  for (let i = -9; i <= 9; i++) {
    const t = (i * s.w) / 19
    f.part('pane', 0xffffff, t, 3.07, 0, s.w / 19, 5.61, 1)
    f.box(0xb6c8ca, t - s.w / 38, 3, 0, 0.034, 5.68, 0.174)
    if (i === 0) for (const side of [-1, 1]) f.rod(iron, side * 0.13, 1.364, 0.1, 0.044, 0.733)
  }
  f.brand(s.name, 0, 4.27, 0.07, 4.58, 1.15)
  for (const z of [-3.44, -8.41]) {
    f.part('lit', 0xfff5dd, 0, 5.787, z, 50, 0.091, 0.74)
    for (let j = -4; j <= 4; j++) {
      if (j === 0) continue
      const t = j * 5.27
      f.box(0xe1ae6b, t, 1.227, z, 3.41, 0.154, 1.43)
      for (const side of [-1, 1]) f.box(0xc09059, t + side * 1.48, 0.73, z, 0.14, 0.85, 1.38)
      if (near)
        for (let k = -2; k <= 2; k++) {
          const x = t + k * 0.593
          f.box(0xc7ccd2, x, 1.33, z, 0.42, 0.04, 0.29)
          f.box(iron, x, 1.492, z - 0.14, 0.41, 0.31, 0.03, 0, -0.14)
          f.part('lit', k % 2 ? 0x7b97bd : 0xedc08d, x, 1.495, z - 0.118, 0.38, 0.256, 0.012, 0, -0.14)
        }
    }
  }
  for (const t of [-24, -13, 13, 24]) {
    f.rod(0xc4bbae, t, 0.71, -6, 0.94, 0.74)
    f.rod(wood, t, 1.93, -6, 0.112, 2.22)
    f.part('crown', 0x517447, t, 3.29, -6, 2.35, 2.12, 2.16)
  }
}

// Repeated floor bands avoid thousands of individual distant window frames.
// Keep ground-floor bays level at their own threshold on the sloping streets.
export function drawBlock(batch, b, near) {
  if (b.id === 326788630) return pavilion(batch, b, near)
  if (b.custom) return
  if (!b.bays.size && b.levels <= 6) return building(batch, b, near, facade)
  edges(b, (x, z, a, w, i) => {
    if (w < 1) return
    const bays = windows(b, i)
    const f = batch.frame(x, z, a, b.base)
    const trim = b.id % 2 ? 0x5c6667 : 0xb1aaa2
    const levels = Math.max(1, b.levels)
    const h = b.h / levels
    f.box(trim, 0, b.h - 0.15, 0.102, w, 0.29, 0.28)
    for (let n = 0; n < levels; n++) {
      const bottom = n * h + 0.55
      if (bays && bottom < b.opening) continue
      const size = Math.min(h - 0.89, 3.05)
      if (size <= 0) continue
      f.pane(
        1 + (Math.abs(b.id + n) % 7),
        0,
        bottom + size / 2,
        0.07,
        w - 0.27,
        size,
        0,
        n === 0 ? 0xffe3ba : 0xbdd1d8,
      )
      if (near || n < 3) f.box(trim, 0, bottom, 0.091, w, 0.14, 0.22)
    }
    const divisions = Math.ceil(w / (near ? 3.52 : 6.8))
    for (let k = 0; k <= divisions; k++) {
      const y = bays ? b.opening : 0
      f.box(trim, (k * w) / divisions - w / 2, (b.h + y) / 2, 0.114, near ? 0.196 : 0.37, b.h - y, 0.246)
    }
    if (!bays) return
    for (const s of bays) {
      const level = rise(x + s.t * Math.cos(a), z + s.t * Math.sin(a))
      const g = batch.frame(x, z, a, level)
      const top = b.base + b.opening - level
      if (!s.name) {
        g.box(b.color, s.t, (top - 1.7) / 2, 0, s.w, top + 1.7, 0.16)
        const n = Math.floor(s.w / 3)
        for (let j = 0; j < n; j++)
          g.pane(5, ((j + 0.5 - n / 2) * s.w) / n + s.t, 1.68, 0.104, s.w / n - 0.36, 2.35)
        continue
      }
      g.box(b.color, s.t, (top + 3) / 2, 0, s.w, top - 3 + 0.05, 0.15)
      g.box(iron, s.t, -0.43, 0, s.w, 1.09, 0.13)
      facade.storefront(g, b, s, near)
    }
  })
}
