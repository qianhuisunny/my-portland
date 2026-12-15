import * as T from 'three'
import {
  site,
  courtIndex,
  walls,
  columns,
  upperRing,
  hoarding,
  armchairs,
  escalatorZ,
  seats,
  lights,
  anchors,
  upper,
  inside,
} from '../../world/tigard/plan.js'
import { iron, half } from '../city/kit.js'
import { headHeight, anchorDisplay } from './retail.js'
const cream = 0xece4d6,
  plaster = 0xf5ede2,
  copper = 0xb88956,
  steel = 0x8f9692
export function slab(root, ring, y, color, holes = []) {
  const toPath = (pts) => pts.map(([x, z]) => new T.Vector2(x, -z))
  const shape = new T.Shape(toPath(ring))
  for (const pts of holes) shape.holes.push(new T.Path(toPath(pts)))
  const g = new T.ShapeGeometry(shape).rotateX(-half)
  if (color.lightMap) {
    const coordinates = []
    const p = g.getAttribute('position')
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i)
      if (y > 4) coordinates.push((780 + ((x - 10) * 8) / 3) / 952, (4 + ((19 - z) * 8) / 3) / 896)
      else coordinates.push(((x + 128) * 8) / 3 / 952, ((204 - z) * 8) / 3 / 896)
    }
    g.setAttribute('uv1', new T.Float32BufferAttribute(coordinates, 2))
  }
  const m = new T.Mesh(g, color.isMaterial ? color : new T.MeshLambertMaterial({ color, side: T.DoubleSide }))
  m.receiveShadow = true
  m.position.y = y
  root.add(m)
  return m
}
export const rect = (l, t, r, b) => [
  [l, t],
  [r, t],
  [r, b],
  [l, b],
]
export function strip(batch, a, b, y, w, h, color) {
  const d = Math.hypot(a[0] - b[0], a[1] - b[1])
  if (d < 0.005) return
  batch
    .frame((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0]), 0)
    .box(color, 0, y, 0, d + 0.009, h, w)
}

function perimeter(batch) {
  for (const face of walls) {
    const { x, z, a, w, opening, level } = face
    const f = batch.frame(x, z, a, level * upper)
    const h = headHeight(face)
    const mezzanine = !level && x >= 11 && x <= 69 && (Math.abs(z) === 15.3 || x === 69)
    const top = mezzanine ? upper : 10.71 - level * upper
    if (!opening) {
      f.box(cream, 0, h / 2, -0.129, w + 0.025, h, 0.24)
      f.veneer('linen', 0xe6ded1, 0, h / 2, -0.004, w, h)
      f.box(0x746354, 0, 0.092, 0.028, w, 0.162, 0.081)
      if (w > 16 && mezzanine) {
        const n = Math.round(w / 4.5)
        for (let j = 1; j < n; j++) {
          const u = w * (j / n - 0.5)
          if (j % 3 === 1) {
            const art = ['cascades', 'trail', 'winter']
            const pair = Math.floor(j / 3) + (z > 0 ? 1 : 0)
            for (const k of [-1, 1]) {
              const x = u + k * 0.76
              f.box(0x473e32, x, 2.13, 0.064, 1.394, 1.939, 0.113)
              f.box(0xd4b889, x, 2.13, 0.125, 1.358, 1.908, 0.014)
              f.print(art[(pair + (k > 0 ? 1 : 0)) % 3], x, 2.13, 0.135, 1.324, 1.861)
            }
          } else if (j % 3 === 2) {
            f.veneer('reeds', 0xdfceb5, u, 2.12, 0.003, 3.8, 3.961)
            f.box(0x3e3831, u, 2.32, 0.063, 2.58, 0.564, 0.134)
            f.sign(
              z < 0 ? '← CENTER COURT    •    EAST  →' : '←  EAST    •    CENTER COURT →',
              u,
              2.32,
              0.136,
              2.53,
              0.492,
              '#372e27',
              '#fdf2cf',
            )
          }
        }
      }
      if (w > 4 && mezzanine) {
        for (let j = 0, n = Math.round(w / 4.5); j < n; j++) {
          const u = w * ((j + 0.5) / n - 0.5)
          f.box(plaster, u, 2.1, 0.062, 0.18, 4.19, 0.184)
          f.box(0x857968, u, 2.44, 0.194, 0.192, 0.578, 0.138)
          f.part('lit', 0xffe7bd, u, 2.48, 0.283, 0.156, 0.391, 0.061)
        }
      }
    }
    f.box(cream, 0, (h + top) / 2, -0.128, w + 0.012, top - h + 0.003, 0.246)
    f.box(plaster, 0, h + 0.081, 0.068, w + 0.015, 0.158, 0.349)
    f.box(0xc9bdaa, 0, h + 0.183, 0.115, w, 0.056, 0.162)
    if (level || mezzanine) continue
    const soffit = x < -60 ? 6.11 : 5.69
    f.box(plaster, 0, soffit + 0.177, 0.857, w + 0.017, 0.373, 1.991)
    f.box(0xdfd4c2, 0, soffit + 0.481, 1.502, w, 0.321, 0.672)
    f.part('lit', 0xffeac3, 0, soffit + 0.628, 1.218, w, 0.047, 0.212)
    for (let j = 0, n = Math.round(w / 2.13); j < n; j++) {
      const t = w * ((j + 0.5) / n - 0.5)
      f.rod(0xaba397, t, soffit - 0.014, 1.103, 0.192, 0.03)
      f.part('bulb', 0xfffae9, t, soffit - 0.027, 1.103, 0.133, 0.023, 0.132)
      if (j % 4 === 2) {
        f.box(0xd1c9b9, t, h + 0.642, 0.04, 0.141, 0.434, 0.152)
        f.part('lit', 0xffefca, t, h + 0.666, 0.124, 0.128, 0.371, 0.063)
      }
    }
  }
}

// Both sides of the original footprint meet Nordstrom at the threshold.
// Its inset hall and end walls seal these openings instead of an opaque strip.
export const behindNordstrom = (x, z) =>
  (Math.abs(x + 28.45) < 0.25 && Math.abs(z - 109.8) < 12.5) ||
  (Math.abs(z - 56.2) < 1.79 && Math.abs(x + 75.075) < 11.95)
