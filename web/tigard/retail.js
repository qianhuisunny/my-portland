import { shops, anchors, upper } from '../../world/tigard/plan.js'
import { half, iron, randomStream } from '../city/kit.js'
const bone = 0xf5ecd9,
  brass = 0xb68c53,
  cedar = 0xb77b46,
  charcoal = 0x2a2624
const textiles = [0x9e423c, 0xc29459, 0x436254, 0xffebca, 0x456279, 0xb8a89b, 0x4e3638, 0xd67d66]
const liquor = [0x802e27, 0xb3b37d, 0x25393e, 0xbb7735]
const style = {
  'WASHINGTON SQUARE': ['#3b2d26', 'bold 70px Georgia', 1],
  'Williams Sonoma': ['#392112', '58px Georgia', 2, 'WILLIAMS SONOMA'],
  'Altar’d State': ['#fff0cb', 'bold 62px Georgia', 2, 'ALTAR’D STATE'],
  SEPHORA: ['#fcfaf6', '54px Arial', 8],
  NORDSTROM: ['#fffbea', '54px Arial', 6],
  JCPenney: ['#fffdf2', 'bold 74px Arial', -2],
  'macy’s': ['#171211', '78px Arial', -3, '★ macy’s'],
  YETI: ['#ffffff', '1000 90px Arial Black', -2],
  UNIQLO: ['#ffffff', 'bold 70px Arial', 2, 'UNI QLO', '#d10018'],
  LEGO: ['#ffffff', 'italic 900 80px Arial Black', 0, 'LEGO', '#da151f'],
  'H&M': ['#bb1025', 'italic bold 84px Georgia', -5],
  PANDORA: ['#251d24', '63px Arial', 6],
  'The Cheesecake Factory': ['#981a17', 'bold italic 61px Georgia', -2],
  VANS: ['#fff', '900 86px Arial Black', 0, 'VANS', '#bb2032'],
  'T-Mobile': ['#d61968', 'bold 80px Georgia'],
  lululemon: ['#fff', 'bold 66px Arial', 0, 'lululemon', '#bf2037'],
  Starbucks: ['#faf5db', 'bold 62px Arial', 4, 'STARBUCKS', '#006046'],
  'DICK’S': ['#f6f1d5', '900 77px Arial Black', 3, 'DICK’S', '#184c43'],
  'PANDA EXPRESS': ['#fff', 'bold 60px Arial', 2, 'PANDA EXPRESS', '#ae2537'],
  Apple: ['#fff', ''],
  Lids: ['#142c61', 'italic 900 76px Arial Black', -3],
  'Hot Topic': ['#171612', '900 68px Arial Black', -3, 'HOT TOPIC'],
  Sbarro: ['#04694d', 'bold 73px Georgia', -1, 'SBARRO'],
  'Din Tai Fung': ['#73291c', 'bold 70px Georgia', 4, 'DIN TAI FUNG'],
  'GEN Korean BBQ': ['#22262a', 'bold 68px Arial', 4, 'GEN   KOREAN BBQ'],
  'THE NORTH FACE': ['#f6f2e8', 'bold 64px Arial', 1, 'THE NORTH FACE', '#c72523'],
  'Levi’s': ['#fff', 'bold 72px Arial', -2, 'Levi’s', '#bb2431'],
  COACH: ['#382b26', '64px Georgia', 7],
  Aritzia: ['#252825', '63px Georgia', 4],
  LUSH: ['#fff', '900 76px Arial Black', 1, 'LUSH', '#231f20'],
  'Bath & Body Works': ['#193856', '64px Arial', 1],
}
// Redrawn type in one alpha-tested atlas. The unverified bays get only plain lettering.
export function atlas() {
  const names = [...new Set([...shops.map((s) => s.name), ...anchors.map((p) => p[0]), 'WASHINGTON SQUARE'])]
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 2048
  const ctx = canvas.getContext('2d'),
    areas = new Map()
  for (const [i, name] of names.entries()) {
    const x = (i % 4) * 512,
      y = Math.floor(i / 4) * 72
    const [ink, font, spacing = 1, title = name, bg] = style[name] || ['#312820', 'bold 60px Arial']
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(1, 0.66)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = font
    ctx.letterSpacing = spacing + 'px'
    const width = name === 'Apple' ? 103 : Math.min(508, ctx.measureText(title).width + 28)
    const left = 256 - width / 2
    if (bg) {
      ctx.fillStyle = bg
      ctx.fillRect(left, 2, width, 101)
    }
    ctx.fillStyle = ink
    if (name === 'Apple') {
      ctx.translate(256, 57)
      ctx.scale(0.89, 0.9)
      const fruit = new Path2D(
        'M0 -30 C-39 -46 -48 -8 -34 21 Q-21 48 -10 40 Q1 35 10 40 Q23 47 36 16 C16 8 14 -14 32 -24 Q20 -40 0 -30',
      )
      ctx.fill(fruit)
      ctx.beginPath()
      ctx.ellipse(7, -44, 13, 5, -0.76, 0, Math.PI * 2)
      ctx.fill()
    } else ctx.fillText(title, 256, 56, 485)
    ctx.restore()
    areas.set(name, [2 * (x + left), 2 * y, width * 2, 144])
  }
  return { canvas, rect: (name) => areas.get(name) }
}
// Enclosed display vestibules. These do not lead into full department store interiors.
export function anchorDisplay(f, name, w) {
  const nord = name === 'NORDSTROM'
  const frame = nord ? 0xac926d : name === 'JCPenney' ? 0x8e4738 : name === 'DICK’S' ? 0x36453d : 0xebe0cf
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
  f.brand(name, 0, 4.78, 1.718, Math.min(w * 0.78, 10), 1.26)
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
    if (nord) {
      f.rod(frame, k * w * 0.41, 3.86, 1.48, 0.63, 7.72)
      f.rod(0xd0b68f, k * w * 0.41, 7.55, 1.48, 0.89, 0.31)
      f.rod(0xb19b7c, k * w * 0.41, 0.36, 1.48, 0.84, 0.72)
    }
  }
  for (let j = 0; j < 6; j++) {
    const t = (w - 0.84) * ((j + 0.5) / 6 - 0.5)
    f.part('pane', bone, t, 1.96, 1.79, (w - 0.84) / 6, 3.72, 1)
    f.box(0x887e6f, t - (w - 0.84) / 12, 1.95, 1.79, 0.046, 3.82, 0.08)
  }
  if (nord) {
    f.box(0x8a7457, 0, 8.28, 1.04, w, 1.36, 2.15)
    f.brand(name, 0, 8.29, 2.131, w * 0.74, 1.14)
    for (let j = -3; j <= 3; j++) {
      f.box(0x45423d, j * w * 0.115, 6.51, 0.43, w * 0.11, 1.66, 0.15)
      f.part('lit', 0xffeccc, j * w * 0.115, 7.592, 1.44, 0.22, 0.035, 0.22)
    }
  }
}
function mannequin(f, t, s, coat, pants) {
  f.rod(iron, t, 0.09, s, 0.49, 0.07)
  for (const d of [-1, 1]) {
    f.rod(pants, t + 0.113 * d, 0.5, s, 0.158, 0.8)
    f.box(charcoal, t + 0.113 * d, 0.17, s + 0.04, 0.168, 0.14, 0.26)
    f.link(coat, 0.118, [t + 0.212 * d, 1.44, s], [t + 0.33 * d, 0.94, s + 0.08])
  }
  f.part('bulb', coat, t, 1.16, s, 0.55, 0.77, 0.32)
  f.box(coat, t, 0.94, s, 0.45, 0.28, 0.25)
  f.rod(bone, t, 1.55, s, 0.1, 0.2)
  f.part('bulb', bone, t, 1.72, s, 0.214, 0.293, 0.235)
}
function goods(f, kind, t, s, rand) {
  const tint = () => textiles[Math.floor(rand() * textiles.length)]
  if (kind === 'wear') {
    mannequin(f, t - 0.41, s, tint(), tint())
    mannequin(f, t + 0.37, s - 0.39, tint(), tint())
  } else if (kind === 'home' || kind === 'dine') {
    for (const m of [-1, 1]) {
      f.box(cedar, t + m * 0.61, 0.41, s, 0.46, 0.071, 0.45)
      f.box(cedar, t + m * 0.8, 0.71, s, 0.06, 0.54, 0.45)
      for (const k of [-1, 1]) f.rod(iron, t + m * 0.6, 0.2, s + k * 0.17, 0.047, 0.42)
    }
    f.rod(cedar, t, 0.42, s, 0.088, 0.84)
    f.rod(0xe4bc81, t, 0.87, s, 0.91, 0.075)
    for (const i of [-1, 1]) f.rod(bone, t + i * 0.2, 0.94, s, 0.31, 0.045)
    f.rod(brass, t, 2.8, s, 0.017, 1.12)
    f.part('bulb', 0xffc67c, t, 2.21, s, 0.41, 0.36, 0.41)
  } else {
    f.box(kind === 'camp' ? cedar : bone, t, 0.41, s, 1.58, 0.82, 0.78)
    for (let i = 0; i < 4; i++) {
      const x = t - 0.54 + i * 0.36
      if (kind === 'toy') {
        const h = 0.13 + rand() * 0.51
        f.box(tint(), x, 0.83 + h / 2, s, 0.343, h, 0.36)
        for (const a of [-0.085, 0.085])
          for (const b of [-0.086, 0.086]) f.rod(0xfac238, x + a, 0.85 + h, s + b, 0.112, 0.048)
      } else if (kind === 'shoes') {
        f.box(tint(), x, 0.96, s, 0.21, 0.14, 0.37, 0.29)
        f.box(bone, x, 0.87, s, 0.22, 0.054, 0.4, 0.29)
      } else if (kind === 'camp' || kind === 'coffee') {
        f.rod(tint(), x, 1.02, s, 0.23, 0.39)
        f.rod(iron, x, 1.23, s, 0.245, 0.055)
      } else if (kind === 'gold' || kind === 'tech') {
        f.box(charcoal, x, 1, s, 0.24, 0.35, 0.17, 0, 0.24)
        f.part('bulb', kind === 'gold' ? 0xffdf86 : 0x79afc1, x, 1, s + 0.091, 0.15, 0.12, 0.048)
      } else {
        for (const b of [-0.17, 0.14]) {
          f.rod(tint(), x, 1, s + b, 0.169, 0.34)
          f.rod(brass, x, 1.2, s + b, 0.164, 0.06)
        }
      }
    }
  }
}
function counter(f, w, name) {
  f.box(0xe5d4bc, 0, 2, -3.3, w, 4, 0.18)
  for (const d of [-1, 1]) f.box(iron, d * (w / 2 - 0.08), 1.7, -1.6, 0.16, 3.4, 3.22)
  f.box(0x805a44, 0, 0.55, -0.43, w - 0.26, 1.1, 0.83)
  f.box(bone, 0, 1.12, -0.41, w - 0.14, 0.087, 0.94)
  for (let i = 0; i < 4; i++) {
    const t = (i - 1.5) * w * 0.215
    f.box(iron, t, 2.04, -2.52, w * 0.207, 0.79, 0.086)
    f.part('lit', i % 2 ? 0xffdaa3 : 0xf4f0db, t, 2.04, -2.47, w * 0.193, 0.7, 0.02)
    f.part('bulb', i % 2 ? 0xc3752a : 0xbd4532, t - 0.17, 2.04, -2.43, 0.41, 0.43, 0.044)
    for (let j = 0; j < 4; j++) f.box(iron, t + 0.24, 1.91 + j * 0.095, -2.44, 0.31, 0.026, 0.03)
    f.rod(0xf0ac4c, t, 1.2, -0.52, 0.29, 0.15)
    f.rod(bone, t, 1.18, -0.52, 0.37, 0.077)
  }
  f.box(bone, 0, 3.21, 0, w, 0.99, 0.25)
  f.brand(name, 0, 3.18, 0.15, w * 0.84, 0.72)
}
export function storefront(batch, { x, z, a, w, kind, name, level }, near) {
  const f = batch.frame(x, z, a, level * upper)
  const height = x < -62 ? 4.88 : 4.27
  if (kind === 'counter') {
    counter(f, w, name)
    return
  }
  if (kind === 'studio') {
    for (const d of [-1, 1]) {
      f.part('pane', bone, d * 3.7, 1.75, 0.01, 3.91, 3.46, 1)
      for (const t of [1.75, 3.71, 5.67]) f.box(0xadb7b9, d * t, 1.77, 0, 0.023, 3.49, 0.028)
      f.box(iron, d * 3.7, 0.04, 0, 3.9, 0.045, 0.074)
      for (const y of [0.86, 1.3]) f.rod(0xdad3c1, d * 1.85, y, 0.069, 0.036, 0.48)
    }
    f.brand('Apple', 0, 2.91, 0.085, 0.8, 0.87)
    for (const d of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const s = -4 - j * 3.1
        f.part('lit', 0xfffcf8, 6.3 * d, 2.16, s, 2.92, 1.41, 0.036, -half * d)
        for (const k of [-1, 0, 1])
          f.part(
            'bulb',
            [0x7457b2, 0x399993, 0xeb6d38][k + 1],
            6.24 * d,
            2.15,
            s + k * 0.64,
            0.53,
            1.07,
            0.079,
            -half * d,
            0.26,
          )
      }
    }
    f.box(0xede8db, 0, 2.12, -14.22, 13, 4.24, 0.25)
    return
  }
  const rand = randomStream(Math.round((x + 150) * 917 + z * 127))
  const depth = 3.2
  const dark = ['YETI', 'SEPHORA', 'Altar’d State'].includes(name)
  const wall = dark
    ? charcoal
    : name === 'LEGO'
      ? 0xffcd31
      : kind === 'home'
        ? 0xe3d2ae
        : [0xf7eee0, 0xddd2c4, 0xece2d6, 0xf5f2ed][Math.floor(rand() * 4)]
  const trim = dark ? 0x16181b : [cedar, charcoal, brass, 0x8e8682][Math.floor(rand() * 4)]
  const open = Math.min(w * 0.31, 2.95)
  f.box(wall, 0, height - 0.58, -0.14, w, 1.16, 0.43)
  f.box(trim, 0, height - 1.15, 0.064, w, 0.048, 0.158)
  f.box(0xfff3d9, 0, height - 1.18, -1.56, w, 0.09, 3.33)
  f.part('lit', 0xffdfa6, 0, height - 1.235, -0.55, w - 0.2, 0.04, 0.088)
  f.brand(name, 0, height - 0.58, 0.104, w * 0.77, 0.847)
  const h = height - 1.16
  // Only Apple has an accessible sales floor. Set closed glass doors into the other bays.
  for (const k of [-1, 1]) {
    f.part('pane', bone, k * open * 0.25, h / 2, -0.083, open * 0.5 - 0.024, h - 0.025, 1)
    f.box(trim, k * 0.027, h / 2, -0.078, 0.042, h, 0.094)
    f.rod(brass, k * 0.156, 1.18, 0.046, 0.032, 0.85)
    for (const y of [0.83, 1.54]) f.box(brass, k * 0.156, y, -0.016, 0.043, 0.048, 0.149)
  }
  f.box(0xae8866, 0, 0.032, -1.64, w, 0.06, 3.22)
  f.box(0xd8ba94, 0, h / 2, -depth - 0.065, w, h, 0.115)
  const n = Math.max(1, Math.floor(w / 3.15))
  for (let i = 0; i < n; i++) {
    const t = w * ((i + 0.5) / n - 0.5)
    f.part('bounce', 0xcbaa85, t, h * 0.5, -depth + 0.01, w / n, h, 1)
    if (near) {
      if (kind === 'dine') {
        for (let j = -3; j <= 3; j++) f.box(0x633d32, t + (j * w) / n / 8, 1.49, -2.87, 0.051, 2.81, 0.103)
        f.box(0x633d32, t, 0.53, -2.6, w / n - 0.07, 0.89, 0.52)
        f.box(0xb88b65, t, 1.04, -2.6, w / n - 0.08, 0.124, 0.63)
        if (name === 'Din Tai Fung') {
          for (const x of [-0.54, 0, 0.54])
            for (let k = 0; k < 3; k++) f.rod(0xd9a364, t + x, 1.17 + k * 0.128, -2.61, 0.45, 0.112)
        } else for (const x of [-0.56, 0, 0.56]) f.rod(0xe1dbd2, t + x, 1.155, -2.61, 0.34, 0.097)
      } else
        for (let j = 0; j < 4; j++) {
          const y = 0.53 + j * 0.51
          f.box(trim, t, y, -2.87, w / n - 0.12, 0.044, 0.46)
          const color = kind === 'camp' ? liquor : textiles
          for (let k = -3; k <= 3; k++) {
            const ht = 0.1 + rand() * 0.284
            f.box(
              color[Math.floor(rand() * color.length)],
              t + k * 0.31,
              y + ht / 2 + 0.024,
              -2.885,
              0.163 + rand() * 0.121,
              ht,
              0.245,
            )
          }
        }
      f.rod(iron, t, h - 0.086, -0.83, 0.137, 0.12)
      f.part('bulb', 0xffefb8, t, h - 0.15, -0.83, 0.142, 0.055, 0.142)
    }
  }
  for (const d of [-1, 1]) {
    const span = (w - open) / 2,
      t = ((w + open) * d) / 4
    f.box(wall, d * (w / 2 - 0.09), height / 2, -1.5, 0.19, height, 3.39)
    f.box(trim, (d * open) / 2, h / 2, -0.01, 0.079, h, 0.155)
    f.box(trim, t, 0.115, 0, span, 0.23, 0.182)
    if (near) {
      f.part('pane', bone, t, h / 2, 0.035, span - 0.11, h - 0.12, 1)
      const count = Math.max(1, Math.round(span / 2.4))
      for (let j = 0; j < count; j++) {
        const u = t + span * ((j + 0.5) / count - 0.5)
        if (j) f.box(trim, u - span / (count * 2), h / 2, 0.021, 0.05, h, 0.1)
        if (span / count > 1.29) goods(f, kind, u, -1.09, rand)
      }
      f.rod(brass, d * (open / 2 + 0.113), 1.2, 0.17, 0.034, 0.73)
      for (const y of [0.9, 1.5]) f.box(brass, d * (open / 2 + 0.113), y, 0.095, 0.04, 0.05, 0.17)
    }
  }
}
export function kiosk(batch, x, z, name) {
  const f = batch.frame(x, z, 0, 0.04)
  for (const d of [-1, 1]) {
    f.box(cedar, 1.03 * d, 0.49, 0, 0.48, 0.98, 3.6)
    f.box(bone, 1.03 * d, 1, 0, 0.58, 0.09, 3.66)
    for (const v of [-1, 1]) f.rod(iron, 1.12 * d, 1.85, 1.62 * v, 0.068, 1.76)
    for (let i = 0; i < 6; i++) f.rod(textiles[i], 1.04 * d, 1.2, i * 0.46 - 1.13, 0.19, 0.32)
    f.sign(name, 1.24 * d, 2.39, 0, 3, 0.38, '#253a34', '#fffbdc', -d * half)
  }
  f.box(iron, 0, 0.46, 1.69, 2.24, 0.92, 0.19)
  f.box(brass, 0, 2.71, 0, 2.66, 0.11, 3.77)
  f.part('lit', 0xffebbe, 0, 2.64, 0, 2.58, 0.06, 3.68)
  f.sign(name, 0, 2.36, 1.64, 2.2, 0.38)
}
