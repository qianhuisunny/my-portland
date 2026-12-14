import { half, iron } from '../city/kit.js'
import { black, enamel, silver, potted } from './joinery.js'
import { print } from './lettering.js'
import { condiments } from './trailers.js'
const wood = [0x704833, 0x94603e, 0x865037, 0xaa7041, 0xa86d48, 0xb5804e]
const board = 0xb57f51

function bike(f, near, c, share) {
  // Two open, spoked wheels and a low step-through frame on the docks.
  const wheel = (x) => {
    const r = 0.331
    const edge = (i, R = r) => [
      x + Math.cos((i * Math.PI) / 9) * R,
      0.354 + Math.sin((i * Math.PI) / 9) * R,
      0,
    ]
    if (!near) {
      f.part('tire', 0x313338, x, 0.354, 0, 0.683, 0.684, 0.071)
      return
    }
    for (let j = 0; j < 18; j++) {
      f.link(black, 0.045, edge(j), edge(j + 1))
      f.link(silver, 0.013, edge(j, r - 0.021), edge(j + 1, r - 0.021))
      if (j % 2) f.link(silver, 0.0067, edge(j, r - 0.021), [x, 0.354, 0.014])
    }
    f.part('tire', silver, x, 0.354, 0, 0.108, 0.108, 0.076)
  }
  wheel(-0.547)
  wheel(0.547)
  const crank = [-0.069, 0.325, 0],
    rear = [-0.547, 0.354, 0],
    front = [0.547, 0.354, 0],
    seat = [-0.215, 0.774, 0],
    neck = [0.347, 0.816, 0]
  for (const [p, q, d] of [
    [rear, crank, 0.033],
    [rear, seat, 0.026],
    [seat, crank, 0.049],
    [crank, neck, 0.076],
    [front, neck, 0.052],
    [neck, [0.298, 1.062, 0], 0.041],
  ]) {
    f.link(c, d, p, q)
  }
  f.link(c, 0.034, share ? [-0.143, 0.524, 0] : seat, neck)
  f.box(black, -0.217, 0.861, 0, 0.226, 0.072, 0.169)
  f.rod(iron, -0.215, 0.795, 0, 0.043, 0.103)
  f.part('tire', iron, -0.069, 0.325, 0.047, 0.143, 0.143, 0.045)
  f.box(iron, 0.274, 1.068, 0, 0.058, 0.047, 0.574)
  for (const s of [-1, 1]) {
    f.box(black, 0.228, 1.082, 0.268 * s, 0.141, 0.045, 0.052)
    f.box(black, -0.069 + s * 0.144, 0.325, s * 0.123, 0.076, 0.041, 0.139)
    f.link(silver, 0.022, [-0.069, 0.325, s * 0.071], [-0.069 + s * 0.147, 0.325, s * 0.123])
  }
  if (share) {
    f.box(0x3c4243, 0.499, 0.93, 0, 0.308, 0.195, 0.336)
    f.box(iron, 0.499, 1.031, 0, 0.33, 0.041, 0.369)
    f.box(c, -0.538, 0.661, 0, 0.53, 0.169, 0.129)
    f.part('tire', c, -0.548, 0.428, 0, 0.463, 0.463, 0.102)
    for (const k of [-1, 1]) print(f, 'rides', -0.545, 0.466, k * 0.056, 0.395, 0.132, k > 0 ? 0 : Math.PI)
  }
}

function bikeRail(f, near, share) {
  if (share) {
    f.box(iron, 0, 0.059, 0, 6.241, 0.106, 0.426)
    for (let i = 0; i < 6; i++) {
      const u = (i - 2.5) * 1.013
      f.box(iron, u, 0.41, 0.055, 0.178, 0.73, 0.209)
      f.box(0xd95722, u, 0.77, 0.057, 0.211, 0.134, 0.244)
      if (near) f.box(silver, u, 0.528, 0, 0.243, 0.13, 0.275)
    }
    f.box(black, 3.399, 1.027, 0, 0.421, 2.025, 0.206)
    f.box(0xde5829, 3.399, 1.918, 0, 0.477, 0.314, 0.268)
    f.box(enamel, 3.399, 1.386, 0.111, 0.369, 0.668, 0.035)
    f.box(0x395269, 3.399, 0.932, 0.153, 0.237, 0.172, 0.075)
    if (near) print(f, 'rides', 3.399, 1.932, 0.138, 0.407, 0.131)
  } else {
    for (const x of [-1.343, -0.165, 1.179]) {
      for (const s of [-1, 1]) {
        f.rod(0x5e5383, x, 0.391, s * 0.384, 0.063, 0.768)
        f.rod(silver, x, 0.035, s * 0.384, 0.129, 0.073)
        f.link(0x5e5383, 0.064, [x, 0.775, s * 0.384], [x, 0.875, s * 0.265])
      }
      f.box(0x5e5383, x, 0.876, 0, 0.065, 0.064, 0.545)
    }
  }
}

