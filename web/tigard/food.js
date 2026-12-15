import { signs, finishes } from './identity.js'
import { sweets } from './pastry.js'
import { randomStream } from '../city/kit.js'

const graphite = 0x1f2121,
  steel = 0xa7aba9,
  milk = 0xfff7e5,
  walnut = 0x62392b
const both = [-1, 1]

// Menus illustrate the category, without pricing or stock claims.
// Main board, supporting board, casework, accent and backing material.
const counters = {
  'Wetzel’s Pretzels': ['pretzel', 'pretzel', 0xffc81c, 0x154b92, 'mineral'],
  'Auntie Anne’s': ['pretzel', 'pretzel', 0x1e4b92, 0xefb244, 'linen'],
  Jamba: ['juice', 'juice', 0x6c9832, 0xe68e24, 'oak'],
  Cinnabon: ['pastry', 'coffee', 0x387187, 0x173452, 'linen'],
}
export const serviceFront = (name) => Object.hasOwn(counters, name)

export function register(f, x, z, b = 0, screen = 'screen-4') {
  const k = b ? -1 : 1
  f.box(graphite, x, 1.153, z, 0.285, 0.029, 0.199)
  f.box(steel, x, 1.228, z, 0.069, 0.165, 0.071)
  f.detail('cushion', graphite, x, 1.362, z, 0.367, 0.223, 0.041, b, 0.118)
  f.print(screen, x, 1.361, z + k * 0.024, 0.326, 0.184, b, 0.923, 0.118)
  f.box(graphite, x + k * 0.197, 1.169, z + k * 0.182, 0.089, 0.054, 0.143, b, 0.23)
  f.box(0x2f5b6c, x + k * 0.197, 1.199, z + k * 0.175, 0.069, 0.012, 0.091, b, 0.23)
}
function oven(f, t, z) {
  for (let j = 0; j < 2; j++) {
    const y = 1.156 + j * 0.311
    f.box(steel, t, y, z, 1.11, 0.296, 0.644)
    f.box(graphite, t - 0.058, y, z + 0.322, 0.862, 0.212, 0.032)
    f.box(0x4a342a, t - 0.059, y - 0.03, z + 0.344, 0.758, 0.098, 0.023)
    f.box(steel, t - 0.058, y + 0.044, z + 0.366, 0.772, 0.026, 0.027)
    f.part('lit', 0xff8d37, t + 0.431, y + 0.049, z + 0.329, 0.101, 0.038, 0.023)
    for (const k of both) f.box(graphite, t + 0.432 + 0.044 * k, y - 0.047, z + 0.329, 0.052, 0.051, 0.036)
  }
}

