import { iron, brass, linen, wood } from './shapes.js'

const paint = [0x39574d, 0xbb5a37, 0xe3b561, 0x74413a, 0x778e87, 0x326071, 0xdacaaa]
const fascia = {
  collective: ['THE COLLECTIVE', '#31534b', '#fff4d4', 'bold 42px Georgia', 0x47695b],
  boutique: ['The Antique Boutique', '#803f43', '#ffe3b1', 'italic bold 42px Georgia', 0x942f31],
  bakery: ['GRAND CENTRAL BAKERY', '#173f36', '#fff9e8', 'bold 40px Georgia', 0x8a3029],
  tea: ['PORTAL TEA', '#51362f', '#fce6ba', 'bold 44px Georgia', 0x77402f],
  blue: ['BLUE KANGAROO', '#1b526a', '#fff3d7', '900 44px Arial', 0x205373],
  spencer: ['R. SPENCER ANTIQUES', '#722f27', '#f9d89c', 'bold 42px Georgia', 0x863e30],
  bottle: ['THE PORTLAND BOTTLE SHOP', null, '#faf1d6', 'bold 46px Arial', 0x2a3735],
  columbia: ['Columbia', '#194678', '#ffffff', 'bold 52px Georgia', 0x1d4264],
  market: ['NEW SEASONS MARKET', '#24523c', '#f6e9af', 'bold 43px Georgia', 0x426048],
  mud: ['MUD BAY', '#642e30', '#fff2d3', 'bold 48px Georgia', 0x822f2e],
  library: ['Sellwood-Moreland Library', '#2f4d56', '#f3ebcc', 'bold 38px Arial', 0x335761],
  cycle: ['SELLWOOD CYCLE REPAIR', '#292e31', '#eee7d8', 'italic bold 45px Arial', 0x252f36],
  gino: ['GINO’S', '#602a29', '#ffdfa2', 'bold 49px Georgia', 0x612b23],
  vinyl: ['DIG VINYL', '#282828', '#ffce73', 'bold 46px Arial', 0x30383d],
  jade: ['JADE', '#315f50', '#fff1ce', 'bold 52px Georgia', 0x34554a],
  ups: ['The UPS Store', '#472c1c', '#ffce5c', 'bold 45px Arial', 0x523829],
}
const half = Math.PI / 2
// Independent furniture at three depths. In local coordinates the shop faces
// +Z, so display items have negative depth and the lettering projects out.
function display(f, s, t, w, n, entry) {
  const { box, rod, part, beam } = f
  const tone = paint[(s.id + n * 3) % 7],
    size = Math.min(2.02, w * 0.85)
  const back = -2.34,
    mid = -1.37,
    near = -0.54
  const cafe = ['tea', 'cafe', 'wine'].includes(s.kind)
  if (cafe || n % 2 === 0) {
    rod(iron, t, 2.78, mid, 0.015, 0.64)
    rod(brass, t, 2.47, mid, 0.086, 0.19)
    part('shade', s.kind === 'antique' ? 0xb7854e : iron, t, 2.33, mid, 0.42, 0.19, 0.42)
    part('light', 0xffdb87, t, 2.22, mid, 0.193, 0.18, 0.193)
  }
  if (entry) {
    box(0x362c27, t, 1.36, back, 1.1, 2.4, 0.06)
    for (let i = 0; i < 3; i++) box(wood, t, 0.61 + i * 0.71, back + 0.04, 0.95, 0.58, 0.07)
    rod(brass, t + 0.39, 1.34, back + 0.106, 0.065, 0.13)
    return
  }
  function shelf(row) {
    const h = 0.52 + row * 0.445
    box(wood, t, h, back + 0.11, size, 0.059, 0.36)
    for (let k = 0; k < 8; k++) {
      const x = t + ((k - 3.5) * size) / 8,
        c = paint[(n + k * 5 + row) % 7],
        height = 0.23 + ((k * 11 + row) % 5) * 0.033
      if (s.kind === 'wine' || s.kind === 'tea' || s.kind === 'spices') {
        rod(k % 2 ? 0x2a3830 : 0x503229, x, h + 0.13, back + 0.2, 0.109, 0.22)
        rod(0x432c21, x, h + 0.264, back + 0.2, 0.054, 0.099)
        rod(c, x, h + 0.137, back + 0.2, 0.114, 0.077)
      } else if (s.kind === 'ceramics' || s.kind === 'antique') {
        part('globe', c, x, h + 0.13, back + 0.14, size * 0.112, height * 0.76, 0.19)
        rod(c, x, h + height * 0.72, back + 0.14, 0.094, height * 0.52)
        rod(brass, x, h + height * 0.96, back + 0.14, 0.112, 0.02)
      } else box(c, x, h + 0.034 + height / 2, back + 0.14, size * 0.115, height, 0.204)
    }
  }
  if (s.kind === 'antique') {
    // Gilt-framed landscape and a walnut chest with brass pulls.
    box(brass, t, 1.76, back, 1.42, 0.99, 0.105)
    box(linen, t, 1.76, back + 0.059, 1.33, 0.9, 0.025)
    box(n % 3 ? 0x769191 : 0xce9467, t, 1.76, back + 0.08, 1.15, 0.72, 0.028)
    box(0x335547, t, 1.58, back + 0.1, 1.15, 0.36, 0.024)
    part('disc', 0xfed688, t + 0.23, 1.93, back + 0.113, 0.21, 0.21, 0.021)
    for (let j = 0; j < 4; j++)
      part(
        'shade',
        0x263f35,
        t - 0.47 + j * 0.15,
        1.76,
        back + 0.121,
        0.204,
        0.31 + 0.16 * Math.sin(j),
        0.063,
      )
    box(0x72452b, t, 0.63, mid, size * 0.79, 0.93, 0.62)
    box(0xb27142, t, 1.12, mid, size * 0.84, 0.072, 0.72)
    for (let j = 0; j < 3; j++) {
      box(wood, t, 0.36 + j * 0.29, mid + 0.32, size * 0.74, 0.251, 0.038)
      for (const dir of [-1, 1])
        part('globe', brass, t + dir * size * 0.23, 0.38 + j * 0.29, mid + 0.36, 0.05, 0.05, 0.057)
    }
    if (n % 2 === 0) {
      part('disc', brass, t, 1.58, mid, 0.73, 0.73, 0.21)
      part('disc', linen, t, 1.58, mid + 0.115, 0.631, 0.631, 0.04)
      for (let i = 0; i < 12; i++)
        part(
          'disc',
          iron,
          t + 0.263 * Math.cos((i * Math.PI) / 6),
          1.58 + 0.263 * Math.sin((i * Math.PI) / 6),
          mid + 0.144,
          0.028,
          0.028,
          0.014,
        )
      beam(iron, 0.023, [t, 1.58, mid + 0.15], [t - 0.125, 1.708, mid + 0.15])
      beam(iron, 0.018, [t, 1.58, mid + 0.15], [t + 0.203, 1.671, mid + 0.15])
      box(0x46261c, t, 1.237, mid, 0.79, 0.142, 0.328)
    } else if (s.key !== 'collective' || n !== 3) {
      rod(brass, t - 0.3, 1.55, mid, 0.056, 0.81)
      rod(brass, t - 0.3, 1.177, mid, 0.36, 0.07)
      part('shade', 0xf1b370, t - 0.3, 1.954, mid, 0.7, 0.44, 0.7)
      part('light', 0xffdf8f, t - 0.3, 1.75, mid, 0.265, 0.17, 0.265)
      for (let j = 0; j < 4; j++)
        box(paint[(n + j) % 7], t + 0.29, 1.214 + j * 0.121, mid, 0.49, 0.116, 0.36, 0.22 * j)
    }
    rod(wood, t - 0.23, 0.62, near, 0.098, 0.91)
    rod(0x6d3a27, t - 0.23, 0.903, near, 0.63, 0.085)
    part('globe', tone, t - 0.23, 1.074, near, 0.25, 0.291, 0.25)
    rod(tone, t - 0.23, 1.224, near, 0.115, 0.167)
    return
  }
  if (s.kind === 'cycle') {
    const y = 0.64
    for (const side of [-1, 1]) {
      part('rim', iron, t + side * 0.55, y, near, 0.72, 0.72, 0.92)
      for (let j = 0; j < 6; j++) {
        const dx = 0.31 * Math.cos(j * 0.524),
          dy = 0.31 * Math.sin(j * 0.524)
        beam(0xa39987, 0.009, [t + side * 0.55 - dx, y - dy, near], [t + side * 0.55 + dx, y + dy, near])
      }
    }
    for (const [p, q] of [
      [
        [0.55, y],
        [0.27, 1.22],
      ],
      [
        [-0.55, y],
        [-0.18, 1.09],
      ],
      [
        [-0.55, y],
        [0, y],
      ],
      [
        [0, y],
        [-0.23, 1.22],
      ],
      [
        [-0.18, 1.09],
        [0.3, 1.16],
      ],
      [
        [0, y],
        [0.3, 1.16],
      ],
    ]) {
      beam(tone, 0.046, [t + p[0], p[1], near], [t + q[0], q[1], near])
    }
    box(iron, t - 0.22, 1.22, near, 0.28, 0.059, 0.15)
    box(iron, t + 0.27, 1.25, near, 0.18, 0.057, 0.59)
    part('rim', 0xb09a77, t, y, near + 0.035, 0.22, 0.22, 0.6)
    shelf(2)
    shelf(3)
    return
  }
  if (cafe) {
    if (s.kind !== 'cafe' || !n) {
      for (let j = 0; j < 4; j++) shelf(j)
    } else {
      box(0x253e36, t, 1.77, back, 1.36, 0.98, 0.089)
      f.sign('MENU', t, 2.01, back + 0.048, 0.75, 0.19, '#253e36')
      for (let k = 0; k < 4; k++)
        box(linen, t - 0.07, 1.81 - k * 0.104, back + 0.052, 0.75 + (k % 3) * 0.146, 0.017, 0.009)
    }
    box(tone, t, 0.58, -1.92, size, 0.89, 0.48)
    rod(iron, t, 0.556, mid, 0.085, 0.813)
    rod(wood, t, 0.948, mid, 1.063, 0.08)
    rod(linen, t + 0.22, 1.01, mid, 0.29, 0.042)
    rod(linen, t - 0.18, 1.086, mid, 0.15, 0.18)
    rod(0x40291d, t - 0.18, 1.178, mid, 0.135, 0.017)
    for (const side of [-1, 1]) {
      const a = t + side * 0.413
      box(wood, a, 0.59, near, 0.435, 0.066, 0.418)
      for (const d of [-1, 1]) {
        box(iron, a + d * 0.181, 0.67, near + 0.158, 0.043, 1.032, 0.038)
        box(iron, a + d * 0.181, 0.37, near - 0.158, 0.043, 0.413, 0.038)
      }
      for (let j = 0; j < 2; j++) box(wood, a, 1.012 + j * 0.138, near + 0.172, 0.41, 0.093, 0.043)
    }
    return
  }
  if (s.kind === 'bank') {
    box(wood, t, 0.678, mid, size, 1, 0.579)
    box(linen, t, 1.198, mid, size, 0.062, 0.611)
    box(iron, t, 1.518, mid, 0.66, 0.417, 0.056)
    rod(iron, t, 1.284, mid, 0.06, 0.178)
    return
  }
  if (s.kind === 'studio') {
    box(brass, t, 1.69, back, size, 1.736, 0.125)
    box(0x8da1a0, t, 1.69, back + 0.09, size - 0.13, 1.609, 0.071)
    for (const side of [-1, 1]) rod(iron, t + side * w * 0.38, 0.708, mid, 0.057, 1.14)
    box(wood, t, 1.29, mid, w, 0.067, 0.063)
    return
  }
  if (s.kind === 'vintage') {
    for (const dir of [-1, 1]) rod(brass, t + dir * 0.83, 1.12, mid, 0.046, 1.91)
    box(brass, t, 2.05, mid, 1.75, 0.04, 0.042)
    for (let j = 0; j < 8; j++) {
      const x = t + (j - 3.5) * 0.19,
        c = paint[(j + n) % 7]
      rod(iron, x, 1.91, mid, 0.018, 0.32)
      box(c, x, 1.33, mid, 0.155, 0.75 + 0.13 * Math.cos(j), 0.55, 0.18)
      part('globe', c, x, 1.693, mid, 0.177, 0.26, 0.64, 0.18)
    }
  } else if (s.kind === 'vinyl') {
    for (let i = -1; i < 2; i++)
      for (let j = 0; j < 3; j++) {
        box(paint[(i + 3 + j) % 7], t + i * 0.48, 1.12 + j * 0.49, back, 0.44, 0.44, 0.042)
        part('disc', iron, t + i * 0.48, 1.12 + j * 0.49, back + 0.027, 0.358, 0.358, 0.019)
        part('disc', brass, t + i * 0.48, 1.12 + j * 0.49, back + 0.042, 0.102, 0.102, 0.019)
      }
  } else if (s.kind === 'pet') {
    for (let j = 0; j < 3; j++) {
      rod(0xd0bc93, t + (j - 1) * 0.56, 0.56 + j * 0.21, mid, 0.15, 0.84 + j * 0.42)
      box(wood, t + (j - 1) * 0.56, 1 + j * 0.42, mid, 0.566, 0.101, 0.66)
    }
  } else if (s.kind === 'bagels' || s.kind === 'bakery') {
    for (let j = 0; j < 3; j++) {
      box(wood, t, 0.65 + j * 0.402, mid, size, 0.078, 0.504)
      for (let i = -2; i <= 2; i++)
        part(
          s.kind === 'bagels' ? 'rim' : 'globe',
          0xe2a557,
          t + i * size * 0.18,
          0.827 + j * 0.402,
          mid + 0.048,
          0.287,
          0.266,
          s.kind === 'bagels' ? 1.6 : 0.352,
          0,
          -0.33,
        )
    }
  } else for (let j = 0; j < 4; j++) shelf(j)
  box(tone, t, 0.577, near, size * 0.82, 0.8, 0.366)
  box(wood, t, 1.003, near, size * 0.89, 0.049, 0.437)
  for (let j = 0; j < 4; j++) {
    const x = t + (j - 1.5) * size * 0.173
    if (s.kind === 'vintage' || s.kind === 'vinyl')
      box(paint[(n + j) % 7], x, 1.168, near, size * 0.16, 0.29, 0.24, 0.04 * j)
    else if (['bakery', 'bagels'].includes(s.kind)) part('globe', 0xde9c51, x, 1.118, near, 0.28, 0.183, 0.24)
    else {
      rod(paint[(n + j) % 7], x, 1.144, near, 0.193, 0.24)
      rod(linen, x, 1.266, near, 0.204, 0.023)
    }
  }
}

