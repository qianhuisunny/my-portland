import { half } from '../city/kit.js'
import { cabinet, cafeTable } from './cabinet.js'
import { displayFor } from './merchandise.js'

const steel = 0x393c3f,
  iron = 0x222628,
  rock = 0xc2bdb0,
  ink = 0x212123

function fireEscape(f, top, near) {
  const t = 0.108,
    span = (top - 4.164) / 4
  for (let j = 0; j <= 4; j++) {
    const y = 4.164 + span * j
    f.box(steel, t, y, 1.008, 3.668, 0.127, 1.973)
    f.box(iron, t, y + 1.027, 1.95, 3.748, 0.064, 0.083)
    f.box(steel, t, y + 0.246, 1.952, 3.677, 0.051, 0.058)
    for (const side of [-1, 1]) {
      f.box(iron, t + side * 1.819, y + 0.512, 1.943, 0.087, 1.114, 0.082)
      f.box(steel, t + side * 1.812, y + 1.024, 1, 0.083, 0.079, 2.009)
      if (j > 0)
        f.link(steel, 0.088, [t + side * 1.734, y - 0.052, 1.828], [t + side * 1.734, y - 1.012, 0.018])
    }
    if (near) for (let k = -9; k <= 9; k++) f.box(steel, t + k * 0.178, y + 0.509, 1.938, 0.033, 1.023, 0.036)
    if (j === 4) continue
    for (const dz of [0.371, 1.099]) {
      f.link(iron, 0.115, [t - 1.324, y, dz], [t + 1.324, y + span, dz])
      f.link(iron, 0.043, [t - 1.324, y + 0.863, dz], [t + 1.324, y + span + 0.863, dz])
    }
    if (near)
      for (let i = 0; i < 15; i++) {
        const x = t + 2.648 * ((i + 0.5) / 15 - 0.5),
          u = y + ((i + 0.5) * span) / 15
        f.box(steel, x, u, 0.732, 0.207, 0.058, 0.787)
        if (i % 3 === 1) f.box(iron, x, u + 0.424, 1.118, 0.034, 0.842, 0.037)
      }
  }
  if (near)
    for (let i = 0; i < 6; i++) {
      f.box(iron, t - 0.893, 3.993 - i * 0.224, 1.998, 0.598, 0.047, 0.073)
      if (i % 5 === 0) f.box(iron, t - 0.893, 3.993 - i * 0.224, 1.867, 0.566, 0.073, 0.301)
    }
  for (const s of [-1, 1]) f.box(iron, t - 0.893 + s * 0.287, 3.436, 1.995, 0.054, 1.251, 0.069)
}