function cafeTerrace(f, w, style, near, lights) {
  const red = style === 'delta',
    hot = style === 'rice',
    open = style === 'moloko'
  const c = red ? 0x7b4b34 : open ? 0x81563c : 0xa37043
  const top = red ? 2.376 : 2.733
  f.box(0x554030, 0, 0.085, 0, w, 0.176, 1.979)
  for (const s of [-1, 1]) {
    f.box(c, 0, 0.149, s * 0.968, w, 0.243, 0.101)
    f.box(c, 0, top, s * 0.924, w + 0.197, 0.171, 0.118)
  }
  for (let i = 0; i < 4; i++) {
    const x = (i / 3 - 0.5) * (w - 0.13)
    for (const s of [-1, 1]) {
      f.box(c, x, top / 2, s * 0.921, 0.116, top, 0.118)
      if (near) {
        f.box(iron, x, 0.291, s * 0.92, 0.144, 0.292, 0.143)
        f.link(
          c,
          0.073,
          [x, top - 0.537, s * 0.912],
          [x + (i === 3 ? -0.452 : 0.452), top - 0.086, s * 0.912],
        )
      }
    }
    f.box(board, x, top + 0.052, 0, 0.152, 0.127, 2.164)
  }
  if (red) {
    // The archived terrace retains its oval sign and corrugated hood.
    f.box(0x8e9089, 0, top + 0.27, 0, w + 0.265, 0.048, 2.352)
    if (near) {
      for (let i = 0; i < 47; i++)
        f.box(0x686b6b, (i / 46 - 0.5) * (w + 0.231), top + 0.291, 0, 0.039, 0.039, 2.369)
      for (const k of [-1, 1]) {
        f.rod(black, 0.58 + k * 0.224, top - 0.118, 1.116, 0.019, 0.397)
        print(f, 'delta-archive', 0.58, top - 0.53, 1.146 + k * 0.014, 0.99, 0.5, k > 0 ? 0 : Math.PI)
      }
    }
    for (let j = 0; j < 18; j++) f.box(wood[j % 4], (j / 17 - 0.5) * w, top + 0.18, 0, 0.097, 0.152, 2.265)
    if (near)
      for (const s of [-1, 1]) {
        const x = s * (w / 2 - 0.032)
        for (let i = -3; i <= 3; i++) {
          const a = i * 0.3,
            b = Math.min(0.913, a + 0.94)
          f.link(board, 0.035, [x, 0.337, a], [x, 0.337 + b - a, b])
          f.link(board, 0.035, [x, 0.337, -a], [x, 0.337 + b - a, -b])
        }
      }
  } else {
    f.box(hot ? 0xb1a692 : 0x9a9c94, 0, top + 0.147, 0, w + 0.391, 0.065, 2.265, 0, 0.051)
    if (near)
      for (let j = 0; j < 39; j++)
        f.box(
          hot ? 0x8e8374 : 0x6f736f,
          (j / 38 - 0.5) * (w + 0.349),
          top + 0.192,
          0,
          0.029,
          0.04,
          2.28,
          0,
          0.051,
        )
  }
  for (const side of [-1, 1]) {
    const u = side * (w * 0.229)
    if (red) {
      for (const k of [-1, 1]) {
        f.box(0x9e3930, u + k * 0.681, 0.629, 0, 0.331, 0.081, 1.813)
        f.box(0x643a2c, u, 0.541, k * 0.607, 1.644, 0.104, 0.109)
        f.link(0x9d3829, 0.092, [u - 0.592, 0.151, k * 0.611], [u + 0.293, 0.966, k * 0.611])
        f.link(0x9d3829, 0.092, [u + 0.592, 0.151, k * 0.611], [u - 0.293, 0.966, k * 0.611])
      }
      for (let j = -2; j <= 2; j++) f.box(0xac3930, u + j * 0.139, 0.991, 0, 0.134, 0.069, 1.845)
      continue
    }
    const hue = 0x835735
    f.box(hue, u, 0.991, 0, w * 0.414, 0.069, 0.682)
    for (const k of [-1, 1]) {
      f.box(hue, u, 0.627, k * 0.67, w * 0.414, 0.092, 0.311)
      f.box(0x623b2d, u + k * 0.708, 0.502, 0, 0.118, 0.129, 1.61)
      f.link(wood[1], 0.094, [u + 0.658 * k, 0.148, -0.542], [u + 0.658 * k, 0.968, 0.307])
      f.link(wood[1], 0.094, [u + 0.658 * k, 0.148, 0.542], [u + 0.658 * k, 0.968, -0.307])
    }
    if (near) {
      condiments(f, u - 0.562, 1.028, -0.068, 2)
      for (let i = -2; i <= 2; i++) f.box(0x5b3826, u, 1.026, i * 0.137, w * 0.413, 0.009, 0.011)
    }
  }
  if (hot) {
    // Keep the plywood screen at the street edge below the illuminated lettering.
    for (let j = 0; j < 5; j++) {
      const step = (w - 0.053) / 5
      f.box(wood[(j * 3 + 3) % 6], (j - 2) * step, 0.817, 0.977, step - 0.014, 1.339, 0.082)
      if (near)
        for (let k = -1; k <= 1; k++)
          f.box(wood[(j + 2) % 5], (j - 2) * step + k * 0.421, 0.817, 1.029, 0.044, 1.363, 0.037)
    }
    f.box(c, 0, 1.521, 0.977, w, 0.079, 0.196)
  } else if (open) {
    f.box(c, 0, 0.993, 0.967, w, 0.103, 0.156)
    for (const side of [-1, 1]) {
      f.box(c, side * (w * 0.5 - 0.073), 0.993, 0, 0.104, 0.103, 1.886)
      if (near) {
        f.part('pane', 0xffffff, side * (w * 0.5 - 0.048), 1.869, 0, 1.72, 1.512, 1, side * half)
        for (let k = -5; k <= 5; k++)
          f.rod(0x514335, side * (w * 0.5 - 0.073), 0.597, k * 0.145, 0.016, 0.766)
      }
    }
    if (near)
      for (let j = 0; j < 3; j++)
        f.part('pane', 0xffffff, ((j - 1) * w) / 3, 1.844, 0.965, w / 3 - 0.156, 1.585, 1)
    if (near) {
      for (let i = 0; i < 11; i++) f.box(0x645349, 0, 0.225 + 0.071 * i, 0.978, w, 0.01, 0.015)
      for (let j = 0; j < 47; j++) f.rod(0x514335, (j / 46 - 0.5) * w, 0.572, 0.978, 0.016, 0.801)
    }
  }
  if (!near) return
  for (let i = 0; i < 12; i++) f.box(wood[(i + 1) % 4], 0, 0.186, (i - 5.5) * 0.158, w, 0.037, 0.15)
  lights(f, w - 0.221, top - 0.064, -0.727)
  if (!red) for (const k of [-1, 1]) potted(f, k * (w / 2 - 0.27), 0.196, 0.554, 0.939, 0x5a493c)
}

