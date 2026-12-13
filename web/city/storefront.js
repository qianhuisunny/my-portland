import { iron, wood, cream, half } from './kit.js'
import { lettering } from './marks.js'
import { lintel } from './shops.js'

const brass = 0xc68a45
const plaster = [0x895744, 0x425659, 0x416058, 0x8b6542, 0x68514a]
const colors = [0xb24b35, 0xc7974f, 0x628776, 0x345164, 0xddb878, 0x863c36, 0xa89f7d]
const frameColors = [iron, 0x393129, 0x162b2a, 0x392923, 0x203635]

function display(f, center, span, depth, high, kind, id, index, name, entry) {
  const { box, rod, part } = f
  const back = -depth + 0.13
  const t = center
  const shade = colors[id % 7]
  const food = /cafe|restaurant|fast_food|ice_cream|pub|bar|bakery|pastry|brewery/.test(kind)
  const clothing = /clothes|second_hand|tattoo|sewing/.test(kind)
  const salon = /hairdresser|beauty|dentist|optician|massage/.test(kind)
  // Volumes sit at three different depths behind the glass. The long horizontal
  // slats and shelves give the eye a fixed reference when walking past.
  if (span < 0.8) return
  const extent = Math.min(span * 0.84, 2.42)
  const near = -depth * 0.31
  const middle = -depth * 0.61
  const y = Math.min(2.31, high - 0.32) - 0.19 * (index % 2)
  const pendant = (x) => {
    rod(iron, x, (y + high) * 0.5, middle, 0.018, high - y)
    rod(brass, x, y, middle, 0.082, 0.14)
    part('bulb', 0xffcf82, x, y - 0.117, middle, 0.2, 0.25, 0.2)
    if (id % 3 !== 1) rod(id % 2 ? brass : iron, x, y - 0.075, middle, 0.373, 0.134)
  }
  if (food || index % 2 === 0) pendant(t)
  if (entry && span > 1.1) {
    // Preserve a clear aisle behind the door.
    for (const side of [-1, 1]) {
      box(wood, t + side * 0.451, 1.341, back, 0.061, 2.2, 0.041)
      box(0x302720, t + side * 0.22, 1.326, back, 0.414, 2.18, 0.044)
    }
    box(wood, t, 2.44, back, 0.96, 0.066, 0.057)
    return
  }
  if (
    (index === 0 || name === 'Kulfi' || (name === 'Clockwork Rose Tea Emporium' && index === 1)) &&
    span > 1.07 &&
    feature(f, name, t, back + 0.18, middle, span)
  )
    return
  if (food && index === 0 && span > 1.05) {
    const w = Math.min(extent, 1.48)
    box(wood, t, 1.74, back, w, 1.16, 0.081)
    box(0x192f2d, t, 1.74, back + 0.047, w - 0.08, 1.07, 0.04)
    f.sign(kind === 'cafe' ? 'COFFEE' : 'MENU', t, 2.076, back + 0.078, w * 0.68, 0.165, '#233634')
    for (let n = 0; n < 6; n++) {
      box(cream, t - w * 0.12, 1.89 - n * 0.103, back + 0.079, w * (0.23 + 0.07 * ((n + id) % 4)), 0.022, 0.018)
      box(brass, t + w * 0.28, 1.89 - n * 0.103, back + 0.079, w * 0.12, 0.024, 0.018)
    }
    box(0x724029, t, 0.58, middle, extent, 0.99, 0.43)
    box(0xe9b978, t, 1.105, middle, extent + 0.06, 0.078, 0.51)
    for (let k = -2; k <= 2; k++) {
      const x = t + extent * k * 0.164
      rod(k % 2 ? cream : brass, x, 1.243, middle, 0.126, 0.188)
      rod(iron, x, 1.343, middle, 0.132, 0.022)
    }
    if (kind === 'cafe') {
      box(iron, t, 0.74, near, 0.73, 0.88, 0.4)
      box(0x9ba699, t, 1.26, near, 0.73, 0.24, 0.4)
      rod(cream, t, 1.46, near, 0.114, 0.167)
    }
  } else if (food && kind !== 'bakery' && kind !== 'pastry') {
    box(shade, t, 0.57, back + 0.16, extent, 1.04, 0.24)
    box(shade, t, 0.43, back + 0.36, extent, 0.23, 0.49)
    rod(iron, t, 0.484, middle, 0.087, 0.76)
    rod(wood, t, 0.839, middle, Math.min(0.95, span * 0.6), 0.083)
    rod(cream, t - 0.15, 0.91, middle, 0.256, 0.035)
    if (name === 'Happy Lamb Hot Pot' || name === 'Nak Won') {
      rod(iron, t, 0.996, middle, 0.399, 0.202)
      rod(0xb93d1a, t, 1.102, middle, 0.364, 0.021)
      for (let j = 0; j < 4; j++)
        part(
          'crown',
          j % 2 ? 0xe4ca58 : 0x839637,
          t + 0.102 * Math.cos(j * 1.56),
          1.113,
          middle + 0.1 * Math.sin(j * 1.56),
          0.104,
          0.067,
          0.1,
        )
    }
    rod(cream, t + 0.17, 0.979, middle, 0.112, 0.19)
    rod(0x49291e, t + 0.17, 1.076, middle, 0.095, 0.005)
    for (const side of extent > 1.5 ? [-1, 1] : [1]) {
      const x = t + side * extent * 0.208
      box(wood, x, 0.51, near, 0.44, 0.084, 0.423)
      for (const sign of [-1, 1]) {
        box(iron, x + sign * 0.175, 0.57, near + 0.174, 0.037, 0.98, 0.045)
        box(iron, x + sign * 0.175, 0.29, near - 0.17, 0.037, 0.45, 0.037)
      }
      for (let k = 0; k < 2; k++) box(wood, x, 0.88 + k * 0.13, near + 0.17, 0.436, 0.096, 0.052)
    }
  } else if (kind === 'pet' && index % 3 === 1) {
    // Cat tree with a cubby and a pair of elevated perches.
    box(wood, t, 0.36, middle, 1.07, 0.2, 0.85)
    for (const side of [-1, 1]) {
      const x = t + side * 0.295
      const h = side === 1 ? 1.1 : 1.64
      rod(cream, x, 0.42 + h * 0.5, middle, 0.178, h)
      rod(0xb67e49, x, 0.42 + h, middle, 0.605, 0.147)
    }
    box(0xc29463, t, 0.767, middle, 0.838, 0.612, 0.59)
    part('tire', 0x35291f, t, 0.771, middle + 0.292, 0.389, 0.389, 0.024)
    for (let n = 0; n < 3; n++) rod(colors[(id + n) % 7], t + (n - 1) * 0.381, 0.267, near, 0.317, 0.173)
  } else if (clothing) {
    const rack = Math.min(extent, 1.89)
    box(brass, t, 1.98, middle, rack, 0.039, 0.044)
    for (const side of [-1, 1]) rod(iron, t + side * rack * 0.48, 1.08, middle, 0.039, 1.85)
    for (let j = -3; j <= 3; j++) {
      const x = t + j * rack * 0.114
      rod(brass, x, 1.854, middle, 0.024, 0.23)
      const c = colors[(id + index + 7 + j) % 7]
      box(c, x, 1.26, middle, 0.131, 0.82 + 0.118 * Math.sin(j), 0.429, 0.28)
      part('crown', c, x, 1.659, middle, 0.174, 0.25, 0.66, 0.28)
    }
    box(wood, t, 0.48, near, extent, 0.16, 0.4)
    for (let n = 0; n < 3; n++) box(colors[(id + n) % 7], t, 0.615 + 0.108 * n, near, 0.46, 0.1, 0.313)
  } else if (salon) {
    const w = Math.min(extent, 0.94)
    box(brass, t, 1.69, back, w, 1.328, 0.11)
    box(0x62757b, t, 1.69, back + 0.08, w - 0.11, 1.196, 0.061)
    box(wood, t, 0.94, back + 0.18, extent, 0.113, 0.48)
    rod(iron, t, 0.425, middle, 0.134, 0.7)
    box(shade, t, 0.734, middle, 0.64, 0.136, 0.62)
    box(shade, t, 1.027, middle + 0.302, 0.64, 0.619, 0.136)
  } else {
    const bread = kind === 'bakery' || kind === 'pastry'
    for (let j = 0; j < 4; j++) {
      const y = 0.59 + j * 0.427
      box(wood, t, y, back + 0.1, extent, 0.056, 0.42)
      for (let k = 0; k < 6; k++) {
        const x = t + extent * (k - 2.5) * 0.148
        const height = 0.153 + (0.136 * ((j * 7 + k * 13 + id) % 11)) / 10
        const color = colors[(j * 3 + k + id + index * 3) % 7]
        if (bread) part('crown', 0xd99c50, x, y + 0.12, back + 0.196, 0.32, 0.188, 0.21)
        else box(color, x, y + 0.037 + height / 2, back + 0.14, extent * 0.119, height, 0.227)
      }
    }
    box(shade, t, 0.585, near, extent * 0.82, 0.825, 0.366)
    box(wood, t, 1.02, near, extent * 0.897, 0.07, 0.445)
    for (let j = 0; j < 4; j++) {
      const x = t + (j - 1.5) * extent * 0.187
      if (bread) part('crown', 0xe6ae5a, x, 1.159, near, 0.27, 0.21, 0.201)
      else rod(colors[(j + id) % 7], x, 1.18, near, 0.134, 0.251)
    }
  }
  if (index % 2 && span > 1.7) {
    const x = t - span * 0.36
    rod(0xad6545, x, 0.59, -0.25, 0.287, 0.38)
    for (let j = -2; j <= 2; j++) {
      const tip = x + j * 0.099
      const top = 0.99 + 0.42 * Math.cos(j * 0.67)
      f.link(0x506c32, 0.024, [x, 0.69, -0.25], [tip, top, -0.25])
      part('crown', j % 2 ? 0x406137 : 0x7a944b, tip, top, -0.243, 0.247, 0.437, 0.215, 0.2, j * 0.26)
    }
  }
}

