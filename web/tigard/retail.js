import { half, iron, randomStream } from '../city/kit.js'
import { upper, sephora, shops, returns } from '../../world/tigard/plan.js'
import { signs, finishes } from './identity.js'
import { beautyDisplay } from './interiors.js'
import { roomByID } from '../../world/tigard/rooms.js'
import { display as apple } from '../../shops/washington-square-apple/display.js'
import { display as bakery } from '../../shops/washington-square-85c/display.js'
import { display as swarovski } from '../../shops/washington-square-swarovski/display.js'
import { display as local } from '../../shops/washington-square-made-in-oregon/display.js'
import { counter, serviceFront } from './food.js'
import { foodIsland, confectionery } from './confections.js'
import { capsuleWall, cycleStand, feature, islandDisplay, stock } from './merchandise.js'
export { atlas } from './lettering.js'
const rooms = { apple, '85c': bakery, swarovski, 'made-in-oregon': local }

const bone = 0xf4ecd8,
  brass = 0xb68c53,
  cedar = 0xb77b46,
  charcoal = 0x202126,
  silver = 0xb4babc
const textiles = [0x9e423c, 0xc29459, 0x436254, 0xffebca, 0x456279, 0xb8a89b, 0x4e3638, 0xd67d66]
const bottles = [0x562a18, 0xb99a56, 0xe6dfc7, 0x693523, 0x384330]
const both = [-1, 1]

