import { at, contact, glass, turn, sides } from '../../web/tigard/fixtures.js'
import { register, espresso, cups } from '../../web/tigard/food.js'
const roast = 0x55372c,
  cedar = 0x825e49,
  espressoBlack = 0x26201f,
  steel = 0xb3aba2,
  chalk = 0xf8edd9,
  red = 0xae2632

function facade(f, near) {
  f.veneer('reclaimed', cedar, 0, 3.706, 0.096, 7.616, 1.117)
  f.brand('85C illuminated', 0, 3.734, 0.127, 4.445, 0.804, 0, near ? 0.078 : 0)
  for (const k of sides) {
    f.veneer('reclaimed', cedar, k * 3.563, 1.597, 0.096, 0.48, 3.184)
    glass(f, k * 2.395, 1.594, -0.056, 1.779, 3.118)
    f.box(steel, k * 2.391, 0.132, -0.054, 1.785, 0.203, 0.052)
    f.box(steel, k * 1.49, 1.575, -0.053, 0.029, 3.132, 0.046)
    if (!near) continue
    glass(f, k * 2.514, 1.564, 0.036, 1.529, 3.027)
    f.box(steel, k * 1.745, 1.576, 0.033, 0.026, 3.105, 0.046)
    f.box(steel, k * 2.516, 0.116, 0.031, 1.55, 0.156, 0.059)
    f.rod(espressoBlack, k * 1.866, 1.267, 0.125, 0.033, 1.216)
    for (const y of [0.721, 1.808]) f.box(steel, k * 1.864, y, 0.074, 0.039, 0.041, 0.136)
  }
  if (!near) return
  f.box(espressoBlack, 0, 0.029, -0.565, 2.766, 0.009, 1.046)
  for (let i = -14; i <= 14; i++) f.box(roast, 0, 0.035, -0.565 + i * 0.035, 2.753, 0.004, 0.006)
  f.box(red, 0, 0.034, -0.069, 2.754, 0.008, 0.035)
  f.box(espressoBlack, -2.514, 1.388, -0.086, 0.59, 0.862, 0.026)
  f.print('bakery-0', -2.514, 1.592, -0.068, 0.546, 0.288)
  f.sign('FRESH BREAD', -2.514, 1.304, -0.067, 0.539, 0.102, '#2e2823', '#fff5dd')
  f.sign('85°C', -2.514, 1.122, -0.066, 0.314, 0.132, '#b32433', '#fff7eb')
}
function corner(f, near, length) {
  // The return runs from the far end of the same room back to its short face.
  const x = (d) => length / 2 - d
  f.veneer('reclaimed', cedar, 0, 3.707, 0.075, length, 1.122)
  for (const [a, b] of [
    [0, 0.413],
    [11.62, 12.36],
    [30.905, 31.38],
  ])
    f.veneer('reclaimed', cedar, x((a + b) / 2), 1.58, 0.072, b - a, 3.14)
  f.veneer('reeds', 0x383437, x(23.715), 2.135, 0.117, 2.279, 4.263)
  f.brand('85°C Bakery Café', x(23.715), 2.44, 0.31, 1.551, 0.884, 0, near ? 0.034 : 0)
  f.brand('85C illuminated', x(17.37), 3.715, 0.114, 4.905, 0.898, 0, near ? 0.077 : 0)
  for (const [a, b, n] of [
    [0.413, 11.62, 5],
    [24.85, 30.906, 3],
  ]) {
    const width = (b - a) / n
    f.veneer('reclaimed', cedar, x((a + b) / 2), 0.32, 0.074, b - a, 0.604)
    for (let i = 0; i < n; i++) {
      const t = x(a + width * (i + 0.5))
      glass(f, t, 1.901, -0.084, width - 0.011, 2.46)
      f.box(steel, t + width / 2, 1.897, -0.081, 0.018, 2.471, 0.034)
    }
  }
  for (let i = 0; i < 5; i++) {
    const s = -0.218 + i * 0.055,
      t = x(21.48 + i * 0.07)
    glass(f, t, 1.56, s, 1.787, 3.017)
    for (const k of sides) f.box(steel, t + k * 0.898, 1.566, s, 0.039, 3.07, 0.05)
    f.box(steel, t, 0.139, s, 1.792, 0.208, 0.052)
  }
  if (near) {
    for (const y of [0.077, 3.1]) f.box(0x62605b, x(17.47), y, -0.031, 10.22, 0.011, 0.022)
    for (const t of [x(22.587), x(12.352)]) f.box(steel, t, 1.584, 0.087, 0.057, 3.074, 0.079)
  }
}

