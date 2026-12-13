import { cream, half, iron, wood } from '../city/kit.js'

// Saturday at SW Park and Montgomery, looking south from the market stop.
// The organizer confirms the site and yellow information tent. These temporary
// pitches, colours and product displays are illustrative, not a vendor roster.
// https://www.portlandfarmersmarket.org/our-markets/psu/
const booths = [
  // metres across and along the Park Blocks, facing, fly colour, chalkboard
  [3.25, 8.7, 2.79, 0xe9dfc4, 'APPLES'],
  [-3.16, 10.91, -2.68, 0x447667, 'GREENS'],
  [3.34, 14.23, 1.78, 0xb95332, 'BREAD'],
  [-3.34, 15.8, -1.66, 0xdad7b5, 'PEARS'],
  [0, 19.67, Math.PI, 0xf4b721, 'INFO'],
  [10.87, 24.62, half, 0x6b8292, 'ROOTS'],
  [-10.08, 26.06, -half, 0xb45c44, 'APPLES'],
  [11.41, 30.18, half, 0xede5d5, 'PEARS'],
  [-10.56, 31.71, -half, 0x487266, 'BREAD'],
  [2.33, 42.62, 2.98, 0xeee4bf, 'GREENS'],
  [-3.1, 45.71, -2.56, 0x677f96, 'ROOTS'],
]

const produce = {
  APPLES: [0xcf442c, 0xa8be50, 0xb53226],
  GREENS: [0x578142, 0x829846, 0x366d45],
  BREAD: [0xc8823b, 0xebae5f, 0xb87130],
  PEARS: [0xb3c648, 0xefbe42, 0xabb243],
  ROOTS: [0xf3892f, 0x924159, 0xe0ba75],
}

function crate(f, x, item, i, near) {
  const color = produce[item][i]
  f.box(wood, x, 0.94, 0.87, 0.68, 0.22, 0.56)
  if (!near) {
    f.box(color, x, 1.08, 0.87, 0.62, 0.13, 0.52)
    return
  }
  for (const y of [0.9, 1]) f.box(0xe0af70, x, y, 1.16, 0.68, 0.076, 0.052)
  const long = item === 'BREAD',
    leafy = item === 'GREENS'
  const cols = leafy ? 3 : 4,
    rows = long ? 1 : 3
  for (let j = 0; j < cols * rows; j++) {
    const dx = (((j % cols) + 0.5 - cols / 2) * 0.63) / cols
    const z = 0.87 + (Math.floor(j / cols) + 0.5 - rows / 2) * 0.158
    const w = leafy ? 0.24 : 0.16
    f.part('crown', color, x + dx, 1.09 + (j % 3) * 0.018, z, w, leafy ? 0.31 : 0.19, long ? 0.57 : w)
  }
  f.box(cream, x, 1.03, 1.196, 0.19, 0.087, 0.012)
}

function stand(f, near, color, item) {
  const info = item === 'INFO'
  f.part('tent', color, 0, 2.82, 0, 3.21, 0.93, 3.21)
  f.box(color, 0, 2.23, 0, 3.21, 0.26, 3.21)
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      f.box(cream, side * 1.44, 1.04, end * 1.44, 0.067, 2.43, 0.067)
      if (near) f.link(iron, 0.036, [side * 1.44, 1.79, end * 1.44], [side, 2.12, end * 1.44])
    }
  }
  f.box(wood, -0.29, 0.8, 0.87, 2.22, 0.11, 0.72)
  f.box(info ? cream : color, -0.29, 0.42, 0.89, 2.17, 0.71, 0.63)
  f.box(0x684733, 0, 0.26, -0.96, 2.28, 1.06, 0.55)
  for (const x of [-1.26, 0.68]) f.box(wood, x, 0.26, 0.87, 0.08, 1.05, 0.52)
  if (info) {
    f.sign('FARMERS MARKET', 0, 2.22, 1.61, 2.96, 0.26, '#f4b721', '#243c35')
    f.sign('SATURDAY', -0.29, 0.5, 1.22, 1.73, 0.31, '#ebdfbf', '#294e39')
    for (let j = 0; j < 4; j++) f.box(j % 2 ? cream : 0x80a99d, -1 + j * 0.47, 0.92, 0.94, 0.32, 0.13, 0.42)
  } else {
    for (let i = 0; i < 3; i++) crate(f, -1.01 + 0.72 * i, item, i, near)
  }
  if (!near) return
  // Set the chalkboard beside the table, with extra stock and flowers behind it.
  for (const side of [-1, 1]) f.box(wood, 1.11, 0.42, 1 + side * 0.16, 0.52, 1.31, 0.05, 0, -side * 0.25)
  f.box(iron, 1.11, 0.64, 1.145, 0.47, 0.7, 0.046, 0, -0.25)
  f.sign(item, 1.11, 0.8, 1.153, 0.437, 0.112, '#243331', '#ffe6b6')
  for (let j = 0; j < 3; j++) {
    f.box(cream, 1.11, 0.66 - 0.089 * j, 1.18 + 0.023 * j, 0.27 - 0.04 * j, 0.015, 0.013)
    f.box(0xc79960, -0.75 + j * 0.38, 0.98, -1, 0.32, 0.4, 0.46)
  }
  for (const x of [0.52, 0.91]) {
    f.rod(0x86978c, x, 0.98, -0.94, 0.33, 0.39)
    for (let j = -2; j <= 2; j++) {
      const end = [x + 0.09 * j, 1.6 - 0.08 * Math.abs(j), -0.94 + 0.1 * (j % 2)]
      f.link(0x4f7334, 0.026, [x, 1.11, -0.94], end)
      f.part('crown', j % 2 ? 0xffc031 : 0xc44937, ...end, 0.17, 0.18, 0.17)
    }
  }
}

export function market(index, { rect }) {
  const a = 0.367,
    u = Math.cos(a),
    v = Math.sin(a)
  for (const [t, s, turn, color, item] of booths) {
    const x = -611 + u * t - v * s,
      z = -594 + v * t + u * s
    rect(x, z, a + turn, 3, 3, 3.28)
    index(x, z, (frame, near) => stand(frame(x, z, a + turn), near, color, item))
  }
}
