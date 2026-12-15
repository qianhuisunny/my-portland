import { half } from '../city/kit.js'
import { cabinet } from './cabinet.js'
import { displayFor } from './merchandise.js'

const steel = 0x333434,
  brass = 0xbd8c53
// Recessed Union Way entry, seen through a metal gate. The exterior
// boundary remains solid like the other non-enterable locations.
function archway(batch, o, near) {
  const { x, z, a, base, w } = o
  const f = batch.frame(x, z, a, base),
    graphite = 0x303335
  f.box(graphite, 0, 3.871, 0.032, w + 0.91, 0.981, 0.311)
  f.brand(o.shop.id, 0, 3.932, 0.201, w * 0.84, 0.719)
  f.box(0x393535, 0, 1.65, -6, w, 3.77, 0.16)
  f.box(0xab865c, 0, 0.05, -3, w, 0.16, 6.11)
  f.box(0x4c3d35, 0, 3.44, -3, w, 0.21, 6.25)
  f.part('pane', 0xe5e2dc, 0, 1.675, -0.2, w, 3.33, 0.028)
  for (const s of [-1, 1]) {
    f.box(graphite, s * (w * 0.5 - 0.35), 1.56, 0.011, 0.71, 3.93, 0.452)
    f.box(0x9e7047, s * (w * 0.5 - 0.45), 1.73, -3, 0.23, 3.56, 6)
    f.box(0x474339, s * 1.31, 1.744, -5.76, 1.76, 3.369, 0.076)
    if (!near) continue
    // Recessed directory panels on either side of the passage.
    const panel = s * 1.94
    f.box(graphite, panel, 1.59, -2.26, 0.93, 1.81, 0.143)
    f.box(0xd4aa72, panel, 1.59, -2.18, 0.829, 1.71, 0.03)
    f.brand(o.shop.id, panel, 2.23, -2.152, 0.782, 0.148)
    for (let i = 0; i < 6; i++) {
      f.box(graphite, panel, 1.976 - i * 0.2, -2.148, 0.756, 0.132, 0.027)
      f.box(0xeee6ce, panel - 0.083, 1.976 - i * 0.2, -2.131, 0.368 + (i % 3) * 0.051, 0.027, 0.012)
    }
    for (let n = 0; n < 14; n++) {
      f.box(0xd4aa72, s * (w * 0.5 - 0.608), 1.667, -n * 0.421 - 0.27, 0.13, 3.37, 0.345)
      f.rod(graphite, s * (w * 0.5 - 0.74 - 0.057 * n), 1.678, -0.145, 0.044, 3.369)
    }
    for (let i = 0; i < 5; i++) {
      if (s === 1) f.box(0xb48964, 0, 3.194, -0.44 - i * 1.171, w, 0.185, 0.16)
      f.part('bulb', 0xffedc1, s * 0.97, 3.013, -0.44 - i * 1.171, 0.176, 0.133, 0.176)
    }
  }
}

export function retail(batch, o, near) {
  if (o.shop.id === 'union-way') return archway(batch, o, near)
  const { w, shop } = o,
    { kind, id } = shop
  const [, bg, ink] = shop.art
  const trim = parseInt(bg, 16),
    accent = parseInt(ink, 16)
  const dark = (trim >> 16) * 0.22 + ((trim >> 8) & 255) * 0.71 + (trim & 255) * 0.07 < 130
  const frame = dark ? trim : steel
  const shade = ['bar', 'diner', 'sushi', 'wine', 'club', 'coffee', 'baker'].includes(kind)
  const hall = ['hotel', 'cinema', 'hall'].includes(kind)
  const wall = shade || hall ? 0x996543 : dark ? 0xc6b28e : 0xe0d4b6
  const { f, entry } = cabinet(batch, o, near, {
    trim: frame,
    wall,
    wood: shade ? 0x875538 : 0xab835f,
    sill: shade ? 0.404 : 0.163,
    display: displayFor(shop),
  })
  const corner = ['shake-shack', 'union-way', 'dr-martens', 'buffalo-exchange'].includes(id)
  const width = corner
    ? Math.min(w * 0.88, id === 'dr-martens' ? 4.6 : id === 'buffalo-exchange' ? 5.2 : 7.8)
    : Math.min(w - 0.16, Math.max(2.189, Math.min(hall ? 6.12 : 4.876, w * 0.74)))
  const angle = shade ? 0.275 : 0.102
  const projection = hall ? 1.98 : shade ? 1.07 : 0.163
  const h =
    id === 'dr-martens' || id === 'buffalo-exchange' ? 1.1 : hall ? 0.864 : Math.min(0.814, width * 0.234)
  const y = 3.5 + (shade ? 0.066 : 0.148)
  // Even at a distance a shell has a sign, floor, reveals and a back wall.
  f.box(trim, 0, 3.421, 0.054, w, 0.511, 0.184)
  if (shade || hall) {
    f.box(trim, 0, 3.743, projection * 0.5, w - 0.078, 0.118, projection + 0.217, 0, angle)
    for (const s of [-1, 1])
      f.link(frame, 0.039, [s * (w / 2 - 0.211), 3.99, 0.021], [s * (w / 2 - 0.211), 3.39, projection])
  }
  f.box(trim, 0, y, projection + 0.066, width + 0.118, h + 0.116, 0.164)
  f.brand(id, 0, y, projection + 0.155, width, h)
  if (near && corner) {
    const number = shop.address.split(' ')[0]
    f.sign(number, entry, 2.68, 0.122, 0.583, 0.214, '#222622', '#fffdf0')
    if (id === 'dr-martens') {
      for (let i = 0; i < 25; i++)
        f.box(
          0xffc72e,
          -width / 2 + ((i + 0.5) * width) / 25,
          y - 0.6,
          projection + 0.159,
          0.127,
          0.02,
          0.021,
        )
    }
  }
  if (!near) return
  f.box(frame, 0, 3.203, 0.164, w, 0.048, 0.068)
  f.box(dark ? brass : accent, 0, y - h / 2 - 0.014, projection + 0.153, width + 0.077, 0.024, 0.015)
  if (shade || hall) {
    for (let j = 0.41; j < w - 0.3; j += 0.719)
      f.part('bulb', 0xffeaca, j - w * 0.5, 3.446, projection * 0.55, 0.082, 0.086, 0.082)
  }
  if (w > 5.24 && (!shade || hall) && !corner) {
    // Two separate faces keep the lettering legible from both directions.
    const t = w * 0.5 - 0.536
    f.box(frame, t, 3.571, 0.738, 0.068, 0.064, 1.556)
    for (const z of [0.367, 1.197]) f.rod(brass, t, 3.436, z, 0.037, 0.277)
    f.box(trim, t, 3.08, 0.864, 0.115, 0.622, 1.238)
    for (const s of [-1, 1]) f.brand(id, t + 0.061 * s, 3.08, 0.864, 1.187, 0.47, -half * s)
  }
  if (!corner && !shade && w > 4.8) {
    f.brand(id, entry, 1.823, -0.108, 0.664, 0.178)
  }
}