function loaf(f, x, y, s, i) {
  const top = y + 0.061
  contact(f, x, y, s, 0.172, 0.144)
  if (i === 0) {
    f.detail('bun', 0xefd1a6, x, y + 0.046, s, 0.157, 0.092, 0.133)
    for (let j = -2; j <= 2; j++)
      f.detail(
        'bun',
        j % 2 ? 0x995080 : 0xf2cb93,
        x + j * 0.023,
        top - 0.011 - j * j * 0.002,
        s,
        0.019,
        0.096 - j * j * 0.006,
        0.128,
        0.267,
      )
  } else if (i === 1) {
    f.detail('bezel', 0xc17a34, x, y + 0.032, s, 0.151, 0.062, 0.121)
    for (let j = -1; j <= 1; j++)
      f.detail('bun', j ? 0xe59749 : 0xe49a42, x + j * 0.046, top + 0.012, s, 0.061, 0.059, 0.112)
  } else if (i === 2) {
    f.detail('bun', 0xd2944d, x, y + 0.048, s, 0.154, 0.094, 0.138)
    f.detail('loop', 0xf8eead, x, top + 0.014, s, 0.099, 0.091, 0.087, 0, turn)
    f.detail('bun', 0xf5d973, x, top + 0.017, s, 0.074, 0.03, 0.072)
  } else {
    f.detail('bun', i === 3 ? 0x864123 : 0xd48b43, x, y + 0.043, s, 0.174, 0.083, 0.11)
    for (let j = -1; j < 2; j++)
      f.detail(
        'bezel',
        i === 3 ? 0xf1c58c : chalk,
        x + j * 0.036,
        top + 0.019 - j * j * 0.007,
        s,
        0.009,
        0.01,
        0.066,
        0.47,
      )
  }
}
function gateau(f, x, y, s, i) {
  contact(f, x, y, s, 0.251, 0.251)
  const cream = [0xffecd8, 0x734321, 0xf7dfc9, 0xffecbd][i]
  f.rod(chalk, x, y + 0.003, s, 0.246, 0.006)
  f.detail('round', cream, x, y + 0.068, s, 0.221, 0.122, 0.221)
  f.rod(i === 1 ? roast : 0xc48151, x, y + 0.075, s, 0.222, 0.012)
  f.detail('round', i === 2 ? 0x875333 : cream, x, y + 0.127, s, 0.224, 0.009, 0.224)
  for (let j = 0; j < 6; j++) {
    const a = (j * Math.PI) / 3
    const u = x + 0.079 * Math.cos(a),
      v = s + 0.079 * Math.sin(a)
    f.detail('pearl', chalk, u, y + 0.145, v, 0.044, 0.044, 0.044)
    f.detail('pearl', [0xc93637, 0x723c24, 0x37211c, 0xc5872d][i], u, y + 0.166, v, 0.027, 0.033, 0.027)
  }
}
function chilled(f, x, y, s, i) {
  contact(f, x, y, s, 0.11, 0.1)
  const paint = [0xcba877, 0xddcfad, 0xebbbd6, 0xa6b681][i]
  f.detail('bezel', paint, x, y + 0.084, s, 0.096, 0.159, 0.092)
  f.rod(steel, x, y + 0.172, s, 0.066, 0.024)
  f.rod(milkColor, x, y + 0.19, s, 0.058, 0.02)
  f.box(red, x, y + 0.078, s + 0.046, 0.066, 0.075, 0.003)
  f.brand('85°C Bakery Café', x, y + 0.081, s + 0.049, 0.058, 0.039)
}
const milkColor = 0xf7f0de
function cabinet(f, kind, w, span, y) {
  const bread = kind === 'bread',
    cake = kind === 'cake'
  const n = Math.round(span / 1.411),
    bay = span / n
  f.veneer(
    bread ? 'oak' : 'walnut',
    bread ? 0xc99e71 : 0x514237,
    0,
    (y + 0.132) / 2,
    w / 2 + 0.002,
    span - 0.019,
    y - 0.204,
  )
  for (let j = 0; j < n; j++) {
    const t = (j + 0.5) * bay - span / 2
    glass(f, t, (y + 1.61) / 2, w / 2 + 0.008, bay - 0.036, 1.572 - y)
    if (bread)
      for (let k = 0; k < 3; k++) {
        const h = y + 0.201 + k * 0.292
        f.box(steel, t, h - 0.124, w / 2 + 0.031, bay - 0.039, 0.016, 0.028)
        f.box(espressoBlack, t - 0.174, h - 0.088, w / 2 + 0.056, 0.217, 0.016, 0.062)
        for (const end of [-0.258, -0.09]) f.box(steel, t + end, h - 0.092, w / 2 + 0.023, 0.012, 0.024, 0.04)
      }
    for (let row = 0; row < 4; row++) {
      const base = y + 0.078 + row * 0.292
      const seed = (j + row * 2) % 5
      const label = bread
        ? ['Marble Taro', 'Brioche', 'Milk Pudding', 'Chocolate', 'Milk Bread'][seed]
        : cake
          ? ['Strawberry', 'Chocolate', 'Tiramisu', 'Cheesecake'][(j + row) % 4]
          : 'Milk tea'
      f.box(espressoBlack, t + 0.23, base + 0.033, w / 2 + 0.019, 0.331, 0.082, 0.024)
      f.sign(label, t + 0.23, base + 0.034, w / 2 + 0.033, 0.308, 0.062, '#312721', '#ffefdb')
      f.box(cake ? 0x9c8e7a : 0x806040, t, base, w * 0.174, bay - 0.12, 0.012, w * 0.561)
      if (bread) {
        for (let q = 0; q < 2; q++)
          for (let i = -2; i <= 2; i++) {
            if (q === 0 && (i + row + j + 13) % 7 === 0) continue
            const delta = Math.sin(i * 6.82 + row * 7.7 + q * 4 + j) * 0.009
            loaf(f, t + i * 0.217 + delta, base + 0.007, w * 0.072 + q * 0.176 + delta, seed)
          }
      } else if (cake) {
        for (let i = -1; i <= 1; i++) gateau(f, t + i * 0.329, base + 0.009, w * 0.21, (j + row) % 4)
      } else {
        for (let i = 0; i < 7; i++) chilled(f, t + (i - 3) * 0.157, base + 0.007, w * 0.26, row)
      }
    }
    if (bread && j % 2 === 0) {
      f.box(roast, t, 1.73, 0.123, 0.422, 0.162, 0.087)
      f.sign('FRESH BREAD', t, 1.735, 0.173, 0.397, 0.089, '#46352a', '#ffe5af')
    }
  }
  for (const k of sides) glass(f, k * (span / 2 - 0.018), (y + 1.636) / 2, 0, w - 0.014, 1.603 - y, turn)
}

