import { half } from '../city/kit.js'
import { shelves, cafeTable, lightbox, rack } from './cabinet.js'

const dark = 0x2c2c2a,
  wood = 0xaa794a,
  ivory = 0xefe3cd,
  brass = 0xb59a67,
  steel = 0x869091
const cloth = [0x4a645b, 0xb08564, 0x924033, 0xdec69e, 0x314455, 0x4a4438]
const labels = [0xae3932, 0xb97928, 0xcfc7a3, 0x417469, 0xa39f58]
const back = -2.65
function desk(f, t, w, at = -1.26, c = wood, h = 0.89) {
  f.box(c, t, h * 0.52, at, w, h - 0.09, 0.623)
  f.box(0x352e24, t, 0.072, at, w - 0.135, 0.119, 0.54)
  f.box(ivory, t, h, at, w + 0.052, 0.063, 0.675)
  for (const d of [-1, 1]) {
    f.box(c, t + d * w * 0.247, h * 0.522, at + 0.316, w * 0.474, h - 0.18, 0.02)
    f.rod(brass, t + d * 0.089, h * 0.713, at + 0.345, 0.026, 0.139)
  }
}
function bloom(f, x, y, z, size, n = 5) {
  f.rod(0x905337, x, y + size * 0.26, z, 0.72 * size, size * 0.529)
  f.rod(0xac6541, x, y + size * 0.467, z, 0.781 * size, 0.12 * size)
  f.rod(0x392c1f, x, y + size * 0.536, z, 0.65 * size, 0.02 * size)
  for (let k = 0; k < n; k++) {
    const a = 2.4 * k,
      b = 0.245 + 0.073 * (k % 3),
      h = 0.883 + (k % 2) * 0.233
    const u = x + size * b * Math.cos(a),
      v = z + size * b * Math.sin(a)
    f.link(0x425236, 0.023, [x, y + size * 0.51, z], [u, y + size * h, v])
    for (const side of [0, 1])
      f.leaf(
        2 + (k % 5),
        u,
        y + size * h,
        v,
        0.71 * size,
        0.78 * size,
        a + side * half,
        k % 2 ? 0x3f683f : 0x707c3c,
      )
  }
}
function lounge(f, x, z, c, chair = false) {
  const w = chair ? 0.71 : 1.22
  for (const d of [-1, 1]) {
    for (const s of [-1, 1]) f.rod(0x603d28, x + w * 0.38 * d, 0.174, z + s * 0.258, 0.052, 0.293)
    f.box(c, x + d * w * 0.44, 0.52, z, 0.094, 0.374, 0.673)
  }
  f.box(c, x, 0.332, z, w, 0.174, 0.725)
  f.box(c, x, 0.463, z, w - 0.154, 0.137, 0.564)
  f.box(c, x, 0.649, z - 0.288, w - 0.166, 0.517, 0.145)
  f.box(0xddc9a2, x - 0.12, 0.67, z - 0.154, 0.32, 0.34, 0.118, 0.16)
}
function salon(f, x, w, c) {
  f.box(brass, x, 1.672, back, w * 0.74, 1.42, 0.086)
  f.box(0x899599, x, 1.672, back + 0.051, w * 0.733, 1.37, 0.029)
  f.part('pane', ivory, x, 1.67, back + 0.073, w * 0.724, 1.35, 0.011)
  f.box(wood, x, 0.974, back + 0.232, w, 0.082, 0.416)
  for (const k of [-1, 1]) {
    f.part('lit', 0xffdda9, x + w * 0.396 * k, 1.67, back + 0.046, 0.042, 1.51, 0.054)
    for (let j = 0; j < 3; j++)
      f.rod(
        j % 2 ? ivory : c,
        x + k * (0.23 + j * 0.092),
        1.096 + j * 0.022,
        back + 0.332,
        0.073,
        0.166 + j * 0.04,
      )
  }
  f.rod(steel, x, 0.126, -1.35, 0.528, 0.058)
  f.rod(steel, x, 0.349, -1.35, 0.142, 0.495)
  f.box(c, x, 0.618, -1.35, 0.65, 0.127, 0.56)
  f.box(c, x, 0.913, -1.096, 0.58, 0.476, 0.114)
  for (const k of [-1, 1]) f.box(dark, x + 0.31 * k, 0.827, -1.35, 0.066, 0.142, 0.492)
}
function cakes(f, x, w, shop) {
  desk(f, x, w, -1.14, 0xa36f46, 0.661)
  const doughnut = shop.id.includes('doughnut') || shop.id.includes('donut') || shop.id.includes('bagels')
  for (const j of [0, 1]) {
    f.box(steel, x, 0.73 + j * 0.32, -1.137, w - 0.07, 0.027, 0.552)
    for (let k = -1; k < 2; k++) {
      const t = x + k * w * 0.274,
        y = 0.813 + j * 0.32
      const icing = doughnut ? [0xefc9aa, 0xa26042, 0xdf8695][k + 1] : [0xbc773a, 0x794a2b, 0xd19855][k + 1]
      f.rod(0xb96f37, t, y, -1.061, 0.212, 0.123)
      f.rod(icing, t, y + 0.053, -1.061, 0.219, 0.061)
      if (doughnut) f.rod(0x553a24, t, y + 0.084, -1.061, 0.082, 0.006)
      else f.part('bulb', 0xf3dbc1, t, y + 0.115, -1.061, 0.084, 0.082, 0.082)
    }
  }
  for (const i of [-1, 1]) f.box(dark, x + w * 0.49 * i, 0.996, -0.86, 0.034, 0.684, 0.034)
  f.box(wood, x, 1.325, -1.14, w + 0.04, 0.036, 0.61)
  f.part('pane', ivory, x, 0.995, -0.849, w, 0.633, 0.018)
}
function kitchen(f, x, w, i, kind) {
  if (i % 2) {
    f.box(0x564c40, x, 1.423, back, w * 0.96, 2.716, 0.54)
    for (const k of [-1, 1]) {
      f.box(0x968976, x + k * 0.24 * w, 1.421, back + 0.276, w * 0.455, 2.669, 0.021)
      f.rod(steel, x + k * 0.053, 1.45, back + 0.314, 0.026, 0.507)
    }
  } else {
    desk(f, x, w, back + 0.16, dark)
    for (const span of [1.55, 2.03, 2.51]) {
      f.box(wood, x, span, back + 0.115, w, 0.055, 0.328)
      for (let j = 0; j < 3; j++) {
        const t = x + w * (j - 1) * 0.243
        for (let k = 0; k < 3; k++)
          f.rod(
            kind === 'sushi' ? 0xbfccbe : ivory,
            t,
            span + 0.09 + k * 0.043,
            back + 0.115,
            0.156 + k * 0.019,
            0.106,
          )
      }
    }
  }
}
function packages(f, t, w, kind, rng) {
  const n = 3 + (kind === 'market' ? 1 : 0)
  for (let j = 1; j <= n; j++) {
    const y = 0.235 + j * 0.468
    f.box(wood, t, y, back, w, 0.047, 0.412)
    for (let i = 0; i < 6; i++) {
      const x = t + w * (i - 2.5) * 0.151
      const h = 0.139 + rng() * 0.226,
        c = labels[Math.floor(rng() * labels.length)]
      f.box(kind === 'health' ? ivory : c, x, y + 0.024 + h / 2, back, w * 0.147, h, 0.257)
      f.box(kind === 'health' ? c : 0xd4ccac, x, y + 0.025 + 0.586 * h, back + 0.131, w * 0.094, 0.054, 0.009)
    }
  }
}
function bike(f, x, z, c) {
  for (const d of [-1, 1]) {
    const center = x + 0.445 * d
    for (let i = 0; i < 14; i++) {
      const at = (a) => [center + 0.319 * Math.cos(a), 0.379 + 0.319 * Math.sin(a), z]
      const a = (i * Math.PI) / 7
      f.link(dark, 0.038, at(a), at(a + Math.PI / 7))
      if (i % 2 === 0) f.link(steel, 0.01, at(a), [center, 0.38, z])
    }
  }
  const rim = [
    [-0.445, 0.38],
    [-0.143, 0.886],
    [0.326, 0.857],
    [-0.049, 0.406],
    [-0.445, 0.38],
  ]
  for (let k = 1; k < rim.length; k++)
    f.link(c, 0.042, [x + rim[k - 1][0], rim[k - 1][1], z], [x + rim[k][0], rim[k][1], z])
  f.link(c, 0.038, [x - 0.049, 0.4, z], [x - 0.162, 0.961, z])
  f.link(c, 0.038, [x + 0.445, 0.38, z], [x + 0.29, 1.04, z])
  f.box(dark, x - 0.168, 0.962, z, 0.193, 0.05, 0.128)
  f.box(dark, x + 0.29, 1.039, z, 0.056, 0.045, 0.45)
}
function eyewear(f, x, w, y, z, c) {
  f.box(wood, x, y, z, w, 0.04, 0.326)
  for (let j = -2; j <= 2; j++) {
    const t = x + w * j * 0.192
    for (const i of [-1, 1]) {
      f.part('tire', dark, t + i * 0.044, y + 0.105, z, 0.083, 0.079, 0.018)
      f.part('tire', c, t + i * 0.044, y + 0.105, z + 0.013, 0.065, 0.061, 0.019)
      f.box(dark, t + i * 0.077, y + 0.105, z - 0.073, 0.008, 0.014, 0.147)
    }
    f.box(brass, t, y + 0.112, z, 0.031, 0.008, 0.025)
    f.rod(steel, t, y + 0.055, z, 0.016, 0.081)
  }
}