function porch(f, near) {
  for (const [x, w] of [
    [-3.628, 1.061],
    [1.627, 5.021],
  ]) {
    f.box(0x767267, x, 0.279, 4.441, w, 0.608, 0.164)
    f.box(0xb6ac9c, x, 0.595, 4.441, w + 0.033, 0.059, 0.237)
    for (let i = 0; i < 2; i++) f.box(black, x, 0.741 + i * 0.876, 4.45, w, 0.051, 0.042)
    for (let k = 0; k <= Math.ceil(w / 0.132); k++) {
      const u = x - w / 2 + (w * k) / Math.ceil(w / 0.132)
      f.rod(black, u, 1.145, 4.451, 0.024, 1.041)
    }
    if (!near) continue
    for (let i = 0; i <= Math.floor(w); i++) {
      const u = x - w / 2 + (w * i) / Math.floor(w)
      f.box(black, u, 1.112, 4.445, 0.054, 1.077, 0.064)
      f.part('tire', iron, u, 1.702, 4.45, 0.1, 0.096, 0.076)
    }
  }
  for (const x of [-3.784, -0.581, 0.416, 1.417, 2.515, 3.319]) {
    for (let j = 0; j < 5; j++) {
      const v = (j - 2) * 0.315
      f.leaf(
        7,
        x,
        1.034 + Math.sin(3 * x + j) * 0.172,
        3.536 + v,
        1.644,
        1.558,
        j * 1.161,
        [0x48603c, 0x546832, 0x456642, 0x728343, 0x758149][j],
      )
    }
    if (near)
      for (let j = 0; j < 6; j++)
        f.part(
          'crown',
          0x8d7897,
          x + Math.cos(j * 2.1) * 0.374,
          1.237 + 0.265 * Math.sin(j),
          3.674,
          0.158,
          0.129,
          0.163,
          j,
        )
  }
  for (let j = 0; j < 6; j++) {
    f.leaf(7, 2.77, 1.957 + 0.05 * j, 1.976, 2.024, 2.102, j * 2.46, 0x4f663a)
  }
}
// Side garden adjoining the blue gable, limited to the west of the sidewalk.
// Only the street-facing wall, railing and planting are described here.
function hedge(f, near) {
  const w = 13.896
  f.box(0x838073, 0, 0.273, 0.011, w, 0.62, 0.311)
  f.box(0xb2aa98, 0, 0.592, 0.022, w + 0.064, 0.071, 0.361)
  for (const y of [0.746, 1.418]) f.box(wood[2], 0, y, 0.014, w, 0.072, 0.077)
  for (let i = -5; i <= 5; i++) {
    const x = (w * i) / 10
    f.box(wood[(i + 5) % 5], x, 1.03, 0.071, 0.077, 0.929, 0.097)
    if (near) {
      f.box(iron, x, 0.704, 0.083, 0.091, 0.182, 0.131)
      for (let j = 1; j < 8 && i !== 5; j++) f.rod(iron, x + (j * w) / 80, 1.062, 0.02, 0.009, 0.652)
    }
  }
  const leaves = [0x456034, 0x5a7239, 0x818d49, 0x435d31, 0x7f8c46]
  for (let i = 0; i < 14; i++) {
    const x = i - 6.5,
      h = 1.55 + 0.36 * Math.cos(i * 1.339) + (i < 7 ? 1.26 : 0)
    for (let k = 0; k < (near ? 5 : 2); k++)
      f.leaf(
        7,
        x + 0.11 * Math.cos(k * 1.99),
        h * 0.5 + 0.257 + 0.05 * k,
        -0.714 - 0.184 * k,
        2.106,
        h + 0.2,
        k * 1.183,
        leaves[(i + k) % 5],
      )
    if (near && i < 7) {
      f.link(0x624b34, 0.021, [x, 1.394, -0.076], [x - 0.343, 0.38, 0.242])
      for (let q = 0; q < 5; q++)
        f.leaf(4, x - 0.12 * q, 1.398 - 0.115 * q, 0.174, 0.718, 0.626, i + q * 0.36, leaves[(i + q) % 5])
    }
  }
  for (const [x, y, z] of [
    [3.04, 4.312, -2.498],
    [5.261, 4.736, -3.446],
    [-3.32, 3.292, -2.971],
  ]) {
    const trunk = 0x615540
    f.rod(trunk, x, 1.261, z, 0.207, 2.637)
    for (let j = 0; j < (near ? 15 : 4); j++) {
      const a = 2.387 * j,
        r = 1.45 + 0.786 * Math.sin(j)
      const u = x + r * Math.cos(a),
        v = z + r * Math.sin(a),
        top = y + 0.8 * Math.sin(j * 1.987)
      if (near) f.link(trunk, 0.055, [x, 1.349, z], [u, top, v])
      f.leaf(4 + (j % 3), u, top, v, 3.392, 3.477, a, leaves[j % 5])
      f.leaf(4 + (j % 3), u, top, v, 3.392, 3.477, a + half, leaves[(j + 1) % 5])
    }
  }
}

