import { half } from '../city/kit.js'
import { cabinet, rack } from './cabinet.js'
import { displayFor } from './merchandise.js'
import { along, rise } from './district.js'

const iron = 0x242728,
  metal = 0x444944,
  canvas = 0x202225,
  sand = 0xc1b79d
const brass = 0xb4965e,
  stone = 0x62645d,
  oak = 0x985b37
const silks = [0xac6254, 0x656b53, 0xe0cdb7, 0xc8a092, 0x333f43, 0x784238]

function poster(f, id, t, s, width, h, y) {
  f.box(iron, t, y, s, width + 0.052, h + 0.058, 0.086)
  f.part('lit', 0xfff0d9, t, y, s + 0.049, width, h, 0.015)
  f.brand(id, t, y, s + 0.062, width - 0.018, h - 0.023)
}

function dress(f, t, s, color, sports, pose) {
  const skin = 0xdecdb5,
    h = 0.242
  f.rod(0xa5a099, t, h + 0.02, s, 0.476, 0.046)
  for (const side of [-1, 1]) {
    const dx = side * 0.101
    const x = t + dx * (1 + 0.17 * pose)
    const toe = s + side * 0.113 * pose
    f.link(sports ? 0x433c4a : skin, 0.117, [x, h + 0.427, toe], [x, h + 0.076, toe])
    f.link(sports ? 0x413941 : skin, 0.145, [t + dx, h + 0.853, s], [x, h + 0.439, toe])
    f.box(sports ? 0xf5e7dd : 0x9e774f, x, h + 0.092, toe + 0.041, 0.129, 0.108, 0.255, -side * 0.163)
    f.part('crown', color, t + side * 0.194, h + 1.321, s, 0.181, 0.194, 0.197)
    const elbow = t + side * (0.292 + side * pose * 0.053)
    f.link(color, 0.12, [t + side * 0.206, h + 1.342, s], [elbow, h + 1.067, s])
    f.link(skin, 0.083, [elbow, h + 1.07, s], [t + side * 0.291, h + 0.849, s + 0.115])
    f.part('crown', skin, t + side * 0.291, h + 0.805, s + 0.112, 0.079, 0.119, 0.079)
  }
  f.rod(skin, t, h + 1.428, s, 0.113, 0.218)
  f.part('crown', skin, t, h + 1.617, s, 0.219, 0.263, 0.206)
  f.part('rod', color, t, h + 1.223, s, 0.398, 0.339, 0.256)
  f.part('rod', color, t, h + 1.022, s, 0.322, 0.157, 0.236)
  if (sports) {
    f.part('rod', skin, t, h + 0.967, s, 0.302, 0.102, 0.216)
    f.part('rod', 0x373342, t, h + 0.897, s, 0.331, 0.185, 0.263)
  } else {
    f.part('rod', 0x765139, t, h + 0.996, s, 0.33, 0.048, 0.249)
    for (let j = 0; j < 7; j++)
      f.part('rod', color, t, h + 0.95 - 0.076 * j, s, 0.351 + j * 0.052, 0.091, 0.271 + j * 0.026)
    for (let j = -2; j <= 2; j++)
      f.link(sand, 0.012, [t + j * 0.051, h + 0.975, s + 0.11], [t + j * 0.11, h + 0.446, s + 0.177])
  }
}
// Brass clothing rails with wooden hangers, long skirts and short sleeves.
// Keep these behind the first row of mannequins, on the angled Couch wall.
function wardrobe(f, t, w, i, rng) {
  const z = -2.414,
    y = 1.983
  f.link(brass, 0.036, [t - w / 2, y, z], [t + w / 2, y, z])
  for (const dir of [-1, 1]) {
    const x = t + dir * (w * 0.5 - 0.027)
    f.rod(brass, x, y / 2, z, 0.031, y)
    f.box(brass, x, 0.102, z, 0.085, 0.052, 0.538)
  }
  const colours = [0xa7503e, 0xe4c9ae, 0x4d6256, 0x633a35, 0xe1dfc6, 0x3e4446, 0x806443]
  for (let j = 0; j < 7; j++) {
    const x = t + w * ((j + 0.47) / 7 - 0.5) * 0.907
    const cloth = colours[(i * 2 + Math.floor((j + 1) / 2)) % colours.length]
    const angle = -0.2 - rng() * 0.182
    const hem = 0.39 + 0.33 * rng() + (i % 2 === 0 ? 0.224 : 0)
    f.rod(brass, x, y - 0.057, z, 0.013, 0.141)
    for (const dir of [-1, 1]) {
      const edge = [x - Math.sin(angle) * dir * 0.208, y - 0.226, z + dir * 0.208 * Math.cos(angle)]
      f.link(0xb88a5d, 0.032, [x, y - 0.112, z], edge)
      f.link(cloth, 0.084, [x, y - 0.18, z + dir * 0.113], edge)
      f.link(cloth, 0.093, edge, [edge[0] + dir * 0.037, y - 0.522, edge[2] + dir * 0.066])
    }
    f.part('rod', cloth, x, 1.565, z, 0.116, 0.409, 0.397, angle)
    f.part('rod', cloth, x, 1.313, z, 0.107, 0.158, 0.316, angle)
    for (let k = 0; k < 4; k++) {
      const band = (1.26 - hem) * 0.25
      f.part(
        'rod',
        cloth,
        x,
        1.26 - band * (k + 0.5),
        z,
        0.108 + k * 0.009,
        band + 0.018,
        0.373 + k * 0.058,
        angle,
      )
    }
    if (j % 3 === 0) f.box(0xe4d8b8, x + 0.093, 1.563, z + 0.227, 0.049, 0.082, 0.022, angle)
  }
  // A back panel and low shelf sit just behind the dresses.
  f.box(0xbfa787, t, 0.119, z, w, 0.165, 0.814)
  f.box(0xdbc6aa, t, 0.238, z, w, 0.072, 0.817)
  f.box(0x997051, t, 1.213, z - 0.434, w - 0.053, 2.226, 0.078)
  f.part('pane', 0xaec4c8, t, 1.242, z - 0.374, w - 0.156, 2.081, 0.03)
}