export function airwair(batch, b, e, near) {
  const { x, z, w, a, side } = e
  const f = batch.frame(x, z, a, b.base)
  const n = side === 'S' ? 8 : 4,
    unit = w / n,
    top = b.h,
    pitch = (top - 4.121) / 4
  const levels = 4
  const sillOffset = (e.openings[0]?.base ?? b.base) - b.base

  if (e.openings.length) {
    const o = e.openings[0]
    const { f: g, entry } = cabinet(batch, o, near, {
      trim: ink,
      wall: 0x8b6851,
      wood: 0x775235,
      sill: 0.367,
      display: displayFor(o.shop),
      entry: side === 'W' ? 4 : 0,
    })
    g.box(0x282727, 0, 3.573, 0.091, o.w + 0.154, 0.62, 0.255)
    const signT = side === 'W' ? o.w * 0.264 : -o.w * 0.381
    g.box(ink, signT, 3.411, 0.356, 3.392, 0.868, 0.346)
    g.brand('dr-martens', signT, 3.417, 0.54, 3.207, 0.804)
    if (near && side === 'W') g.sign('2', entry, 2.325, -0.069, 0.23, 0.186, '#171817', '#f8edc8')
    if (side === 'S') {
      for (let i = 0; i < 3; i++) {
        const t = 4.281 + i * 2.011
        g.box(0x352921, t, 1.634, -0.716, 1.751, 2.771, 0.081)
        g.brand('dr-martens', t, 2.045, -0.66, 1.557, 0.753)
        g.box(0xe7b838, t, 0.978, -0.63, 1.242, 0.063, 0.022)
      }
    }
  }
  f.box(0x383734, 0, 4.109 + sillOffset, 0.157, w + 0.127, 0.418, 0.497)
  f.box(0x706e64, 0, 4.353 + sillOffset, 0.118, w + 0.257, 0.118, 0.632)
  for (let j = 0; j < n; j++) {
    const t = -w / 2 + unit * (j + 0.5)
    f.box(rock, t - unit * 0.489, top / 2 + 2.019, 0.076, 0.344, top - 4.268, 0.244)
    for (let row = 0; row < levels; row++) {
      const y = 4.235 + pitch * (row + 0.48) + sillOffset * (1 - (row + 0.48) / 4)
      const width = unit * 0.764,
        h = (pitch - sillOffset / 4) * 0.699
      f.pane((row + j * 3) % 8, t, y, 0.042, width, h)
      f.box(0x757168, t, y - h / 2, 0.114, width + 0.141, 0.128, 0.246)
      if (near) {
        for (let k = -2; k <= 2; k++) f.box(steel, t + (width * k) / 4, y, 0.089, 0.045, h, 0.072)
        for (let k = -2; k <= 2; k++) f.box(steel, t, y + (h * k) / 4, 0.088, width, 0.044, 0.072)
      }
    }
  }
  for (const s of [-1, 1]) f.box(steel, s * (w / 2 - 0.451), 1.773, 0.193, 0.97, 4.47, 0.512)
  for (let k = 0; k < 4; k++)
    f.box(k === 2 ? 0x84847b : rock, 0, top - 0.435 + 0.156 * k, 0.167, w + 0.449, 0.141, 0.282 + k * 0.157)
  if (side === 'W') {
    fireEscape(f, top, near)
    f.box(0x55554c, -0.624, top + 1.253, -2.682, 3.147, 2.629, 3.286)
    f.box(steel, -0.624, top + 2.644, -2.682, 3.382, 0.128, 3.482)
    for (const r of [0, half]) {
      const t = -0.624 - 1.684 * Math.sin(r),
        s = -2.682 + 1.684 * Math.cos(r)
      f.brand('dr-martens', t, top + 1.531, s, 2.468, 1.099, r)
    }
  }
}

function pie(f, x, y, z, flavor) {
  f.rod(0x9c9881, x, y, z, 0.571, 0.031)
  f.rod(0xc18139, x, y + 0.034, z, 0.532, 0.046)
  f.rod(0xefbd65, x, y + 0.065, z, 0.486, 0.032)
  for (let k = 0; k < 9; k++) {
    const a = 2.4 * k,
      r = 0.182 - 0.043 * (k % 3)
    f.rod(k % 3 ? flavor : 0x914633, x + r * Math.cos(a), y + 0.084, z + r * Math.sin(a), 0.082, 0.014)
  }
}