function pyramid(batch, x, z, y, w, d, h) {
  const f = batch.frame(x, z, 0, y)
  f.part('tent', 0x92b9bd, 0, h * 0.5, 0, w, h, d)
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      f.link(iron, 0.112, [(i * w) / 2, 0.025, (j * d) / 2], [0, h + 0.05, 0])
      f.link(steel, 0.075, [0, 0.025, (j * d) / 2], [(i * w) / 4, 0.5 * h + 0.05, (j * d) / 4])
    }
  for (const s of [-1, 1]) {
    f.box(iron, 0, 0, (s * d) / 2, w, 0.135, 0.14)
    f.box(iron, (s * w) / 2, 0, 0, 0.14, 0.135, d)
  }
}
// Outer sliding doors sit forward of the inner OSM threshold. Keep the centerline clear.
function westLobby(f) {
  const s = 5.72
  const metal = 0x736e62
  for (const side of [-1, 1]) {
    for (const i of [0, 1, 2]) {
      const x = side * (1.96 + (i + 0.5) * 1.25)
      f.part('pane', cream, x, 3.86, s, 1.23, 7.67, 1)
      f.part('pane', cream, x, 3.86, s - 0.012, 1.23, 7.67, 1, Math.PI)
      f.box(metal, x, 0.17, s, 1.24, 0.32, 0.11)
      f.box(metal, x - 0.625 * side, 3.91, s, 0.072, 7.82, 0.164)
      f.box(plaster, x - 0.625 * side, 3.91, s + 0.09, 0.036, 7.82, 0.023)
    }
    f.box(metal, side * 2.99, 1.04, s + 0.12, 1.88, 0.075, 0.077)
    f.rod(metal, side * 2.18, 1.26, s + 0.11, 0.041, 0.88)
    f.box(0xe1d4c2, side * 6.17, 1.58, 7.41, 1.45, 3.16, 2.46)
    for (let j = 0; j < 4; j++) {
      f.box(0x80796c, side * (5.61 + j * 0.33), 1.77, 8.662, 0.254, 2.48, 0.105)
      f.part('pane', cream, side * (5.61 + j * 0.33), 1.77, 8.72, 0.235, 2.42, 1)
    }
    f.box(0xece2cd, side * 6.16, 0.27, 8.71, 1.54, 0.56, 0.38)
    for (let j = 0; j < 4; j++) f.box(steel, side * (4.9 + j * 0.15), 0.45, 4.12, 0.127, 0.061, 2.6)
    for (let j = 0; j < 3; j++) f.box(steel, side * 5.38, 0.55 + j * 0.15, 4.12, 0.051, 0.14, 2.6)
    f.box(iron, side * 5.14, 0.25, 4.12, 0.39, 0.41, 2.25)
    f.rod(steel, side * 5.73, 0.54, 10.91, 0.64, 1.08)
    f.rod(iron, side * 5.73, 1.096, 10.91, 0.51, 0.07)
  }
  for (const y of [2.76, 3.12, 4.91, 6.36, 7.68]) {
    f.box(metal, 0, y, s, 11.64, 0.095, 0.173)
    f.box(0xe4e2d4, 0, y + 0.033, s + 0.095, 11.64, 0.027, 0.035)
  }
  f.part('pane', cream, 0, 5.31, s, 3.95, 4.86, 1)
  f.box(metal, 0, 2.91, s, 4.3, 0.35, 0.294)
  for (const x of [-1, 0, 1]) f.box(metal, x, 5.33, s, 0.056, 4.61, 0.1)
  // Ring above the threshold and the dark clerestory above the lower belt.
  for (let j = 0; j < 36; j++) {
    const p = (i) => [
      0.83 * Math.cos((i * Math.PI) / 18),
      4.11 + 0.83 * Math.sin((i * Math.PI) / 18),
      s + 0.245,
    ]
    f.link(0xe0d9c5, 0.094, p(j), p(j + 1))
  }
  for (let j = -2; j <= 2; j++) {
    for (const k of [-1, 1])
      f.link(0x73948e, 0.063, [0, 3.7 + j * 0.139, s + 0.26], [k * 0.431, 4.17 + j * 0.139, s + 0.26])
  }
  for (let i = -3; i <= 3; i++) {
    f.box(0x64594e, i * 1.624, 10.03, s - 0.08, 1.596, 2.21, 0.052)
    f.part('pane', cream, i * 1.624, 10.03, s, 1.596, 2.21, 1)
    f.box(metal, i * 1.624 + 0.814, 10.03, s, 0.058, 2.25, 0.11)
  }
  for (const x of [-3.86, 0, 3.86]) f.box(0xb8aa9a, x, 8.26, 5.805, 0.033, 1.17, 0.028)
  for (const y of [7.68, 8.83]) f.box(0xece1cb, 0, y, 5.836, 11.49, 0.073, 0.112)
  f.box(0x927657, 0, 11.39, 8.247, 11.35, 0.09, 0.149)
  f.box(plaster, 0, 12.19, 8.308, 11.29, 1.49, 0.139)
  f.box(iron, 0, 11.22, 7.68, 0.41, 0.177, 0.24)
  f.part('lit', 0xffedc2, 0, 11.098, 7.68, 0.38, 0.076, 0.211)
}
export function canopy(batch, x, z, a, w, west) {
  const f = batch.frame(x, z, a, 0),
    opening = Math.min(2.05, w * 0.23),
    top = west ? 12.9 : 10.6
  const stone = west ? 0xe9dcd0 : 0xe2dfd8
  for (const side of [-1, 1]) {
    const span = w / 2 - opening
    f.box(stone, side * (w / 2 - 0.51), top / 2, 0.13, 1.05, top, 0.92)
    if (west) f.box(stone, side * (w / 2 - 0.56), top / 2, 4.44, 1.07, top, 8.31)
    f.part('pane', cream, side * (opening + span / 2), 4.75, 0.08, span, 9.5, 1)
    f.part('pane', cream, side * (opening + span / 2), 4.75, 0.05, span, 9.5, 1, Math.PI)
    for (let j = 0; j <= 3; j++) {
      f.box(steel, side * (opening + (span * j) / 3), 4.91, 0.064, 0.085, 9.8, 0.18)
    }
    for (const d of [1, -1]) {
      f.box(iron, (opening + 0.17) * side, 1.22, d * 0.19, 0.042, 0.93, 0.049)
      for (const h of [0.8, 1.66]) f.box(iron, (opening + 0.17) * side, h, d * 0.106, 0.053, 0.05, 0.207)
    }
    f.box(steel, side * (opening + span / 2), 0.14, 0.01, span, 0.26, 0.13)
    if (west || a === -half) {
      for (const v of [3.5, 7.49]) {
        const t = side * 4.55
        f.rod(0xe5e0cd, t, 2.43, v, 0.165, 4.86)
        f.rod(steel, t, 0.38, v, 0.245, 0.76)
        f.box(0x83b5ab, t, 5.1, v, 0.75, 1.54, 0.145, 0, 0.46)
        f.link(steel, 0.076, [t, 4.63, v], [t, 5.03, v + 0.31])
        f.part('lit', 0xffedb9, t, 4.37, v, 0.54, 0.09, 0.42)
      }
    }
  }
  f.part('pane', cream, 0, 6.46, 0, opening * 2, 6.95, 1)
  for (const h of [2.93, 4.23, 6.21, 8.07, 9.71]) f.box(steel, 0, h, 0, w, 0.115, 0.16)
  for (const t of [-1, 0, 1]) f.box(steel, (t * opening) / 2, 6.36, 0.05, 0.095, 6.79, 0.2)
  f.box(stone, 0, (top + 9.65) / 2, 0, w, top - 9.65, 0.95)
  f.box(stone, 0, 8.27, west ? 5.4 : 0.3, w, 1.17, 0.79)
  f.box(stone, 0, top - 0.8, west ? 7.6 : 0.51, w, 1.6, 0.32)
  f.box(0x8b877c, 0, top - 1.61, west ? 7.87 : 0.5, w, 0.13, 0.31)
  if (west) {
    westLobby(f)
    f.box(stone, 0, top - 0.78, 7.69, w, 1.56, 1)
    f.box(plaster, 0, top - 0.09, 3.75, w, 0.21, 7.56)
    for (let i = 0; i < 7; i++) f.part('lit', 0xffedce, (i - 3) * 1.65, top - 0.22, 4, 0.23, 0.08, 0.23)
    for (let i = 1; i <= 9; i++)
      for (const d of [-1, 1]) f.box(0xc2ad98, d * (w / 2 - 0.56), i * 1.24, 8.615, 1.06, 0.034, 0.021)
  }
  f.brand('WASHINGTON SQUARE', 0, top - 0.78, west ? 8.399 : 0.72, w * 0.83, west ? 1.33 : 1.09, 0, 0.094)
  if (w >= 9) {
    const depth = west ? 5.85 : 0
    const apex = west ? 2.66 : 2.02
    f.part('tent', 0x72a6af, 0, top + apex / 2, depth, w * 0.94, apex, west ? 5.48 : 7.5)
    for (const u of [-1, 1])
      for (const v of [-1, 1])
        f.link(
          iron,
          0.17,
          [u * w * 0.47, top + 0.035, depth + v * (west ? 2.74 : 3.75)],
          [0, top + apex + 0.07, depth],
        )
  }
  f.box(0x514b44, 0, 0.037, -1.28, opening * 2 + 0.75, 0.061, 2.34)
  for (let i = 0; i < 16; i++) f.box(0x776f5e, 0, 0.071, -0.21 - i * 0.141, opening * 2 + 0.69, 0.012, 0.018)
}
export function shell(root, batch, marble) {
  for (const p of site.mall) {
    const holes = []
    for (const [x, z, m, n] of lights) {
      if (!inside(x, z, p)) continue
      const w = m * 5.58,
        d = n * 5.58
      holes.push(rect(x - w * 0.5, z - d * 0.5, x + w * 0.5, z + d * 0.5))
      for (let i = 0; i < m; i++)
        for (let j = 0; j < n; j++) {
          const u = x + 5.58 * (i - (m - 1) / 2),
            v = z + 5.58 * (j - (n - 1) / 2)
          pyramid(batch, u, v, 10.68, 5.58, 5.58, 1.76)
          const f = batch.frame(u, v, 0, 0)
          f.part('lit', 0xe4f8fa, 0, 10.64, 0, 5.57, 0.061, 5.57)
          for (const s of [-1, 1]) {
            f.box(plaster, 0, 10.34, s * 2.8, 5.69, 0.73, 0.21)
            f.box(plaster, s * 2.8, 10.34, 0, 0.21, 0.73, 5.69)
            f.box(steel, s * 0.952, 10.55, 0, 0.061, 0.083, 5.55)
            f.box(steel, 0, 10.55, s * 0.952, 5.55, 0.083, 0.061)
          }
        }
    }
    slab(root, p, 10.68, 0xe5ddd1, holes).castShadow = true
    slab(root, p, 0.005, marble)
    for (let i = 1; i < p.length; i++) {
      const [x, z] = p[i - 1],
        [u, v] = p[i],
        X = (x + u) / 2,
        Z = (z + v) / 2
      if (Math.abs(X + 50.55) < 0.25 && Z < 58) continue
      if (X < -109 && Z > -99 && Z < 56) continue
      if (behindNordstrom(X, Z)) continue
      if (
        site.doors.some(([a, b, deg, w]) => {
          const angle = (deg * Math.PI) / 180,
            c = Math.cos(angle),
            s = Math.sin(angle)
          return (
            Math.abs((X - a) * c + (Z - b) * s) <= w / 2 + 0.12 && Math.abs((Z - b) * c - (X - a) * s) < 0.29
          )
        })
      )
        continue
      strip(batch, [x, z], [u, v], 5.37, 0.24, 10.77, cream)
      strip(batch, [x, z], [u, v], 10.85, 0.42, 0.38, 0xd0c7bd)
      strip(batch, [x, z], [u, v], 0.27, 0.28, 0.54, 0xb8ac9d)
    }
  }
  for (const [i, [x, z, a, w]] of site.doors.entries()) canopy(batch, x, z, (a * Math.PI) / 180, w, i === 0)
}

