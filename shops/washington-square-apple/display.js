import { at, contact, glass, sides, turn } from '../../web/tigard/fixtures.js'
const silver = 0xc7c6c8,
  carbon = 0x181920,
  milk = 0xf9f8f5
const shells = [0xa9a6c1, 0x83a7a2, 0xd29c71, 0x717f94]

// The sliding centre lights are parked in front of fixed full height glass.
// Only the free edges have a stainless shoe. A folded rail hides the guides.
function portal(f, near, entry) {
  for (const k of sides) {
    const seam = 4.32,
      end = 6.71
    for (const [a, b, s] of [
      [entry, seam, -0.113],
      [seam, end, -0.192],
    ]) {
      const t = (k * (a + b)) / 2
      glass(f, t, 1.911, s, b - a - 0.008, 3.742)
      f.box(0x8ca69f, k * a, 1.914, s, 0.009, 3.73, 0.014)
      f.box(0x585a5d, t, 0.048, s, b - a, 0.034, 0.04)
      if (!near) continue
      f.box(silver, t, 0.068, s, b - a, 0.025, 0.047)
      f.box(0x737376, t, 3.748, s, b - a, 0.045, 0.04)
      if (a === entry) {
        for (const j of sides) {
          const x = t + j * 0.712
          f.box(carbon, x, 3.716, s, 0.128, 0.039, 0.042)
          f.box(silver, x, 3.706, s, 0.122, 0.028, 0.049)
        }
      }
    }
    f.veneer('mineral', 0xdad5cf, k * 7.184, 2.14, 0.178, 0.809, 4.255)
    for (let j = 1; j <= 5; j++) f.box(0xb9b4af, k * 7.184, j * 0.737, 0.181, 0.814, 0.004, 0.009)
    f.veneer('nickel', 0xcac7c2, k * 6.76, 1.913, 0.148, 0.059, 3.809)
  }
  f.veneer('mineral', 0xdad5cf, 0, 4.06, 0.179, 13.539, 0.425)
  if (near) {
    for (let j = -8; j <= 8; j++) f.box(0xbebbb5, j * 0.776, 4.06, 0.183, 0.004, 0.421, 0.007)
    for (let j = -10; j <= 10; j++) {
      f.box(0x52575a, j * 0.636, 3.714, -0.275, 0.016, 0.121, 0.02)
      f.part('bulb', 0xfffdfa, j * 0.636, 3.658, -0.261, 0.062, 0.026, 0.067)
    }
    f.box(0x7e7e7f, 0, 0.022, -0.017, 13.443, 0.011, 0.052)
  }
  f.box(0x5c6062, 0, 3.644, -0.123, 0.036, 0.275, 0.055)
  f.brand('Apple', 0, 3.088, -0.126, 0.91, 0.97, 0, near ? 0.066 : 0)
  // Return of the illuminated sign, visible from the demo tables.
  f.brand('Apple', 0, 3.088, -0.127, 0.91, 0.97, Math.PI)
}