export function pizzaCorner(batch, b, e, near) {
  const o = e.openings[0]
  if (!o) return
  const end = e.side === 'W'
  const { f } = cabinet(batch, o, near, {
    trim: 0x514f4f,
    wood: 0x4a4239,
    sill: 0.361,
    wall: 0x75433b,
    door: e.side === 'S',
    entry: 1,
    display(f, t, w, j, rng, door) {
      if (door) return
      if (end || j < 3) {
        f.box(0x682d2d, t, 0.597, -1.802, w - 0.095, 1.149, 0.657)
        f.box(0x262424, t, 1.179, -1.802, w, 0.081, 0.808)
        f.part('pane', 0xf1faff, t, 1.485, -1.387, w - 0.053, 0.687, 0.021)
        for (let r = 0; r <= 1; r++) {
          f.box(0x9e9176, t, 1.187 + 0.285 * r, -1.831, w - 0.056, 0.031, 0.79)
          for (const i of [-1, 1])
            pie(f, t + i * w * 0.198, 1.212 + 0.285 * r, -1.798, i > 0 ? 0xbd422d : 0x60834a)
        }
        f.box(steel, t, 1.863, -1.845, w, 0.054, 0.826)
        f.part('lit', 0xffc986, t, 1.801, -1.553, w * 0.915, 0.028, 0.047)
        f.box(ink, t, 2.489, -2.563, w - 0.082, 0.842, 0.093)
        for (let k = 0; k < 5; k++)
          f.box(0xddd7b4, t, 2.797 - k * 0.145, -2.507, w * (0.429 + rng() * 0.389), 0.047, 0.028)
      } else {
        cafeTable(f, t, -1.587, 0xa87546)
        f.box(0x393638, t, 1.776, -2.8, w * 0.796, 1.744, 0.082)
        f.brand('sizzle-pie', t, 1.732, -2.725, w * 0.746, 0.491)
      }
    },
  })
  const height = b.h + b.base - o.base
  const cap = end ? 0.23 : 0.867
  f.box(0x292828, -o.t, (height + 3.087) / 2, 0.065, e.w + 0.13, height - 3.086, 0.209)
  f.box(0x242327, -o.t, height - 0.067, cap / 2, e.w + 0.338, 0.165, cap + 0.293)
  f.box(0x4c4b4a, -o.t, 3.246, 0.209, e.w + 0.178, 0.134, 0.118)
  if (end) {
    f.brand('sizzle-pie', 0, 3.766, 0.232, 4.716, 0.964)
    f.sign('DELIVERY', -1.314, 2.812, 0.124, 1.257, 0.269, '#262524', '#f9eeda')
  } else {
    const t = (e.w / 2 - 1.503) * (e.side === 'N' ? 1 : -1)
    f.box(ink, t, 3.225, 0.677, 0.171, 1.857, 0.654)
    for (const s of [-1, 1]) f.brand('pizzaBlade', t + 0.091 * s, 3.225, 0.686, 0.533, 1.779, -s * half)
    if (near) for (const y of [2.712, 3.938]) f.box(ink, t, y, 0.306, 0.136, 0.084, 0.577)
  }
}

// The eastern party walls rise above the adjoining one-storey retail.
// Only the exposed upper parts should carry paint and sign panels.
export function paintedWalls(batch, b, near) {
  if (b.id === 681305111) {
    const e = b.sides[0],
      f = batch.frame(e.x, e.z, e.a, b.base)
    const low = 5.059
    f.box(0x8b6a56, 0, (b.h + low) / 2, 0.048, e.w - 0.069, b.h - low, 0.103)
    f.box(0xb87570, -e.w / 2 + 3.385, (b.h + low) / 2, 0.121, 6.706, b.h - low, 0.103)
    for (let j = 0; j < 5; j++)
      f.box(0x775941, -8.384 + 5.255 * j, (b.h + low) / 2, 0.21, 0.189, b.h - low, 0.342)
    const g = b.sides[3]
    const p = batch.frame(g.x, g.z, g.a, b.base)
    p.box(0x2e2624, 13.939, 7.264, 1.516, 0.211, 4.843, 1.834)
    for (const s of [-1, 1]) p.brand('usedBlade', 13.939 + s * 0.114, 7.264, 1.516, 1.729, 4.697, -s * half)
    for (const y of [5.599, 8.997]) p.box(iron, 13.939, y, 0.465, 0.087, 0.093, 0.984)
  }
  if (b.id === 321768751 || b.id === 321768752) {
    const e = b.sides.find((edge) => edge.side === 'E' && edge.w > 20)
    const f = batch.frame(e.x, e.z, e.a, b.base)
    const top = b.h,
      y = 4.68 + (top - 4.68) * 0.5
    f.box(b.id === 321768751 ? 0xb8b59f : 0x8c7162, 0, y, 0.092, e.w, top - 4.68, 0.205)
    f.box(0x818374, 0, top, 0.099, e.w + 0.1, 0.235, 0.418)
    if (b.id === 321768751) {
      // Original Oregon travel artwork occupies the billboard frame.
      const t = e.w / 2 - 5.389
      f.box(steel, t, 9.357, 0.273, 9.365, 6.639, 0.14)
      f.brand('forest', t, 9.357, 0.365, 9.149, 6.458)
      for (const x of [-10, -5, 0, 3]) {
        f.pane(4, x, 9.117, 0.241, 1.929, 2.773)
        if (near) {
          for (let k = -2; k <= 2; k++) f.box(0x747669, x + k * 0.472, 9.11, 0.285, 0.041, 2.825, 0.065)
          for (let k = -3; k <= 3; k++) f.box(0x747669, x, 9.126 + k * 0.456, 0.284, 1.965, 0.038, 0.064)
        }
      }
    }
  }
}