function canopy(f, b, shop, y, trim, near) {
  const { t, w, name, id } = shop
  const stripe = /Clockwork|Bootleggers|Bakery|Family Cafe/.test(name)
  const color = stripe ? 0x25272a : colors[id % 7]
  if (!b.mall && (stripe || (!/Nak Won|Lionheart|Kulfi/.test(name) && w > 5 && id % 4 === 1))) {
    const n = stripe && near ? Math.ceil(w / 0.33) : 1
    for (let i = 0; i < n; i++) {
      const x = t - w / 2 + ((i + 0.5) * w) / n,
        c = i % 2 ? cream : color
      f.box(c, x, y - 0.06, 0.614, w / n, 0.082, 1.36, 0, 0.249)
      f.box(c, x, y - 0.319, 1.24, w / n, 0.22, 0.064)
    }
  }
  if (!near || b.mall || w < 3 || b.kind === 'food_truck') return
  // A double-sided perpendicular blade reads in the direction of travel.
  const x = t - w / 2 + 0.306
  const h = 2.64
  f.box(trim, x, h + 0.46, 0.724, 0.089, 0.075, 1.53)
  f.link(trim, 0.042, [x, h + 0.851, 0.072], [x, h + 0.473, 0.94])
  for (const s of [0.384, 1.19]) f.rod(brass, x, h + 0.316, s, 0.021, 0.27)
  const plate = name.includes('Lionheart') ? cream : trim
  f.box(plate, x, h, 0.787, 0.105, 0.448, 1.258)
  for (const k of [-1, 1]) f.brand(name, x + k * 0.058, h, 0.787, 1.217, 0.425, -k * half)
}