function till(f, span, side, y, pay) {
  f.veneer('walnut', 0x694331, 0, (y + 0.112) / 2, side / 2 + 0.002, span - 0.019, y - 0.192)
  if (pay) {
    for (const x of [-1.617, 0.177, 1.712]) {
      f.box(0x271f1b, x, 1.039, 0.078, 0.388, 0.197, 0.258)
      register(f, x, 0.052, 0, 'bakery-cafe')
      f.box(espressoBlack, x - 0.342, 1.018, 0.282, 0.161, 0.156, 0.07)
      f.box(steel, x - 0.342, 1.108, 0.262, 0.169, 0.038, 0.207, 0, -0.244)
      f.box(0x234450, x - 0.342, 1.128, 0.26, 0.148, 0.021, 0.183, 0, -0.244)
    }
  } else {
    cups(f, -0.781, y + 0.009, 0.076, 4, 'tea')
    f.box(espressoBlack, 0.36, 1.176, 0.228, 0.693, 0.46, 0.028)
    f.print('bakery-cafe', 0.36, 1.198, 0.247, 0.664, 0.335)
    for (let j = 0; j < 5; j++) {
      f.box(0xb12132, 1.191, 0.997 + j * 0.092, -0.007, 0.647, 0.091, 0.431)
      f.box(milkColor, 1.191, 1.038 + j * 0.092, -0.007, 0.653, 0.019, 0.442)
      f.brand('85°C Bakery Café', 1.19, 0.998 + j * 0.092, 0.216, 0.151, 0.074)
    }
  }
}
function tray(f) {
  // Separate stacked trays, tongs, and a bin for liners at the entrance.
  f.veneer('walnut', 0x6b4938, 0, 0.468, 0.417, 1.26, 0.756)
  for (const k of sides)
    for (let i = 0; i < 11; i++) {
      f.detail('bezel', k === 1 ? roast : 0xad2524, k * 0.302, 0.926 + i * 0.025, 0.026, 0.515, 0.029, 0.36)
      f.box(0xf5efd5, k * 0.302, 0.942 + i * 0.025, 0.026, 0.473, 0.003, 0.31)
    }
  for (let j = 0; j < 4; j++) {
    const t = (j - 1.5) * 0.245
    f.rod(steel, t, 1.04, -0.248, 0.169, 0.238)
    for (const k of sides) f.link(steel, 0.021, [t, 1.093, -0.221], [t + k * 0.055, 1.266, -0.29])
  }
}

