import { iron, cream, wood, half } from '../city/kit.js'
import { catalog, porch } from './map.js'

const brass = 0xc39550
const palette = [0xc76944, 0x475b61, 0x8eaf98, 0xebb853, 0x8e4343, 0xdcb68f, 0x466353, 0xe5dbbe]
const dark = 0x293232

// Local lettering studies. Never ship reference images, logo files or fonts.
const lettering = {
  2305: ['BAGGU', '900 74px Arial'],
  2307: ['Levi’s', 'bold 68px Arial'],
  2320: ['URBAN OUTFITTERS', 'bold 50px Arial'],
  310: ['POTTERY BARN', '49px Georgia'],
  315: ['ETHAN ALLEN', '51px Georgia'],
  404: ['snow peak', 'bold 61px Arial'],
  474: ['RH', '84px Georgia'],
  475: ['FedEx Office', 'bold 57px Arial'],
  500: ['SMITH', 'bold 68px Georgia', 'TEAMAKER'],
  517: ['See’s', 'italic bold 66px Georgia', 'CANDIES'],
  521: ['WARBY PARKER', 'bold 47px Arial'],
  525: ['TENDER LOVING', 'bold 45px Georgia', 'EMPIRE'],
  529: ['On', 'bold 72px Arial'],
  605: ['ARC’TERYX', 'bold 55px Arial'],
  616: ['YELLOWSTONE', 'bold 49px Georgia', 'VINTAGE'],
  622: ['ESCAPE FROM', 'bold 52px Arial', 'NEW YORK PIZZA'],
  629: ['CREO', 'bold 66px Georgia', 'CHOCOLATE'],
  701: ['PAPA HAYDN', 'italic 56px Georgia'],
  704: ['BUDD + FINN', 'bold 50px Arial'],
  708: ['LUSH', '900 79px Arial'],
  712: ['Kiehl’s', 'italic bold 70px Georgia'],
  734: ['PORTAL TEA', '54px Georgia'],
  735: ['SLOAN', '58px Georgia'],
  801: ['FIRESIDE', 'bold 65px Arial'],
  805: ['THE MEADOW', 'bold 53px Georgia'],
  808: ['PORTLAND', 'bold 54px Georgia', 'LEATHER'],
  811: ['PAXTON GATE', '50px Georgia'],
  814: ['FOOT TRAFFIC', 'bold italic 50px Arial'],
  816: ['cotopaxi', 'bold 62px Arial'],
  820: ['DUER', 'bold 74px Arial'],
  827: ['Aēsop', '62px Georgia'],
  828: ['MARINE LAYER', 'bold 51px Arial'],
  838: ['SALT & STRAW', 'bold 52px Georgia'],
  907: ['EILEEN FISHER', '48px Arial'],
  944: ['title nine', '56px Arial'],
  937: ['NOB HILL', 'bold 58px Arial', 'BAR & GRILL'],
  950: ['BMO', 'bold 72px Georgia'],
}

export function signs() {
  const canvas = document.createElement('canvas')
  const scale = matchMedia('(pointer:coarse)').matches ? 0.5 : 1
  canvas.width = 4096 * scale
  canvas.height = 4096 * scale
  const ctx = canvas.getContext('2d'),
    rects = new Map()
  ctx.scale(scale, scale)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  let i = 0
  for (const { id, name } of catalog.values()) {
    const [title, font, second] = lettering[id] || [name, 'bold 49px Arial']
    const x = (i % 8) * 512 + 256,
      y = Math.floor(i++ / 8) * 124
    ctx.font = font
    const width = Math.min(504, Math.max(160, ctx.measureText(title).width + 24, second?.length * 24 || 0))
    ctx.fillStyle = id === 801 ? '#ff9277' : id === 838 ? '#351d13' : '#fff5df'
    ctx.shadowColor = '#26191099'
    ctx.shadowBlur = 2
    ctx.shadowOffsetY = 2
    if (id === 704) {
      ctx.strokeStyle = '#fff8ea'
      ctx.lineWidth = 2.6
      ctx.strokeText(title, x, y + 60, width - 20)
    } else ctx.fillText(title, x, y + (second ? 42 : 62), width - 20)
    if (second) {
      ctx.font = 'bold 29px Arial'
      ctx.fillText(second, x, y + 90, width - 24)
    }
    rects.set(name, [x - width / 2, y + 4, width, 112])
  }
  return { canvas, rect: (name) => rects.get(name) }
}