// Camera looking into the south entrance sees Ebar to the left and a
// glazed seasonal bay to the right. No glazing crosses the wide central span.
// Both Nordstrom openings are view-only, like the other anchor shops.
function nordstrom(f, w, ebar) {
  const champagne = 0xc7bbae,
    top = 5.98,
    h = 3.25
  const sign = ebar ? w * 0.453 : 7.37
  f.box(0xe4dccc, 0, 8.3, 0, w, 4.8, 0.38)
  f.box(champagne, 0, (top + h) / 2, 0, w, top - h, 0.42)
  // Tall quiet limestone panels, without a tile joint through the letters.
  const pitch = w / 11
  for (let i = -5; i <= 5; i++) {
    f.box(
      i % 2 === 0 ? 0xb7ab9c : 0xb3a799,
      i * pitch,
      (top + h) / 2,
      0.201,
      pitch - 0.014,
      top - h - 0.035,
      0.044,
    )
    f.box(0x897d74, (i + 0.5) * pitch, (top + h) / 2, 0.222, 0.009, top - h - 0.054, 0.011)
  }
  f.box(0x908678, 0, top - 0.05, 0.254, w, 0.053, 0.162)
  f.box(0xeadfce, 0, top - 0.014, 0.328, w - 0.174, 0.046, 0.061)
  f.box(0xab9d8b, 0, h + 0.26, 0.255, w, 0.14, 0.21)
  f.box(0xe8dccb, 0, h + 0.303, 0.331, w - 0.12, 0.082, 0.151)
  f.box(0xf9ead4, 0, h - 0.014, 0.093, w, 0.132, 0.85)
  f.part('lit', 0xffefcb, 0, h - 0.081, 0.12, w - 0.39, 0.025, 0.185)
  f.brand('NORDSTROM', 0, 4.704, 0.237, sign, 1.029, 0, 0.103)
  f.box(0xcfba9c, 0, 0.028, -4.22, w, 0.033, 8.77)
  f.box(0xf3e4cf, 0, h + 0.09, -4.21, w, 0.221, 8.49)
  f.box(0xad8966, 0, 1.58, -8.552, w, 3.23, 0.15)
  for (let i = -4; i <= 4; i++) {
    const x = (i * w) / 9
    f.part('bounce', 0xf1d4ac, x, 1.563, -8.453, w / 9, 3.11, 1)
    for (let k = 0; k < 3; k++)
      f.part('lit', k === 1 ? 0xfff5d2 : 0xffe2be, x, h - 0.05, -1.17 - k * 2.89, 0.238, 0.065, 0.22)
  }
  for (const k of both) {
    const t = k * w * 0.486
    f.box(champagne, t, 1.611, -4.15, 0.4, 3.22, 8.89)
    f.box(0xffedd3, t * 0.5 - 0.8 * k, 1.58, -0.03, 0.245, 3.187, 0.48)
    for (let i = 0; i < 3; i++) {
      const v = (i + 1) * 1.723
      f.box(0xa39587, k * 3.6, 1.58, -v, 0.34, 3.16, 0.38)
      f.box(cedar, k * 1.937, 0.413, -v - 1.15, 2.55, 0.787, 0.89)
      f.box(0xfff3cd, k * 1.937, 0.835, -v - 1.15, 2.59, 0.066, 0.92)
      for (let j = 0; j < 6; j++) {
        f.box(
          textiles[(j + i) % textiles.length],
          k * 1.937 + (j - 2.5) * 0.327,
          0.948,
          -v - 1.15,
          0.293,
          0.166,
          0.271,
        )
        f.box(0x956940, k * 1.937 + (j - 2.5) * 0.327, 1.067, -v - 1.15, 0.025, 0.071, 0.043)
      }
    }
    if (ebar && k === -1) {
      const u = -w * 0.334
      f.box(0x7d3119, u, 1.58, -3.44, w * 0.26, 3.16, 0.19)
      for (let j = -5; j <= 5; j++) f.box(0xae673b, u + j * w * 0.023, 1.59, -3.33, w * 0.0215, 3.14, 0.063)
      f.box(0x6d2c12, u, 2.864, -0.146, w * 0.264, 0.61, 0.342)
      f.part('lit', 0xf7ba89, u, 2.56, -0.128, w * 0.25, 0.026, 0.146)
      f.brand('Ebar', u - 1.022, 2.799, 0.048, 1.167, 0.572, 0, 0.03)
      f.veneer('walnut', 0x813b1b, u, 0.563, -0.38, w * 0.23, 0.977)
      for (let i = 0; i < 7; i++) {
        const p = u - 0.769 + i * 0.222
        f.detail('taper', i % 2 ? 0xd4b08c : 0xe6ded2, p, 1.283, -0.461, 0.119, 0.214, 0.119)
        f.rod(0x3e2c25, p, 1.403, -0.46, 0.123, 0.029)
        f.rod(0x7d4829, p, 1.293, -0.459, 0.113, 0.052)
      }
      f.box(0x161519, u + 0.9, 1.368, -0.692, 0.411, 0.34, 0.132, 0, -0.139)
      f.print('screen-6', u + 0.9, 1.362, -0.595, 0.354, 0.262)
      for (const k of [-1, 1]) f.rod(0xc39569, u + 1.407 * k, 2.15, -1.167, 0.028, 0.896)
      f.box(0x4a2819, u, 0.556, -0.759, w * 0.237, 1.11, 0.74)
      f.box(bone, u, 1.144, -0.759, w * 0.243, 0.075, 0.76)
      for (let j = -1; j <= 1; j++) {
        f.box(0x29201c, u + j * 1.01, 2.02, -2.531, 0.915, 0.711, 0.103)
        f.print('counter', u + j * 1.01, 2.021, -2.473, 0.898, 0.671, 0, 1.271)
        f.rod(0xe1b185, u + j * 0.36, 1.285, -0.771, 0.187, 0.23)
        f.rod(bone, u + j * 0.36, 1.397, -0.771, 0.196, 0.036)
      }
    } else {
      const u = k * w * 0.334
      f.box(0x304437, u, 1.63, -2.892, w * 0.239, 3.225, 0.16)
      f.box(0xdecfbb, u, 0.276, -1.391, w * 0.24, 0.53, 2.74)
      if (ebar) f.print('nord-window', u, 1.901, -2.803, w * 0.148, 2.588, 0, 0.75)
      for (let j = -1; j <= 1; j++) {
        const x = u + j * 0.764
        if (ebar) {
          const v = -1.361 + 0.295 * j
          f.detail('cushion', [0xb29b69, 0xbb382b, 0x974123][j + 1], x, 0.726, v, 0.582, 0.373, 0.541)
          f.box(0xf4d6a1, x, 0.933, v, 0.08, 0.03, 0.543)
          f.box(0xf4d6a1, x, 0.732, v + 0.268, 0.08, 0.4, 0.027)
          f.box(0xf4d6a1, x, 0.933, v, 0.587, 0.029, 0.072)
          for (const d of [-1, 1]) f.detail('oval', 0xeec676, x + d * 0.078, 0.986, v, 0.172, 0.114, 0.099)
        } else mannequin(f, x, -1.235 + j * 0.301, [0x22392e, 0xe4b56e, 0xa4443b][j + 1], 0x29272f, 0.498)
        f.part('bulb', j === 1 ? 0xd24833 : 0xffde96, x, 2.489 + j * 0.247, -2.616, 0.32, 0.32, 0.32)
        f.rod(brass, x, 2.871 + j * 0.134, -2.616, 0.012, 0.69 - j * 0.23)
      }
      f.part('pane', bone, u, 1.637, -0.101, w * 0.239, 3.013, 1)
    }
  }
  // The rear of the department store is a layered stage, outside the walkable hall.
  if (ebar) {
    for (const k of both) {
      f.box(0xb58149, k * 1.821, 1.17, -7.7, 3.531, 2.308, 0.751)
      for (let j = 0; j < 5; j++) {
        f.box(0xe1c09c, k * 1.821, 0.469 + j * 0.368, -7.288, 3.516, 0.047, 0.414)
        f.part('lit', 0xffd798, k * 1.821, 0.447 + j * 0.368, -7.161, 3.468, 0.027, 0.027)
        for (let i = 0; i < 11; i++)
          f.box(textiles[(i + j) % 8], k * (0.204 + i * 0.302), 0.628 + j * 0.368, -7.245, 0.194, 0.282, 0.188)
      }
    }
    for (let j = -2; j <= 2; j++) {
      const t = 1.169 * j
      f.rod(brass, t, 2.849, -4.588, 0.022, 0.703)
      f.detail('round', 0x924522, t, 2.43, -4.588, 0.437, 0.327, 0.437)
      f.part('bulb', 0xffdd92, t, 2.271, -4.588, 0.376, 0.098, 0.376)
    }
    for (const [t, d] of [
      [-0.812, 5.809],
      [0.33, 6.21],
    ])
      mannequin(f, t, -d, 0x52302b, 0x231c23)
  }
  const r = randomStream(358)
  for (let i = 0; i < 72; i++) {
    const t = r() * 4.2 - 2.1,
      s = -1.23 - r() * 2.385,
      l = 0.14 + r() * 0.506
    f.rod(brass, t, h - l * 0.5, s, 0.009, l)
    f.part('bulb', i % 3 === 0 ? 0xffdd76 : 0xfff6cf, t, h - l, s, 0.076, 0.102, 0.076)
  }
}

