import { iron, cream } from '../city/kit.js'
import { rise, along } from './district.js'
import { gardenRoof } from './landmarks.js'
import { henry } from './couch.js'
import { airwair, paintedWalls, pizzaCorner } from './burnside.js'
import { westEnd } from './west-end.js'
import { retail } from './retail.js'
import { storefront, northBooks } from './storefront.js'

function arch(f, t, y, r, color) {
  const p = (j) => [t + Math.cos((j * Math.PI) / 13) * r, y + Math.sin((j * Math.PI) / 13) * r, 0.163]
  for (let j = 0; j < 13; j++) f.link(color, 0.226, p(j), p(j + 1))
}

function industrial(f, w, b, near) {
  const n = Math.max(1, Math.round(w / 4.3))
  for (let k = 0; k <= n; k++) {
    const t = w * (k / n - 0.5)
    if (b.id === 152298037 && Math.abs(t) < 4.4) continue
    f.box(b.id === 166904324 ? 0x989990 : 0x88523c, t, b.h / 2, 0.126, 0.377, b.h, 0.284)
    if (near) f.box(b.id === 166904324 ? 0x95958c : 0xcaac82, t, b.h - 0.27, 0.22, 0.69, 0.49, 0.399)
  }
  for (let j = 0; j < 3; j++)
    f.box(
      b.id === 166904324 ? 0x878982 : 0xae8060,
      0,
      b.h - 0.15 - j * 0.17,
      0.175,
      w,
      0.089,
      0.57 - j * 0.103,
    )
}