export function cups(f, t, y, s, qty, brand, k = 1) {
  const b = k === 1 ? 0 : Math.PI
  const isTea = brand === 'tea' || brand === 'juice'
  for (let i = 0; i < qty; i++) {
    const x = t + 0.119 * (i - (qty - 1) * 0.5)
    const color = isTea ? [0xe4b177, 0xe88944, 0xa66570, 0xb3c145][i % 4] : milk
    const h = 0.139 + 0.02 * (i % 2)
    f.detail('taper', color, x, y + h / 2, s, 0.097, h, 0.097)
    f.rod(isTea ? 0xfdf9da : 0xdfddd8, x, y + h, s, 0.102, 0.012)
    if (isTea) {
      f.rod(0x734a34, x, y + h + 0.046, s, 0.012, 0.095)
      if (brand === 'tea')
        for (let j = -2; j <= 2; j++)
          f.detail(
            'pearl',
            0x37241b,
            x + j * 0.012,
            y + 0.019,
            s + k * (0.038 - 0.002 * j * j),
            0.014,
            0.014,
            0.014,
          )
    } else {
      const h2 = 0.023 * (4 + ((i * 3) % 5))
      f.rod(milk, x, y + h + h2 / 2, s, 0.095, h2)
      for (let j = 0.009; j < h2; j += 0.023) f.rod(0xc5beb2, x, y + h + j, s, 0.099, 0.006)
      f.rod(0x725344, x, y + 0.068, s, 0.091, 0.069)
      if (brand === 'Starbucks') f.brand(brand, x, y + 0.073, s + k * 0.048, 0.056, 0.056, b)
    }
  }
}
export function espresso(f, t, y, s, k) {
  f.detail('cushion', steel, t, y + 0.236, s, 0.766, 0.419, 0.43)
  f.box(graphite, t, y + 0.189, s + k * 0.205, 0.664, 0.236, 0.035)
  f.box(steel, t, y + 0.035, s + k * 0.227, 0.677, 0.038, 0.139)
  for (let i = -1; i <= 1; i++) {
    const u = t + i * 0.208
    f.rod(graphite, u, y + 0.302, s + k * 0.255, 0.081, 0.07)
    f.box(graphite, u + 0.05, y + 0.276, s + k * 0.289, 0.173, 0.021, 0.026)
    f.rod(milk, u, y + 0.123, s + k * 0.244, 0.09, 0.122)
    f.part('lit', 0xa6e4e6, u, y + 0.372, s + k * 0.219, 0.117, 0.026, 0.018)
  }
  cups(f, t, y + 0.444, s, 4)
  f.rod(graphite, t + k * 0.522, y + 0.133, s, 0.176, 0.258)
  f.detail('taper', walnut, t + k * 0.522, y + 0.334, s, 0.184, 0.147, 0.184)
  f.rod(graphite, t + k * 0.522, y + 0.412, s, 0.189, 0.024)
}
function blender(f, t, y, s, i) {
  f.detail('cushion', i % 2 ? graphite : steel, t, y + 0.089, s, 0.201, 0.171, 0.195)
  f.detail('taper', [0xe49642, 0x99ba59, 0xb34653][i % 3], t, y + 0.29, s, 0.172, 0.244, 0.172)
  f.rod(graphite, t, y + 0.419, s, 0.184, 0.031)
  f.detail('loop', steel, t + 0.104, y + 0.292, s, 0.093, 0.141, 0.088)
  for (let j = -1; j <= 1; j++) f.box(milk, t + j * 0.047, y + 0.113, s + 0.099, 0.032, 0.014, 0.013)
}
export function board(f, name, t, y, s, w, h, b = 0) {
  f.box(graphite, t, y, s, w, h, 0.089, b)
  f.print(name, t, y, s + (b ? -0.046 : 0.046), w - 0.042, h - 0.042, b, 1.35)
}
export function caseGlass(f, t, y, z, w, h, k = 1) {
  f.part('pane', milk, t, y + h * 0.5, z, w, h, 1, k === 1 ? 0 : Math.PI)
  for (const j of both) f.box(steel, t + j * (w / 2 - 0.012), y + h * 0.5, z, 0.027, h, 0.024)
  f.box(steel, t, y + h, z, w, 0.028, 0.041)
  f.part('lit', 0xffe9bb, t, y + h - 0.013, z - k * 0.034, w - 0.025, 0.018, 0.013)
  f.detail('wingPane', milk, t, y + h, z - k * 0.216, w, 1, 0.421)
}