export function storefront(f, b, shop, near, signage, showcase) {
  const { box, part, rod } = f
  const { name, t, w, kind } = shop
  const id = shop.id ?? Math.abs(b.id)
  const high = lintel(b)
  const trim = frameColors[id % 5]
  const frame = name === 'Petco' ? 0x375777 : name === 'Lionheart Coffee Company' ? 0x171e20 : trim
  const named = !!name
  const d = named ? Math.min(2.86, w * 0.515, Math.sqrt(b.area) * 0.26) : Math.min(w * 0.33, 1.18)
  const back =
    name === 'Lionheart Coffee Company'
      ? 0x67391b
      : name === 'Clockwork Rose Tea Emporium'
        ? 0x401713
        : plaster[id % 5]
  const left = t - w / 2
  const count = Math.max(1, Math.floor(w / (named ? 2.45 : 3.33)))
  const span = w / count
  // Opaque returns converge inside each original footprint. Limit edge
  // depth to avoid overlapping rooms on chamfered and concave corners.
  const splay = Math.min(d * 0.39, w * 0.145, 1.01)
  const length = Math.hypot(splay, d)
  box(back, t, high / 2, -d, w - 2 * splay + 0.08, high + 0.05, 0.1)
  for (const side of [-1, 1]) {
    const edge = t + (side * (w - splay)) / 2
    box(back, edge, high / 2, -d / 2, length + 0.09, high + 0.05, 0.087, side * Math.atan2(d, splay))
    box(b.color, t + side * (w / 2 - 0.088), high / 2 - 0.14, 0, 0.19, high + 0.32, 0.34)
  }
  box(0x684231, t, 0.084, -d / 2, w - 0.24, 0.188, d)
  box(0x4f3a2b, t, high - 0.036, -d / 2, w - 0.24, 0.104, d)
  box(frame, t, high - 0.085, 0.049, w, 0.173, 0.15)
  box(0x433d39, t, -0.078, 0, w, 0.49, 0.146)
  const door = named && !shop.returnWindow ? Math.floor((count - 1) * (0.29 + 0.21 * (id % 3))) : -1
  const sill = b.mall ? 0.23 : 0.415
  for (let j = 0; j < count; j++) {
    const x = left + span * (j + 0.5)
    const entry = j === door
    const bottom = entry ? 0.176 : sill
    box(frame, x, bottom / 2, 0.034, span, bottom, 0.142)
    if (j) box(frame, x - span / 2, high / 2, 0.034, 0.104, high, 0.171)
    box(frame, x, high - 0.544, 0.024, span, 0.067, 0.149)
    if (near) {
      part('pane', 0xffffff, x, (high + bottom) / 2, 0.011, span - 0.03, high - bottom, 1)
      box(0xa49378, x, bottom, 0.094, span, 0.069, 0.249)
      if (entry) {
        const size = Math.min(1.42, span - 0.37)
        box(frame, x, high - 0.561, 0.11, size, 0.115, 0.095)
        for (const side of [-1, 1]) {
          box(frame, x + (side * size) / 2, (high - 0.55) / 2, 0.076, 0.08, high - 0.55, 0.129)
          box(brass, x + side * 0.123, 1.262, 0.179, 0.036, 0.525, 0.082)
        }
        box(frame, x, 1.33, 0.041, 0.051, 2.35, 0.096)
        if (!signage && high > 2.8) {
          box(iron, x, 2.09, -0.11, 0.682, 0.25, 0.061)
          f.sign('OPEN', x, 2.09, -0.072, 0.633, 0.222, '#332825', '#ffb07e')
        }
      } else {
        box(frame, x, 1.4, 0.012, 0.045, high - 0.18, 0.061)
        if (!signage && named && j === 0 && !shop.returnWindow && w < 18 && name !== 'Lionheart Coffee Company')
          f.brand(name, x, 1.63, 0.053, Math.min(span * 0.61, 1.71), 0.297)
      }
    }
    if (named && near) {
      // Keep furniture inside the angled returns of the end bays.
      const insetL = j === 0 ? splay : 0,
        insetR = j === count - 1 ? splay : 0
      const width = span - insetL - insetR
      if (width > 0.4)
        part('bounce', back, x + (insetL - insetR) / 2, high / 2, -d + 0.059, width + 0.001, high, 1)
      if ((!entry || count === 1) && showcase?.(f, shop, x + (insetL - insetR) * 0.5, width, d, j)) continue
      display(
        f,
        x + (insetL - insetR) * 0.5,
        span - insetL - insetR,
        d,
        high,
        kind,
        id,
        j,
        name,
        entry && count > 1,
      )
    } else {
      box(0x2d3939, x, high * 0.48, -d * 0.42, span * 0.941, high * 0.88, 0.072)
      if (near) {
        box(0x685b4d, x, high - 0.63, -0.27, span - 0.18, 0.833, 0.112)
        box(wood, x, 0.591, -0.215, span - 0.29, 0.781, 0.283)
      }
    }
  }
  if (!named) return
  if (shop.returnWindow) {
    f.box(iron, t, 3.399, 0.606, 0.073, 0.102, 1.347)
    f.box(cream, t, 2.94, 0.802, 0.124, 0.719, 1.483)
    f.link(iron, 0.057, [t, 3.403, 0.122], [t, 3.79, 0.024])
    for (const side of [-1, 1]) f.brand(name, t + side * 0.067, 2.94, 0.802, 1.423, 0.618, -side * half)
    return
  }
  if (signage) return signage(f, b, shop, near, high, trim)
  const mall = b.mall
  const space = Math.max(0.4, b.h - high - 0.26)
  const y = high + Math.min(space * 0.5, mall ? 1.64 : 0.694)
  const [label, bg] = lettering(name)
  const maxH = Math.min(name === 'Petco' ? 2.35 : mall ? 1.67 : 1, space * 0.91)
  const maxW = Math.min(w - 0.22, mall ? 18 : Math.max(4, label.length * 0.552))
  const [width, height] = f.brand(name, t, y, 0.24, maxW, maxH)
  if (bg) {
    box(trim, t, y, 0.116, width + 0.148, height + 0.104, 0.214)
    if (near)
      for (const side of [-1, 1])
        box(brass, t, y + side * (height / 2 + 0.019), 0.222, width + 0.103, 0.024, 0.024)
  }
  canopy(f, b, shop, high, trim, near)
  if (name === 'Happy Lamb Hot Pot') {
    for (const side of [-1, 1]) {
      // Walnut slatted screen and sage green lower glazing.
      box(0x5c807b, t + side * 4.53, 0.494, 0.133, 5.95, 0.54, 0.061)
      if (near)
        for (let i = 0; i < 10; i++)
          box(0x754226, t + side * (5.224 + i * 0.212), 1.763, 0.202, 0.056, 2.625, 0.083)
    }
    box(0x355556, t, 3.411, 1.15, w, 0.19, 2.48, 0, 0.077)
    for (let j = 0; j < w; j += 0.24) box(0x486666, left + j, 3.521, 1.15, 0.047, 0.075, 2.48, 0, 0.077)
    for (const side of [-1, 1])
      for (const p of [1.95, 4.35, 6.45]) {
        const x = t + side * p
        rod(iron, x, 3.015, 1.26, 0.028, 0.54)
        part('bulb', 0xe74e26, x, 2.67, 1.26, 0.54, 0.72, 0.54)
        for (const h of [2.39, 2.94]) rod(0xe4a33f, x, h, 1.26, 0.28, 0.072)
        rod(0xa72018, x, 2.24, 1.26, 0.065, 0.24)
      }
  }
  if (name === 'Petco') {
    for (const side of [-1, 1])
      box(0x215882, t + side * (w / 4 + 2.1), 0.572, 0.129, w * 0.5 - 4.45, 0.814, 0.064)
    for (const side of [-1, 1]) {
      const x = t + side * 6.5
      box(0x1e4667, x, 1.109, 0.177, 1.78, 1.825, 0.09)
      f.sign(side < 0 ? 'GROOMING' : 'PET CARE', x, 0.736, 0.257, 1.609, 0.25, '#174876', '#ffffff')
      part('crown', cream, x, 1.294, 0.265, 0.54, 0.428, 0.047)
      for (let k = 0; k < 4; k++)
        part(
          'crown',
          cream,
          x + (k - 1.5) * 0.205,
          1.65 - 0.095 * Math.abs(1.5 - k),
          0.264,
          0.159,
          0.201,
          0.045,
        )
    }
  }
}

