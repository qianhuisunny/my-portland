import { randomStream, half } from '../city/kit.js'

const iron = 0x27292c,
  cedar = 0xa46840,
  oak = 0xc1976c,
  brass = 0xb89c62,
  chalk = 0xf4efe3
const denim = [0x18253a, 0x20232b, 0x465573, 0x58717e, 0x213455]
const cloth = [0x55756c, 0xb7864c, 0x6f413d, 0xc4ae8d, 0x263540, 0x4b4a3e, 0x91492b]
function pendant(f, t, z, h, kind) {
  const c = kind === 'ice' ? 0x303034 : kind === 'denim' ? brass : iron
  f.rod(iron, t, (3.446 + h) / 2, z, 0.014, 3.46 - h)
  f.rod(c, t, h + 0.007, z, 0.084, 0.14)
  f.rod(c, t, h - 0.092, z, 0.319, 0.093)
  f.part('bulb', 0xffe5b6, t, h - 0.157, z, 0.234, 0.191, 0.234)
}

export function rack(f, t, z, w, kind, random) {
  const trousers = kind === 'denim'
  const palette = trousers ? denim : cloth
  const y = trousers ? 2.015 : 1.778
  const n = Math.max(3, Math.floor(w / 0.14))
  for (const s of [-1, 1]) {
    f.rod(brass, t + w * 0.47 * s, y * 0.5, z, 0.032, y)
    f.box(iron, t + w * 0.47 * s, 0.041, z, 0.105, 0.088, 0.547)
  }
  f.link(brass, 0.044, [t - w / 2, y, z], [t + w / 2, y, z])
  for (let j = 0; j < n; j++) {
    const x = t + w * ((j + 0.5) / n - 0.5) * 0.87,
      c = palette[Math.floor(random() * palette.length)]
    const h = (trousers ? 1.008 : 0.685) + random() * 0.192
    const b = 0.18 + random() * 0.147
    f.rod(iron, x, y - 0.074, z, 0.018, 0.16)
    f.box(cedar, x, y - 0.174, z, 0.043, 0.058, 0.357, b)
    if (trousers) {
      for (const side of [-1, 1])
        f.box(c, x, y - 0.151 - h / 2, z + side * 0.088, 0.071, h, 0.152, b, 0.036 * side)
    } else {
      f.box(c, x, y - 0.184 - h * 0.5, z, 0.101, h, 0.454, b)
      for (const s of [-1, 1]) f.box(c, x, y - 0.344, z + 0.257 * s, 0.087, 0.369, 0.159, b, -0.256 * s)
      f.box(0xebdfbe, x, y - 0.279, z + 0.26, 0.043, 0.085, 0.018, b)
    }
  }
}

function product(f, t, h, z, kind, color, random) {
  const candle = kind === 'candle'
  if (kind === 'shoes') {
    f.box(color, t, h + 0.091, z, 0.296, 0.141, 0.164, -0.248)
    f.box(chalk, t, h + 0.024, z, 0.306, 0.039, 0.179, -0.248)
    f.box(color, t - 0.079, h + 0.177, z, 0.113, 0.103, 0.145, -0.248)
    return
  }
  const r = candle ? 0.164 : 0.093 + random() * 0.018,
    y = candle ? 0.184 : 0.216 + random() * 0.104
  f.rod(color, t, h + y / 2, z, r, y)
  f.box(0xe5ddc8, t, h + y * 0.537, z + r * 0.512, r * 0.64, y * 0.573, 0.006)
  if (candle) f.rod(brass, t, h + y, z, r + 0.014, 0.04)
  else {
    f.rod(color, t, h + y + 0.047, z, r * 0.437, 0.096)
    f.rod(0xa07435, t, h + y + 0.095, z, r * 0.422, 0.036)
  }
}
export function shelves(f, t, z, w, kind, random, n = 4) {
  for (const s of [-1, 1]) f.box(cedar, t + (s * w) / 2, 1.183, z, 0.064, 2.37, 0.333)
  const colors =
    kind === 'candle'
      ? [0x594336, 0xcbbd9d, 0x7d452c, 0xa6a79a, 0x543227]
      : [0x4d5636, 0x8f4421, 0x58432e, 0x464542]
  const columns = Math.max(2, Math.floor(w / (kind === 'shoes' ? 0.448 : 0.202)))
  for (let i = 0; i < n; i++) {
    const h = 0.454 + (1.829 * i) / n
    f.box(oak, t, h - 0.025, z, w, 0.055, 0.396)
    const color = colors[Math.floor(random() * colors.length)]
    for (let j = 0; j < columns; j++) {
      const p = t + w * ((j + 0.5) / columns - 0.5) * 0.945
      product(f, p, h, z, kind, color, random)
    }
  }
}