export function anchorDisplay(f, name, w, south) {
  if (name === 'NORDSTROM') return nordstrom(f, w, south)
  const frame = name === 'JCPenney' ? 0x8e4738 : name === 'DICK’S' ? 0x36453d : 0xebe0cf
  f.box(0xece4d6, 0, 7.76, 0, w, 6.13, 0.68)
  f.box(0x6a5043, 0, 1.91, 0.294, w - 0.49, 3.83, 0.084)
  // Shallow exhibition volume visible from the corridor.
  for (let i = 0; i < 6; i++) {
    const t = w * ((i + 0.5) / 6 - 0.5)
    f.part('bounce', i % 2 ? 0x9c7c59 : 0xccb089, t, 2, 0.36, w / 6 - 0.1, 3.62, 1)
    f.box(0x655e55, t, 2.93, 0.47, w / 6 - 0.15, 0.038, 0.24)
    if (i === 0 || i === 5) {
      for (let k = 0; k < 7; k++) f.box(frame, t + ((k - 3) * w) / 44, 1.85, 0.62, 0.088, 3.7, 0.16)
    }
  }
  f.box(0xc3a589, 0, 0.072, 1.01, w, 0.14, 1.45)
  f.box(frame, 0, 3.86, 1.04, w, 0.15, 1.48)
  f.box(frame, 0, 4.77, 0.85, w, 1.74, 1.7)
  f.brand(name, 0, 4.78, 1.718, Math.min(w * 0.78, 10), 1.26, 0, 0.086)
  for (const k of [-1, 1]) {
    f.box(frame, k * (w / 2 - 0.21), 1.97, 1.07, 0.46, 3.96, 1.47)
    for (const i of [0, 1]) {
      const t = k * (1.93 + i * 0.96)
      f.box(0xecd3b3, t, 0.253, 1.02, 0.9, 0.24, 1.1)
      mannequin(f, t, 1.08, i ? (k === 1 ? 0x994a43 : 0x496a77) : 0xeecca8, 0x33404a)
      f.part('lit', 0xffe5bf, t, 3.772, 0.93, 0.2, 0.05, 0.22)
    }
    f.box(0x886845, k * 0.678, 0.61, 1.13, 1.32, 0.95, 0.59)
    f.box(0xffdfb8, k * 0.678, 1.11, 1.13, 1.38, 0.073, 0.63)
    for (let j = 0; j < 3; j++)
      f.box([0xac513d, 0x555247, 0xd9ac71][j], k * (0.27 + j * 0.39), 1.32, 1.22, 0.34, 0.32, 0.25)
  }
  for (let j = 0; j < 6; j++) {
    const t = (w - 0.84) * ((j + 0.5) / 6 - 0.5)
    f.part('pane', bone, t, 1.96, 1.79, (w - 0.84) / 6, 3.72, 1)
    f.box(0x887e6f, t - (w - 0.84) / 12, 1.95, 1.79, 0.046, 3.82, 0.08)
  }
}

function mannequin(f, t, s, coat, pants, base = 0.02) {
  const pose = Math.cos(t * 1.21)
  f.rod(0x4d4642, t, base + 0.038, s, 0.46, 0.063)
  for (const d of both) {
    const ankle = t + 0.143 * d + 0.065 * pose
    const step = s + d * pose * 0.16
    const knee = t + 0.096 * d
    f.link(pants, 0.129, [ankle, base + 0.14, step], [knee, base + 0.535, s + 0.038])
    f.link(pants, 0.166, [knee, base + 0.51, s + 0.038], [t + 0.084 * d, base + 0.937, s])
    f.detail('sphere', charcoal, ankle, base + 0.126, step + 0.062, 0.122, 0.139, 0.256)
    f.box(bone, ankle, base + 0.086, step + 0.066, 0.116, 0.027, 0.239)
    const wrist = t + d * (0.251 - 0.047 * pose)
    const elbow = t + d * (0.282 + 0.041 * pose)
    f.link(coat, 0.122, [t + 0.181 * d, base + 1.388, s], [elbow, base + 1.133, s - 0.041])
    f.link(coat, 0.093, [elbow, base + 1.14, s - 0.041], [wrist, base + 0.913, s + 0.141])
    f.detail('sphere', 0xf8f1de, wrist, base + 0.859, s + 0.141, 0.067, 0.145, 0.069, d * 0.3, -0.24)
  }
  f.detail('bodice', coat, t, base + 1.177, s, 0.478, 0.566, 0.305)
  f.link(0x846c53, 0.014, [t, base + 0.956, s + 0.109], [t, base + 1.42, s + 0.145])
  f.rod(bone, t, base + 1.482, s, 0.112, 0.124)
  f.detail('sphere', bone, t, base + 1.633, s + 0.012, 0.177, 0.252, 0.21, -pose * 0.47, 0.061)
  f.detail('sphere', coat, t, base + 1.443, s - 0.024, 0.288, 0.074, 0.248)
}

