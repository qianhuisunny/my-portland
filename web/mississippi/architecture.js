import { edges } from '../city/blocks.js'
import { building } from '../city/buildings.js'
import { makeAtlas, facade } from './fronts.js'
import { paintSigns, print } from './lettering.js'
import { black, enamel, sashes } from './joinery.js'
import { mississippiFronts, pureCorner, shaverReturn, sippiSide, tupelo } from './mississippi.js'
import { williamsFronts } from './williams.js'

export const workshopAtlas = () => paintSigns(makeAtlas())
const fitted = { ...mississippiFronts, ...williamsFronts }
const extra = new Set([531110161, 361835529, 294611814, 269348666, 40539635])
const isSippi = (id) => [531110162, 531110161, 361835529].includes(id)
function upper(f, b, w, front, near) {
  const { id, h, levels } = b
  // The building shell sits behind this millwork. Cornice and sills share its height.
  const metal = b.type === 'wood' ? 0x474646 : 0x3c3b37
  f.box(metal, 0, h - 0.062, 0.053, w + 0.053, 0.133, 0.289)
  if (near) f.box(b.color, 0, h - 0.204, 0.067, w, 0.151, 0.178)
  if (w < 1.64) return
  if (id === 40539635) {
    // The loft behind Salty's steps back visually above its shopfronts.
    const band = 0x5b5652,
      varnish = 0x4b4640
    const count = Math.max(2, Math.round(w / 5.86))
    f.box(0x656566, 0, h - 1.764, 0.073, w, 3.528, 0.156)
    f.box(0x3a3a38, 0, h - 3.398, 0.209, w + 0.063, 0.118, 0.496)
    for (let i = 0; i < count; i++) {
      const x = w * ((i + 0.5) / count - 0.5)
      for (let k = 0; k < 3; k++) {
        const center = x + (k - 1) * ((w / count) * 0.227),
          wid = (w / count) * 0.215
        sashes(f, center, h - 1.83, wid, 1.672, 1, band, near, 0x8b7768, 0.198)
        if (front || i === count - 1) {
          sashes(f, center, 5.39, wid, 1.987, 1, varnish, near, band, 0.132)
          f.box(band, center, 5.09, 0.279, wid, 0.105, 0.054)
          if (near)
            f.box(
              [0x977c68, 0xa79880, 0xbfb094][(k + i) % 3],
              center,
              4.829,
              0.289,
              wid * 0.617,
              0.368,
              0.039,
            )
        }
      }
      f.box(0x51433b, x, 3.548, 0.248, w / count - 0.313, 0.179, 0.567)
    }
    return
  }
  if (id === 1411599137 && front) {
    // Soleta's paired narrow and broad lights repeat in vertical metal cladding.
    if (near)
      for (let j = -w / 2 + 0.056; j < w / 2; j += 0.099)
        f.box(0x646a72, j, (h + 3.67) / 2, 0.024, 0.023, h - 3.67, 0.051)
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 4; j++) {
        const x = ((j - 1.5) * w) / 4,
          y = 5.414 + i * 3.087
        sashes(f, x - 0.913, y, 0.569, 2.129, 1, black, near, b.color)
        sashes(f, x + 0.431, y, 1.761, 2.129, 1, black, near, b.color)
      }
    return
  }
  if (id === 527325191 && front) return
  if (id === 266956718 && front) {
    const n = Math.max(1, Math.round(w / 4.38))
    for (let k = 0; k < n; k++) {
      const x = ((k + 0.5) / n - 0.5) * w
      for (let j = 0; j < 4; j++) {
        const y = 6.413 + j * 3.126
        f.box(0x343d47, x, y, 0.085, (w / n) * 0.756, 2.709, 0.18)
        sashes(f, x, y, Math.min((w / n) * 0.707, 2.95), 1.872, 2, enamel, near, 0xe5e4e1, 0.232)
        if (near) {
          const width = Math.min((w / n) * 0.707, 2.95)
          for (const s of [-1, 1]) {
            const length = 0.713 + ((k * 3 + j + s + 9) % 5) * 0.205
            f.box(
              [0xc6c8c8, 0xc5c9cb, 0xd5cfbd][(k + j + 3 + s) % 3],
              x + width * s * 0.25,
              y + 0.888 - length * 0.5,
              0.303,
              width * 0.452,
              length,
              0.015,
            )
            f.box(0x9a9fa1, x + width * s * 0.25, y + 0.881 - length, 0.319, width * 0.453, 0.026, 0.027)
          }
        }
        f.box(enamel, x, y + 1.044, 0.237, (w / n) * 0.741, 0.338, 0.377)
      }
    }
    return
  }
  if ([40540965, 40540966, 40540969].includes(id) && front) {
    const white = id === 40540966
    const n = white ? 3 : 4
    const hue = white ? enamel : 0x413938
    for (let j = 0; j < n; j++) {
      const x = ((j + 0.5) / n - 0.5) * w
      sashes(f, x, 6.131, white ? 2.748 : 1.698, 1.946, white ? 2 : 1, hue, near, white ? enamel : b.color)
      if (near && !white && j % 2 === 0) {
        const u = x + 0.517
        f.box(0x6e706b, u, 5.785, 0.303, 0.74, 0.512, 0.531)
        f.box(0xc7c1b3, u, 5.815, 0.557, 0.71, 0.394, 0.062)
        for (let k = 0; k < 6; k++) f.box(0x555955, u, 5.683 + 0.052 * k, 0.597, 0.612, 0.029, 0.023)
        f.box(0x51483c, u, 5.489, 0.314, 0.812, 0.076, 0.631)
      }
    }
    for (const y of [4.209, h - 0.658, h - 0.347])
      f.box(white ? 0xb0a897 : 0x866449, 0, y, 0.058, w, 0.099, 0.245)
    if (near && id === 40540969)
      for (let j = 0; j < 6; j++)
        for (const k of [-1, 1])
          f.box(0xa35740, k * (w * 0.5 - 0.316), 4.74 + j * 0.432, 0.121, 0.574, 0.235, 0.158)
    return
  }
  if (isSippi(id) && front) {
    const main = id === 531110162 && w > 3.9
    const landing = (id === 361835529 && w < 3) || (id === 531110162 && w < 2.6)
    const side = id === 531110161
    const brown = 0x54403a
    f.box(0x584837, 0, 3.357, 0.135, w, 0.198, 0.447)
    // Horizontal shiplap stops at the residential entrance. The two outside
    // stair stacks carry projecting deck rails, with no balcony over the shop.
    if (!b.bays.size && !side) {
      if (w > 2.3) {
        f.box(0x3b3434, 0, 1.517, 0.054, w, 3.134, 0.105)
        sashes(f, 0.043, 1.573, 1.131, 2.252, 1, 0x342c27, near, brown, 0.091)
        f.box(black, -0.541, 1.141, 0.281, 0.039, 0.41, 0.079)
      } else {
        for (let j = 0; j < 16; j++) f.box(0x675248, 0, 0.236 + j * 0.211, 0.039, w, 0.171, 0.085)
      }
    }
    if (near)
      for (let j = 0; j < 32; j++) {
        const y = 3.609 + j * 0.202
        f.box([0x775d4f, 0x6c5445, 0x745a4c, 0x725b46][j % 4], 0, y, 0.016, w, 0.192, 0.054)
        f.box(0x9a7861, 0, y + 0.081, 0.048, w, 0.018, 0.018)
      }
    if (side) sippiSide(f, w, near)
    for (let i = 0; i < 2; i++) {
      const y = 5.178 + i * 3.176
      if (landing) {
        f.box(0x463d37, 0, y, 0.146, w - 0.07, 2.953, 0.189)
        sashes(f, -0.234, y, 1.473, 2.372, 2, brown, near, brown, 0.243)
        f.box(0x433c36, 0, y - 1.306, 0.711, w + 0.064, 0.159, 1.596)
        for (const s of [-1, 1]) {
          f.box(black, s * (w * 0.5 - 0.069), y - 0.839, 1.409, 0.063, 1.047, 0.061)
          f.box(black, s * (w * 0.5 - 0.069), y - 0.363, 0.886, 0.052, 0.054, 1.088)
          for (let j = 0; j < 5; j++)
            f.box(0x867562, s * (w * 0.5 - 0.057), y - 1.161 + j * 0.161, 0.879, 0.041, 0.089, 1.107)
        }
        for (let k = 0; k < 5; k++) f.box(0x796657, 0, y - 1.161 + k * 0.161, 1.422, w, 0.094, 0.052)
        f.box(black, 0, y - 0.363, 1.431, w, 0.053, 0.048)
      } else {
        const count = main ? 2 : Math.min(2, Math.floor(w / 1.6))
        for (let j = 0; j < count; j++) {
          const x = ((j + 0.5) / count - 0.5) * w
          sashes(f, x, y, 1.117, 1.723, 1, brown, near, brown, 0.077)
          if (near)
            f.box([0xa8a7a2, 0x78746e, 0xb6b1a1][(j + i + id) % 3], x, y + 0.371, 0.135, 0.984, 0.851, 0.012)
        }
      }
    }
    return
  }
  if (id === 294611814 && Math.sin(facing(f)) > 0.9) {
    f.box(enamel, 0, 1.826, 0.111, w, 3.665, 0.215)
    for (const i of [-1, 1]) {
      sashes(f, i * w * 0.246, 1.792, w * 0.384, 2.539, 1, enamel, near, enamel, 0.241)
      print(f, 'storm', i * w * 0.246, 2.279, 0.328, w * 0.337, 0.859)
    }
    f.box(black, 0, 1.378, 0.256, 1.15, 2.659, 0.139)
    return
  }
  if ([40539628, 40784467, 342790434].includes(id)) return
  if (levels <= 1 || w < 2.6) return
  const count = Math.max(1, Math.floor(w / 3.656))
  for (let j = front ? 1 : 0; j < levels; j++) {
    const y = ((j + 0.53) * (h - 0.12)) / levels
    for (let i = 0; i < count; i++) {
      const x = ((i + 0.5) / count - 0.5) * w
      sashes(f, x, y, Math.min(1.812, w / count - 0.67), 1.57, 1, black, near, 0x9b8773)
    }
  }
}
function facing(f) {
  const p = f.point(0, 0, 0),
    q = f.point(1, 0, 0)
  return Math.atan2(q[2] - p[2], q[0] - p[0])
}