// Public counter at the lease line. A continuous counter matches the
// collision edge and the cornice never exceeds the assigned frontage.
export function counter(f, s, near, height = 4) {
  const { w, brand } = s
  const [wall, trim, rim, lit] = finishes(brand)
  const [dishName, side, finish, accent, material] = counters[brand]
  const r = randomStream(s.id)
  const ceiling = Math.min(3.414, height - 1.122)
  const header = height - ceiling
  const top = ceiling + header / 2
  f.box(lit, 0, ceiling / 2, -3.404, w, ceiling, 0.166)
  f.veneer(material, material === 'brick' ? 0x8c5144 : finish, 0, ceiling / 2, -3.317, w, ceiling)
  f.box(wall, 0, top, -0.093, w, header, 0.411)
  f.veneer(signs[brand][0], wall, 0, top, 0.118, w - 0.013, header - 0.012)
  f.box(accent, 0, ceiling + 0.039, 0.129, w - 0.011, 0.064, 0.068)
  f.brand(brand, 0, top + 0.019, 0.133, w * 0.814, header * 0.799, 0, near ? 0.063 : 0)
  f.box(trim, 0, ceiling - 0.012, -1.597, w, 0.079, 3.391)
  f.part('lit', 0xffefbf, 0, ceiling - 0.061, -0.06, w - 0.185, 0.036, 0.073)
  for (const k of both) {
    const t = k * (w / 2 - 0.077)
    f.box(trim, t, ceiling / 2, -1.643, 0.154, ceiling, 3.386)
    f.veneer(material, finish, t, ceiling / 2, 0.055, 0.151, ceiling)
    f.box(accent, t - k * 0.045, ceiling / 2, 0.061, 0.028, ceiling, 0.029)
  }
  f.box(trim, 0, 0.537, -0.536, w - 0.206, 1.07, 0.991)
  f.box(milk, 0, 1.088, -0.525, w - 0.132, 0.078, 1.131)
  f.veneer('reeds', finish, 0, 0.586, -0.033, w - 0.294, 0.896)
  f.box(accent, 0, 0.194, -0.026, w - 0.299, 0.072, 0.018)
  f.box(rim, 0, 0.949, -0.026, w - 0.299, 0.022, 0.018)
  const panels = Math.max(2, Math.ceil((w - 0.3) / 1.382))
  const size = (w - 0.371) / panels
  const boards = dishName === side ? 1 : 2
  // Wider shops alternate a lit logo panel and recessed menu rails.
  const count = Math.min(panels, boards === 1 && panels > 2 ? 3 : 4)
  const by = ceiling - 0.788
  for (let i = 0; i < count; i++) {
    const x = size * (i + 0.5 - count / 2)
    if (i === 1 && count === 3 && boards === 1) {
      f.box(wall, x, by, -2.818, size - 0.044, 0.752, 0.102)
      f.brand(brand, x, by, -2.76, size - 0.134, 0.572)
    } else board(f, i % 2 ? side : dishName, x, by, -2.813, size - 0.04, Math.min(0.814, size * 0.58))
    if (near) for (const k of both) f.rod(graphite, x + k * 0.311, ceiling - 0.204, -2.811, 0.029, 0.413)
  }
  f.box(steel, 0, 0.495, -2.881, w - 0.312, 0.991, 0.749)
  f.box(graphite, 0, 0.995, -2.879, w - 0.314, 0.053, 0.781)
  if (!near) return
  if (dishName === 'tea' || dishName === 'juice') {
    for (let j = 0; j < 3; j++) blender(f, (j - 1) * 0.347, 1.022, -2.769, j)
    cups(f, w * 0.29, 1.022, -2.778, 4, brand)
  } else if (side === 'coffee') {
    espresso(f, w * 0.274, 1.023, -2.853, 1)
    oven(f, -w * 0.236, -2.891)
  } else {
    oven(f, -w * 0.21, -2.889)
    for (let j = 0; j < 4; j++) {
      const t = w * 0.239 + (j - 1.5) * 0.158
      const h = 0.243 + 0.085 * r()
      f.rod(j % 2 ? accent : milk, t, 1.022 + h / 2, -2.741, 0.122, h)
      f.rod(graphite, t, 1.039 + h, -2.741, 0.061, 0.039)
    }
  }
  const span = w * 0.586,
    n = Math.min(7, Math.floor(span / 0.624))
  const center = -w * 0.112
  const drinks = ['tea', 'juice'].includes(dishName)
  if (!drinks) caseGlass(f, center, 1.126, -0.124, span, 0.473)
  for (let i = 0; i < n; i++) {
    const t = center + span * ((i + 0.5) / n - 0.5)
    if (drinks) cups(f, t, 1.131, -0.409, 3, dishName)
    else for (const z of [-0.513, -0.305]) sweets(f, t, 1.131, z, dishName, 3)
    if (!drinks) f.box(milk, t, 1.163, -0.166, 0.133, 0.067, 0.015)
  }
  register(f, w * 0.283, -0.391)
  if (w > 4.7) cups(f, w * 0.38, 1.128, -0.493, 3, drinks ? dishName : brand)
  if (w > 6) {
    const side = w * 0.394
    for (const k of both) {
      f.rod(graphite, k * side, ceiling - 0.239, -1.117, 0.012, 0.444)
      f.detail('visor', accent, k * side, ceiling - 0.537, -1.117, 0.369, 0.203, 0.369)
      f.part('bulb', 0xffdfbd, k * side, ceiling - 0.63, -1.117, 0.258, 0.046, 0.258)
    }
  }
}