function arrange(f, s, x, w, d, index) {
  const { id = 0, kind } = s
  const { part, box, rod, link } = f
  const back = -d + 0.25
  const near = -Math.min(0.49, d * 0.27)
  const mid = -d * 0.58
  const tone = (k) => palette[(k + index + id) % 8]
  const ht = s.h - 0.69
  if (w < 0.47) return
  rod(iron, x, (s.h + ht) / 2, mid, 0.019, s.h - ht)
  rod(brass, x, ht, mid, 0.26, 0.146)
  part('bulb', 0xffcb79, x, ht - 0.11, mid, 0.195, 0.22, 0.195)
  if (id === 838 && !s.side && index === 0) {
    // Cone rack behind the Cycles-lit cabinet.
    for (let i = 0; i < 2; i++) {
      box(wood, x, 1.45 + i * 0.437, back, w, 0.049, 0.25)
      for (let j = -2; j <= 2; j++) {
        const u = x + j * 0.223
        part('tent', 0xd49845, u, 1.62 + i * 0.437, back, 0.19, 0.29, 0.19)
      }
    }
    return
  }
  if (
    kind === 'food' ||
    kind === 'tea' ||
    kind === 'home' ||
    (['bakery', 'ice'].includes(kind) && index % 3 === 1)
  ) {
    const home = kind === 'home'
    box(tone(2), x, 0.54, back, w * 0.96, 0.81, 0.26)
    box(tone(1), x, 0.43, back + 0.145, w * 0.96, 0.175, 0.48)
    rod(iron, x, 0.43, mid, 0.104, 0.8)
    rod(wood, x, 0.826, mid, Math.min(w * 0.73, 0.94), 0.078)
    rod(cream, x, 0.882, mid, 0.26, 0.022)
    if (home) {
      rod(brass, x, 1.074, mid, 0.037, 0.47)
      rod(cream, x, 1.345, mid, 0.338, 0.243)
      part('bulb', 0xffecb5, x, 1.21, mid, 0.165, 0.179, 0.165)
    } else if (id === 622) {
      rod(0xd09650, x, 0.91, mid, 0.46, 0.046)
      for (let i = 0; i < 6; i++)
        rod(0xa23322, x + 0.139 * Math.cos(i * 1.04), 0.946, mid + 0.139 * Math.sin(i * 1.04), 0.079, 0.017)
    } else {
      rod(cream, x, 0.97, mid, 0.142, 0.155)
      rod(0x512e15, x, 1.049, mid, 0.114, 0.009)
    }
    if (kind !== 'tea' || index % 2 === 0) {
      const a = Math.min(0.29, w * 0.28)
      box(home ? tone(5) : wood, x, 0.48, near, a * 1.75, 0.095, 0.445)
      for (const side of [-1, 1]) {
        box(iron, x + a * side * 0.74, 0.48, near + 0.17, 0.035, 0.95, 0.037)
        box(iron, x + a * side * 0.74, 0.24, near - 0.17, 0.035, 0.48, 0.037)
      }
      for (let i = 0; i < 3; i++) box(wood, x, 0.744 + i * 0.113, near + 0.16, a * 1.72, 0.085, 0.045)
      return
    }
  }
  if (kind === 'apparel' || kind === 'outdoor' || kind === 'bags') {
    box(brass, x, 1.94, mid, w, 0.044, 0.045)
    for (const side of [-1, 1]) rod(brass, x + side * w * 0.48, 1.02, mid, 0.036, 1.9)
    const pieces = Math.max(2, Math.floor(w / 0.28))
    for (let i = 0; i < pieces; i++) {
      const a = x + w * ((i + 0.5) / pieces - 0.5)
      const c = id === 820 ? [0x263246, 0x445e73][i % 2] : tone(i)
      link(brass, 0.018, [a, 1.94, mid], [a, 1.687, mid])
      part('crown', c, a, 1.646, mid, 0.176, 0.29, 0.69, 0.33)
      box(c, a, 1.205, mid, 0.156, 0.88 + 0.15 * Math.sin(i), 0.49, 0.33)
      box(c, a - 0.06, 1.422, mid + 0.26, 0.146, 0.47, 0.164, 0.33, 0.23)
    }
  }
  box(0x64452f, x, 0.486, near, w * 0.87, 0.704, 0.39)
  box(0xd2a872, x, 0.869, near, w * 0.93, 0.066, 0.465)
  if (kind === 'jewelry') {
    for (const i of [-1, 0, 1]) {
      const u = x + i * w * 0.26
      const y = i ? 1.05 : 1.17
      box(dark, u, (y + 0.88) / 2, near, 0.203, y - 0.88, 0.165)
      part('crown', dark, u, y, near, 0.264, 0.37, 0.205)
      for (const k of [-1, 1])
        link(brass, 0.012, [u + k * 0.111, y + 0.086, near + 0.058], [u, y - 0.072, near + 0.124])
      part('bulb', tone(i + 2), u, y - 0.079, near + 0.124, 0.049, 0.068, 0.05)
    }
    box(wood, x, 1.31, back, w, 0.065, 0.28)
    for (let i = -1; i <= 1; i++) box(cream, x + i * w * 0.22, 1.41, back, 0.145, 0.149, 0.155)
    return
  }
  if (kind === 'pets') {
    part('tire', tone(3), x, 1.21, mid, 0.86, 0.79, 0.55)
    part('tire', dark, x, 1.19, mid + 0.28, 0.52, 0.54, 0.033)
    for (const k of [-1, 1]) rod(tone(k + 2), x + w * 0.21 * k, 0.996, near, 0.28, 0.167)
    return
  }
  if (kind === 'outdoor' || kind === 'bags') {
    for (const side of [-1, 1]) {
      const a = x + side * w * 0.207
      const c = tone(side + 3)
      box(c, a, 1.167, near, w * 0.301, 0.507, 0.22)
      box(id === 816 ? tone(0) : wood, a, 1.108, near + 0.117, w * 0.24, 0.205, 0.063)
      for (const k of [-1, 1]) link(brass, 0.023, [a + k * 0.135, 1.37, near], [a, 1.573, near])
      if (kind === 'outdoor') box(tone(7), a, 1.325, near + 0.129, w * 0.345, 0.086, 0.04)
    }
    return
  }
  if (kind === 'apparel') {
    for (let j = 0; j < 4; j++)
      box(tone(j), x, 0.968 + j * 0.112, near, Math.min(w * 0.68, 0.56), 0.103, 0.312)
    return
  }
  if (kind === 'bakery' || kind === 'sweets' || kind === 'ice') {
    for (let j = 0; j < 3; j++) {
      const a = x + (j - 1) * w * 0.281
      rod(cream, a, 0.941, near, 0.29, 0.056)
      if (id === 628) {
        rod(0xd39552, a, 1.017, near, 0.237, 0.091)
        rod(0x66462b, a, 1.063, near, 0.062, 0.009)
      } else {
        for (let k = 0; k < 3; k++)
          rod(k === 1 ? cream : tone(j + 2), a, 0.991 + k * 0.049, near, 0.218, 0.047)
        part('bulb', 0xb74034, a, 1.155, near, 0.078, 0.069, 0.078)
      }
    }
  }
  for (let row = 0; row < 4; row++) {
    const y = 0.601 + row * 0.407
    box(wood, x, y, back, w, 0.057, 0.37)
    const count = Math.max(2, Math.floor(w / 0.296))
    for (let k = 0; k < count; k++) {
      const a = x + w * ((k + 0.5) / count - 0.5)
      if (kind === 'optics') {
        for (const j of [-1, 1]) {
          part('tire', brass, a + j * 0.065, y + 0.134, back + 0.122, 0.117, 0.095, 0.02)
          part('tire', dark, a + j * 0.065, y + 0.134, back + 0.135, 0.099, 0.075, 0.014)
        }
        box(brass, a, y + 0.14, back + 0.122, 0.051, 0.019, 0.021)
      } else if (kind === 'beauty' || kind === 'tea' || id === 805) {
        rod(id === 827 ? 0x60311b : tone(row), a, y + 0.153, back + 0.05, 0.132, 0.216)
        rod(iron, a, y + 0.287, back + 0.05, 0.096, 0.05)
        box(cream, a, y + 0.137, back + 0.12, 0.109, 0.082, 0.005)
      } else if (kind === 'shoes') {
        box(tone(row + k), a, y + 0.125, back + 0.055, 0.178, 0.145, 0.309, 0.32)
        box(cream, a, y + 0.061, back + 0.055, 0.187, 0.057, 0.346, 0.32)
      } else box(tone(k + row), a, y + 0.161, back + 0.054, (w / count) * 0.76, 0.25, 0.15)
    }
  }
}

