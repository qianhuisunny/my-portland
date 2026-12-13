import { edges, isFront, randomStream } from './blocks.js'
import { iron, cream, glass, wood, half } from './kit.js'

// Main entrances chosen on outward-facing edges of mapped footprints.
// The secondary coordinate on Broadway controls tenant order, not the door width.
const fronts = new Map([
  [
    234722862,
    [
      0,
      -1,
      [
        [128, 'FAMILY CAFE'],
        [137, 'FORAGER VINTAGE'],
        [146, 'DON’S FAVORITE FOODS'],
        [155, 'BARBER'],
        [163, 'SHOE REPAIR'],
        [170, 'BEAVERTON SUB STATION'],
      ],
    ],
  ],
  [234722860, [0, -1, [[183, 'BROADWAY SALOON']]]],
  [
    234722857,
    [
      0,
      -1,
      [
        [194, 'BOOTLEGGERS'],
        [204, 'CLOCKWORK ROSE'],
      ],
    ],
  ],
  [
    234722854,
    [
      0,
      -1,
      [
        [217, 'TITO’S TAQUITOS'],
        [226, 'DOS HERMANOS'],
      ],
    ],
  ],
  [234684388, [-1, 0, 'LOYAL LEGION']],
  [234700983, [1, 0, 'LAZY DAYS']],
  [234700974, [1, 0, 'BREAKSIDE']],
  [234700975, [0, 1, 'TOP BURMESE']],
  [327190232, [0, 1, 'HAPA PIZZA']],
  [298020354, [-1, 0, 'AVA ROASTERIA']],
  [96737741, [0, 1, 'BEAVERTON CITY LIBRARY']],
  [97898731, [0, 1, 'CITY HALL  /  THE BEAVERTON BUILDING']],
  [97898729, [0, 1, 'P   THE ROUND']],
  [1027654721, [0, 1, 'P   BEAVERTON CENTRAL']],
  [1027654720, [0, 1, 'PATRICIA RESER CENTER FOR THE ARTS']],
  [915322837, [1, 0, 'HYATT HOUSE']],
  [367864242, [-1, 0, 'BG’S FOOD CARTEL']],
  [317887960, [1, 0, '快乐小羊   Happy Lamb Hot Pot']],
  [317887949, [1, 0, 'ASIAN FAMILY MARKET']],
  [96742040, [-1, 0, 'petco']],
  [96742034, [0, -1, 'HomeGoods']],
  [96742053, [1, 0, 'TESO LIFE']],
  [317887957, [1, 0, 'bb.q CHICKEN']],
  [317887972, [1, 0, 'AKIRA SUSHI']],
  [317887978, [0, 1, 'NATURAL GROCERS']],
  [96742042, [0, 1, 'PLATO’S CLOSET']],
  [317887959, [1, 0, 'LUKE’S NOODLE HOUSE']],
  [96742035, [-1, 0, 'SOLA SALONS']],
  [317887977, [0, 1, 'STARBUCKS']],
  [1082460732, [0, 1, 'PENZEYS SPICES']],
  [317887961, [0, 1, 'PHIN CAPHE & BOBA']],
  [317887971, [1, 0, 'FASHION KOREA']],
])
const awnings = [0x314847, 0x6c3432, 0xac5c2d, 0x56554b, 0x264257]
const signColors = ['#315347', '#792d20', '#263640', '#584031', '#953f26']
export function building(batch, b, near) {
  if (b.id === 327190175 || b.id === 327190215) {
    const f = batch.frame(b.x, b.z, -0.337, b.base)
    const depth = b.id === 327190175 ? 1.031 : 0.688
    f.box(iron, 0, 1.549, 0, 1.278, 2.502, depth + 0.062)
    f.box(0x1e4265, 0, 2.81, 0, 1.344, 0.162, depth + 0.158)
    for (const i of [-1, 1]) {
      const s = i * (depth / 2 + 0.044)
      f.box(cream, 0, 1.53, s, 1.116, 1.76, 0.03)
      f.sign('Beaverton Central', 0, 2.565, s, 1.189, 0.221, '#183e61', '#ffffff', i > 0 ? 0 : Math.PI)
      f.sign('MAX', 0, 2.16, s + 0.026 * i, 0.714, 0.248, '#1c4065', '#ffffff', i > 0 ? 0 : Math.PI)
      for (let j = 0; j < 2; j++) {
        f.box(j === 0 ? 0x135a99 : 0xb53532, 0, 1.72 - j * 0.147, s + 0.022 * i, 0.935, 0.073, 0.03)
        for (let k = -2; k <= 2; k++)
          f.box(iron, k * 0.175, 1.72 - j * 0.147, s + 0.043 * i, 0.041, 0.089, 0.027)
      }
      for (let j = 0; j < 7; j++) f.box(iron, 0, 1.38 - j * 0.075, s + 0.033 * i, 0.891, 0.021, 0.017)
    }
    return
  }
  if (b.id === 1090620857) {
    const f = batch.frame(b.x, b.z, -0.4, b.base)
    f.box(iron, 0, b.h, 0, 2.24, 0.15, 2.12)
    for (let j = 0; j < 14; j++) f.box(0x566360, 0, 1.97 - j * 0.087, 1.01, 1.25, 0.04, 0.168)
    return
  }
  if (b.area < 10) return
  const { id, x, z, base, h, levels, type } = b
  const random = randomStream(id)
  const home = type === 'wood',
    garage = id === 97898729 || id === 1027654721
  const library = id === 96737741,
    theater = id === 1027654720,
    bank = id === 234684388
  const hotpot = id === 317887960,
    pet = id === 96742040
  const front = fronts.get(id),
    arc = id === 130696049
  let best = -1,
    chosen,
    long = 0,
    axis
  const faces = []
  edges(b, (X, Z, a, w) => {
    if (w > long) {
      long = w
      axis = a
    }
    if (w < 1.15 || isFront(id, X, Z)) return
    const score = front ? (-Math.sin(a) * front[0] + Math.cos(a) * front[1]) * Math.sqrt(w) : w
    if (score > best) {
      best = score
      chosen = faces.length
    }
    faces.push([X, Z, a, w])
  })
  for (const [i, [X, Z, a, w]] of faces.entries()) {
    const f = batch.frame(X, Z, a, base),
      { box, sign, pane } = f
    const feature = i === chosen,
      store = b.mall || b.town || arc || (front && feature)
    const accent = awnings[id % 5]
    const trim = home ? cream : garage ? 0x918f86 : b.mall ? 0x637988 : arc ? 0xadb4ad : iron
    const ledge = bank ? 0xb3583e : home ? 0x494d4c : library ? 0x75392e : cream
    box(trim, 0, h - 0.12, 0.12, w + 0.06, 0.23, 0.36)
    if (near) box(ledge, 0, h - 0.34, 0.1, w, 0.11, 0.3)
    if (w < 1.8 || h < 2.9) continue
    if (garage) {
      for (let y = 1.9; y < h - 0.7; y += 3.25) {
        box(0x2f3839, 0, y, 0.032, w - 0.24, 1.89, 0.088)
        if (near) box(0xbdb49e, 0, y - 0.68, 0.135, w, 0.13, 0.15)
      }
      for (let j = -w / 2 + 0.17; j < w / 2; j += 6.3) box(0xaea89a, j, h / 2, 0.14, 0.52, h, 0.41)
    } else {
      const pitch = library ? 5.7 : home ? 4.4 : bank ? 4.1 : theater ? 2.55 : 3.15
      const n = Math.max(1, Math.floor(w / pitch))
      const span = (w - 0.43) / n
      const floors = bank || b.mall || (b.town && h < 7.5) ? 1 : library ? 2 : theater ? 3 : levels
      const step = (h - 0.38) / floors
      for (let j = 0; j < n; j++) {
        const t = (j + 0.5 - n / 2) * span
        const door =
          feature &&
          (j === Math.floor(n / 2) ||
            (Array.isArray(front?.[2]) &&
              front[2].some(([sx]) => Math.abs((sx - X) / Math.cos(a) - t) < span / 2)))
        if (home && j % 4 === 3 && !door) continue
        for (let l = 0; l < floors; l++) {
          const shop = l === 0 && store && !bank && !library
          const high = theater || id === 97898731
          const width = Math.min(
            span - (shop || high ? 0.19 : 0.5),
            shop ? 4.65 : high ? 4.1 : library ? 2.85 : 1.86,
          )
          const bottom = step * l + (l === 0 && door ? 0.23 : shop ? 0.43 : high ? 0.32 : 1.01)
          const top = step * l + Math.min(step - 0.28, shop ? 3.1 : bank ? 4.1 : high || library ? 4.1 : 2.74)
          if (top <= bottom || width < 0.3) continue
          const y = (bottom + top) / 2,
            ht = top - bottom
          if (theater && Z < -594) continue
          box(trim, t, y, 0.044, width + 0.1, ht + 0.1, 0.112)
          pane(
            l > 0 ? [1, 5, 7][(j + l + id) % 3] : pet ? (j % 4 === 0 ? 1 : 4) : hotpot ? 3 : (j + id) % 8,
            t,
            y,
            0.112,
            width - 0.055,
            ht - 0.06,
            0,
            l > 0 ? 0x93a6b2 : 0xfff4de,
          )
          if (near) {
            box(ledge, t, bottom - 0.035, 0.135, width + 0.24, 0.11, 0.33)
            box(trim, t, y, 0.157, 0.067, ht, 0.091)
            if (!home) box(trim, t, top - 0.42, 0.15, width, 0.071, 0.085)
            if (l === 0 && door) {
              const doorWidth = Math.min(2.13, width)
              const frame = pet ? 0x1c4266 : hotpot ? 0x422823 : iron
              box(frame, t, 2.53, 0.198, doorWidth + 0.13, 0.14, 0.159)
              box(frame, t, 0.331, 0.197, doorWidth, 0.255, 0.153)
              for (const side of [-1, 1]) {
                box(frame, t + (side * doorWidth) / 2, 1.367, 0.198, 0.107, 2.405, 0.158)
                box(0xd8ac71, t + side * 0.14, 1.3, 0.241, 0.051, 0.565, 0.105)
                box(cream, t + (side * doorWidth) / 4, 1.06, 0.195, doorWidth / 2 - 0.07, 0.058, 0.059)
              }
              if (front && width > 1.53) {
                box(frame, t, 2.221, 0.185, 1.068, 0.269, 0.057)
                sign(
                  library || theater ? 'WELCOME' : 'OPEN',
                  t,
                  2.221,
                  0.227,
                  1.035,
                  0.225,
                  hotpot ? '#98291c' : '#203736',
                )
              }
            }
            if (arc && l > 0 && j % 2 === 0) {
              box(0x92938b, t, bottom - 0.11, 0.59, width + 0.55, 0.17, 1.12)
              box(iron, t, bottom + 0.68, 1.1, width + 0.55, 0.066, 0.06)
              for (let k = -1; k <= 1; k++) box(iron, t + k * width * 0.54, bottom + 0.3, 1.1, 0.05, 0.82, 0.06)
            }
          }
        }
      }
      if (b.mall && w > 4 && h > 4) {
        box(0x708698, 0, 3.34, 1.12, w, 0.34, 2.42)
        box(0x526879, 0, 3.2, 2.27, w, 0.095, 0.1)
        const posts = Math.ceil(w / 8)
        for (let k = 0; k < posts; k++) {
          const t = ((k + 0.5) * w) / posts - w / 2
          f.rod(cream, t, 1.56, 2.08, 0.43, 3.36)
          f.rod(0x948a76, t, 0.44, 2.08, 0.57, 0.87)
        }
      } else if (store && h > 3.6 && w > 4 && b.town && !bank) {
        const n = Math.ceil(w / 7)
        for (let j = 0; j < n; j++) {
          const t = ((j + 0.5) * w) / n - w / 2,
            c = awnings[(j + id) % 5]
          box(c, t, 3.11, 0.68, w / n - 0.22, 0.085, 1.34, 0, 0.23)
          box(c, t, 2.85, 1.3, w / n - 0.22, 0.27, 0.05)
          if (near) box(cream, t, 2.77, 1.334, w / n - 0.22, 0.028, 0.022)
        }
      }
    }
    if (theater && Math.cos(a) > 0.5 && w > 5) {
      for (let t = -w / 2 + 0.3; t < w / 2; t += 1.25) {
        const length = 3.28 + 0.96 * Math.sin(t * 0.35)
        box(0xb78654, t, h - length / 2, 0.41, 0.129, length, 0.58)
      }
      box(0x61544a, 0, 4.04, 1.24, w, 0.29, 2.51)
      if (w > 10) sign('T H E    R E S E R', 0, 4.46, 2.5, 8.41, 0.825, '#373e41')
    }
    if (feature && front && !library) {
      const name = front[2],
        items = typeof name === 'string' ? [[X, name]] : name
      for (const [sx, label] of items) {
        const t = (sx - X) / (Math.cos(a) || 1)
        const tall = library || theater || id === 97898731,
          big = b.mall || tall
        const strip = items.length > 1 ? 7.8 : w - 0.5
        const width = pet
          ? 7.6
          : Math.min(strip, Math.max(4.3, label.length * (big ? 0.61 : 0.36)), big ? 21 : 9)
        const y = Math.min(h - 0.72, tall ? 7.6 : b.mall ? 4.92 : bank ? 4.94 : 3.66)
        const bg =
          id === 96742040 ? '#184576' : b.mall ? '#b7b1a6' : signColors[(id + Math.floor(sx) + 5000) % 5]
        // Lanterns sit under the colonnade, clear of the central entrance.
        if (hotpot) {
          for (const side of [-1, 1])
            for (const k of [1.95, 4.74, 6.45]) {
              const u = side * k
              f.rod(iron, u, 3.015, 1.26, 0.028, 0.54)
              f.part('crown', 0xcd3525, u, 2.67, 1.26, 0.54, 0.72, 0.54)
              for (const h of [2.39, 2.94]) f.rod(0xe4a33f, u, h, 1.26, 0.28, 0.072)
              f.rod(0xa72018, u, 2.24, 1.26, 0.065, 0.24)
            }
          for (const side of [-1, 1])
            for (let m = 0; m < 12; m++)
              box(0x643528, side * (4.91 + m * 0.212), 1.78, 0.286, 0.053, 2.62, 0.083)
        }
        if (pet && near) {
          for (const s of [-1, 1]) {
            box(0x1e4667, s * 6.52, 1.839, 0.191, 1.74, 1.828, 0.09)
            sign(s < 0 ? 'GROOMING' : 'PET CARE', s * 6.52, 1.46, 0.257, 1.62, 0.27, '#174876', '#ffffff')
            f.part('crown', cream, s * 6.52, 1.975, 0.265, 0.54, 0.428, 0.047)
            for (let k = 0; k < 4; k++)
              f.part(
                'crown',
                cream,
                s * 6.52 + (k - 1.5) * 0.205,
                2.353 - 0.095 * Math.abs(1.5 - k),
                0.264,
                0.159,
                0.201,
                0.045,
              )
          }
        }
        box(accent, t, y, 0.18, width + 0.16, big ? 1.14 : 0.78, 0.28)
        sign(
          label,
          t,
          y,
          0.336,
          width,
          pet ? 1.44 : big ? 1.07 : 0.71,
          bg,
          b.mall && id !== 96742040 ? '#293039' : '#fff5d7',
        )
      }
    }
  }
  const f = batch.frame(x, z, axis, base)
  if (home && b.area > 48 && b.area < 375 && long > 5) {
    // Pitched roofs on small, approximately rectangular lots.
    const w =
      Math.max(...b.ring.map(([u, v]) => Math.abs((u - x) * Math.cos(axis) + (v - z) * Math.sin(axis)))) * 2
    const d =
      Math.max(...b.ring.map(([u, v]) => Math.abs((v - z) * Math.cos(axis) - (u - x) * Math.sin(axis)))) * 2
    if (w * d < 1.42 * b.area) {
      f.part('tent', 0x414444, 0, h + 0.84, 0, w + 0.9, 2, d + 0.9)
      f.box(0x775447, -w * 0.22, h + 0.8, 0, 0.71, 2.1, 0.76)
      if (near) f.box(0x404949, -w * 0.22, h + 1.88, 0, 0.9, 0.18, 0.94)
    }
  } else if (bank) {
    const roof = batch.frame(x, z, 0.144, base)
    roof.part('tent', 0xb05c39, 0, h + 1, 0, 25.7, 2.18, 17.55)
    for (let j = -11; j < 12; j += 0.51) roof.link(0xd18559, 0.093, [0, h + 2, 0], [j, h, -8.53])
  } else if (theater) {
    f.box(0xb8afa2, 8, h + 3.95, 0, 29, 8, 24)
    for (let j = -14; j <= 14; j += 1.3) f.box(0x897d69, j + 8, h + 4, 12, 0.13, 8, 0.24)
  } else if (library) {
    const l = batch.frame(225.5, 232, 0.149, base)
    l.box(0x4b5856, 0, 5.4, 2.1, 24, 0.55, 5.2)
    for (let j = -10; j <= 10; j += 4) {
      l.rod(cream, j, 2.6, 4, 0.41, 5.3)
      l.link(wood, 0.26, [j, 4, 4], [j, 5.22, 1])
    }
    l.box(0x473d38, 0, 5.52, 4.76, 19, 1, 0.2)
    l.sign('B E A V E R T O N    •    C I T Y   L I B R A R Y', 0, 5.52, 4.88, 17, 0.84)
  } else if (b.area > 340) {
    for (let j = 0; j < Math.min(5, Math.ceil(b.area / 700)); j++) {
      f.box(0x7c807b, random() * 5 - 2, h + 0.5, random() * 4 - 2, 2, 1, 1.8)
    }
  }
}