function lounge(f) {
  for (const k of [-1, 1]) {
    const z = k * 2.05
    f.detail('taper', 0x654332, 0, 0.367, z, 0.813, 0.719, 0.813)
    f.detail('round', 0x4c3828, 0, 0.727, z, 0.81, 0.068, 0.81)
    f.detail('round', 0x362e23, 0, 0.771, z, 0.777, 0.036, 0.777)
    for (let j = 0; j < 25; j++) {
      const a = j * 2.4,
        spread = 0.18 + (j % 5) * 0.063,
        h = 0.586 + (j % 6) * 0.071
      const t = Math.sin(a) * spread,
        v = Math.cos(a) * spread
      f.link(0x405339, 0.012, [0, 0.76, z], [t, 0.828 + h * 0.583, z + v])
      f.detail(
        'sphere',
        [0x536b39, 0x2a4a36, 0x28442b, 0x5d7835][j % 4],
        t,
        0.871 + h * 0.519,
        z + v,
        0.118,
        h,
        0.024,
        a,
        0.194 + spread * 1.212,
      )
    }
    for (let i = -1; i <= 1; i++) {
      f.detail('cushion', 0x53433a, 0.44 * k, 0.26, i * 0.84, 0.82, 0.35, 0.81)
      f.detail('cushion', 0x805e46, 0.18 * k, 0.67, i * 0.84, 0.26, 0.52, 0.83, half * k, 0.12)
      f.detail('cushion', 0x846451, 0.51 * k, 0.467, i * 0.84, 0.7, 0.11, 0.81)
    }
  }
}
function welcome(batch) {
  const { x, z, a } = courtIndex
  const f = batch.frame(x, z, a)
  f.detail('bezel', iron, 0, 0.043, 0, 1.17, 0.087, 0.516)
  f.detail('bezel', steel, 0, 0.107, 0, 1.108, 0.054, 0.462)
  f.detail('bezel', 0x325055, 0, 1.16, 0, 1.068, 2.124, 0.243)
  f.detail('bezel', 0xf2ece4, 0, 1.318, 0, 1.1, 1.912, 0.265)
  for (const k of [-1, 1]) {
    f.box(copper, k * 0.52, 1.236, 0, 0.014, 2.07, 0.284)
    f.box(0x293238, 0, 1.271, k * 0.138, 0.984, 1.685, 0.021)
    f.brand('WASHINGTON SQUARE', 0, 2.183, k * 0.146, 0.917, 0.092, k > 0 ? 0 : Math.PI)
    f.print('court-plan', 0, 1.622, k * 0.15, 0.937, 0.934, k > 0 ? 0 : Math.PI, 1.055)
    f.print('court-shops', 0, 0.819, k * 0.15, 0.937, 0.672, k > 0 ? 0 : Math.PI, 1.023)
    f.part('lit', 0xfff1cd, 0, 0.381, k * 0.137, 0.978, 0.014, 0.013)
    f.part('pane', 0xeef3fa, 0, 1.291, k * 0.16, 0.982, 1.694, 1, k > 0 ? 0 : Math.PI)
  }
}
function directory(f, title) {
  for (const k of [-1, 1]) f.rod(iron, 1.78 * k, 5.84, 0, 0.029, 4.32)
  f.box(0x392e27, 0, 3.97, 0, 4.48, 0.73, 0.14)
  f.box(copper, 0, 3.61, 0, 4.55, 0.058, 0.16)
  for (const s of [-1, 1])
    f.sign(title, 0, 3.99, s * 0.084, 4.21, 0.49, '#302a24', '#ffe9bd', s === 1 ? 0 : Math.PI)
}
function railing(batch, x, z, a, length) {
  const f = batch.frame(x, z, a, upper)
  f.box(cream, 0, 0.09, 0, length, 0.18, 0.19)
  for (const b of [0, Math.PI]) f.part('pane', cream, 0, 0.6, 0, length, 0.94, 1, b)
  f.rod(steel, -length / 2, 0.58, 0, 0.068, 1.16)
  f.box(iron, 0, 1.13, 0, length, 0.082, 0.088)
  for (let i = 1; i <= Math.ceil(length / 1.9); i++)
    f.rod(steel, length * (i / Math.ceil(length / 1.9) - 0.5), 0.58, 0, 0.065, 1.16)
}