// Miniatures, in metres. The local viewer is on +Z. Offset each component
// along the same tilted face to keep the screen, camera and shell in register.
function device(f, y, tilt, base, w, h, d, index, tablet = false) {
  const sn = Math.sin(tilt),
    cs = Math.cos(tilt)
  const point = (u, v) => [y + u * cs - v * sn, base + u * sn + v * cs]
  const shell = shells[index]
  f.detail('handset', shell, 0, y, base, w, h, d, 0, tilt)
  f.detail('handset', 0x101217, 0, ...point(0, d * 0.42), w - 0.002, h - 0.002, 0.0035, 0, tilt)
  f.print(
    (tablet ? 'tablet-' : 'mobile-') + index,
    0,
    ...point(0, d * 0.53 + 0.0016),
    w - (tablet ? 0.014 : 0.006),
    h - (tablet ? 0.014 : 0.007),
    0,
    1.19,
    tilt,
  )
  f.detail(
    'cushion',
    carbon,
    0,
    ...point(h / 2 - 0.009, d * 0.53 + 0.0022),
    tablet ? 0.012 : 0.023,
    0.005,
    0.001,
    0,
    tilt,
  )
  f.detail('lens', 0x16202c, 0.006, ...point(h / 2 - 0.009, d * 0.53 + 0.0029), 0.0035, 0.0035, 0.0008, 0, tilt)
  const edge = w / 2 - 0.021,
    top = h / 2 - 0.021
  f.detail('cushion', shell, edge, ...point(top, -d * 0.58), 0.034, 0.034, 0.0045, 0, tilt)
  for (const [a, b] of tablet
    ? [[0, 0]]
    : [
        [-1, 1],
        [1, 0],
        [-1, -1],
      ]) {
    const pos = point(top + b * 0.0072, -d * 0.55 - 0.004)
    f.detail('lens', carbon, edge + a * 0.007, ...pos, 0.013, 0.013, 0.005, 0, tilt)
    f.detail(
      'lens',
      0x34354b,
      edge + a * 0.007,
      ...point(top + b * 0.0072, -d * 0.55 - 0.0068),
      0.008,
      0.008,
      0.001,
      0,
      tilt,
    )
  }
  f.print(
    'lid',
    0,
    ...point(0.001, -d * 0.61),
    tablet ? 0.039 : 0.021,
    tablet ? 0.039 : 0.021,
    Math.PI,
    0.85,
    -tilt,
  )
  f.box(shell, -w * 0.5, ...point(h * 0.146, 0), 0.002, 0.019, 0.004, 0, tilt)
}
function pad(f, y, index, tablet) {
  const w = tablet ? 0.189 : 0.077,
    h = tablet ? 0.258 : 0.155
  contact(f, 0, y, -0.003, w * 1.21, w * 1.246)
  f.detail('bezel', milk, 0, y + 0.005, 0, w * 1.13, 0.01, w * 1.19)
  f.detail('bezel', silver, 0, y + h * 0.256, -0.022, w * 0.48, h * 0.456, 0.021, 0, -0.35)
  device(f, y + h * 0.603, tablet ? -0.51 : -0.385, 0.017, w, h, 0.009, index, tablet)
  f.link(milk, 0.0034, [0, y + 0.025, -0.021], [0, y + 0.005, -0.144])
  f.box(milk, 0, y + 0.002, -0.231, 0.004, 0.004, 0.186)
}
function mac(f, y, i) {
  const width = [0.309, 0.345, 0.36, 0.311][i],
    h = width * 0.653
  const pigment = [0xc6c6ca, 0x757a82, 0xcbb7ab, 0xaaaeb7][i]
  const lean = -0.285,
    sn = Math.sin(lean),
    cs = Math.cos(lean)
  const lift = y + 0.018 + h * 0.5 * cs,
    back = -0.099 + h * 0.5 * sn
  contact(f, 0, y, -0.005, width, 0.221)
  f.detail('bezel', pigment, 0, y + 0.009, 0, width, 0.017, 0.218)
  f.box(0x141619, 0, y + 0.014, -0.098, width - 0.033, 0.01, 0.018)
  f.print('keyboard', 0, y + 0.018, 0.004, width - 0.013, 0.198, 0, 0.85, -turn)
  f.detail('bezel', pigment, 0, lift, back, width, h, 0.008, 0, lean)
  f.detail('bezel', 0x101017, 0, lift - sn * 0.004, back + cs * 0.004, width - 0.003, h - 0.003, 0.002, 0, lean)
  f.print('desktop-' + i, 0, lift - sn * 0.006, back + cs * 0.006, width - 0.01, h - 0.014, 0, 1.138, lean)
  f.detail(
    'cushion',
    carbon,
    0,
    lift + (h * 0.5 - 0.007) * cs - 0.007 * sn,
    back + (h * 0.5 - 0.007) * sn + 0.007 * cs,
    0.032,
    0.01,
    0.002,
    0,
    lean,
  )
  f.box(0x8a8d94, 0, y + 0.015, 0.109, 0.069, 0.004, 0.002)
  for (const j of [-1, 0, 1]) f.box(carbon, width / 2, y + 0.009, -0.06 + j * 0.017, 0.001, 0.004, 0.01)
  // Inset brand mark on the aluminium lid.
  f.print('lid', 0, lift + 0.0046 * sn, back - 0.0046 * cs, 0.039, 0.039, Math.PI, 1, -lean)
  f.link(milk, 0.003, [0, y + 0.007, -0.113], [0, y + 0.002, -0.311])
}
function watch(f, y, i) {
  const band = [0xf3d0b1, 0x426574, 0x261d26, 0xb397bd][i]
  contact(f, 0, y, 0, 0.132, 0.124)
  f.detail('bezel', milk, 0, y + 0.015, 0, 0.132, 0.029, 0.123)
  f.detail('cushion', silver, 0, y + 0.043, -0.022, 0.029, 0.058, 0.016)
  f.detail('strap', band, 0, y + 0.08, 0, 0.022, 0.087, 0.089)
  f.detail('bezel', silver, 0, y + 0.078, -0.041, 0.024, 0.009, 0.008)
  for (let j = 0; j < 3; j++)
    f.detail('lens', carbon, 0, y + 0.066 - j * 0.005, -0.042 + j * 0.002, 0.0024, 0.0024, 0.001, Math.PI)
  f.detail('cushion', silver, 0, y + 0.106, 0.033, 0.043, 0.05, 0.013, 0, -0.642)
  f.detail('cushion', carbon, 0, y + 0.11, 0.039, 0.04, 0.047, 0.008, 0, -0.642)
  f.detail('lens', silver, 0.023, y + 0.115, 0.029, 0.009, 0.009, 0.008, turn)
  f.print('watch-face', 0, y + 0.1131, 0.04325, 0.0375, 0.044, 0, 1.32, -0.642)
}
function sound(f, y, i) {
  contact(f, 0, y, 0, 0.131, i % 2 ? 0.098 : 0.133)
  if (i % 2 === 0) {
    f.detail('cushion', i ? 0x272733 : milk, 0, y + 0.076, 0, 0.138, 0.152, 0.138)
    f.detail('round', carbon, 0, y + 0.152, 0, 0.084, 0.003, 0.084)
    f.detail('round', 0x587299, 0, y + 0.154, 0, 0.056, 0.001, 0.056)
    for (let j = 0; j < 12; j++) f.rod(i ? 0x41404b : 0xe4e2de, 0, y + 0.035 + j * 0.007, 0, 0.141, 0.002)
  } else {
    f.detail('bezel', milk, 0, y + 0.006, 0, 0.129, 0.013, 0.095)
    f.rod(silver, 0, y + 0.116, 0, 0.01, 0.22)
    f.detail('bezel', silver, 0, y + 0.226, 0, 0.119, 0.019, 0.021)
    f.detail('band', carbon, 0, y + 0.154, 0.013, 0.199, 0.189, 0.045)
    for (const k of sides) {
      f.detail(
        'cushion',
        i === 1 ? 0xc7b2a6 : 0x586172,
        k * 0.088,
        y + 0.101,
        0.016,
        0.044,
        0.104,
        0.082,
        0,
        -0.28,
      )
      f.detail('cushion', carbon, k * 0.06, y + 0.101, 0.016, 0.023, 0.101, 0.079, 0, -0.28)
    }
  }
}
function placard(f, y, kind, s = 0.031) {
  const x = 0.234
  contact(f, x, y, s, 0.088, 0.118)
  f.detail('bezel', milk, x, y + 0.008, s - 0.037, 0.079, 0.016, 0.038)
  f.detail('bezel', 0xf8f7f3, x, y + 0.014, s, 0.083, 0.011, 0.119, 0, 0.19)
  f.print('spec-' + kind, x, y + 0.0202, s + 0.0012, 0.081, 0.115, 0, 0.862, -turn + 0.19)
}