function canopy(f, s, trim) {
  const { w, h, id, name } = s
  if (!id) return
  const stripe = id === 838
  const cloth = [701, 715, 310, 405, 338, 635, 914, 333, 801].includes(id)
  const ink =
    id === 2307
      ? 0xa22826
      : id === 2275
        ? 0x236849
        : id === 838
          ? 0xc19261
          : id === 801
            ? 0x382826
            : id === 944
              ? 0xae6641
              : trim
  if (stripe || cloth) {
    const count = stripe ? Math.ceil(w / 0.28) : 1
    for (let i = 0; i < count; i++) {
      const c = stripe ? (i % 2 ? 0xb6352d : cream) : iron
      const t = ((i + 0.5) / count - 0.5) * w
      f.box(c, t, h + 0.11, 0.653, w / count, 0.068, 1.428, 0, 0.274)
      f.box(c, t, h - 0.196, 1.311, w / count, 0.265, 0.079)
    }
  }
  if (s.side) return
  if (s.lift && s.id !== 734) {
    f.box(iron, 0, h + 0.263, 1.606, Math.min(w - 0.14, 4.09), 0.537, 0.135)
    f.brand(name, 0, h + 0.263, 1.681, Math.min(w - 0.2, 4.01), 0.501)
  } else if (id === 704) {
    f.brand(name, -w * 0.32, 1.708, 0.096, Math.min(2.36, w * 0.34), 0.87)
  } else if (!stripe) {
    const y = h + 0.418
    const size = Math.min(w - 0.27, id === 801 ? 4.3 : 5.4)
    if (![310, 315, 474, 521, 605, 816, 827, 828, 907].includes(id))
      f.box(ink, 0, y, 0.095, size, 0.722, 0.184)
    if (cloth && id !== 801) {
      f.box(ink, 0, h - 0.15, 1.35, size, 0.435, 0.089)
      f.brand(name, 0, h - 0.15, 1.401, size - 0.12, 0.395)
    } else f.brand(name, 0, y, 0.201, size - 0.1, 0.656)
    if (id === 801) {
      f.box(0xe8dcc1, 0, h - 0.014, 0.267, size, 0.19, 0.122)
      for (let j = 0; j < 19; j++)
        f.part('bulb', 0xffbb5b, ((j - 9) * size) / 19, h - 0.174, 0.34, 0.071, 0.077, 0.071)
    }
  }
  if (![838, 701, 801, 704, 525, 500, 605, 937, 808, 828, 735, 629, 811, 816, 734, 404, 529].includes(id))
    return
  const t = (id === 838 ? -0.26 : s.lift ? 0.29 : -0.37) * w
  const y = stripe ? h + 0.092 : h - 0.287
  const depth = stripe || cloth ? 2.02 : s.lift ? 1.72 : 1.04
  f.box(iron, t, y + 0.54, depth / 2, 0.066, 0.061, depth + 0.95)
  f.link(iron, 0.037, [t, y + 0.987, 0], [t, y + 0.539, depth * 0.75])
  const span = stripe ? 1.64 : 1.3
  for (const k of [-1, 1]) f.rod(brass, t, y + 0.33, depth + k * span * 0.31, 0.022, 0.412)
  f.box(ink, t, y, depth, 0.107, 0.53, span)
  for (const k of [-1, 1]) f.brand(name, t + k * 0.055, y, depth, span - 0.036, 0.504, -k * half)
}