function product(f, kind, t, y, s, color, r, featured) {
  switch (kind) {
    case 'camp':
    case 'coffee':
      f.rod(color, t, y + 0.108, s, 0.144, 0.22)
      f.rod(0xded8ce, t, y + 0.219, s, 0.147, 0.024)
      f.box(bone, t, y + 0.128, s + 0.072, 0.065, 0.034, 0.004)
      if (featured) f.detail('oval', color, t + 0.092, y + 0.117, s, 0.102, 0.121, 0.06)
      break
    case 'shoes': {
      const a = 0.33 + (r() - 0.5) * 0.39
      f.detail('sphere', bone, t, y + 0.033, s, 0.284, 0.069, 0.118, a)
      f.detail('sphere', color, t, y + 0.071, s, 0.259, 0.098, 0.116, a)
      f.detail('sphere', color, t + 0.077, y + 0.116, s + 0.023, 0.103, 0.104, 0.112, a)
      if (featured)
        for (let j = 0; j < 3; j++)
          f.box(bone, t - 0.028 + j * 0.027, y + 0.119 + j * 0.005, s, 0.008, 0.012, 0.088, a)
      break
    }
    case 'optical':
      for (const k of both) {
        const tint = featured
          ? [0x183544, 0x285554, 0xae6a38, 0x213763][Math.floor((t * 2.97 + y + 100) % 4)]
          : color
        f.detail('sphere', tint, t + k * 0.049, y + 0.049, s + 0.06, 0.086, 0.063, 0.015)
        if (featured) {
          f.detail('oval', color, t + k * 0.049, y + 0.049, s + 0.061, 0.096, 0.071, 0.023)
          f.box(0xc1b49b, t + k * 0.057, y + 0.067, s + 0.068, 0.019, 0.003, 0.003, 0.1)
          f.rod(0x48372a, t + k * 0.057, y + 0.017, s, 0.013, 0.034)
        }
        f.link(iron, 0.008, [t + k * 0.087, y + 0.07, s + 0.06], [t + k * 0.084, y + 0.048, s - 0.102])
      }
      f.box(brass, t, y + 0.059, s + 0.062, 0.041, 0.006, 0.019)
      break
    case 'home':
    case 'dine':
      for (let i = 0; i < 3; i++) f.rod(i === 2 ? color : bone, t, y + 0.024 + i * 0.038, s, 0.249, 0.042)
      f.rod(brass, t, y + 0.131, s, 0.066, 0.037)
      break
    case 'tech':
      f.box(0x1c2022, t, y + 0.103, s, 0.115, 0.189, 0.022, 0, 0.25)
      f.part('lit', color, t, y + 0.112, s + 0.011, 0.104, 0.158, 0.009, 0, 0.25)
      f.box(silver, t, y + 0.029, s, 0.126, 0.044, 0.126)
      break
    case 'bags':
      f.box(color, t, y + 0.112, s, 0.262, 0.224, 0.136)
      f.box(brass, t, y + 0.149, s + 0.073, 0.048, 0.024, 0.014)
      f.detail('oval', color, t, y + 0.212, s, 0.156, 0.152, 0.128)
      break
    case 'toy':
      f.box(color, t, y + 0.126, s, 0.234, 0.252, 0.229)
      for (const k of both)
        for (const j of both) f.rod(color, t + k * 0.058, y + 0.263, s + j * 0.058, 0.076, 0.04)
      break
    case 'gold':
      f.detail('bodice', 0xfff2d7, t, y + 0.139, s, 0.19, 0.239, 0.149)
      f.detail('oval', 0xc89c43, t, y + 0.168, s + 0.035, 0.119, 0.147, 0.072)
      f.part('bulb', 0xf5f3d6, t, y + 0.103, s + 0.051, 0.022, 0.028, 0.016)
      break
    case 'flower':
      f.rod(0xb9a985, t, y + 0.086, s, 0.147, 0.166)
      for (let j = 0; j < 3; j++) {
        const x = t + (j - 1) * 0.09,
          z = s + r() * 0.138
        f.link(0x326440, 0.013, [t, y + 0.134, s], [x, y + 0.327, z])
        f.detail('sphere', color, x, y + 0.344, z, 0.124, 0.101, 0.134)
      }
      break
    case 'food':
      f.rod(0xffe6c7, t, y + 0.022, s, 0.197, 0.036)
      f.detail('sphere', color, t, y + 0.074, s, 0.174, 0.089, 0.141)
      break
    case 'beauty': {
      const radius = 0.073 + r() * 0.041,
        h = 0.112 + r() * 0.128
      f.rod(color, t, y + h * 0.5, s, radius, h)
      f.rod(0xf3ead7, t, y + h * 0.56, s + 0.001, radius + 0.003, h * 0.511)
      f.rod(charcoal, t, y + h + 0.018, s, radius * 0.64, 0.042)
      if (featured) f.box(0x584a36, t, y + h * 0.622, s + 0.003 + radius / 2, 0.059, 0.013, 0.004)
      break
    }
    default:
      f.box(color, t, y + 0.133, s, 0.21, 0.25, 0.17)
      f.box(0xfef0d3, t, y + 0.116, s + 0.088, 0.081, 0.046, 0.009)
  }
}