function showcase(batch, room, [kind, t, d, w, span, y], seed) {
  const k = Math.sign(t),
    wall = at(batch, room, t, d, k * turn)
  if (kind === 'avenue') {
    wall.box(0xefefef, 0, 2.224, -0.289, 12.905, 1.452, 0.049)
    wall.print('devices-' + (k > 0 ? 1 : 0), 0, 2.224, -0.262, 12.886, 1.433, 0, 1.112)
    for (let i = 0; i < 19; i++) {
      const demo = at(batch, room, t - 0.096 * k, d + (i - 9) * 0.657, k * turn)
      if (i < 7) pad(demo, y, i % 4, false)
      else if (i < 12) pad(demo, y, i % 4, true)
      else if (k > 0) watch(demo, y, i % 4)
      else mac(demo, y, i % 4)
    }
  } else if (kind === 'case') {
    for (let row = 0; row < 6; row++)
      for (let i = 0; i < 18; i++) {
        const x = (i - 8.5) * 0.284,
          h = 0.717 + row * 0.381
        const paint = [0xc59e84, 0x273749, 0x4f6157, 0x7a81ab, 0xce8f94, 0xb0a696, 0x6f838f, 0xe3c884][
          (Math.floor(i / 3) + row + (k > 0 ? 3 : 0)) % 8
        ]
        wall.box(milk, x, h, 0.139, 0.157, 0.249, 0.057)
        wall.detail('cushion', paint, x, h, 0.173, 0.105, 0.202, 0.017)
        wall.detail('cushion', milk, x - 0.027, h + 0.069, 0.182, 0.037, 0.038, 0.009)
        wall.detail('band', 0xeee9de, x, h - 0.008, 0.184, 0.072, 0.072, 0.002)
      }
  } else if (kind === 'support') {
    const floor = at(batch, room, 0, d)
    for (const k of sides) {
      const t = k * 3.69
      const station = at(batch, room, t, d)
      station.box(silver, 0, y + 0.131, 0, 0.109, 0.256, 0.057)
      station.detail('bezel', silver, 0, y + 0.36, 0, 0.54, 0.34, 0.027)
      station.box(carbon, 0, y + 0.377, 0.015, 0.518, 0.282, 0.009)
      station.print('desktop-' + (k === 1 ? 0 : 2), 0, y + 0.377, 0.021, 0.507, 0.276, 0, 1)
    }
    floor.print('devices-rear', 0, 2.27, -0.38, 10.402, 1.773, 0, 1.09)
    for (let i = -7; i <= 7; i++) floor.box(0xa47452, i * 0.665, 0.483, 0.423, 0.004, 0.719, 0.003)
  } else {
    const rows = kind === 'genius' ? 4 : kind === 'phone' || kind === 'watch' ? 4 : 3
    const across = kind === 'genius'
    for (const facing of sides)
      for (let i = 0; i < rows; i++) {
        const shift = ((i - (rows - 1) / 2) * ((across ? w : span) - 0.044)) / rows
        const viewer = across
          ? at(batch, room, t + shift, d + 0.302 * facing, facing > 0 ? Math.PI : 0)
          : at(batch, room, t + 0.338 * facing, d + shift, -facing * turn)
        const tone = (seed + i + (facing > 0 ? 1 : 3)) % 4
        switch (kind) {
          case 'mac':
            mac(viewer, y, tone)
            break
          case 'phone':
          case 'tablet':
            pad(viewer, y, tone, kind === 'tablet')
            break
          case 'watch':
            watch(viewer, y, tone)
            break
          case 'sound':
            sound(viewer, y, tone)
            break
          case 'genius':
            if (i === 1) mac(viewer, y, tone)
            else if (i === 3) pad(viewer, y, tone, true)
            break
        }
        if (!i && kind !== 'genius' && kind !== 'sound') placard(viewer, y, kind)
      }
  }
}

export function display(batch, room, near) {
  const f = at(batch, room, 0, 0)
  portal(f, near, room.plan.entry)
  if (!near) return
  room.plan.fixtures.forEach((item, i) => showcase(batch, room, item, i))
}