export function cafeTable(f, t, z, c = cedar, seats = 2) {
  f.rod(iron, t, 0.043, z, 0.381, 0.066)
  f.rod(iron, t, 0.382, z, 0.069, 0.751)
  f.rod(c, t, 0.764, z, 0.856, 0.067)
  for (let j = 0; j < seats; j++) {
    const a = (j * Math.PI * 2) / seats,
      x = t + Math.cos(a) * 0.593,
      s = z + Math.sin(a) * 0.593
    f.rod(iron, x, 0.233, s, 0.064, 0.465)
    f.rod(oak, x, 0.46, s, 0.434, 0.081)
    f.box(c, x + Math.cos(a) * 0.203, 0.73, s + Math.sin(a) * 0.203, 0.42, 0.338, 0.042, a - half)
    f.rod(chalk, t + Math.cos(a) * 0.227, 0.812, z + Math.sin(a) * 0.227, 0.185, 0.028)
    f.rod(0xf5e7d5, t + Math.cos(a) * 0.227, 0.878, z + Math.sin(a) * 0.227, 0.09, 0.113)
  }
  f.rod(0x5d756b, t, 0.86, z, 0.083, 0.159)
  f.leaf(7, t, 1.036, z, 0.258, 0.267, 0.3, 0x527341)
}

export function lightbox(f, t, z, w, h, y, random) {
  const c = [0xbc493b, 0x337e89, 0x436471, 0x4e5048, 0xb57834, 0x763b45][Math.floor(random() * 6)]
  f.box(iron, t, y, z, w + 0.074, h + 0.096, 0.073)
  f.box(0xded4bd, t, y, z + 0.046, w, h, 0.024)
  f.box(c, t, y + 0.022, z + 0.068, w * 0.892, h * 0.824, 0.024)
  f.part('bulb', 0xffdf98, t - w * 0.139, y + h * 0.15, z + 0.086, w * 0.429, w * 0.429, 0.022)
  for (let i = -1; i < 2; i++)
    f.box(
      0x25282d,
      t + i * w * 0.197,
      y - h * 0.134,
      z + 0.096,
      w * 0.134,
      h * (0.387 + 0.223 * random()),
      0.021,
    )
  for (let i = 0; i < 3; i++) f.box(chalk, t, y - h * (0.24 + i * 0.05), z + 0.126, w * 0.696, 0.021, 0.016)
}
function shave(f, t, z, w, random) {
  f.box(0xe3dfd4, t, 0.51, z, w, 1, 0.711)
  f.box(0xfcf1dc, t, 1.019, z, w + 0.03, 0.089, 0.796)
  f.box(0x302f32, t - 0.529, 1.567, z, 0.456, 1.081, 0.397)
  f.rod(0xb6b4ad, t - 0.518, 1.752, z + 0.192, 0.369, 0.341)
  f.box(steel, t - 0.53, 1.115, z + 0.322, 0.435, 0.071, 0.344)
  f.rod(chalk, t - 0.49, 1.29, z + 0.328, 0.184, 0.167)
  f.part('bulb', 0xf3b797, t - 0.49, 1.392, z + 0.328, 0.192, 0.154, 0.192)
  for (let j = 0; j < 5; j++)
    product(
      f,
      t + j * 0.13,
      1.065,
      z,
      'bottle',
      [0x935335, 0x8e403f, 0xd59a4a, 0x7d8c44, 0xa37754][j],
      random,
    )
}