function loungePair(f) {
  for (const k of [-1, 1]) {
    for (let j = -1; j <= 1; j++) {
      const t = k * 1.298 + j * 0.475
      f.detail('cushion', 0x272a28, t, 0.254, 0, 0.46, 0.141, 1.02)
      f.box(0x494a44, t, 0.196, 0, 0.409, 0.038, 1.019)
      for (const d of [-1, 1]) {
        f.detail('cushion', 0x514940, t, 0.403, d * 0.336, 0.463, 0.203, 0.549)
        f.detail('cushion', 0x4c443d, t, 0.705, d * 0.118, 0.453, 0.538, 0.148, 0, d * 0.156)
        for (const end of [-1, 1])
          f.link(0x938676, 0.008, [t + end * 0.19, 0.507, d * 0.223], [t + end * 0.19, 0.923, d * 0.161])
        f.box(0x675750, t, 0.477, d * 0.598, 0.388, 0.011, 0.013)
        f.rod(steel, t, 0.146, d * 0.382, 0.044, 0.173)
      }
    }
    for (const end of [-1, 1]) {
      const t = k * 1.298 + end * 0.731
      f.detail('cushion', 0x4c4844, t, 0.486, 0, 0.091, 0.302, 1.117)
      f.box(0xa88562, t, 0.635, 0, 0.072, 0.011, 1.091)
    }
  }
  f.rod(iron, 0, 0.281, 0, 0.09, 0.55)
  f.rod(0x714932, 0, 0.558, 0, 0.69, 0.056)
}