export function showroom(batch, s, near) {
  // The first 2.9 m of a return are the side wall of the main
  // display. Starting the return beyond it prevents intersecting rooms.
  if (s.side) {
    const sign = Math.sign((Math.cos(s.a) - 0.026 * Math.sin(s.a)) * (s.x - 0.026 * s.z - 3.6)) || 1
    const cut = Math.min(2.92, s.w * 0.43)
    const f = batch.frame(s.x, s.z, s.a, s.base)
    const t = (-sign * (s.w - cut)) / 2
    f.box(s.color, t, s.h / 2, 0, cut + 0.03, s.h + 0.08, 0.175)
    f.box(s.id === 838 ? 0xc19261 : iron, t, 1.721, 0.137, cut * 0.877, 0.757, 0.094)
    f.brand(s.name, t, 1.721, 0.192, cut * 0.834, 0.646)
    s = {
      ...s,
      x: s.x + (sign * Math.cos(s.a) * cut) / 2,
      z: s.z + (sign * Math.sin(s.a) * cut) / 2,
      w: s.w - cut,
    }
  }
  const { x, z, a, w, base, lift, h, id } = s
  const f = batch.frame(x, z, a, base + lift),
    { box, rod, part } = f
  const trim = ['house', 'wood'].includes(s.style)
    ? 0xe6dfc9
    : id === 838
      ? 0xf1eade
      : id === 801
        ? 0x55654b
        : dark
  const d = Math.min(2.84, w * 0.49)
  const rear = [0x754636, 0x694833, 0x495f51, 0x8b5e44, 0x60483f][(s.id || s.block) % 5]
  const cut = Math.min(w * 0.149, d * 0.48)
  box(rear, 0, h / 2, -d, w - 2 * cut + 0.12, h, 0.093)
  box(wood, 0, 0.057, -d / 2, w, 0.116, d)
  box(0x593929, 0, h - 0.055, -d / 2, w, 0.118, d)
  for (const k of [-1, 1]) {
    box(
      rear,
      (k * (w - cut)) / 2,
      h / 2,
      -d / 2,
      Math.hypot(d, cut) + 0.066,
      h,
      0.086,
      k * Math.atan2(d, cut),
    )
    box(trim, k * (w / 2 - 0.097), h / 2, 0, 0.193, h + 0.064, 0.318)
  }
  if (near) part('bounce', rear, 0, h / 2, -d + 0.053, w - 2 * cut, h, 1)
  box(trim, 0, h - 0.119, 0.021, w, 0.25, 0.194)
  const count = Math.max(2, Math.ceil(w / 2.77))
  const span = w / count
  const entry = !s.front ? -1 : lift && id !== 734 ? (id === 735 ? count - 1 : 0) : Math.floor(count / 2)
  for (let i = 0; i < count; i++) {
    const door = i === entry,
      t = (i + 0.5) * span - w / 2,
      low = door ? 0.128 : 0.39
    box(trim, t, low / 2, 0.029, span, low, 0.189)
    if (i) box(trim, t - span / 2, h / 2, 0.051, 0.097, h, 0.169)
    box(trim, t, h - 0.531, 0.052, span, 0.065, 0.139)
    box(0xb29474, t, low, 0.098, span, 0.056, 0.239)
    if (!near) {
      box(0x354344, t, h / 2, -0.187, span - 0.04, h - 0.23, 0.07)
      continue
    }
    part('pane', 0xffffff, t, (low + h) / 2, 0.014, span - 0.016, h - low, 1)
    if (door) {
      const width = Math.min(1.43, span - 0.278)
      for (const side of [-1, 1]) {
        box(trim, t + (side * width) / 2, (h - 0.49) / 2, 0.084, 0.094, h - 0.49, 0.17)
        box(brass, t + 0.102 * side, 1.21, 0.19, 0.042, 0.494, 0.052)
      }
      box(trim, t, (h - 0.53) / 2, 0.081, 0.052, h - 0.53, 0.098)
      box(iron, t, 2.08, 0.141, 0.63, 0.231, 0.038)
      f.sign(String(id), t, 2.08, 0.164, 0.47, 0.178, '#203131')
      box(0x3a2920, t, 1.23, -d + 0.097, Math.min(1.1, span * 0.71), 2.24, 0.061)
    } else {
      if (s.front && (i === 0 || (entry === 0 && i === 1)) && id !== 704 && id !== 838) {
        f.brand(s.name, t, 1.675, 0.069, span * 0.66, 0.346)
      }
      const left = i === 0 ? cut : 0,
        right = i === count - 1 ? cut : 0
      arrange(f, s, t + (left - right) / 2, Math.min(2.33, span - left - right), d, i)
    }
  }
  canopy(f, s, trim === 0xe6dfc9 ? 0x31413c : trim)
}