function fashion(id) {
  const sport = id === 'athleta'
  return (f, t, w, i, rng, door) => {
    const color = sport ? [0xca7060, 0x75779b, 0xdbcabe][i % 3] : silks[(2 * i + 1) % silks.length]
    if (!door && i === 0) {
      poster(f, sport ? 'athlete' : 'silk', t, -1.011, 1.329, 2.204, 1.65)
      for (const dx of [-0.52, 0.52]) f.rod(iron, t + dx, 3.035, -1.015, 0.014, 0.618)
    } else {
      if (sport) rack(f, t, -2.428, w * 0.831, 'clothes', rng)
      else wardrobe(f, t, w * 0.854, i, rng)
      if (!door) {
        f.box(0xd5c7ae, t, 0.139, -0.881, w - 0.137, 0.231, 1.163)
        dress(f, t - 0.18, -0.944, color, sport, i % 2 ? -1 : 1)
        if (i % 2 === 0) {
          f.box(0xaf946e, t + 0.443, 0.356, -0.823, 0.569, 0.321, 0.471)
          for (let k = 0; k < 5; k++)
            f.box(silks[(i + k) % 6], t + 0.443, 0.549 + k * 0.043, -0.823, 0.461, 0.042, 0.37, 0.045 * k)
        }
      }
    }
    f.box(0x8a745b, t, 2.437, -2.637, w - 0.057, 0.084, 0.573)
    f.part('lit', 0xffe6bb, t, 2.378, -2.357, w - 0.081, 0.023, 0.04)
    for (let k = -1; k <= 1; k++)
      f.box(k % 2 ? 0xa27556 : 0xbd9c72, t + k * 0.443, 2.634, -2.645, 0.394, 0.305, 0.377)
  }
}