function stairs(batch, x, z, X, Z, w, count) {
  const f = batch.frame(x, z, Math.atan2(Z - z, X - x))
  const length = Math.hypot(X - x, Z - z)
  const b = Math.atan2(upper, length),
    slope = Math.hypot(length, upper)
  const moving = w < 3
  const slopeBox = (paint, height, s, width, h) =>
    f.box(paint, length / 2, upper / 2 + height, s, width, h, slope, half, b)
  slopeBox(0xece8de, -0.412, 0, w + 0.278, 0.619)
  for (let i = 0; i < count; i++) {
    const t = (length * (i + 0.5)) / count,
      h = (upper * (i + 1)) / count
    f.box(moving ? 0x424649 : 0xbcb2a5, t, h - 0.097, 0, length / count + 0.001, 0.184, w)
    f.box(moving ? 0xd7b344 : 0xe3dbd1, t - length / count / 2 + 0.021, h, 0, 0.036, 0.012, w)
    if (moving)
      for (const d of [-1, 1]) f.box(0xdfbc6d, t, h, d * (w * 0.5 - 0.106), length / count, 0.013, 0.036)
  }
  for (const k of [-1, 1]) {
    const s = (k * w) / 2
    slopeBox(0xeae7df, -0.165, s, 0.322, 1.047)
    slopeBox(0xc0bfb8, 0.426, s, 0.128, 0.112)
    slopeBox(0x888b8e, 0.982, s, 0.079, 0.047)
    f.detail('railPane', 0xcededf, length / 2, upper / 2 + 0.687, s, 1, 0.496, slope, half, b)
    for (let j = 0; j <= 8; j++) f.rod(steel, (length * j) / 8, 0.694 + (upper * j) / 8, s, 0.045, 0.651)
    f.link(0x1b1d1e, 0.098, [0, 1.041, s], [length, upper + 1.041, s])
    for (const d of [0, 1]) {
      f.rod(0x8a8d8d, length * d, upper * d + 0.505, s, 0.081, 1.019)
      f.box(0x242325, length * d + (d ? 1 : -1) * 0.281, upper * d + 1.034, s, 0.591, 0.081, 0.094)
      if (moving) {
        f.part('tire', 0x2c2a27, length * d + (d ? 1 : -1) * 0.544, upper * d + 0.871, s, 0.34, 0.342, 0.088)
        f.part('tire', 0xa7b9b4, length * d + (d ? 1 : -1) * 0.544, upper * d + 0.871, s, 0.257, 0.26, 0.089)
      }
    }
  }
}
function summit(batch) {
  const f = batch.frame(11, 0, half)
  // Projecting plate, overlapping rails and relief lettering observed together.
  f.box(0xe0d8ce, 0, 4.747, 0.055, 9.06, 1.014, 0.341)
  f.box(0xf1d890, 0, 4.958, 0.237, 6.27, 0.418, 0.14)
  f.box(0xefddad, 0, 4.772, 0.291, 7.165, 0.212, 0.17)
  for (const k of [-1, 1]) {
    for (const y of [4.56, 4.687]) {
      if (k === 1) f.link(0x878b8d, 0.083, [-3.85, y, 0.481], [3.85, y, 0.481])
      if (k === 1) f.link(0xcbd1d1, 0.027, [-3.85, y + 0.026, 0.502], [3.85, y + 0.026, 0.502])
    }
    f.rod(0x313136, k * 3.513, 4.638, 0.49, 0.056, 0.409)
    f.rod(0x313136, k * 3.611, 4.638, 0.49, 0.031, 0.368)
    f.detail('round', 0x4c5963, k * 4.57, 8.01, -0.221, 0.527, 5.39, 0.527)
    f.box(0xe3dfd7, k * 4.57, 4.721, -0.208, 0.849, 2.638, 0.89)
    f.detail('round', 0xadada6, k * 4.57, 5.994, -0.221, 0.692, 0.169, 0.692)
  }
  f.part('tire', 0x948d83, 0.083, 4.422, 0.449, 1.26, 1.26, 0.301)
  f.part('tire', 0xf0eee5, 0.083, 4.445, 0.649, 1.12, 1.12, 0.105)
  f.detail('oval', 0xc5c2bd, 0.083, 4.446, 0.704, 1.003, 1.003, 0.12)
  for (const k of [-1, 1]) {
    const x = 0.081 + k * 0.587
    f.link(0xf0f0e5, 0.053, [x, 4.058, 0.696], [x + 0.143, 4.935, 0.696])
    if (k === 1) f.detail('sphere', 0xf5f3e6, x + 0.161, 4.923, 0.693, 0.153, 0.317, 0.061, 0, 0.115)
    else
      for (const v of [-0.05, 0, 0.05])
        f.link(0xfff9ed, 0.026, [x + 0.136 + v, 4.837, 0.686], [x + 0.182 + v, 5.052, 0.687])
  }
  // The two glazed peaks and the dinner plate sit in different depth planes.
  for (const k of [-1, 1]) {
    f.link(0xabb3b6, 0.033, [0, 6.318, 0.291], [k * 1.584, 5.474, 0.291])
    f.link(0xd1ccba, 0.022, [0, 6.318, 0.297], [k * 0.355, 5.679, 0.297])
  }
  f.box(0x512f3d, 0, 4.308, 0.774, 5.41, 0.229, 0.081)
  f.brand('FOOD COLLECTION', 0, 4.313, 0.823, 4.772, 0.208, 0, 0.016)
  f.brand('SUMMIT', 0, 5.339, 0.467, 4.75, 1.337, 0, 0.137)
}