export function steps(batch, s) {
  const f = batch.frame(s.x, s.z, s.a, s.base)
  const { width, run, depth, t, count, tall } = porch(s)
  const landing = tall ? width : s.w
  for (let j = 0; j < count; j++) {
    const h = ((count - j) * s.lift) / count
    const z = depth + ((j + 0.5) * run) / count
    f.box(0x78695a, t, h / 2 - 0.12, z, width, h + 0.24, run / count)
    f.box(0xcca879, t, h, z, width + 0.04, 0.052, run / count + 0.035)
  }
  f.box(wood, tall ? t : 0, s.lift - 0.11, depth * 0.5, landing, 0.216, depth)
  const rail = 0xe5e0ce
  for (const k of [-1, 1]) {
    const x = t + (k * width) / 2
    f.link(rail, 0.092, [x, s.lift + 0.918, depth], [x, 0.918, depth + run])
    for (let j = 0; j <= count; j++)
      f.rod(rail, x, s.lift * (1 - j / count) + 0.449, depth + (run * j) / count, 0.051, 0.93)
    if (tall) continue
    const u = k * (s.w / 2 - 0.24)
    const h = s.h + 0.27
    f.rod(rail, u, s.lift + h * 0.5, depth - 0.13, 0.186, h)
    f.box(rail, u, s.lift + 0.282, depth - 0.13, 0.327, 0.635, 0.331)
    for (const y of [0.6, h - 0.18, h - 0.078]) f.box(rail, u, s.lift + y, depth - 0.13, 0.353, 0.102, 0.35)
    const from = k === -1 ? -s.w / 2 : x,
      to = k === -1 ? x : s.w / 2
    if (to - from > 0.35) {
      f.box(rail, (from + to) / 2, s.lift + 0.906, depth - 0.067, to - from, 0.082, 0.109)
      for (let j = from + 0.09; j < to; j += 0.212) f.rod(rail, j, s.lift + 0.436, depth - 0.067, 0.039, 0.86)
    }
  }
  f.box(rail, 0, s.lift + s.h + 0.199, 0.68, s.w + 0.17, 0.178, 1.576)
  f.box(0x454840, 0, s.lift + s.h + 0.355, 0.74, s.w + 0.28, 0.168, 1.685, 0, 0.074)
}