// A single bay contains foreground merchandise and a second, deeper layer.
export function displayFor(shop) {
  return (f, t, span, j, rng, door) => {
    const k = shop.kind,
      w = span * 0.879,
      c = cloth[(j + Math.floor(rng() * 4)) % cloth.length]
    switch (k) {
      case 'clothes':
      case 'outdoor':
      case 'laundry':
        rack(f, t, back, w * 0.87, k, rng)
        if (!door) {
          if (j % 2) rack(f, t, -1.2, w * 0.791, k, rng)
          else {
            desk(f, t, w * 0.72, -0.979, c, 0.599)
            for (let y = 0; y < 6; y++)
              f.box(
                [0x364352, 0xc7af8c, c][y % 3],
                t - 0.109,
                0.674 + y * 0.061,
                -1,
                0.462,
                0.058,
                0.452,
                0.061 * y,
              )
            f.box(0xccbc95, t + w * 0.236, 0.821, -0.885, 0.266, 0.365, 0.136, 0.113)
          }
        }
        return true
      case 'diner':
      case 'coffee':
      case 'sushi':
        kitchen(f, t, w, j, k)
        if (!door) cafeTable(f, t, -1.228, k === 'coffee' ? wood : c)
        if (k === 'coffee' && j % 2 === 0) {
          f.box(steel, t, 1.214, back + 0.243, 0.749, 0.531, 0.458)
          f.box(dark, t, 1.157, back + 0.452, 0.674, 0.331, 0.162)
          for (let i = -1; i <= 1; i++) f.rod(ivory, t + 0.183 * i, 1.556, back + 0.217, 0.126, 0.15)
        }
        return true
      case 'bar':
      case 'wine':
      case 'club':
        if (j % 2 || door) shelves(f, t, back, w, 'bottle', rng, 3)
        else lightbox(f, t, back, w * 0.681, 1.437, 1.675, rng)
        if (!door) {
          desk(f, t, w * 0.93, -1.619, dark, 1.09)
          for (const i of [-1, 1]) {
            const x = t + w * 0.226 * i
            f.rod(steel, x, 0.464, -0.821, 0.065, 0.83)
            f.rod(dark, x, 0.103, -0.821, 0.378, 0.074)
            f.rod(c, x, 0.886, -0.821, 0.376, 0.088)
            f.rod(ivory, x, 1.215, -1.458, 0.084, 0.179)
          }
        }
        return true
      case 'baker':
        packages(f, t, w, k, rng)
        if (!door) cakes(f, t, w * 0.846, shop)
        return true
      case 'salon':
      case 'tattoo':
        salon(f, t, w, c)
        return true
      case 'hotel':
      case 'office':
      case 'bank':
      case 'house':
      case 'hall':
        if (j % 2 === 1 || door) desk(f, t, w, back, dark)
        else lightbox(f, t, back, w * 0.663, 1.227, 1.765, rng)
        if (!door) {
          if (j % 3 === 1) bloom(f, t, 0.13, -1.229, 0.926)
          else {
            lounge(f, t, -1.78, c, w < 1.37)
            f.rod(dark, t, 0.294, -0.859, 0.18, 0.42)
            f.rod(wood, t, 0.523, -0.859, 0.732, 0.048)
            f.box(ivory, t - 0.073, 0.58, -0.896, 0.294, 0.062, 0.219, 0.238)
          }
        }
        return true
      case 'gallery':
      case 'cinema':
      case 'art':
        lightbox(f, t, back, w * 0.694, 1.612, 1.796, rng)
        if (!door) {
          f.box(ivory, t, 0.566, -1.246, 0.61, 1.06, 0.59)
          if (k === 'cinema') f.box(dark, t, 1.243, -1.339, 0.34, 0.234, 0.076)
          else
            for (let i = 0; i < 3; i++)
              f.part(
                'crown',
                i % 2 ? brass : c,
                t + 0.071 * i,
                1.229 + 0.262 * i,
                -1.246,
                0.489,
                0.46,
                0.523,
                1.21 * i,
              )
        }
        return true
      case 'rugs':
        f.box(c, t, 1.62, back, w * 0.87, 1.78, 0.042)
        for (let i = -3; i <= 3; i++) f.box(ivory, t, 1.62 + i * 0.228, back + 0.026, w * 0.78, 0.082, 0.026)
        if (!door)
          for (let i = -2; i <= 2; i++) {
            const a = 1.12 + rng() * 0.53,
              x = t + w * 0.174 * i
            f.rod(labels[i + 2], x, a * 0.5 + 0.081, -1.342, 0.242, a)
            f.rod(ivory, x, a + 0.073, -1.342, 0.092, 0.065)
            f.rod(wood, x, a * 0.56, -1.342, 0.261, 0.114)
          }
        return true
      case 'kitchen':
        kitchen(f, t, w, j, k)
        if (!door) desk(f, t, w * 0.87)
        return true
      case 'eyewear':
        for (let i = 1; i <= 4; i++) eyewear(f, t, w, 0.25 + i * 0.472, back, c)
        if (!door) {
          desk(f, t, w * 0.82)
          eyewear(f, t, w * 0.762, 0.966, -1.26, dark)
        }
        return true
      case 'jewelry':
        f.box(c, t, 1.735, back, w * 0.762, 1.322, 0.081)
        if (!door) {
          desk(f, t, w * 0.907, -1.38, dark)
          for (let n = -1; n <= 1; n++) {
            const x = t + w * 0.211 * n
            f.part('crown', ivory, x, 1.12, -1.376, 0.252, 0.4, 0.258)
            f.part('bulb', brass, x, 1.126, -1.252, 0.063, 0.061, 0.062)
          }
          f.part('pane', ivory, t, 1.147, -1.08, w * 0.85, 0.52, 0.021)
        }
        return true
      case 'flora':
        for (const y of [0.46, 1.403]) {
          f.box(wood, t, y, back, w, 0.037, 0.399)
          if (!door) for (let i = -1; i <= 1; i++) bloom(f, t + w * 0.252 * i, y, back, 0.343)
        }
        if (!door) bloom(f, t, 0.12, -1.24, 0.839)
        return true
      case 'cycle':
        if (!door) bike(f, t, -1.307, c)
        lightbox(f, t, back, 0.767, 1.08, 1.845, rng)
        return true
      case 'skate':
      case 'sport':
        if (k === 'skate') {
          for (let i = -1; i <= 1; i++) {
            const x = t + i * w * 0.248
            f.box(labels[i + 2], x, 1.572, back, 0.227, 0.867, 0.047)
            for (const s of [-1, 1]) {
              f.part('tire', labels[i + 2], x, 1.579 + s * 0.428, back, 0.227, 0.227, 0.042)
              f.box(steel, x, 1.571 + s * 0.243, back + 0.067, 0.19, 0.029, 0.125)
              for (const d of [-1, 1])
                f.rod(ivory, x + d * 0.075, 1.567 + s * 0.243, back + 0.127, 0.055, 0.089)
            }
          }
        } else salon(f, t, w * 0.67, dark)
        if (!door && k === 'sport') {
          f.box(dark, t, 0.23, -1.13, 0.661, 0.123, 1.39)
          for (const s of [-1, 1])
            f.link(dark, 0.055, [t + 0.3 * s, 0.263, -1.627], [t + 0.3 * s, 1.3, -1.497])
          f.box(steel, t, 1.29, -1.5, 0.772, 0.109, 0.32)
        }
        return true
      case 'shoe':
        shelves(f, t, back, w, 'shoes', rng)
        if (!door) {
          f.box(wood, t, 0.427, -0.932, w * 0.643, 0.847, 0.45)
          for (const s of [-1, 1]) {
            f.box(ivory, t + 0.185 * s, 0.91, -0.932, 0.309, 0.054, 0.162, -0.282)
            f.box(c, t + 0.185 * s, 0.993, -0.932, 0.292, 0.124, 0.143, -0.282)
            f.box(c, t + 0.185 * s - 0.069, 1.071, -0.948, 0.144, 0.128, 0.134, -0.282)
          }
        }
        return true
      case 'music':
      case 'audio':
        for (const s of [-1, 1]) {
          const x = t + w * 0.216 * s
          f.box(0x2b2623, x, 0.936, back, 0.393, 1.692, 0.383)
          for (const h of [0.422, 0.93, 1.458]) {
            f.part('tire', 0x191717, x, h, back + 0.204, 0.272, 0.272, 0.026)
            f.part('tire', brass, x, h, back + 0.227, 0.107, 0.107, 0.025)
          }
        }
        if (!door) {
          desk(f, t, w * 0.778, -1.232, c)
          if (k === 'music')
            for (let i = 0; i < 9; i++) {
              f.box(cloth[i % 6], t, 1.195 + i * 0.015, -0.986 - 0.058 * i, 0.588, 0.548, 0.029)
              if (!i) f.part('tire', dark, t, 1.188, -0.963, 0.326, 0.326, 0.019)
            }
          else {
            f.box(steel, t, 1.02, -1.265, 0.5, 0.16, 0.498)
            f.rod(dark, t, 1.113, -1.235, 0.369, 0.025)
          }
        }
        return true
      case 'spa':
      case 'privacy':
        if (k === 'privacy') f.part('pane', 0xb9bdba, t, 1.65, -0.245, w, 2.46, 0.011)
        shelves(f, t, back, w, 'candle', rng, 3)
        if (!door) {
          desk(f, t, w * 0.787, -1.233, ivory)
          bloom(f, t, 0.957, -1.236, 0.29)
        }
        return true
      default:
        packages(f, t, w, k, rng)
        if (!door) {
          desk(f, t, w * 0.823, -1.209, wood, 0.743)
          for (let i = 0; i < 4; i++)
            f.box(labels[i], t + w * (i - 1.5) * 0.15, 0.893, -1.15, 0.184, 0.234, 0.216, 0.067 * i)
        }
        return true
    }
  }
}