function bakehouse(f, w, len) {
  // Brick returns around a dark framed pass-through.
  const front = len / 2 + 0.003
  for (const k of sides) f.veneer('brick', 0xb15635, k * (w / 2 - 0.447), 1.486, front, 0.894, 2.949)
  f.veneer('brick', 0xad5034, 0, 0.494, front, w - 1.788, 0.938)
  f.veneer('brick', 0xa85634, 0, 2.416, front, w - 1.788, 1.041)
  f.veneer('brick', 0xb85839, -w / 2 - 0.003, 1.481, 0, len, 2.893, turn)
  for (const k of sides) f.box(espressoBlack, k * 1.006, 1.443, front, 0.052, 0.922, 0.043)
  f.box(espressoBlack, 0, 1.884, front, 2.033, 0.036, 0.041)
  glass(f, 0, 1.432, front - 0.009, 2.014, 0.882)
  f.box(steel, 0, 1.144, front - 0.036, 2.01, 0.032, 0.047)
  for (let i = 0; i < 6; i++) {
    f.box(0xc0955f, (i - 2.5) * 0.283, 1.233, front - 0.052, 0.224, 0.145, 0.075)
    f.box(chalk, (i - 2.5) * 0.283, 1.259, front - 0.012, 0.222, 0.037, 0.003)
  }
  f.part('lit', 0xffdf99, 0, 1.814, front - 0.046, 1.951, 0.02, 0.023)
}
function bar(f, length) {
  f.veneer('subway', 0xf1ece0, 0, 1.985, 0, length, 2.09)
  for (let i = 0; i < 5; i++) {
    const t = (i - 2) * 1.475
    f.box(espressoBlack, t, 2.702, 0.226, 0.038, 0.479, 0.046)
    f.box(espressoBlack, t, 2.235, 0.227, 1.425, 0.757, 0.063)
    f.print(i === 0 ? 'bakery-cafe' : 'bakery-' + (i - 1), t, 2.235, 0.262, 1.391, 0.713, 0, 1.153)
  }
  espresso(f, -2.651, 0.967, 0.349, 1)
  espresso(f, 0.657, 0.967, 0.349, 1)
  for (const t of [-6.21, -5.15, 5.26, 6.37, 7.51]) {
    f.detail('bezel', steel, t, 1.428, 0.351, 0.957, 0.941, 0.588)
    for (let j = 0; j < 3; j++) {
      f.box(espressoBlack, t, 1.141 + j * 0.281, 0.653, 0.877, 0.226, 0.044)
      f.box(0x6e4937, t, 1.117 + j * 0.281, 0.684, 0.748, 0.085, 0.037)
      f.box(steel, t, 1.207 + j * 0.281, 0.717, 0.661, 0.027, 0.038)
    }
  }
  for (const t of [-4.04, -1.18, 1.921, 3.14]) {
    cups(f, t, 0.967, 0.376, 4)
    f.box(roast, t, 1.54, 0.14, 0.846, 0.025, 0.255)
    for (let j = -1; j <= 1; j++) {
      f.detail('bezel', red, t + j * 0.258, 1.714, 0.156, 0.19, 0.323, 0.144)
      f.brand('85°C Bakery Café', t + j * 0.258, 1.747, 0.234, 0.156, 0.09)
    }
  }
}

