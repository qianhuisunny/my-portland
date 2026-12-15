import { sweets } from './pastry.js'
import { register, cups, caseGlass, espresso, board } from './food.js'
const graphite = 0x1f2121,
  steel = 0xa7aba9,
  milk = 0xfff7e5,
  walnut = 0x62392b
const both = [-1, 1]

function bonbons(f, t, y, s, k, flavour) {
  const shell = [0x44251a, 0x80482c, 0xc48c61, 0x533223, 0xf5dfb0]
  const b = k === 1 ? 0 : Math.PI
  f.box(0x131111, t, y + 0.023, s, 0.514, 0.043, 0.392)
  for (let iz = 0; iz < 3; iz++) {
    const z = s + k * (iz - 1) * 0.107
    for (let ix = -2; ix <= 2; ix++) {
      const x = t + 0.094 * ix
      const c = shell[(iz + ix + 5 + flavour) % 5]
      f.rod(0x271610, x, y + 0.067, z, 0.081, 0.046)
      if ((iz + flavour) % 2) f.detail('visor', c, x, y + 0.096, z, 0.073, 0.056, 0.073)
      else f.box(c, x, y + 0.097, z, 0.068, 0.055, 0.066)
      f.box(0xf0c387, x, y + 0.125, z, 0.043, 0.004, 0.006, 0.51)
    }
  }
  f.box(0xc9af79, t, y + 0.042, s + k * 0.195, 0.514, 0.013, 0.014)
  f.box(milk, t, y + 0.081, s + k * 0.196, 0.132, 0.063, 0.012)
  f.box(walnut, t, y + 0.087, s + k * 0.204, 0.093, 0.006, 0.003, b)
}

function gift(f, t, y, s, brand, k, i) {
  const paper =
    brand === 'See’s Candies'
      ? milk
      : brand === 'ROYCE’'
        ? 0xc8ddf8
        : brand === 'La Dolce Bonbon'
          ? 0xf0b7bc
          : 0xffe1b0
  const b = k === 1 ? 0 : Math.PI
  const ribbon = i % 3 === 0 ? 0xab2735 : brand === 'See’s Candies' ? graphite : 0xcc9642
  f.box(paper, t, y + 0.067, s, 0.278, 0.134, 0.166)
  f.box(paper, t, y + 0.154, s, 0.285, 0.041, 0.17)
  f.box(ribbon, t - 0.089, y + 0.092, s, 0.031, 0.184, 0.172)
  f.box(ribbon, t + 0.027, y + 0.178, s, 0.239, 0.012, 0.024)
  f.box(ribbon, t, y + 0.132, s + 0.085 * k, 0.283, 0.006, 0.005)
  for (const j of both)
    f.detail('loop', ribbon, t - 0.089 + j * 0.023, y + 0.192, s, 0.061, 0.032, 0.044, j * 0.6)
  f.brand(brand, t + 0.031, y + 0.068, s + 0.0856 * k, 0.166, 0.089, b)
}

export function confectionery(f, t, s, brand, i) {
  const tile = brand === 'See’s Candies'
  const trim = tile ? graphite : brand === 'ROYCE’' ? 0x1e2c4a : 0xbd9148
  f.box(trim, t, 0.474, s, 1.366, 0.599, 0.719)
  f.veneer('reeds', tile ? milk : 0xc59a76, t, 0.469, s + 0.36, 1.33, 0.542)
  f.box(milk, t, 0.786, s, 1.401, 0.054, 0.76)
  caseGlass(f, t, 0.814, s + 0.371, 1.381, 0.414)
  for (const k of both) bonbons(f, t + k * 0.289, 0.817, s + 0.134, 1, i + (k > 0 ? 1 : 0))
  for (let j = -1; j <= 1; j++)
    for (let l = 0; l < 2 - Math.abs(j); l++)
      gift(f, t + j * 0.321, 0.815 + l * 0.176, s - 0.167, brand, 1, j + l)
  f.box(trim, t, 1.262, s - 0.103, 0.797, 0.074, 0.501)
  gift(f, t, 1.3, s - 0.074, brand, 1, i)
  if (tile) for (let j = -4; j <= 4; j++) f.box(graphite, t + j * 0.144, 0.319, s + 0.363, 0.144, 0.144, 0.007)
}
const menus = {
  'Boom Crêpes': 'crepe',
  'Wetzel’s Pretzels': 'pretzel',
  Bobadochi: 'tea',
  Starbucks: 'coffee',
  Ocemiam: 'bun',
}

