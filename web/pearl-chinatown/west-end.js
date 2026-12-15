import { cabinet } from './cabinet.js'
import { rise, bays, door } from './district.js'

const iron = 0x25282a,
  onyx = 0x13191b,
  bone = 0xede9de,
  cedar = 0xac6d3f
const sage = 0x60805d

// Five garage windows open on the covered side. Across the corner,
// the low, angled entrance has a single run of letters above its fascia.
function counter(f, t, unit, j, random, door) {
  f.box(0x26312f, t, 1.25, -3.95, unit, 2.66, 0.17)
  f.box(cedar, t, 2.815, -3.956, unit, 0.324, 0.21)
  for (let n = 0; n < 13; n++) f.box(0x383d39, t, 0.1 + n * 0.186, -3.862, unit, 0.009, 0.018)
  if (door) {
    f.box(bone, t, 1.114, -3.737, unit, 0.51, 0.106)
    f.sign('PICK UP', t, 2.304, -3.844, 1.034, 0.27, '#102520', '#f8fbef')
    for (const i of [-1, 0, 1]) {
      f.box(0xb99562, t + i * 0.42, 1.531, -3.472, 0.291, 0.361, 0.233)
      f.box(0x567441, t + i * 0.42, 1.574, -3.351, 0.178, 0.084, 0.016)
    }
  } else {
    f.box(0xdcd2b1, t, 2.07, -3.847, unit - 0.14, 1.1, 0.055)
    for (let s = -1; s <= 1; s++) {
      const x = t + unit * 0.301 * s
      f.box(iron, x, 2.491, -3.801, unit * 0.245, 0.091, 0.021)
      for (let r = 1; r < 9; r++)
        f.box(0x554f42, x, 2.461 - r * 0.102, -3.802, unit * (0.118 + random() * 0.129), 0.022, 0.019)
    }
  }
  f.box(0x343536, t, 0.526, -3.467, unit, 1.049, 0.781)
  f.box(cedar, t, 1.071, -3.438, unit, 0.099, 0.91)
  if (!door) {
    f.box(iron, t, 1.238, -3.234, 0.279, 0.287, 0.095)
    f.box(0x435969, t, 1.238, -3.175, 0.231, 0.22, 0.019)
  }
  // Short glass payment screens and the wall menu behind the pickup line.
  if (!door) {
    f.box(iron, t, 1.399, -2.85, 0.704, 0.762, 0.064)
    f.box(0x637971, t, 1.401, -2.813, 0.651, 0.693, 0.016)
    f.box(0xebe4ca, t, 1.658, -2.8, 0.456, 0.048, 0.017)
    for (let i = 0; i < 6; i++)
      f.box(i % 2 ? bone : 0xbacdb8, t, 1.544 - i * 0.071, -2.8, 0.354 - (i % 3) * 0.04, 0.028, 0.018)
    f.box(cedar, t, 1.068, -2.965, 0.866, 0.117, 0.461)
  }
  f.part('lit', 0xf8dfab, t, 3.22, -2.751, unit * 0.946, 0.064, 0.056)
}
function booth(f, t, w, j, random) {
  f.box(0x22292a, t, 1.33, -2.893, w, 2.661, 0.16)
  for (let m = 0; m < 12; m++) f.box(0x4e473a, t, 1.383 + 0.122 * m, -2.787, w, 0.044, 0.085)
  f.box(0x343937, t, 0.31, -2.354, w, 0.58, 0.824)
  f.box(sage, t, 0.493, -2.369, w, 0.134, 0.735)
  for (let k = 0; k < 12; k++)
    f.box(
      k % 2 ? 0x628060 : sage,
      t + w * ((k + 0.5) / 12 - 0.5),
      0.965,
      -2.63,
      w / 12 - 0.01,
      0.87,
      0.188,
      0,
      0.089,
    )
  for (const sign of [-1, 1]) {
    const u = t + sign * w * 0.212
    f.rod(iron, u, 0.418, -1.67, 0.086, 0.764)
    f.box(0xae875c, u, 0.786, -1.67, 1.288, 0.076, 0.77)
    f.box(0x2d362b, u, 0.851, -1.67, 0.409, 0.048, 0.33)
    f.rod(bone, u + 0.245, 0.925, -1.707, 0.111, 0.207)
    f.rod(sage, u + 0.245, 0.94, -1.707, 0.114, 0.07)
    f.rod(bone, u + 0.245, 1.034, -1.707, 0.128, 0.023)
    f.box(0xf3e8c8, u, 0.944, -1.557, 0.075, 0.197, 0.019, 0.15)
    f.box(cedar, u, 0.476, -0.97, 0.437, 0.071, 0.443)
    f.box(iron, u, 0.712, -0.76, 0.45, 0.397, 0.043, 0, 0.055)
    for (const dx of [-0.176, 0.176])
      for (const dz of [-0.167, 0.167]) f.rod(iron, u + dx, 0.229, -0.97 + dz, 0.039, 0.454)
    f.box(cedar, u, 2.174, -2.731, 0.936, 0.979, 0.06)
    f.box(bone, u, 2.174, -2.69, 0.878, 0.92, 0.034)
    for (let k = -2; k <= 2; k++)
      f.box(k % 2 ? sage : 0xbb7437, u + k * 0.142, 2.13, -2.663, 0.129, 0.18 + 0.49 * random(), 0.024)
  }
  f.part('lit', 0xffe9bd, t, 3.129, -2.061, w * 0.898, 0.059, 0.061)
}
function canopy(batch, near) {
  // The outer line of steel posts also carries the catenary lights.
  const datum = rise(-182.65, 110.28) + 0.195
  const f = batch.frame(-184.683, 120.483, -0.024, datum)
  f.box(iron, 0, 3.832, 0, 4.741, 0.417, 21.959)
  f.box(0x2b2a26, 0, 3.591, 0, 4.642, 0.115, 21.843)
  f.box(cedar, 0, 3.52, 0, 4.634, 0.049, 21.814)
  f.box(0x131618, 2.324, 3.788, 0, 0.15, 0.542, 21.953)
  f.box(0x171a1b, 0.049, 3.788, -10.962, 4.99, 0.556, 0.136)
  if (!near) return
  for (let i = -13; i <= 13; i++)
    f.box(i % 4 ? 0xa7693a : 0xbb8053, i * 0.168, 3.485, 0, 0.158, 0.044, 21.755)
  for (let j = -3; j <= 3; j++) {
    const z = j * 3.133
    f.box(iron, 0, 3.386, z + 1.531, 4.728, 0.169, 0.141)
    for (const side of [-1, 1]) {
      f.rod(iron, side * 1.343, 3.432, z, 0.161, 0.053)
      f.part('bulb', 0xffe4aa, side * 1.343, 3.39, z, 0.122, 0.032, 0.122)
    }
    if (j % 2) continue
    f.rod(iron, 0, 3.209, z, 0.051, 0.602)
    f.rod(iron, 0, 2.938, z, 0.271, 0.166)
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 0.4 + j
      f.box(0x343331, Math.cos(a) * 0.44, 2.936, z + 0.44 * Math.sin(a), 0.876, 0.034, 0.176, a, 0.12)
    }
  }
}