export function parklets(install, lights) {
  for (const [x, z, a, w, style] of [
    [-46.544, -97.86, -half, 6.075, 'moloko'],
    [-38.133, -70.575, half, 6.484, 'delta'],
    [-47.29, 75.76, -half, 6.319, 'rice'],
  ])
    install(x, z, a, w, 2.031, style === 'delta' ? 2.69 : 2.843, (f, near) =>
      cafeTerrace(f, w, style, near, lights),
    )
  install(-45.87, -389.741, -half, 6.96, 0.417, 1.041, (f, near) => bikeRail(f, near, true))
  for (const j of [-2.5, -1.5, 0.5, 2.5])
    install(-45.807, -389.741 - 1.013 * j, 0, 1.897, 0.503, 1.118, (f, near) => bike(f, near, 0xe55a25, true))
  install(656.811, 273.046, half, 3.064, 0.961, 0.894, (f, near) => bikeRail(f, near, false))
  for (const [z, c] of [
    [271.93, 0xc39243],
    [274.011, 0x62888a],
  ])
    install(656.773, z, 0, 1.83, 0.538, 1.143, (f, near) => bike(f, near, c, false))
  // Raised private porch. The discovery camera stays on the public side.
  install(-53.712, -189.52, -1.565, 8.343, 4.664, 1.278, () => {})
  install(-56.022, -189.55, -1.565, 0, 0, 0, porch)
  install(-51.694, -178.41, -1.565, 13.896, 0.36, 1.474, hedge)
}