export function foodIsland(f, s, k, foot) {
  const { brand, w, d } = s
  const b = k === 1 ? 0 : Math.PI,
    z = k * (d * 0.5 - foot * 0.49),
    y = 1.006
  if (brand === 'See’s Candies' || brand === 'La Dolce Bonbon') {
    const n = Math.floor((w - 0.14) / 0.61)
    for (let i = 0; i < n; i++) {
      const x = (w - 0.21) * ((i + 0.5) / n - 0.5)
      if (i % 3 === 0) {
        for (let j = 0; j < 2; j++)
          gift(f, x + j * 0.201 - 0.063, y, z + k * (0.115 - 0.257 * j), brand, k, i + j)
        gift(f, x - 0.115, y + 0.176, z + k * 0.115, brand, k, i + 2)
      } else bonbons(f, x, y, z, k, i)
    }
    caseGlass(f, 0, y, k * (d * 0.5 - 0.049), w - 0.144, 0.415, k)
    if (brand === 'See’s Candies') {
      // Checked band wraps both long faces of the narrow case.
      const count = 2 * Math.round(w / 0.191)
      for (let i = 0; i < count; i++) {
        const t = w * ((i + 0.5) / count - 0.5)
        f.box(graphite, t, 0.763 + (i % 2) * 0.093, k * (d * 0.5 + 0.014), w / count, 0.094, 0.009)
      }
      f.box(graphite, 0, 0.711, k * (d * 0.5 + 0.014), w, 0.018, 0.011)
      f.box(graphite, 0, 0.903, k * (d * 0.5 + 0.015), w, 0.023, 0.016)
    }
    return
  }
  if (brand === 'Hickory Farms') {
    for (let i = -3; i <= 3; i++) {
      gift(f, i * 0.317, y, z + 0.102 * k, brand, k, i)
      if (i % 2 === 0) gift(f, i * 0.317, y + 0.176, z + 0.102 * k, brand, k, i + 1)
    }
    return
  }
  const menu = menus[brand]
  const star = brand === 'Starbucks'
  const plates = star ? 3 : w > 4 ? 2 : 1
  for (let i = 0; i < plates; i++) {
    const t = (i + 0.5 - plates / 2) * 1.074
    board(f, star ? ['coffee', 'counter', 'pastry'][i] : menu, t, 1.88, k * 0.054, 1.049, 0.557, b)
    f.rod(graphite, t, 2.222, 0, 0.024, 0.172)
  }
  if (star) {
    espresso(f, -k * 1.376, y, z, k)
    cups(f, -k * 0.438, y, z, 4, brand, k)
    for (let i = 0; i < 6; i++) {
      const t = k * (0.037 + 0.143 * i)
      f.box(i % 2 ? walnut : 0xaf9369, t, 1.143, z, 0.124, 0.268, 0.108)
      f.brand(brand, t, 1.154, z + k * 0.056, 0.09, 0.089, b)
    }
    f.box(steel, k * 1.632, 1.07, z, 0.729, 0.124, 0.541)
    register(f, k * 1.638, z, b)
    sweets(f, k * 2.33, y, z, 'bun', 4)
    caseGlass(f, k * 2.33, y, k * (d * 0.5 - 0.047), 0.712, 0.361, k)
    return
  }
  const span = w * 0.571
  const t = -k * w * 0.139
  caseGlass(f, t, y, k * (d * 0.5 - 0.058), span, 0.423, k)
  if (brand === 'Boom Crêpes') {
    for (let i = -1; i <= 1; i++) {
      const x = t + 0.606 * i
      f.rod(graphite, x, y + 0.075, z, 0.432, 0.151)
      f.detail('round', 0xe1b269, x, y + 0.152, z, 0.362, 0.011, 0.361)
      for (let j = 0; j < 6; j++) f.box(walnut, x, y + 0.161, z + 0.036 * j - 0.092, 0.26, 0.007, 0.008, 0.26)
    }
  } else {
    const n = Math.floor(span / 0.172)
    const bake = brand === 'Bobadochi' ? 'donut' : menu
    for (const j of both) sweets(f, t, y, z + j * 0.092, bake, n)
    if (brand === 'Bobadochi') cups(f, 0, y, z - k * 0.187, 3, 'tea', k)
  }
  f.box(graphite, k * w * 0.294, 1.071, z, 0.731, 0.124, 0.516)
  register(f, k * w * 0.292, z, b)
  if (w > 4) cups(f, k * w * 0.409, y, z, 3, brand, k)
}