function windowScene(f, kind, t, s, r, brand) {
  const tint = () => textiles[Math.floor(r() * 8)]
  if (kind === 'wear') {
    mannequin(f, t - 0.195, s, tint(), tint(), 0.173)
    if (r() > 0.48) mannequin(f, t + 0.312, s - 0.668, tint(), tint(), 0.173)
    return
  }
  if (kind === 'dine' || kind === 'home') {
    if (['Avocado', 'Casper'].includes(brand)) {
      f.box(cedar, t, 0.324, s - 0.21, 1.561, 0.408, 1.617)
      f.box(0xfdf9ee, t, 0.668, s - 0.21, 1.596, 0.326, 1.652)
      for (const j of both) f.detail('sphere', 0xeeeeeb, t + 0.372 * j, 0.881, s - 0.64, 0.731, 0.24, 0.428)
      f.box(tint(), t, 0.852, s + 0.212, 1.619, 0.042, 0.458)
    } else {
      for (const k of both) {
        f.box(cedar, t + 0.548 * k, 0.536, s, 0.389, 0.081, 0.437)
        f.box(cedar, t + 0.732 * k, 0.814, s, 0.061, 0.496, 0.44)
        for (const d of both) f.rod(iron, t + 0.565 * k, 0.354, s + 0.18 * d, 0.037, 0.395)
      }
      f.rod(cedar, t, 0.535, s, 0.109, 0.729)
      f.rod(cedar, t, 0.883, s, 0.876, 0.071)
      for (const k of both) product(f, kind, t + 0.235 * k, 0.922, s, tint(), r, true)
      f.rod(brass, t, 2.812, s, 0.017, 1.063)
      f.part('bulb', 0xffcf8d, t, 2.238, s, 0.381, 0.254, 0.381)
    }
    return
  }
  const optical = kind === 'optical',
    beauty = kind === 'beauty',
    high = optical || beauty || kind === 'shoes'
  f.box(beauty ? 0x4e3726 : 0xcbb493, t, 0.437, s, 1.29, 0.573, 0.69)
  f.box(bone, t, 0.744, s, 1.327, 0.059, 0.707)
  for (let i = 0; i < (high ? 3 : 1); i++) {
    const y = 0.78 + 0.311 * i
    if (i) f.box(beauty ? cedar : silver, t, y - 0.024, s, 1.31, 0.046, 0.378)
    const n = beauty ? 7 : optical ? 5 : 4
    for (let j = 0; j < n; j++) {
      const col = beauty ? bottles[(i + j) % bottles.length] : optical ? 0x222229 : tint()
      product(f, kind, t + 1.251 * ((j + 0.5) / n - 0.5), y, s, col, r, true)
    }
  }
  if (high) for (const k of both) f.rod(brass, t + k * 0.65, 1.068, s - 0.08, 0.027, 0.645)
  if (kind === 'gold') {
    f.part('pane', bone, t, 1.001, s + 0.334, 1.31, 0.423, 1)
    f.box(0xddc586, t, 1.206, s, 0.786, 0.024, 0.69)
  }
}