function cosmetics(f, t, w, i, rng, door) {
  const ivory = 0xf2e8d7,
    blue = 0x283b57
  f.box(blue, t, 2.624, -2.756, w - 0.061, 0.493, 0.282)
  if (door) f.brand('bluemercuryBlade', t, 2.653, -2.594, w - 0.147, 0.46)
  else {
    f.box(0xebe7de, t, 2.653, -2.594, w - 0.067, 0.498, 0.047)
    f.part('lit', 0xfffce7, t, 2.491, -2.544, w - 0.162, 0.056, 0.076)
  }
  f.box(0xe6ded1, t, 1.319, -2.805, w - 0.127, 2.382, 0.377)
  for (let k = 0; k < 4; k++) {
    const y = 0.491 + 0.48 * k
    f.box(ivory, t, y, -2.454, w - 0.114, 0.082, 0.412)
    f.part('lit', 0xffefdc, t, y - 0.047, -2.262, w - 0.141, 0.021, 0.043)
    for (let n = -4; n <= 4; n++) {
      const x = t + n * w * 0.087
      const tint = [0xf6eedd, 0xccac82, 0xe7e4d6, 0x4c6275, 0x96664b][(i + k + Math.floor((n + 4) / 4)) % 5]
      const jar = k === 0 || (i === 3 && k % 2 === 0)
      const pump = k === 2 || (i === 1 && k === 3)
      const h = jar ? 0.092 + (n % 2) * 0.009 : pump ? 0.213 : 0.165 + 0.064 * rng()
      const bottom = y + 0.041
      if (jar || pump) {
        const d = jar ? 0.136 : 0.094
        f.rod(tint, x, bottom + h / 2, -2.372, d, h)
        f.rod(jar ? brass : 0xc2beb7, x, bottom + h + 0.018, -2.372, jar ? d : 0.061, 0.036)
        f.box(ivory, x, bottom + h * 0.49, -2.366 + d / 2, d * 0.677, h * 0.471, 0.014)
        f.box(blue, x, bottom + h * 0.542, -2.357 + d / 2, d * 0.431, 0.008, 0.009)
        if (pump) {
          f.rod(blue, x, bottom + h + 0.059, -2.372, 0.024, 0.046)
          f.box(blue, x + 0.021, bottom + h + 0.085, -2.372, 0.087, 0.017, 0.034)
        }
      } else {
        f.box(tint, x, bottom + h / 2, -2.397, 0.122, h, 0.148)
        f.box(0xf5e8d8, x, bottom + h * 0.537, -2.318, 0.092, 0.079, 0.015)
        f.box(blue, x, bottom + h * 0.561, -2.307, 0.056, 0.016, 0.006)
        f.rod(brass, x, bottom + h + 0.028, -2.397, 0.081, 0.056)
      }
    }
  }
  if (door) return
  if (i === 0 || i === 4) {
    poster(f, 'serum', t, -0.852, 1.229, 1.868, 1.571)
    f.box(blue, t, 0.361, -0.872, 1.272, 0.662, 0.583)
    return
  }
  f.box(0xdad9cd, t, 0.409, -1.058, w - 0.33, 0.784, 0.752)
  f.box(ivory, t, 0.826, -1.058, w - 0.242, 0.081, 0.811)
  for (let j = -2; j <= 2; j++) {
    const x = t + j * 0.236
    f.rod(j % 2 ? 0xc29e69 : blue, x, 1.015, -0.951, 0.132, 0.305)
    f.rod(0xebe4d5, x, 1.163, -0.951, 0.099, 0.101)
    f.box(ivory, x, 1.004, -0.881, 0.093, 0.104, 0.014)
  }
  f.box(blue, t, 0.523, -0.671, w * 0.407, 0.063, 0.026)
}