export function display(batch, room, near, face) {
  if (face === room.side) return corner(batch.frame(face.x, face.z, face.a), near, face.w)
  const f = at(batch, room, 0, 0)
  facade(f, near)
  if (!near) return
  f.veneer('subway', 0xefe4d2, 3.806, 2.211, -1.491, 2.961, 2.18, turn)
  f.veneer('walnut', roast, 3.721, 0.542, -1.491, 2.961, 0.923, turn)
  f.box(espressoBlack, 3.744, 2.084, -1.599, 0.837, 1.096, 0.079, turn)
  f.print('bakery-cafe', 3.695, 2.249, -1.601, 0.778, 0.398, turn)
  f.sign('Baked in store', 3.694, 1.789, -1.602, 0.726, 0.137, '#342924', '#fff3da', turn)
  f.veneer('oak', cedar, 0, 1.347, -31.377, 7.599, 2.616)
  f.print('bakery-cafe', 0, 1.853, -31.37, 2.919, 1.456)
  for (const [kind, t, d, w, span, y] of room.plan.fixtures) {
    const spot = at(batch, room, t, d)
    const side = at(batch, room, t, d, turn)
    switch (kind) {
      case 'tray':
        tray(spot)
        break
      case 'hearth':
        bakehouse(spot, w, span)
        break
      case 'service':
        bar(at(batch, room, 2.695, d, turn), span)
        break
      case 'bread':
      case 'cooler':
      case 'cake':
        cabinet(side, kind, w, span, y)
        break
      case 'pay':
      case 'pickup':
        till(side, span, w, y, kind === 'pay')
        break
      case 'brew':
        espresso(side, -0.711, y + 0.011, 0, 1)
        cups(side, 0.561, y + 0.011, 0.011, 7)
        break
      case 'seat':
      case 'bench': {
        const k = Math.sign(t)
        spot.detail('cushion', 0x9c5c3e, k * (w / 2 - 0.179), 0.778, 0, 0.102, 0.414, span - 0.08)
        spot.detail('cushion', 0x805038, 0, y + 0.048, 0, w - 0.383, 0.091, span - 0.054)
        for (const offset of span > 2 ? [-1, 1] : [0]) {
          spot.rod(espressoBlack, -k * 0.314, 0.423, offset, 0.051, 0.788)
          spot.detail('round', 0x976248, -k * 0.337, 0.811, offset, 0.466, 0.036, 0.466)
          if (offset === 1) cups(spot, -k * 0.367, 0.832, offset, 2, 'tea')
        }
        break
      }
    }
  }
  for (let j = 0; j < 12; j++) {
    const d = 1.186 + j * 2.528
    f.rod(espressoBlack, -1.897, 3.109, -d, 0.017, 0.762)
    f.detail('visor', j > 4 && j < 9 ? 0xa32f2a : 0x43332b, -1.897, 2.703, -d, 0.379, 0.112, 0.379)
    f.part('bulb', 0xffe6b8, -1.897, 2.641, -d, 0.328, 0.046, 0.328)
    if (d > 3 && d < 10) f.part('bulb', 0xffdfae, -0.14, 2.896, -d, 0.139, 0.028, 0.139)
  }
  for (let j = 0; j < 4; j++) {
    const d = 11.12 + j * 1.034
    f.rod(roast, 0.026, 2.667, -d, 0.019, 0.548)
    f.detail('visor', red, 0.026, 2.313, -d, 0.34, 0.203, 0.338)
    f.part('bulb', 0xffda9b, 0.026, 2.211, -d, 0.251, 0.049, 0.249)
  }
}