// The inside of the original shell is screened off. A few unfinished bays,
// dust sheets and lighting rigs extend above the plywood, beyond the barrier.
function construction(batch) {
  const { start, end, side, height: h } = hoarding
  const steel = 0xa7a8a4,
    dark = 0x474949,
    oak = 0xc4965a,
    chalk = 0xf0eee4,
    amber = 0xe7a02e
  const panel = (f, w) => {
    const count = Math.ceil(w / 1.225),
      width = w / count
    f.box(0x827964, 0, h / 2, -0.081, w, h, 0.142)
    for (let i = 0; i < count; i++) {
      const x = (i + 0.5) * width - w / 2
      f.box([0xe9e6de, 0xf0efe8, 0xf0ede2, 0xecebe4][i % 4], x, h / 2, -0.011, width - 0.012, h - 0.023, 0.027)
      f.box(0xddd9cc, x - width / 2, h / 2, 0.012, 0.032, h, 0.022)
      if (i % 4 === 0) f.rod(steel, x - width / 2, h + 0.141, -0.087, 0.063, 0.577)
    }
    f.box(0x464845, 0, 0.098, 0.023, w, 0.194, 0.061)
    f.box(0xb7a688, 0, h, 0.018, w, 0.071, 0.09)
    f.box(0x17444a, 0, 0.409, 0.019, w, 0.146, 0.014)
    f.box(0xb68d58, 0, 0.507, 0.023, w, 0.021, 0.018)
  }
  for (const k of [-1, 1]) {
    const f = batch.frame((start + end) / 2, k * side, k < 0 ? 0 : Math.PI, upper)
    panel(f, end - start)
    // Covered ends face the central court from both sides of the escalators.
    const cap = batch.frame(start, (k * (side + 13.37)) / 2, half, upper)
    panel(cap, 13.37 - side)
    cap.print('work-site', 0, 1.638, 0.04, 3.245, 1.797)
    for (const i of [-2, -1, 0, 1, 2]) {
      const a = i * 11.1
      const x = a + 1.32 * k
      f.box(0x365352, x, 1.657, 0.031, 3.237, 1.813, 0.051)
      f.print(i % 2 ? 'work-landscape' : 'work-site', x, 1.657, 0.062, 3.154, 1.739)
      f.rod(dark, x, 4.111, -0.04, 0.023, 1.497)
      f.box(0x838279, x, 3.412, 0.101, 1.327, 0.098, 0.229)
      f.part('lit', 0xffe7ba, x, 3.365, 0.12, 1.236, 0.045, 0.208)
      const door = a - 3.141 * k
      f.box(0x515658, door, 1.135, 0.032, 1.257, 2.27, 0.06)
      f.box(0xdad9d1, door, 1.117, 0.063, 1.152, 2.2, 0.021)
      f.box(0x50524e, door + 0.429, 1.012, 0.078, 0.068, 0.22, 0.02)
      f.box(steel, door + 0.354, 1.041, 0.134, 0.218, 0.029, 0.076)
      f.print('work-restricted', door, 1.566, 0.097, 0.748, 0.415)
      for (const y of [0.21, 1.13, 2.02]) f.box(steel, door - 0.58, y, 0.098, 0.078, 0.114, 0.064)
      // Galvanised framing and suspended services are seen over the top.
      for (let j = -4; j <= 4; j++) {
        const u = a + 1.195 * j
        f.box(i % 2 ? steel : oak, u, 3.31, -1.642, 0.066, 2.24, 0.124)
        if (j % 2 === 0) f.box(dark, u, 4.324, -2.577, 0.033, 0.527, 0.033)
      }
      f.box(steel, a, 4.43, -1.642, 11.124, 0.092, 0.112)
      f.box(0x737a78, a, 4.07, -2.577, 11.12, 0.33, 0.731)
      f.part('pane', 0xf3e9d2, a, 3.635, -1.55, 10.93, 1.554, 1)
      if (i % 2) {
        f.box(0xb79b67, a, 2.96, -2.007, 4.34, 0.125, 1.681)
        for (const n of [-1, 1]) {
          f.rod(amber, a + n * 1.996, 2.48, -1.114, 0.069, 4.114)
          f.link(0xaf7633, 0.061, [a + n * 1.996, 2.71, -1.114], [a - n * 1.996, 4.3, -1.114])
          f.box(amber, a, 3.801 + n * 0.429, -1.114, 4.231, 0.045, 0.043)
        }
      } else {
        f.box(0x94a0a2, a, 3.73, -1.332, 6.37, 1.927, 0.074)
        for (let j = -4; j <= 4; j++) f.box(0xb5bdb9, a + j * 0.69, 3.697, -1.282, 0.087, 1.823, 0.049)
      }
    }
  }
  const endWall = batch.frame(end, 0, half, upper)
  panel(endWall, side * 2)
  endWall.print('work-site', 0, 1.692, 0.043, 3.455, 1.886)
  for (const k of [-1, 1]) {
    endWall.print('work-restricted', k * 4.916, 1.527, 0.033, 1.075, 0.598)
    for (const t of [2.36, 6.41]) {
      // Taper points up. Footplates stay inside the collision clearance.
      const x = k * t
      endWall.box(dark, x, 0.032, 0.206, 0.338, 0.061, 0.332)
      endWall.detail('taper', 0xe56820, x, 0.24, 0.206, 0.228, 0.381, 0.228, 0, Math.PI)
      endWall.detail('taper', chalk, x, 0.298, 0.206, 0.171, 0.097, 0.171, 0, Math.PI)
      endWall.rod(amber, x, 0.473, 0.206, 0.061, 0.103)
      endWall.part('bulb', 0xffbc36, x, 0.538, 0.206, 0.123, 0.124, 0.123)
    }
    endWall.box(chalk, k * 4.39, 0.456, 0.21, 4.049, 0.207, 0.078)
    for (let j = 0; j < 12; j++)
      endWall.link(
        0xe15b21,
        0.101,
        [k * 4.39 + j * 0.33 - 1.871, 0.388, 0.243],
        [k * 4.39 + j * 0.33 - 1.727, 0.519, 0.243],
      )
  }
}