// A few local, walk-up details distinguish otherwise similar restaurant bays.
function feature(f, name, t, z, at, span) {
  const { rod, box, part, link } = f
  if (name === 'Clockwork Rose Tea Emporium') {
    // Brass escapement, hands, pendulum and tiered afternoon tea.
    part('tire', brass, t, 1.77, z, 0.969, 0.969, 0.119)
    part('tire', cream, t, 1.77, z + 0.065, 0.86, 0.86, 0.033)
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6
      part(
        'tire',
        0x5a301b,
        t + 0.367 * Math.cos(a),
        1.77 + 0.367 * Math.sin(a),
        z + 0.095,
        0.045,
        0.045,
        0.017,
      )
    }
    link(iron, 0.033, [t, 1.77, z + 0.107], [t - 0.179, 1.926, z + 0.107])
    link(iron, 0.029, [t, 1.77, z + 0.121], [t + 0.281, 1.844, z + 0.121])
    rod(brass, t, 1.102, z, 0.046, 0.468)
    part('tire', brass, t, 0.867, z, 0.178, 0.178, 0.074)
    box(0x72312a, t, 0.519, at, span * 0.72, 0.736, 0.61)
    rod(brass, t, 1.296, at, 0.036, 0.818)
    for (let level = 0; level < 3; level++) {
      const r = 0.257 - level * 0.045
      const y = 0.97 + level * 0.217
      rod(cream, t, y, at, r * 2, 0.038)
      for (let i = 0; i < 5; i++) {
        const a = i * 1.2566
        part(
          'crown',
          i % 2 ? 0xe5ad71 : 0x9f3434,
          t + Math.cos(a) * r * 0.69,
          y + 0.058,
          at + Math.sin(a) * r * 0.69,
          0.107,
          0.107,
          0.106,
        )
      }
    }
    return true
  }
  if (name === 'Lionheart Coffee Company') {
    // Espresso bar, bean hopper, cups and two portafilters.
    const width = Math.min(span * 0.9, 1.69)
    box(wood, t, 0.524, at, width, 0.922, 0.61)
    box(0xf1d2a0, t, 1.007, at, width + 0.054, 0.084, 0.68)
    box(0x234645, t, 1.322, at - 0.116, 0.79, 0.518, 0.243)
    box(0xaaaba1, t, 1.536, at, 0.855, 0.159, 0.395)
    box(iron, t, 1.082, at, 0.88, 0.061, 0.45)
    for (const side of [-1, 1]) {
      rod(iron, t + side * 0.188, 1.425, at + 0.092, 0.125, 0.117)
      box(iron, t + side * 0.295, 1.401, at + 0.107, 0.235, 0.036, 0.043)
      rod(cream, t + side * 0.188, 1.17, at + 0.096, 0.108, 0.111)
    }
    for (let i = -2; i < 3; i++) rod(cream, t + i * 0.126, 1.679, at, 0.095, 0.116)
    rod(iron, t + 0.589, 1.278, at, 0.19, 0.449)
    rod(0x63321e, t + 0.589, 1.611, at, 0.236, 0.235)
    rod(iron, t + 0.589, 1.741, at, 0.25, 0.032)
    for (let i = 0; i < 2; i++) {
      const y = 1.59 + i * 0.426
      box(wood, t, y, z, span * 0.84, 0.056, 0.315)
      for (let j = -2; j < 3; j++) box(j % 2 ? cream : 0xba7845, t + j * 0.229, y + 0.16, z, 0.185, 0.28, 0.153)
    }
    return true
  }
  if (name === 'Kulfi') {
    box(0x985049, t, 0.56, at, span * 0.86, 0.883, 0.56)
    box(cream, t, 0.95, at, span * 0.88, 0.114, 0.59)
    for (let i = -2; i < 3; i++) {
      const x = t + span * 0.142 * i
      rod(wood, x, 1.19, at, 0.035, 0.381)
      box([0xe4ba58, 0xe16670, 0xc4693a, 0xf2dca9, 0x87b585][i + 2], x, 1.46, at, 0.208, 0.328, 0.09)
      part('tire', cream, x, 1.621, at, 0.193, 0.146, 0.087)
    }
    return true
  }
  return false
}