function blade(f, t, key, width, h, y = 2.687) {
  const z = width / 2 + 0.215
  f.box(iron, t, y + h / 2 + 0.195, z - 0.049, 0.08, 0.073, width + 0.46)
  for (const side of [-1, 1]) f.rod(iron, t, y + h / 2 + 0.092, z + side * width * 0.322, 0.028, 0.228)
  if (key === 'coffeeRound') {
    f.part('tire', 0x20513e, t, y, z, h, h, 0.132, half)
  } else f.box(iron, t, y, z, 0.129, h + 0.033, width + 0.038)
  for (const side of [-1, 1]) f.brand(key, t + side * 0.071, y, z, width, h, -side * half)
}
function awning(f, w, near, entry) {
  const count = w < 8.14 ? 2 : 3,
    unit = w / count
  for (let j = 0; j < count; j++) {
    const t = unit * (j + 0.5) - w * 0.5
    f.box(canvas, t, 3.646, 0.836, unit - 0.047, 0.083, 1.844, 0, 0.225)
    f.box(0x17191a, t, 3.362, 1.712, unit - 0.044, 0.228, 0.094)
    f.box(0x131616, t, 3.238, 1.74, unit - 0.038, 0.045, 0.056)
    f.box(iron, t, 3.39, 0.046, unit, 0.326, 0.144)
    if (!near) continue
    for (const s of [-1, 1]) {
      const x = t + s * (unit / 2 - 0.069)
      f.link(iron, 0.056, [x, 3.839, 0.011], [x, 3.392, 1.679])
      // Use the upper tension rods over the sign. A lower brace here
      // would pass through the lettering above the entrance.
      if (Math.abs(x - entry) > 2.16) {
        f.link(iron, 0.041, [x, 2.558, 0.056], [x, 3.389, 1.647])
        f.box(metal, x, 2.593, 0.115, 0.117, 0.178, 0.165)
      }
      f.link(iron, 0.035, [x, 4.626, 0.052], [x, 3.472, 1.699])
      f.box(metal, x, 4.631, 0.115, 0.115, 0.172, 0.158)
      f.part('bulb', 0xffd9a2, t + s * unit * 0.271, 3.532, 0.815, 0.105, 0.046, 0.113)
    }
  }
}

function shopfront(batch, o, near) {
  const { w, shop } = o,
    id = shop.id
  const blue = id === 'bluemercury',
    reform = id === 'reformation',
    sports = id === 'athleta'
  const coffee = id === 'starbucks',
    lounge = id === '7th-avenue'
  const display = blue ? cosmetics : reform || sports ? fashion(id) : displayFor(shop)
  const { f, entry } = cabinet(batch, o, near, {
    trim: 0x202325,
    wall: blue ? 0xf1ebde : coffee ? 0x94745c : 0xcbbaa0,
    wood: blue ? 0xb8bfc1 : 0xab865c,
    light: blue ? 0xf7fbff : 0xffebb1,
    sill: coffee ? 0.452 : 0.146,
    entry: coffee ? 1 : sports ? 3 : 2,
    display,
  })
  awning(f, w + 0.131, near, entry)
  f.box(iron, 0, 2.486, 0.056, w, 0.111, 0.142)
  f.box(iron, 0, 3.148, 0.059, w, 0.083, 0.119)
  // These marks sit in the transom below the awning. Use a dark recess
  // behind the individually spaced letters.
  if (coffee) {
    blade(f, -w / 2 + 0.135, 'coffeeRound', 0.989, 0.989, 2.811)
    f.brand('starbucks', entry, 2.817, 0.179, 2.347, 0.567)
    if (near) f.brand('coffeeRound', entry - 0.451, 1.57, -0.088, 0.434, 0.434)
  } else if (blue) {
    f.box(0x283554, entry, 2.838, 0.138, 3.29, 0.73, 0.038)
    f.brand('bluemercuryBlade', entry, 2.839, 0.165, 3.28, 0.714)
    blade(f, -w / 2 + 0.046, 'bluemercuryBlade', 1.116, 0.36)
    if (near) f.sign('1037', entry, 2.294, -0.072, 0.485, 0.184, '#1d2930', '#fcf5e5')
  } else if (reform || lounge) {
    const key = reform ? 'refWindow' : 'furniture'
    const width = reform ? 2.66 : 2.997
    f.box(0x202426, entry, 2.815, 0.149, width + 0.28, 0.594, 0.053)
    f.brand(key, entry, 2.836, 0.187, width, 0.461)
    blade(f, -w / 2 + 0.054, reform ? 'refBlade' : id, 1.136, 0.336)
    if (reform && near) f.sign('1015', entry, 2.284, -0.073, 0.478, 0.187, '#1b1e1e', '#fff9eb')
  } else {
    blade(f, w / 2 - 0.301, 'athletaFlag', 0.746, 0.859)
    f.brand('athleta', entry, 2.814, 0.161, 1.842, 0.388)
    f.brand('athletaFlag', entry + 0.508, 1.741, -0.063, 0.399, 0.478)
  }
  if (near) {
    for (const s of [-1, 1]) f.rod(iron, entry + s * 0.138, 1.112, 0.016, 0.045, 0.899)
    f.box(iron, entry, 2.476, -0.089, 1.911, 0.145, 0.277)
  }
}