// Only these frontages replace the standard district generator. All doors
// and shop rays use the same split of the original exterior footprint.
export function architecture(batch, b, near, hasInsert = false) {
  const tailored = extra.has(b.id) || [...b.bays.values()].some((list) => list.some((s) => fitted[s.name]))
  if (!tailored) return building(batch, b, near, facade)
  edges(b, (x, z, a, w, i) => {
    const bays = b.bays.get(i)
    const f = batch.frame(x, z, a, b.base)
    if (bays)
      for (const s of bays) {
        const make = fitted[s.name]
        if (make) make(batch.frame(s.x, s.z, a, b.base), b, s, near, hasInsert)
        else if (b.id === 266956718 && i === 5 && !s.name && s.w > 4) {
          const [u, , v] = f.point(s.t, 0, 0)
          tupelo(batch.frame(u, v, a, b.base), s.w, near)
        } else facade.storefront(f, b, s, near)
      }
    if (b.id === 527325191 && i === 0) {
      shaverReturn(f, w, near)
      return
    }
    if (b.id === 527325191 && Math.sin(a) > 0.48 && Math.cos(a) > 0.48) {
      pureCorner(f, w, near)
      return
    }
    upper(f, b, w, !!bays || (isSippi(b.id) && Math.sin(a) < -0.95), near)
  })
}