const underside = new T.MeshLambertMaterial({ color: 0xe7ded0, side: T.DoubleSide })
function balcony(root, batch, mat) {
  const f = batch.frame(0, 0)
  const cutouts = [rect(21.6, -4.5, 44.3, 4.5), rect(49, -2.6, 60, 2.6)]
  slab(root, upperRing, upper, mat, cutouts)
  slab(root, upperRing, upper - 0.591, underside, cutouts)
  for (const path of [upperRing, ...cutouts]) {
    for (let i = 1; i < path.length; i++) strip(batch, path[i - 1], path[i], upper - 0.293, 0.115, 0.611, cream)
  }
  for (const k of [-1, 1]) {
    railing(batch, 32.95, k * 4.5, 0, 22.7)
    railing(batch, 54.5, k * 2.61, 0, 11)
    railing(batch, 11, k * 10.626, half, 5.484)
    stairs(batch, 0, k * escalatorZ(0), 11, k * escalatorZ(11), 2.053, 32)
    for (const x of columns) {
      f.detail('round', 0xb0aba1, x, 2.283, k * 4.5, 0.54, 4.626, 0.54)
      f.detail('round', 0xbdbab2, x, 0.171, k * 4.5, 0.612, 0.328, 0.612)
      f.detail('round', 0xadb3b3, x, 4.321, k * 4.5, 0.63, 0.404, 0.63)
    }
    for (let x = 12.7; x < 66; x += 3.24) {
      for (const d of [6.421, 12.05]) {
        f.rod(steel, x, 4.55, d * k, 0.192, 0.029)
        f.part('bulb', 0xffefd4, x, 4.529, d * k, 0.143, 0.025, 0.143)
        f.part('lit', 0xfff9eb, x, 9.955, d * k, 0.197, 0.054, 0.19)
      }
    }
    f.box(plaster, 39.265, 10.322, k * 8.774, 55.55, 0.649, 8.925)
    f.box(0xffdd96, 39.265, 10.143, k * 4.243, 55.539, 0.381, 0.133)
    f.part('lit', 0xffe8b9, 39.265, 10.283, k * 4.079, 55.539, 0.125, 0.239)
  }
  stairs(batch, 60, 0, 49, 0, 4.7, 31)
  railing(batch, 21.6, 0, half, 9)
  for (const k of [-1, 1]) railing(batch, 44.3, k * 3.17, half, 2.706)
  railing(batch, 11, 0, half, 11.247)
  railing(batch, 67.115, 0, half, 8.855)
  summit(batch)

  construction(batch)

  for (const k of [-1, 1]) {
    for (const b of [0, Math.PI]) f.part('pane', cream, 43, 5.25, k * 1.779, 3.44, 10.495, 1, b)
    for (const x of [41.244, 42.83, 44.739]) f.rod(iron, x, 5.233, k * 1.783, 0.122, 10.46)
    f.rod(steel, 43.603, 5.233, k * 1.673, 0.062, 10.46)
  }
  for (const y of [0, upper]) {
    for (const k of [-1, 1]) {
      f.box(0xa39f97, 44.684, y + 1.427, k * 1.39, 0.173, 2.851, 0.99)
      f.box(steel, 44.713, y + 1.383, k * 0.463, 0.115, 2.77, 0.892)
      f.box(iron, 44.793, y + 1.416, 1.259, 0.043, 0.452, 0.132)
      f.part('lit', 0xffba58, 44.822, y + 1.41, 1.26, 0.033, 0.108, 0.099)
    }
    f.box(0x665c52, 44.621, y + 3.191, 0, 0.239, 0.735, 3.582)
    f.sign('↕  ELEVATOR', 44.759, y + 3.153, 0, 2.27, 0.457, '#403a35', '#fff4e6', -half)
    f.box(iron, 43, y + 4.219, 0, 3.538, 1.59, 3.6)
    f.box(0x8d7354, 41.295, y + 1.782, 0, 0.136, 3.57, 3.553)
    f.sign(
      y ? '↓ GALLERY  /  1' : '↑ LEVEL 2  •  WORKS',
      41.21,
      y + 2.75,
      0,
      2.41,
      0.47,
      '#4c3927',
      '#ffded2',
      half,
    )
  }
}