function lobby(batch, p, near) {
  const { x, z, a, w, base } = p
  const f = batch.frame(x, z, a, base)
  f.box(0x523d30, 0, 1.672, -3.215, w, 4.181, 0.195)
  f.box(0xcebfa6, 0, -0.012, -1.5, w, 0.13, 3.267)
  f.box(iron, 0, 3.513, -1.5, w, 0.19, 3.232)
  f.box(0x393b36, 0, 3.445, 0.082, w, 0.497, 0.165)
  f.part('pane', 0xc0d4cf, 0, 1.779, -0.869, w, 3.499, 0.057)
  f.box(iron, 0, 2.881, -0.793, w, 0.13, 0.144)
  f.box(0x524e42, 0, -0.242, -0.37, w, 0.58, 1.01)
  for (const s of [-1, 1]) {
    f.box(stone, s * (w / 2 - 0.04), 1.596, -1.501, 0.104, 4.433, 3.321)
    f.box(0x75492f, s * 0.608, 1.403, -0.886, 1.194, 2.804, 0.163)
    f.box(oak, s * 0.608, 1.416, -0.766, 1.093, 2.706, 0.121)
    f.box(0x45514b, s * 0.608, 1.718, -0.691, 0.826, 1.839, 0.064)
    f.box(0x8c5937, s * 0.607, 0.435, -0.699, 0.839, 0.416, 0.059)
    f.rod(brass, s * 0.177, 1.374, -0.581, 0.043, 1.366)
    for (const t of [1.211, 1.473, 2.032]) f.box(iron, s * t, 1.702, -0.782, 0.105, 3.529, 0.214)
    f.box(iron, s * (w / 2 - 0.064), 1.712, 0.163, 0.243, 3.498, 0.35)
    f.box(0x434741, s * (w / 2 - 0.296), 1.483, 0.058, 0.278, 0.414, 0.089)
    f.box(0xc5aa78, s * (w / 2 - 0.296), 1.51, 0.132, 0.19, 0.247, 0.033)
    if (near)
      for (let k = 0; k < 7; k++) f.box(0xe3c398, s * (1.68 + 0.14 * k), 1.749, -2.568, 0.053, 3.504, 0.42)
  }
  f.box(iron, 0, 3.564, 2.144, w + 0.588, 0.183, 0.12)
  f.brand('lobby', 0, 3.551, 2.211, 1.125, 0.301)
  for (let k = -2; k <= 2; k++) {
    const t = (k * (w + 0.432)) / 5
    f.part('pane', 0x8fb9c0, t, 3.711, 1.12, (w + 0.371) / 5, 0.072, 2.174, 0, 0.133)
    f.box(metal, t - (w + 0.432) / 10, 3.688, 1.108, 0.063, 0.113, 2.201, 0, 0.133)
    if (k % 2) {
      f.link(metal, 0.044, [t, 5.595, 0.165], [t, 3.586, 2.116])
      f.part('bulb', 0xffe4aa, t, 3.541, 0.735, 0.155, 0.055, 0.156)
    }
  }
}

function pier(f, x, w, low, top, near) {
  f.box(stone, x, (low + top) / 2, 0.123, w, top - low, 0.354)
  f.box(0x393d3c, x, low + 0.401, 0.22, w + 0.072, 0.841, 0.413)
  f.box(0x6e7066, x, top - 0.168, 0.214, w + 0.119, 0.368, 0.483)
  if (!near) return
  const count = Math.ceil((top - low - 0.733) / 0.248)
  for (let j = 0; j < count; j++) {
    const y = low + 0.722 + 0.233 * j
    if (y > top - 0.262) break
    const color = [0x64645e, 0x6a6c67, 0x4c524f, 0x545451, 0x5a5c58][(j + Math.abs(Math.floor(3 * x))) % 5]
    const joint = j % 2 ? 0.632 : 0.379
    f.box(color, x - (w * (1 - joint)) / 2, y, 0.306, w * joint - 0.009, 0.224, 0.107 + (j % 3) * 0.016)
    f.box(0x5e6059, x + (w * joint) / 2, y, 0.306, w * (1 - joint) - 0.009, 0.222, 0.127 - (j % 2) * 0.011)
  }
}