function backdrop(f, kind, name, t, w, h, depth, r) {
  const color = () => textiles[Math.floor(8 * r())]
  const trim = finishes(name)[1]
  const s = 0.29 - depth
  f.box(trim, t, h - 0.16, s, w - 0.082, 0.057, 0.436)
  f.part('lit', 0xffe3ba, t, h - 0.194, s + 0.186, w - 0.213, 0.016, 0.051)
  if (kind === 'coffee') return capsuleWall(f, t, w, depth)
  if (kind === 'wear') {
    f.box(brass, t, 2.27, s, w - 0.095, 0.04, 0.041)
    for (const k of both) f.rod(trim, t + k * (w * 0.5 - 0.062), 1.25, s, 0.041, 2.383)
    for (let i = -5; i <= 5; i++) {
      const x = t + (i * (w - 0.43)) / 11
      f.rod(brass, x, 2.17, s, 0.015, 0.223)
      f.box(color(), x, 1.57, s, 0.121, 1.046, 0.441, r() * 0.48)
    }
    return
  }
  if (kind === 'dine') {
    for (let i = -5; i <= 5; i++) f.box(0x462f26, t + i * w * 0.087, h * 0.49, s, 0.067, h - 0.16, 0.106)
    f.box(0x805033, t, 0.563, s + 0.183, w - 0.071, 0.988, 0.629)
    f.box(brass, t, 1.076, s + 0.183, w - 0.066, 0.091, 0.739)
    for (const x of [-0.24, 0, 0.24]) {
      if (name === 'Din Tai Fung')
        for (let j = 0; j < 4; j++) f.rod(0xe8b876, t + x * w, 1.202 + 0.126 * j, s + 0.21, 0.425, 0.119)
      else product(f, 'home', t + x * w, 1.132, s + 0.263, color(), r, false)
    }
    return
  }
  for (let i = 0; i < 4; i++) {
    const y = 0.448 + i * 0.497
    f.box(trim, t, y, s, w - 0.098, 0.036, 0.482)
    f.part('lit', 0xffeacf, t, y - 0.015, s + 0.143, w - 0.233, 0.033, 0.047)
    for (let j = 0; j < 6; j++) {
      const x = t + ((j - 2.5) * (w - 0.38)) / 6
      if (stock(f, name, kind, x, y + 0.022, s, i, j)) continue
      if (kind === 'optical' || (kind === 'beauty' && i === 2))
        product(f, kind, x, y + 0.022, s, kind === 'beauty' ? bottles[j % 5] : 0x252b31, r, false)
      else {
        const tall = 0.086 + r() * 0.273
        const col = kind === 'beauty' ? bottles[(j + i) % 5] : color()
        f.box(col, x, y + 0.022 + tall / 2, s, Math.min(0.231, w * 0.094), tall, 0.289)
        f.box(bone, x, y + 0.03 + tall * 0.5, s + 0.147, 0.08, 0.031, 0.006)
      }
    }
  }
}
const primary = new Map(shops.map((s) => [s.id, s]))
export const headHeight = ({ x, level }) => (level ? 4 : x < -62 ? 4.88 : 4.27)
function entrance(s) {
  const fixed = {
    'Kiehl’s': [2.12, 0.64],
    OAKLEY: [3.52, 1.83],
    YETI: [3.2, 0],
    'Victoria’s Secret': [4.12, -1.12],
    UNIQLO: [3.59, -1.88],
    LEGO: [2.81, 0.15],
    'Altar’d State': [3.17, 0],
    Aritzia: [3.94, 1.76],
    LUSH: [3.65, 1.91],
    'J.Crew': [3.03, 1.33],
    TUMI: [2.16, 0],
    COACH: [3.09, 0],
    'Din Tai Fung': [2.49, -0.94],
    Banter: [2.41, 0],
  }
  if (s.kind === 'return') return [0, 0]
  const w = Math.min(s.w * 0.46, fixed[s.brand]?.[0] ?? Math.min(3.571, Math.max(1.864, s.w * 0.287)))
  const mid = fixed[s.brand]?.[1] ?? (s.w < 8 ? 0 : ((s.id % 5) - 2) * s.w * 0.039)
  return [w, Math.sign(mid) * Math.min(Math.abs(mid), Math.max(0, (s.w - w) / 2 - 1.2))]
}
function oakley(f, w, wall, rim, near) {
  const bar = w * 0.182
  const t = -w / 2 + bar * 0.549
  f.box(wall, t, 1.64, -0.044, bar, 3.28, 0.333)
  f.veneer('mineral', 0x32383e, t, 1.63, 0.13, bar - 0.013, 3.21)
  f.veneer('nickel', 0x706e69, t, 1.647, 0.144, bar - 0.297, 3.19)
  f.brand('OAKLEY oval', t, 1.804, 0.156, bar * 0.787, 0.965, 0, near ? 0.101 : 0)
  for (const k of both) f.box(rim, t + k * (bar / 2 - 0.091), 1.61, 0.146, 0.02, 3.22, 0.02)
}
function header(f, s, h, height, near) {
  const w = s.w,
    brand = s.name === 'Lids · Nordstrom' ? 'Lids lit' : s.brand
  const [wall, trim, rim] = finishes(brand)
  const style = signs[brand][0]
  const y = (h + height) / 2
  const side = s.kind === 'return'
  const black = brand === 'Kiehl’s',
    oaks = brand === 'OAKLEY'
  f.box(wall, 0, y, -0.138, w, height - h, 0.467)
  f.veneer(style, wall, 0, y, 0.101, w - 0.008, height - h - 0.012)
  f.box(trim, 0, h + 0.019, 0.047, w, 0.068, 0.202)
  if (!oaks && !black) {
    if (['blue', 'walnut', 'cream', 'bronze', 'linen', 'pearl'].includes(style)) {
      f.box(rim, 0, height - 0.082, 0.133, w - 0.018, 0.062, 0.117)
      f.box(rim, 0, h + 0.084, 0.111, w - 0.018, 0.022, 0.065)
    }
    if (style === 'oak' || style === 'cherry') f.box(trim, 0, height - 0.052, 0.141, w, 0.122, 0.099)
  }
  if (side) {
    if (oaks) {
      f.brand('OAKLEY oval', 0, y, 0.118, w * 0.557, 0.617, 0, near ? 0.039 : 0)
    } else if ((s.w > 10 && s.w < 28) || (black && s.w > 5.1) || ['UNIQLO', 'COACH'].includes(brand)) {
      f.brand(brand, 0, y, 0.126, Math.min(4.862, w * 0.716), 0.72, 0, near ? 0.031 : 0)
    }
    return
  }
  const type = oaks ? 'OAKLEY type' : brand
  const width = black
    ? 2.02
    : oaks
      ? 4.232
      : ['LEGO', 'UNIQLO', 'T-Mobile', 'lululemon'].includes(brand)
        ? 2.01
        : Math.min(w * 0.743, signs[type][1] >= 650 ? 7.261 : 5.857)
  const cap = Math.min(height - h - 0.114, oaks ? 0.563 : black ? 0.849 : signs[type][1] <= 250 ? 1.076 : 0.843)
  const shift = black ? 1.483 : oaks ? 1.848 : brand === 'Lids lit' ? 0.72 : 0
  const show = brand === 'Lids lit' ? 1.74 : width
  f.brand(type, shift, y, 0.118, show, cap, 0, near ? (oaks ? 0.067 : 0.049) : 0)
}
// On a glazing return, end the divider inside the shop. Extending it all
// the way to the front plane would seal the other window across the corner.
const cornerPosts = new Map()
for (const s of [...shops, ...returns]) {
  for (const k of both) {
    const x = s.x + (Math.cos(s.a) * k * s.w) / 2,
      z = s.z + (Math.sin(s.a) * k * s.w) / 2
    const key = [s.id, Math.round(x * 100), Math.round(z * 100)].join('/')
    const sides = cornerPosts.get(key) || []
    sides.push([s, k])
    cornerPosts.set(key, sides)
  }
}
const corners = new Map()
for (const sides of cornerPosts.values())
  if (sides.length > 1)
    for (const [s, k] of sides) {
      const ends = corners.get(s) || new Set()
      ends.add(k)
      corners.set(s, ends)
    }