export function westEnd(batch, b, e, near) {
  const o = e.openings[0]
  const frame = batch.frame(e.x, e.z, e.a, b.base)
  if (!o) {
    // White return and service wall, hand-painted stripes at the south patio.
    frame.box(0x252a29, 0, b.h - 0.187, 0.083, e.w, 0.424, 0.216)
    if (e.side === 'N') {
      frame.box(0x17655b, 0, 2.05, 0.029, e.w - 0.04, 3.917, 0.061)
      for (let k = 0; k < 17; k++) {
        const x = e.w * ((k + 0.5) / 17 - 0.5)
        const h = 1.26 + 0.78 * Math.sin(k * 0.471) + 0.194 * Math.cos(k * 0.956)
        frame.box(k % 2 ? 0x8eb265 : 0x97c880, x, h * 0.5 + 0.091, 0.082, e.w / 17, h, 0.059)
        frame.box(k % 2 ? 0x297265 : 0x255f55, x, h * 0.22 + 0.092, 0.124, e.w / 17, h * 0.45, 0.034)
      }
    }
    return
  }
  const front = e.side === 'N'
  const { f, entry } = cabinet(batch, o, near, {
    trim: onyx,
    wall: 0x888578,
    wood: 0x68695e,
    depth: front ? 4.19 : 3.75,
    light: 0xffedad,
    sill: front ? 0.177 : 0.374,
    bays: bays(o),
    entry: door(o),
    door: front,
    display: front ? counter : booth,
  })
  const y = b.h + b.base - o.base
  const gap = y - 3.28
  f.box(iron, -o.t, 3.28 + gap / 2, 0.115, e.w + 0.074, gap, 0.282)
  f.box(onyx, -o.t, 3.316, 0.233, e.w + 0.12, 0.166, 0.213)
  f.box(0x333838, -o.t, y + 0.008, 0.114, e.w + 0.178, 0.142, 0.364)
  if (front) {
    if (near) {
      for (let i = -64; i <= 64; i++)
        f.box(
          i % 3 ? 0x303436 : 0x393b3a,
          -o.t + (e.w * i) / 130,
          3.28 + gap / 2,
          0.269,
          0.052,
          gap - 0.088,
          0.026,
        )
      f.sign('1016', entry, 2.795, 0.132, 0.621, 0.209, '#1d2123', '#fffbe8')
      f.box(iron, entry, 2.788, 0.044, 0.796, 0.296, 0.153)
      for (const s of [-1, 1]) f.rod(iron, entry + 0.122 * s, 1.156, 0.017, 0.045, 1.207)
    }
    // A fine run of letters before the fluted dark parapet.
    f.box(iron, 0, y - 0.528, 0.254, 7.658, 0.946, 0.069)
    f.brand('shake-shack', 0, y - 0.552, 0.319, 7.211, 0.815)
    for (const side of [-1, 1]) {
      const t = (side * o.w) / 2
      f.box(bone, t, 1.611, 0.096, 0.214, 3.406, 0.254)
      const width = e.w / 2 - o.w / 2 - o.t * side
      if (near)
        for (let j = 0; j < 28; j++) {
          f.box(
            j % 3 ? 0xd9d7ca : 0xe1ddcf,
            t + (side * width) / 2,
            0.052 + j * 0.117,
            0.026,
            width,
            0.012,
            0.038,
          )
          for (let k = 0.281 * (0.49 + 0.5 * (j % 2)); k < width; k += 0.313)
            f.box(0xd9d7cf, t + side * k, 0.105 + j * 0.117, 0.024, 0.013, 0.112, 0.042)
        }
    }
  } else {
    for (let j = 0; j <= 5; j++) {
      const t = o.w * (j / 5 - 0.5)
      f.box(bone, t, 1.581, 0.077, 0.431, 3.826, 0.302)
      f.box(iron, t, 3.252, 0.084, 0.469, 0.223, 0.357)
      if (j === 5) continue
      const unit = o.w / 5,
        u = t + unit / 2
      f.box(0x505551, u, 0.167, 0.087, unit - 0.39, 0.367, 0.243)
      for (let k = -1; k <= 1; k++) f.box(onyx, u + unit * k * 0.221, 1.778, 0.071, 0.056, 2.956, 0.106)
      for (let k = 1; k <= 3; k++) f.box(iron, u, 0.311 + k * 0.594, 0.063, unit - 0.361, 0.053, 0.093)
    }
    canopy(batch, near)
  }
}