const ribbonSurface = new T.MeshStandardMaterial({
  side: T.DoubleSide,
  vertexColors: true,
  roughness: 0.36,
  metalness: 0.18,
})
function ribbon(root, batch, x) {
  const positions = [],
    colors = [],
    indices = []
  const f = batch.frame(x, 0)
  const red = new T.Color(0xcf302e),
    amber = new T.Color(0xf7b740)
  for (let j = 0; j <= 152; j++) {
    const t = j / 152,
      a = t * Math.PI * 4.28,
      y = 2.73 + 7.19 * t
    const r = 0.59 + 0.15 * Math.cos(a * 2)
    const width = 0.06 + 0.23 * Math.sin(Math.PI * t)
    const c = red.clone().lerp(amber, T.MathUtils.smoothstep(Math.sin(a), -0.25, 0.25))
    for (const k of [-1, 1]) {
      positions.push(x + (r + k * width) * Math.cos(a), y + k * width * 0.74, (r + k * width) * Math.sin(a))
      colors.push(c.r, c.g, c.b)
    }
    if (j) {
      const i = j * 2
      indices.push(i - 2, i - 1, i, i - 1, i + 1, i)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  root.add(new T.Mesh(g, ribbonSurface))
  f.rod(steel, 0.74, 9.94, 0, 0.019, 1.4)
}

function hanging(f, y) {
  f.rod(iron, 0, (10.58 + y) * 0.5, 0, 0.071, 10.58 - y)
  for (let i = 0; i < 3; i++) {
    const w = 3.17 - i * 0.387,
      h = y - i * 0.183
    f.rod(0x9ba4a1, 0, h, 0, 0.317, 0.19)
    for (const k of [-1, 1]) {
      const tilt = -k * 0.148
      f.detail('wingPane', [0xa2f2ee, 0x78e9df, 0x74ddd9][i], 0, h, k * w * 0.212, w, 1, w * 0.421, 0, tilt)
      for (const end of [-1, 1]) {
        f.box(0x336669, end * w * 0.5, h, k * w * 0.212, 0.015, 0.026, w * 0.417, 0, tilt)
        for (let j = 0; j < 4; j++) {
          f.rod(0xb0a896, end * (w * 0.46), h + 0.079, k * w * (0.04 + j * 0.106), 0.045, 0.031)
        }
        f.box(0x8aa8a4, end * 0.293, h + 0.021, k * w * 0.212, 0.026, 0.031, w * 0.42, 0, tilt)
      }
      f.box(0x185e62, 0, h, k * 0.061, w, 0.019, 0.013)
      f.box(iron, 0, h + 0.095, k * w * 0.415, w, 0.026, 0.022, 0, tilt)
      f.link(steel, 0.022, [0, h - 0.116, 0], [0, h + 0.12, w * 0.414 * k])
      f.part('bulb', 0x68ffe9, k * w * 0.171, h + 0.095, 0, 0.361, 0.221, 0.325)
      f.part('lit', 0x37c5b8, 0, h + 0.043, k * 0.099, w * 0.468, 0.054, 0.109)
    }
  }
  for (const d of [-1, 1]) {
    f.rod(0x464d51, d * 0.548, y + 0.585, 0, 0.036, 1.89)
    f.box(0x416762, 0, y - 0.377, d * 0.296, 2.076, 0.044, 0.063)
    f.box(steel, 0, y - 0.478, d * 0.179, 0.903, 0.071, 0.094)
    f.link(iron, 0.019, [d * 0.477, y - 0.31, 0.166], [d * 0.141, y + 0.151, 0.296])
  }
  for (let i = -2; i <= 2; i++) {
    f.rod(iron, i * 0.145, y - 0.493, 0, 0.104, 0.151)
    f.part('bulb', 0xfff4cf, i * 0.145, y - 0.592, 0, 0.104, 0.074, 0.118)
  }
}
function canopyLights(batch) {
  // Slot lamps, ventilation grilles and silver uprights frame the escalators.
  const c = batch.frame(0, 0)
  for (const k of [-1, 1]) {
    const v = k * 5.93
    c.detail('round', 0xc9ced0, -1.95, 5.102, v, 0.558, 10.203, 0.558)
    c.detail('round', 0xb4b5b6, -1.95, 0.21, v, 0.597, 0.42, 0.597)
    c.detail('round', 0xe1dddb, -1.95, 9.713, v, 0.608, 0.414, 0.608)
    c.box(plaster, 0, 10.144, 10.284 * k, 17.885, 1.041, 3.337)
    for (let i = -4; i <= 4; i++)
      for (const m of [-1, 1]) {
        const x = i * 1.98,
          z = 10.29 * k + m * 0.819
        c.rod(0xc0c0c1, x, 9.604, z, 0.28, 0.063)
        c.part('bulb', 0xfffaef, x, 9.572, z, 0.194, 0.055, 0.194)
      }
    for (const u of [-4.95, 4.95]) {
      c.box(0x605e59, u, 9.606, k * 10.295, 0.703, 0.036, 0.854)
      for (let i = -6; i <= 6; i++) c.box(0x9a9691, u, 9.579, k * 10.295 + i * 0.061, 0.691, 0.021, 0.022)
    }
  }
}
function nordstromSoffit(batch) {
  const f = batch.frame(-19.2, 109.8, half)
  for (const k of [-1, 1]) {
    f.box(cream, k * 5.083, 6.167, 0, 4.682, 0.522, 18.569)
    f.part('lit', 0xffebc9, k * 2.757, 6.406, 0, 0.123, 0.134, 18.586)
    f.box(0xe9dfd3, 0, 6.166, k * 6.514, 5.511, 0.524, 5.516)
    for (let i = -4; i <= 4; i++) {
      f.rod(0xb4aea8, k * 3.859, 5.898, i * 2.036, 0.221, 0.046)
      f.part('bulb', 0xfff7ed, k * 3.859, 5.856, i * 2.036, 0.158, 0.067, 0.158)
    }
  }
  f.box(0xd4d2c9, 0, 7.269, 0, 5.872, 0.116, 7.968)
  for (const k of [-1, 1]) {
    f.box(0xe5e1d8, k * 2.808, 6.674, 0, 0.13, 1.21, 7.974)
    f.box(0xe5e1d8, 0, 6.674, k * 3.83, 5.653, 1.21, 0.19)
  }
  hanging(f, 5.814)
  // Low menu easel with the same footprint used by the walking test.
  const menu = batch.frame(-18.47, 111.12, half)
  for (const k of [-1, 1]) {
    menu.box(0x30221e, k * 0.341, 0.891, 0, 0.031, 1.615, 0.08)
    menu.box(0x413131, k * 0.341, 0.09, 0, 0.044, 0.053, 0.591)
    for (const d of [-1, 1]) menu.rod(iron, k * 0.341, 0.051, d * 0.252, 0.071, 0.072)
    menu.link(0x623e2d, 0.036, [k * 0.34, 0.096, -0.29], [k * 0.34, 1.42, -0.029])
  }
  menu.box(0x44362f, 0, 0.995, 0, 0.672, 1.339, 0.036)
  menu.print('ebar-board', 0, 1, 0.022, 0.619, 1.248)
  menu.print('ebar-board', 0, 1, -0.022, 0.619, 1.248, Math.PI)
  for (let j = 0; j < 2; j++) menu.box(steel, 0, 0.366 + j * 1.279, 0.021, 0.672, 0.017, 0.029)
}
export function publicSpace(root, batch, mat) {
  perimeter(batch)
  balcony(root, batch, mat)
  canopyLights(batch)
  welcome(batch)
  nordstromSoffit(batch)
  for (const x of [25, 33]) ribbon(root, batch, x)
  for (const [x, z] of lights) if (x === -75 || x === -42) hanging(batch.frame(x, z), 6.63)
  for (const [x, z, a] of seats) lounge(batch.frame(x, z, a))
  for (const [x, z] of armchairs) loungePair(batch.frame(x, z))
  for (const [x, z, a, t] of [
    [-57.85, 0, -half, '↑ Center Court    •    Macy’s ↖'],
    [-75, -8, Math.PI, '← Nordstrom   |   Macy’s →'],
    [-0.3, -13.2, 0, '↑ Macy’s      JCPenney →'],
    [77, -116.5, -half, '← Macy’s    •    Center Court ↑'],
    [0, 98.85, 0, 'Nordstrom ←    ↑ Center Court'],
  ])
    directory(batch.frame(x, z, a), t)
  for (const [name, x, z, a, w] of anchors)
    anchorDisplay(batch.frame(x, z, (a * Math.PI) / 180), name, w, x > -60)
}