export function storefront(batch, s, near) {
  const { x, z, a, w, brand, level } = s
  const f = batch.frame(x, z, a, level * upper)
  const room = roomByID.get(s.id)
  if (room && rooms[room.slug]) return rooms[room.slug](batch, room, near, s)
  if (s === sephora) return beautyDisplay(f, near)
  const side = s.kind === 'return'
  const { kind } = primary.get(s.id)
  if (serviceFront(brand)) {
    if (!side) return counter(f, s, near, headHeight(s))
    f.box(finishes(brand)[0], 0, 2, -0.14, w, 4, 0.315)
    f.brand(brand, 0, 3.321, 0.023, w - 0.213, 0.788, 0, near ? 0.036 : 0)
    return
  }
  const fascia = s.name === 'Lids · Nordstrom' ? 'Lids lit' : brand
  const [wall, trim, rim, inside] = finishes(fascia)
  const style = signs[fascia][0]
  const r = randomStream(s.id)
  const high = headHeight(s),
    h = high - (['LEGO', 'UNIQLO'].includes(brand) ? 1.298 : 1.047 + 0.117 * r())
  const [open, offset] = entrance(s)
  const depth = side ? 1.79 : Math.min(5.14, 2.83 + 0.119 * w)
  const black = brand === 'Kiehl’s',
    oaks = brand === 'OAKLEY'
  const jamb = ['cream', 'walnut', 'blue', 'linen', 'brick'].includes(style) ? 0.238 : 0.116
  header(f, s, h, high, near)
  f.box(inside, 0, h - 0.026, -depth / 2, w, 0.052, depth)
  f.box(0xb8aa96, 0, 0.045, -depth / 2, w, 0.043, depth)
  f.box(inside, 0, h * 0.5, -depth - 0.046, w, h, 0.094)
  const n = Math.max(1, Math.round(w / 2.74))
  for (let i = 0; i < n; i++) {
    const t = w * ((i + 0.5) / n - 0.5)
    f.part('bounce', inside, t, h * 0.496, -depth + 0.015, w / n - 0.011, h * 0.973, 1)
    if (!near) continue
    f.rod(0x383839, t, h - 0.134, -0.921, 0.177, 0.162)
    f.part('bulb', black ? 0xffd598 : 0xffefce, t, h - 0.222, -0.921, 0.162, 0.053, 0.162)
    if (!side && w / n > 1.298) {
      backdrop(f, kind, brand, t, w / n, h, depth, r)
      if (black) {
        f.veneer('brick', 0x794c35, t, h * 0.5, -depth + 0.069, w / n - 0.025, h - 0.114)
        for (const k of both)
          f.rod(0x3b2b22, t + k * ((w / n) * 0.5 - 0.097), 1.439, -depth + 0.157, 0.099, 2.79)
        f.print('apothecary-card', t, 2.514, -depth + 0.246, Math.min((w / n) * 0.829, 1.662), 0.683, 0, 1.26)
      } else if (oaks && i % 3 === 1) {
        f.print('spectrum', t, 1.481, -depth + 0.71, Math.min((w / n) * 0.767, 1.648), 2.43, 0, 1.053)
      }
    }
  }
  const metal = black || oaks ? silver : rim
  for (const k of both) {
    const t = k * (w / 2 - jamb * 0.5)
    const joined = corners.get(s)?.has(k)
    const shell = joined ? 0.187 : depth
    f.box(wall, t, h / 2, -shell / 2 + 0.061, jamb, h, shell + 0.139)
    f.veneer(black ? 'brick' : style, black ? 0x543831 : wall, t, h / 2, 0.143, jamb, h)
    if (!near) continue
    f.box(metal, k * (w / 2 - jamb), h / 2, 0.088, 0.036, h, 0.137)
  }
  if (!side) {
    // Closed, double-leaf glazed doors recessed behind the two display bays.
    // Only the two independently authored interiors have passable openings.
    for (const k of both) {
      const t = offset + (k * open) / 4
      f.part('pane', bone, t, h * 0.5, -0.199, open / 2 - 0.022, h - 0.099, 1)
      f.box(trim, offset + (k * open) / 2, h / 2, -0.134, 0.095, h, 0.39)
      f.box(trim, offset + k * 0.019, h / 2, -0.201, 0.026, h, 0.058)
      f.box(metal, t, 0.105, -0.197, open * 0.5 - 0.043, 0.085, 0.047)
      if (!near) continue
      f.rod(metal, offset + k * 0.153, 1.159, -0.047, 0.038, 0.957)
      for (const y of [0.727, 1.586]) f.box(metal, offset + k * 0.153, y, -0.128, 0.041, 0.041, 0.167)
    }
    f.box(trim, offset, h - 0.086, -0.08, open + 0.113, 0.127, 0.33)
    if (near) f.part('lit', 0xfff1d4, offset, h - 0.153, -0.193, open - 0.074, 0.018, 0.038)
  }
  const panes = side
    ? [[-w / 2 + jamb, w / 2 - jamb]]
    : [
        [-w / 2 + jamb, offset - open / 2 - 0.048],
        [offset + open / 2 + 0.048, w / 2 - jamb],
      ]
  if (oaks && !side) {
    oakley(f, w, wall, rim, near)
    panes[0][0] = -w / 2 + w * 0.193
  }
  for (const [lo, hi] of panes) {
    const span = hi - lo,
      t = (lo + hi) / 2
    const count = Math.max(1, Math.round(span / 2.014)),
      width = span / count
    const sill = kind === 'gold' ? 0.461 : black ? 0.297 : 0.16
    f.box(trim, t, sill / 2, 0, span, sill, 0.17)
    f.box(metal, t, sill, 0.022, span, 0.036, 0.189)
    f.part('lit', 0xffe7c4, t, h - 0.106, -0.332, span - 0.194, 0.029, 0.067)
    if (!near) continue
    for (let i = 0; i < count; i++) {
      const u = lo + width * (i + 0.5)
      if (i) f.box(trim, u - width * 0.5, h * 0.5, -0.014, 0.046, h, 0.125)
      f.part('pane', bone, u, (h + sill) / 2, -0.019, width - 0.02, h - sill - 0.03, 1)
      if (width > 1.424) {
        f.box(black ? 0x8e5b37 : inside, u, 0.119, -0.897, width - 0.01, 0.122, 1.481)
        if (kind === 'food') confectionery(f, u, -0.871, brand, i)
        else if (!feature(f, brand, kind, u, -0.871, i + (lo > 0 ? 3 : 0)))
          windowScene(f, kind, u, -0.871, r, brand)
      }
    }
    if (black) {
      if (span > 2.32) {
        const u = t + (lo < 0 ? -0.521 : 0.56)
        f.box(0x452c1f, u, 1.991, -0.357, 0.718, 1.066, 0.029)
        f.print('apothecary', u, 1.991, -0.34, 0.668, 1.019, 0, 1.031)
        for (const k of both) f.rod(iron, u + k * 0.239, 2.793, -0.351, 0.013, 0.546)
      }
      f.veneer('brick', 0x503630, t, sill / 2, 0.093, span, sill - 0.032)
      f.box(trim, t, h - 0.322, -0.022, span, 0.048, 0.102)
    }
  }
}