// The Henry is one continuous building behind the five different shops.
// Absolute upper courses span a sidewalk that drops over a metre to 10th.
export function henry(batch, b, e, near) {
  const f = batch.frame(e.x, e.z, e.a, b.base)
  const head = 6.438
  const edges = [-e.w / 2]
  for (const front of e.reveals) {
    const { t, w } = front
    const g = front.base - b.base
    if (front === e.lobby) lobby(batch, front, near)
    else shopfront(batch, front, near)
    edges.push(t - w / 2, t + w / 2)
    f.box(iron, t, g + 3.698, 0.061, w, 0.297, 0.134)
    const h = head - g - 3.789
    f.pane(4, t, g + 3.759 + h / 2, 0.061, w, h)
    const n = Math.max(2, Math.round(w / 1.284))
    for (let k = 0; k < n; k++) {
      const x = t + w * ((k + 0.5) / n - 0.5)
      f.box(metal, x - w / n / 2, head - h / 2, 0.12, 0.082, h, 0.214)
      if (k % 4 === 1) {
        f.box(iron, x, head - 0.372, 0.127, w / n, 0.768, 0.125)
        if (near)
          for (let i = 0; i < 8; i++)
            f.box(0x555955, x, head - 0.044 - i * 0.092, 0.192, w / n - 0.017, 0.042, 0.089)
      }
    }
    f.box(metal, t, head - 0.776, 0.104, w, 0.114, 0.204)
    f.box(metal, t, g + 3.825, 0.104, w, 0.123, 0.183)
  }
  edges.push(e.w / 2)
  for (let i = 0; i < edges.length; i += 2) {
    const t = (edges[i + 1] + edges[i]) * 0.5,
      w = edges[i + 1] - edges[i]
    const [x, z] = along(e.x, e.z, e.a, t)
    pier(f, t, w + 0.044, rise(x, z) - b.base - 0.26, head + 0.03, near)
  }
  f.box(0x393e3b, 0, head, 0.14, e.w, 0.183, 0.529)
  f.box(0x979d8b, 0, head + 0.219, 0.114, e.w, 0.241, 0.643)
  const pitch = (b.h - head - 0.389) / (b.floors - 1)
  const n = 14,
    unit = e.w / n
  for (let k = 0; k <= n; k++) {
    const t = (k - n / 2) * unit
    f.box(
      k % 3 === 1 ? 0x838879 : 0x9da18f,
      t,
      (b.h + head) / 2,
      0.127,
      k % 2 ? 0.697 : 0.348,
      b.h - head,
      0.453,
    )
    if (k === n) continue
    const x = t + unit / 2
    for (let j = 1; j < b.floors; j++) {
      const y = head + pitch * (j - 0.5) + 0.327,
        h = pitch * 0.737
      f.pane((k * 3 + j) % 8, x, y, 0.064, unit - 0.399, h)
      if (j <= 5 || near) {
        f.box(0x565b55, x, y - h / 2, 0.128, unit - 0.276, 0.117, 0.375)
        for (const side of [-1, 1]) f.box(metal, x + unit * side * 0.217, y, 0.117, 0.058, h, 0.123)
        f.box(metal, x, y + 0.666, 0.119, unit - 0.528, 0.074, 0.128)
      }
      if (k % 4 === 1 || k % 4 === 2) {
        const edge = y - h / 2
        f.box(0x7f8076, x, edge - 0.034, 0.681, unit - 0.059, 0.197, 1.448)
        f.box(iron, x, edge + 0.961, 1.378, unit - 0.094, 0.067, 0.077)
        f.box(iron, x, edge + 0.144, 1.378, unit - 0.107, 0.037, 0.071)
        if (near && j < 6)
          for (let i = -9; i <= 9; i++) f.box(iron, x + i * 0.213, edge + 0.507, 1.378, 0.027, 0.917, 0.038)
        for (const s of [-1, 1]) {
          f.box(iron, x + s * unit * 0.485, edge + 0.5, 1.34, 0.058, 0.967, 0.072)
          f.box(iron, x + s * unit * 0.485, edge + 0.954, 0.696, 0.061, 0.066, 1.398)
        }
      }
    }
  }
  f.box(0x767e74, 0, b.h - 0.095, 0.273, e.w + 0.089, 0.291, 0.721)
}