export function front(f, s, near) {
  const { box, rod, sign, part } = f,
    { t, w, key } = s
  const [title, bg, ink, font, trim] = fascia[key] || [
    s.name,
    '#273d39',
    '#fff0cd',
    'bold 42px Georgia',
    iron,
  ]
  const high = 3.12,
    back = key === 'collective' ? 0x7c4c30 : 0x745242
  // A genuinely open ground-floor wall. Returns, ceiling and floor close the
  // lit cavity. Glass sits inside the frame and follows the façade normal.
  const left = t - w / 2,
    count = Math.max(2, Math.round(w / 2.52)),
    span = w / count
  const door = Math.floor((count - 1) * 0.5)
  box(back, t, 1.55, -2.62, w, 3.25, 0.13)
  for (const side of [-1, 1]) {
    box(back, t + side * (w / 2 - 0.087), 1.59, -1.25, 0.16, 3.19, 2.69)
    box(trim, t + side * (w / 2 - 0.128), 1.58, 0.063, 0.22, 3.25, 0.21)
  }
  box(0x745039, t, 0.089, -1.28, w, 0.193, 2.62)
  box(0x493a2e, t, high, -1.3, w, 0.11, 2.64)
  box(trim, t, high - 0.067, 0, w, 0.155, 0.29)
  for (let i = 0; i < count; i++) {
    const x = left + span * (i + 0.5),
      entry = door === i
    const base = entry ? 0.178 : 0.426,
      z = entry ? -0.32 : 0
    if (i) box(trim, x - span / 2, 1.535, 0.005, 0.126, 3.17, 0.196)
    box(trim, x, (base - 0.17) / 2, z, span, base + 0.17, 0.146)
    box(trim, x, 2.479, z, span, 0.085, 0.179)
    for (let k = -1; k <= 1; k++) box(trim, x + k * span * 0.25, 2.771, z, 0.052, 0.521, 0.094)
    box(linen, x, base, z + 0.06, span, 0.065, 0.242)
    if (!near) {
      box(0x344546, x, 1.64, -0.62, span, 2.86, 0.1)
      continue
    }
    part('pane', 0xffffff, x, (base + high) * 0.5, z + 0.014, span - 0.032, high - base, 1)
    part('bounce', back, x, 1.55, -2.549, span, 3.045, 1)
    if (entry) {
      for (const d of [-1, 1]) {
        box(trim, x + d * (span / 2 - 0.06), 1.55, -0.147, 0.13, 3.1, 0.43)
        box(trim, x + d * 0.62, 1.31, z + 0.042, 0.083, 2.29, 0.093)
        box(brass, x + d * 0.135, 1.274, z + 0.125, 0.04, 0.496, 0.066)
      }
      box(trim, x, 1.062, z + 0.04, 0.06, 1.78, 0.09)
      sign(s.address.split(' ')[0], x, 2.175, z + 0.119, 0.62, 0.225, '#223431', '#f9dcad')
    } else box(trim, x, 1.43, 0, 0.049, 2.03, 0.098)
    display(f, s, x, span, i, entry)
  }
  const awning = [
    'collective',
    'boutique',
    'gallery',
    'spencer',
    'blue',
    'gino',
    'truly',
    'public',
    'bakery',
  ].includes(key)
  if (awning) {
    const stripes = ['boutique', 'spencer', 'truly'].includes(key)
    const n = stripes ? Math.ceil(w / 0.31) : 1
    for (let i = 0; i < n; i++) {
      const x = left + (w * (i + 0.5)) / n,
        c = stripes && i % 2 ? linen : trim
      box(c, x, 3.09, 0.7, w / n, 0.083, 1.52, 0, 0.313)
      box(c, x, 2.757, 1.406, w / n, 0.247, 0.068)
    }
    for (let i = 0; i <= count; i++)
      f.beam(iron, 0.031, [left + span * i, 2.7, 0], [left + span * i, 2.818, 1.369])
  }
  if (near && awning) {
    for (let j = 0; j < Math.floor(w / 0.58); j++) {
      const x = left + 0.31 + j * 0.58
      rod(iron, x, 2.702, 1.269, 0.021, 0.148)
      part('light', 0xffdc90, x, 2.606, 1.269, 0.086, 0.113, 0.086)
    }
  }
  if (key === 'collective') {
    // Shallow mission parapet, a continuous awning and masonry kickplates.
    for (let i = -16; i <= 16; i++) {
      const x = t + (i * w) / 33,
        h = 0.21 + 0.76 * Math.cos(i * 0.112) ** 4
      box(0xe2caa6, x, 4.74 + h / 2, 0, w / 33 + 0.004, h + 0.15, 0.38)
      box(0x99563b, x, 4.849 + h, 0, w / 33 + 0.01, 0.127, 0.51)
    }
    for (let i = 0; i < 3; i++) box(0xa8573b, t, 0.193 + 0.082 * i, 0.096, w, 0.064, 0.045)
  }
  if (key === 'columbia') {
    box(0xeae0c8, t, 3.29, 1.022, w, 0.593, 2.187)
    for (const y of [3.103, 3.36, 3.514]) box(0x2f5265, t, y, 2.122, w, 0.065, 0.037)
    for (const side of [-1, 1])
      for (let j = 0; j < 3; j++)
        box(linen, t + side * (w * 0.42 + j * 0.22), 5.754, 0.094, 0.166, 5.619 - j * 0.42, 0.406)
    for (let j = 0; j < 12; j++)
      part('light', 0xffdc8c, left + 0.54 + (j * (w - 1.08)) / 11, 2.99, 1.888, 0.136, 0.094, 0.136)
  }
  const center = key === 'columbia' ? 4.98 : key === 'collective' ? 4.027 : 3.785
  const width = Math.min(w - 0.48, title.length * 0.395 + 1.33, 9.95),
    height = key === 'columbia' ? 1.37 : 0.872
  if (bg) box(trim, t, center, 0.142, width + 0.058, height + 0.061, 0.203)
  sign(title, t, center, 0.252, width, height, bg, ink, font)
  if (!near) return
  if (
    [
      'cycle',
      'boutique',
      'vinyl',
      'blue',
      'spencer',
      'gino',
      'collective',
      'bottle',
      'truly',
      'public',
    ].includes(key)
  ) {
    const x = left + 0.248
    box(iron, x, 3.94, 0.944, 0.072, 0.075, 2.07)
    f.beam(iron, 0.046, [x, 4.333, 0], [x, 3.945, 1.215])
    for (const d of [0.839, 1.706]) rod(brass, x, 3.788, d, 0.026, 0.26)
    box(trim, x, 3.424, 1.273, 0.125, 0.524, 1.435)
    const label =
      key === 'collective'
        ? 'ANTIQUES'
        : key === 'blue'
          ? 'COFFEE'
          : key === 'boutique'
            ? 'ANTIQUES'
            : key === 'cycle'
              ? 'CYCLES'
              : title
    for (const d of [-1, 1]) sign(label, x + d * 0.068, 3.424, 1.273, 1.38, 0.472, bg, ink, font, -d * half)
  }
  for (const side of [-1, 1]) {
    const x = t + side * w * 0.38
    f.beam(iron, 0.036, [x, 4.278, 0], [x, 4.559, 0.554])
    part('shade', iron, x, 4.489, 0.555, 0.231, 0.159, 0.231)
    part('light', 0xffdf96, x, 4.383, 0.555, 0.143, 0.12, 0.143)
  }
}