function popDispenser(f, w, d, brand) {
  f.box(0xfce9da, 0, 1.074, 0, w, 2.119, d)
  for (const k of both) {
    const front = k * d * 0.5
    f.box(0xc21c23, 0, 1.989, front, w, 0.36, 0.067)
    f.brand(brand, 0, 1.992, front + k * 0.044, w * 0.856, 0.29, k > 0 ? 0 : Math.PI)
    f.box(charcoal, 0.078, 1.13, front, w - 0.327, 1.217, 0.082)
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 3; j++)
        f.box(
          textiles[(i + j) % 8],
          0.078 + (i - 1.5) * 0.302,
          0.751 + j * 0.389,
          front + k * 0.042,
          0.24,
          0.3,
          0.018,
        )
    }
    f.box(charcoal, 0, 0.304, front, 0.687, 0.283, 0.073)
    f.box(0xc21c23, k * w * 0.412, 0.334, front, 0.069, 0.32, 0.112)
  }
}

export function kiosk(batch, s, near) {
  const { x, z, a, w, d, kind, brand } = s
  const f = batch.frame(x, z, a, 0)
  if (brand === 'POP MART') return popDispenser(f, w, d, brand)
  if (kind === 'bike') return cycleStand(f, w, d, near)
  const [wall, trim, rim, top] = finishes(brand)
  const cap = kind === 'coffee' || (kind === 'food' && brand !== 'See’s Candies')
  const height = cap ? 2.681 : 2.214
  const r = randomStream(s.id)
  const foot = Math.min(0.59, d * 0.34)
  f.box(trim, 0, 0.099, 0, w - 0.121, 0.188, d - 0.121)
  for (const k of both) {
    const b = k === 1 ? 0 : Math.PI
    f.box(wall, 0, 0.539, (k * (d - foot)) / 2, w, 0.783, foot)
    f.box(top, 0, 0.963, (k * (d - foot)) / 2, w + 0.014, 0.08, foot + 0.018)
    f.veneer(cap ? 'reeds' : signs[brand][0], wall, 0, 0.552, k * (d * 0.5 + 0.007), w - 0.037, 0.711, b)
    f.box(rim, 0, 0.191, k * d * 0.5, w, 0.073, 0.026)
    if (kind === 'coffee' || brand === 'See’s Candies')
      f.brand(brand, 0, 0.537, k * (d * 0.5 + 0.017), w * 0.667, 0.523, b)
    if (cap) {
      f.box(wall, 0, height - 0.23, k * (d / 2 - 0.108), w, 0.527, 0.207)
      f.brand(brand, 0, height - 0.223, k * (d / 2 + 0.004), w * 0.812, 0.43, b, near ? 0.037 : 0)
    }
    if (near && (kind === 'food' || kind === 'coffee')) foodIsland(f, s, k, foot)
    else if (near && !islandDisplay(f, s, k, foot)) {
      const count = Math.max(4, Math.floor(w / 0.283))
      for (let i = 0; i < count; i++) {
        const t = (w - 0.402) * ((i + 0.5) / count - 0.5)
        const col = textiles[i % 8]
        product(f, kind, t, 1.008, k * (d * 0.5 - foot * 0.55), col, r, true)
      }
      if (kind === 'gold' || kind === 'beauty') {
        f.part('pane', bone, 0, 1.193, k * (d / 2 - 0.05), w - 0.18, 0.37, 1, b)
        for (const j of both) f.rod(rim, j * (w * 0.5 - 0.096), 1.194, k * (d / 2 - 0.05), 0.027, 0.375)
        f.box(rim, 0, 1.384, k * (d / 2 - 0.05), w - 0.152, 0.034, 0.05)
      }
    }
    f.box(trim, k * (w / 2 - 0.119), 0.57, 0, 0.218, 0.811, d - 2 * foot)
    if (cap) {
      f.box(wall, k * (w - 0.21) * 0.5, height - 0.229, 0, 0.21, 0.524, d - 0.409)
      f.brand(brand, k * (w * 0.5 + 0.012), height - 0.228, 0, d - 0.304, 0.442, -k * half)
      for (const j of both) f.rod(trim, k * (w / 2 - 0.132), 1.65, j * (d / 2 - 0.11), 0.077, 1.431)
    } else {
      f.rod(trim, k * w * 0.284, height / 2, 0, 0.047, height)
      f.brand(brand, 0, height - 0.231, k * 0.081, w * 0.76, 0.371, b, near ? 0.026 : 0)
    }
  }
  if (cap) {
    f.box(rim, 0, height + 0.054, 0, w + 0.034, 0.097, d + 0.034)
    f.part('lit', 0xffe9be, 0, height - 0.071, 0, w - 0.128, 0.085, d - 0.178)
  } else {
    f.box(wall, 0, height - 0.23, 0, w * 0.867, 0.449, 0.149)
    f.box(rim, 0, height, 0.001, w * 0.892, 0.046, 0.156)
  }
}