// Five large restaurant windows along the patio, each with its
// own lintel and frame.
function idForBays(shop, side) {
  if (shop.id === 'shake-shack' && side === 'E') return 5
}
const steel = 0x636765
export function cabinet(batch, o, near, options = {}) {
  const { x, z, a, w, base, shop } = o
  const f = batch.frame(x, z, a, base)
  const { kind } = shop,
    random = randomStream(Math.floor(x * 117 + z * 31))
  const {
    trim = iron,
    depth = 3.1,
    wall = 0xb29874,
    wood = cedar,
    light = 0xffdfad,
    door = true,
    sill = 0.264,
    arcade = false,
  } = options
  const n = idForBays(shop, o.side) ?? Math.max(2, Math.ceil(w / 2.133)),
    unit = w / n
  const entry = door ? (options.entry ?? Math.max(0, Math.floor(n * 0.37))) : -1
  const paneH = arcade ? 2.64 : 3.24
  const spacing = arcade ? 0.046 : 0.093
  f.box(wall, 0, 1.579, -depth, w, 4.112, 0.096)
  f.box(wood, 0, 0.009, -depth * 0.496, w, 0.126, depth + 0.077)
  f.box(0x463b34, 0, 3.477, -depth * 0.496, w, 0.185, depth)
  if (options.returnWalls !== false)
    for (const s of [-1, 1]) f.box(wall, s * (w / 2 - 0.023), 1.567, -depth / 2, 0.069, 4.311, depth)
  f.box(trim, 0, -0.42, 0.027, w, 0.852, 0.149)
  f.box(trim, 0, 3.512, 0.036, w, 0.133, 0.188)
  if (arcade) f.box(0xd8bf9b, 0, (paneH + 3.594) * 0.5, 0.044, w, 3.594 - paneH, 0.086)
  f.box(trim, 0, paneH, 0.024, w, 0.068, 0.128)
  for (let j = 0; j < n; j++) {
    const t = -w / 2 + (j + 0.5) * unit,
      entrance = j === entry
    const s = entrance ? -0.139 : 0.006
    const low = entrance ? 0.021 : sill
    f.box(trim, t - unit / 2, paneH * 0.5, 0.043, spacing, paneH, 0.121)
    f.part('pane', 0xfff6df, t, (low + paneH) / 2, s, unit - 0.033, paneH - low, 0.031)
    if (entrance) {
      f.box(trim, t, 0.036, -0.064, unit, 0.085, 0.408)
      for (const k of [-1, 1]) {
        f.box(trim, t + unit * 0.468 * k, 1.272, -0.066, 0.08, 2.576, 0.237)
        f.box(trim, t + 0.039 * k, 1.261, s, 0.052, 2.51, 0.068)
        f.rod(brass, t + 0.109 * k, 1.267, s + 0.089, 0.027, 0.871)
        f.box(trim, t + unit * 0.234 * k, 0.115, s, unit * 0.459, 0.162, 0.094)
      }
      f.box(trim, t, 2.501, s, unit, 0.078, 0.117)
    } else {
      f.box(trim, t, sill / 2, 0.021, unit, sill, 0.117)
      f.box(wood, t, sill, 0.072, unit, 0.076, 0.181)
      if (!arcade) f.box(trim, t, 2.643, 0.022, unit, 0.046, 0.067)
    }
    f.part('bounce', wall, t, 1.74, -depth + 0.063, unit - 0.02, 3.399, 0.012)
    if (!near) continue
    pendant(f, t, -1.288, 2.647 + (j % 2) * 0.123, kind)
    if (!entrance) f.part('lit', light, t, 3.296, -0.651, unit * 0.81, 0.021, 0.034)
    options.display(f, t, unit, j, random, entrance)
  }
  f.box(trim, w / 2, paneH * 0.5, 0.043, spacing, paneH, 0.121)
  return { f, entry: -w / 2 + (entry + 0.5) * unit }
}