export function facade(batch, b, exposed, near) {
  if (b.garden) return gardenRoof(batch, b)
  paintedWalls(batch, b, near)
  const theater = b.id === 152298037,
    warehouse = b.id === 166904324
  for (const [i, e] of b.sides.entries()) {
    const { x, z, w, a, side } = e
    const aboveBooks = (b.id === 681305111 && side === 'E') || (b.id === 681305113 && side === 'S')
    if (!exposed.includes(i) && !e.openings.length && !aboveBooks) continue
    if (w < 2.1) continue
    if (b.id === 207232889 && e.side !== 'N') {
      airwair(batch, b, e, near)
      continue
    }
    if (b.id === 248180972) {
      pizzaCorner(batch, b, e, near)
      continue
    }
    if (e.openings[0]?.lintel) {
      storefront(batch, e.openings[0], near)
      northBooks(batch, b, e, near)
      continue
    }
    if (e.lobby) {
      henry(batch, b, e, near)
      continue
    }
    if (b.id === 321768746) {
      westEnd(batch, b, e, near)
      continue
    }
    const f = batch.frame(x, z, a, b.base)
    const n = Math.max(1, Math.round(w / (warehouse ? 4.32 : theater ? 4.1 : 3.82)))
    const d = w / n
    const floors = Math.min(b.floors, Math.max(1, Math.floor(b.h / 3)))
    const h = (b.h - 4.39) / Math.max(1, floors - 1)
    const high = b.h > 19
    if (warehouse || theater) industrial(f, w, b, near)
    else f.box(b.masonry ? 0xbb976e : 0x70665a, 0, b.h - 0.086, 0.07, w + 0.12, 0.199, 0.351)
    if (high) f.box(0x414950, 0, 4.114, 0.076, w, 0.236, 0.371)
    for (let j = 0; j < n; j++) {
      const t = d * (j + 0.5) - w / 2
      const [X, Z] = along(x, z, a, t)
      const g = rise(X, Z) - b.base + 0.192 + (warehouse && side === 'W' ? 0.923 : 0)
      const blank = e.openings.every((o) => Math.abs(o.t - t) > o.w / 2 + d * 0.43)
      if (!aboveBooks && blank && b.h > 3.6 && b.id !== 455038448) {
        const width = d * (theater ? 0.51 : warehouse ? 0.76 : 0.827),
          height = theater ? 2.54 : 2.716
        f.pane((b.id + j) % 8, t, g + 1.797, 0.049, width, height)
        if (near) {
          for (const s of [-1, 1])
            f.box(iron, t + s * width * 0.5, g + 1.798, 0.077, 0.094, height + 0.106, 0.146)
          f.box(0x605447, t, g + 0.374, 0.142, width + 0.247, 0.204, 0.331)
          f.box(iron, t, g + 2.534, 0.118, width, 0.077, 0.089)
          if (b.masonry) f.box(0xb49779, t, g + 3.269, 0.134, width + 0.176, 0.163, 0.231)
          if (theater) arch(f, t, g + 2.92, width / 2 + 0.137, 0xa95d38)
          if (j % 5 === 2) {
            f.box(iron, t, g + 1.281, 0.157, 1.137, 2.56, 0.128)
            f.pane(3, t, g + 1.365, 0.238, 0.966, 2.209)
            f.rod(cream, t + 0.29, g + 1.113, 0.273, 0.039, 0.466)
          }
        }
      }
      for (let row = 1; row < floors; row++) {
        if (aboveBooks && row === 1) continue
        if (theater && side === 'W' && row === 1 && Math.abs(t) < 5) continue
        const y = 4.124 + h * (row - 0.5),
          width = high ? d * 0.84 : d * (warehouse ? 0.757 : 0.575)
        const height = Math.min(2.61, h * 0.656)
        f.pane((b.id + j + row * 3) % 8, t, y, 0.057, width, height)
        if (near && row < 5) {
          f.box(high ? iron : 0xc5a782, t, y - height / 2, 0.104, width + 0.24, 0.124, 0.254)
          if (b.id === 207100281) {
            arch(f, t, y + height / 2 - 0.227, width * 0.5, 0xc9b696)
            for (const s of [-1, 1]) f.box(0xe3d1ad, t + s * width * 0.52, y, 0.119, 0.176, height, 0.217)
          }
          if (b.masonry) f.box(0xa9836c, t, y + height / 2, 0.1, width + 0.221, 0.164, 0.19)
          if (warehouse || theater) {
            for (const s of [-0.32, 0.32]) f.box(iron, t + width * s, y, 0.088, 0.078, height, 0.115)
            f.box(iron, t, y - 0.379, 0.095, width, 0.067, 0.119)
          }
        }
      }
    }
    if (theater && side === 'W' && e.openings.length) {
      const t = e.openings[0].t
      for (let k = -16; k <= 16; k++) {
        const h = Math.sqrt(4.05 ** 2 - (k * 0.25) ** 2)
        f.box(0x49362d, t + k * 0.25, 3.51 + h / 2, 0.107, 0.254, h, 0.101)
        if (k % 3 === 0) f.box(0x312722, t + k * 0.25, 3.51 + h / 2, 0.2, 0.083, h, 0.107)
      }
      arch(f, t, 3.51, 4.48, 0x8e4d2f)
      arch(f, t, 3.53, 4.216, 0xb4774a)
      for (let k = -5; k <= 5; k++) f.box(0x743a22, t + k * 2.653, b.h + 0.372, 0.13, 0.852, 0.78, 0.536)
    }
    if (warehouse && side === 'W') {
      f.box(0x8a8071, 0, 0.511, 0.672, w, 1.131, 1.34)
      f.box(0x6c7575, 0, 4.532, 1.291, w, 0.195, 2.611)
      for (let t = -w / 2; t < w / 2; t += 0.27) f.rod(0xa8b2af, t, 1.58, 1.364, 0.051, 1.053)
      f.box(0xabb4b3, 0, 2.101, 1.364, w, 0.063, 0.079)
      for (let t = 2; t < w; t += 4) f.link(iron, 0.068, [t - w / 2, 5.5, 0], [t - w / 2, 4.526, 2.441])
    }
    if (b.id === 207147894 && side === 'S')
      for (let k = -2; k <= 2; k++) f.box(0x977d64, k * 4, 6.12, 0.295, 3.87, 2.66, 0.15)
    if (b.id === 207100281 && side === 'N') {
      for (let k = 0; k <= 5; k++) f.box(0xe2cda6, 0, 4.33 + k * 0.108, 0.131, w, 0.061, 0.322)
      for (let k = -2; k <= 2; k++) f.box(0xdbcba7, k * 3.33, 2.104, 0.138, 0.274, 4.24, 0.312)
    }
    if (b.id === 207102024 && e.openings.length) {
      const opening = e.openings[0]
      const t = opening.t
      f.box(0x28272b, t, 5.94, 0.014, 13, 4.54, 0.069)
      for (const s of [-1, 1]) {
        f.box(0x28272b, t + s * 6, 1.78, 0.014, 1, 3.78, 0.069)
        f.box(0x87382b, t + s * 6, 0.408, 0.084, 1, 0.721, 0.13)
      }
    }
    for (const front of e.openings) {
      if (front.shop.retail) retail(batch, front, near)
      else storefront(batch, front, near)
    }
  }
}
