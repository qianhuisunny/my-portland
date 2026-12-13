import * as T from 'three'
import {
  site,
  halls,
  shops,
  seats,
  islands,
  lights,
  tables,
  anchors,
  upper,
  inside,
} from '../../world/tigard/plan.js'
import { iron, half } from '../city/kit.js'
import { kiosk, anchorDisplay } from './retail.js'
import { escalatorZ } from './navigation.js'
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
      if (y > 4) coordinates.push((780 + ((x - 10) * 8) / 3) / 952, (4 + ((16 - z) * 8) / 3) / 896)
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
function subtract(parts, lo, hi) {
  return parts.flatMap(([a, b]) =>
    a >= hi || b <= lo
      ? [[a, b]]
      : [
          [a, Math.min(b, lo)],
          [Math.max(a, hi), b],
        ].filter(([x, y]) => y - x > 0.015),
  )
}
// Split the exposed sides of the hall union at every connecting passage,
// storefront and portal. No unbroken wall runs behind a glazed opening.
function perimeter(batch) {
  for (const box of halls)
    for (const vertical of [true, false])
      for (const side of [-1, 1]) {
        const [l, t, r, b] = box
        const axis = vertical ? (side < 0 ? l : r) : side < 0 ? t : b
        const a = vertical ? side * half : side < 0 ? 0 : Math.PI
        let edges = [vertical ? [t, b] : [l, r]]
        for (const other of halls) {
          if (other === box) continue
          const [L, T, R, B] = other
          const test = axis + side * 0.001
          if (vertical ? L <= test && R >= test : T <= test && B >= test)
            edges = subtract(edges, vertical ? T : L, vertical ? B : R)
        }
        for (const [x, z, deg, w] of [...site.doors, ...anchors.map((v) => v.slice(1))]) {
          const c = vertical ? z : x,
            dist = Math.abs((vertical ? x : z) - axis)
          if (dist < (deg === 135 ? 4.2 : 0.75)) edges = subtract(edges, c - w * 0.51, c + w * 0.51)
        }
        function run(lo, hi, low, high, depth = 0.21, offset = 0, color = cream) {
          const mid = (lo + hi) / 2
          const f = batch.frame(vertical ? axis : mid, vertical ? mid : axis, a, 0)
          f.box(color, 0, (low + high) / 2, offset - depth / 2, hi - lo + 0.012, high - low, depth)
          return f
        }
        for (const [u, v] of edges) {
          const high = vertical ? axis < -62 : u < -62
          const h = high ? 4.88 : 4.27
          let gaps = [[u, v]]
          for (const s of shops)
            if (!s.level && s.a === a && Math.abs((vertical ? s.x : s.z) - axis) < 0.01) {
              const center = vertical ? s.z : s.x
              gaps = subtract(gaps, center - s.w / 2, center + s.w / 2)
            }
          for (const [i, j] of gaps) {
            run(i, j, 0, h)
            run(i, j, 0, 0.16, 0.16, 0.07, 0x6e5444)
          }
          // The dining mezzanine has its own perimeter at this elevation.
          if (!vertical && Math.abs(axis) === 15.3) {
            run(u, v, h, upper)
            continue
          }
          if (vertical && axis === 69) {
            run(u, v, h, upper)
            continue
          }
          run(u, v, h, 10.72)
          run(u, v, h, h + 0.18, 0.34, 0.24, plaster)
          run(u, v, h + 0.18, h + 0.31, 0.27, 0.13, 0xcebaa3)
          run(u, v, 7.94, 8.39, 1.68, 1.48, plaster)
          const f = run(u, v, 8.4, 8.51, 1.66, 1.43, 0xc9bca8)
          const n = Math.floor((v - u) / 3)
          for (let j = 0; j < n; j++) {
            const d = (v - u) * ((j + 0.5) / n - 0.5)
            f.part('bulb', 0xffefc9, d, 7.925, 0.84, 0.227, 0.06, 0.227)
            if (j % 3 === 1) {
              f.rod(0xd2c1a8, d, 6.41, -0.01, 0.39, 3.02)
              f.box(0xc39d67, d, h + 0.53, 0.185, 0.24, 0.34, 0.11)
              f.part('lit', 0xffedc1, d, h + 0.55, 0.254, 0.19, 0.25, 0.073)
            }
          }
        }
      }
}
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
  f.brand('WASHINGTON SQUARE', 0, top - 0.78, west ? 8.399 : 0.72, w * 0.83, west ? 1.33 : 1.09)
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
function hanging(f) {
  f.rod(iron, 0, 8.85, 0, 0.075, 3.38)
  for (let i = 0; i < 3; i++) {
    const w = 3.17 - i * 0.57,
      y = 7.87 - i * 0.31
    for (const d of [-1, 1]) {
      f.box(0x85b7bb, 0, y, d * w * 0.26, w, 0.064, w * 0.44, 0, d * 0.19)
      f.link(iron, 0.039, [0, y - 0.19, 0], [0, y + 0.181, w * 0.5 * d])
      f.part('bulb', 0xffdf99, d * w * 0.17, y + 0.05, 0, 0.26, 0.22, 0.23)
    }
  }
}
function lounge(f) {
  for (const k of [-1, 1]) {
    f.rod(0x59443a, 0, 0.39, 2.05 * k, 0.87, 0.77)
    f.rod(0x3f382a, 0, 0.79, 2.05 * k, 0.89, 0.079)
    for (let j = 0; j < 15; j++) {
      const a = j * 2.4,
        h = 0.67 + (j % 5) * 0.17
      f.part(
        'bulb',
        [0x4d7445, 0x2d6245, 0x819448][j % 3],
        Math.cos(a) * 0.34,
        0.81 + h * 0.433,
        k * 2.05 + Math.sin(a) * 0.34,
        0.31,
        h,
        0.14,
        a + half,
        0.59,
      )
    }
    for (let i = -1; i <= 1; i++) {
      f.box(0x76604e, 0.44 * k, 0.26, i * 0.84, 0.82, 0.35, 0.81)
      f.box(0x88694e, 0.18 * k, 0.67, i * 0.84, 0.26, 0.52, 0.83, half * k, 0.12)
      f.box(0x9e7753, 0.51 * k, 0.467, i * 0.84, 0.7, 0.11, 0.81)
    }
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
function stairs(batch, x, z, X, Z, w, count) {
  const f = batch.frame(x, z, Math.atan2(Z - z, X - x), 0),
    len = Math.hypot(X - x, Z - z)
  for (let j = 0; j < count; j++) {
    const t = (len * (j + 0.5)) / count,
      h = (upper * (j + 1)) / count
    f.box(w > 3 ? 0xbcad96 : 0x555651, t, h - 0.13, 0, len / count + 0.005, 0.26, w)
    f.box(w > 3 ? 0xe1d4b4 : 0xf1c567, t - len / count / 2, h, 0, 0.047, 0.028, w)
  }
  for (const d of [-1, 1]) {
    const u = (d * w) / 2
    for (let j = 0; j <= count; j += 3)
      f.rod(steel, (len * j) / count, (upper * j) / count + 0.42, u, 0.069, 1.13)
    for (const [h, r] of [
      [-0.22, 0.46],
      [0.17, 0.12],
      [0.98, 0.12],
    ])
      f.link(iron, r, [0, h, u], [len, upper + h, u])
    for (let j = 0; j < count; j++)
      f.box(
        0x9bafad,
        (len * (j + 0.5)) / count,
        (upper * (j + 0.5)) / count + 0.44,
        u,
        len / count + 0.012,
        0.94,
        0.087,
      )
  }
}
function dining(root, batch, mat) {
  const f = batch.frame(0, 0, 0, 0)
  for (const [x, z, r, b] of [
    [11, -15.3, 65, -3.3],
    [11, 3.3, 65, 15.3],
    [11, -3.3, 18, 3.3],
    [34, -3.3, 46, 3.3],
    [56, -3.3, 65, 3.3],
    [46, -3.3, 56, -2.61],
    [46, 2.61, 56, 3.3],
  ]) {
    f.box(cream, (x + r) / 2, upper - 0.29, (z + b) / 2, r - x, 0.55, b - z)
    slab(root, rect(x, z, r, b), upper, mat)
  }
  for (const k of [-1, 1]) {
    railing(batch, 26, k * 3.3, 0, 16)
    railing(batch, 51, k * 2.61, 0, 10)
    railing(batch, 11, k * 10.73, half, 9.2)
    stairs(batch, 0, k * escalatorZ(0), 11, k * escalatorZ(11), 2.12, 33)
    f.box(cream, 38, 9.65, k * 15.37, 54, 2.36, 0.29)
    f.box(plaster, 23.48, 7.36, k * 15.45, 24.97, 4.56, 0.31)
    for (const x of [17, 33, 45, 57]) f.rod(0xbfbab3, x, 2.34, k * 3.58, 0.48, 4.69)
    f.box(cream, 64.93, 7.96, k * 10.16, 0.23, 5.69, 10.37)
  }
  stairs(batch, 56, 0, 46, 0, 4.7, 31)
  railing(batch, 18, 0, half, 6.6)
  railing(batch, 11, 0, half, 7)
  railing(batch, 65, 0, half, 5.26)
  f.box(cream, 11, upper - 0.54, 0, 0.26, 1.12, 30.6)
  f.box(copper, 10.81, upper - 0.84, 0, 0.18, 0.18, 30.6)
  f.sign('S U M M I T   •   FOOD COURT', 10.798, upper - 0.38, 0, 6.3, 0.65, '#554033', '#ffe4af', half)
  for (const [x, z] of tables) {
    const g = batch.frame(x, z, 0, upper)
    g.rod(steel, 0, 0.39, 0, 0.119, 0.78)
    g.rod(0xdeba89, 0, 0.815, 0, 1.39, 0.085)
    for (let i = 0; i < 4; i++) {
      const a = i * half,
        u = Math.cos(a),
        v = Math.sin(a)
      g.box(0xa47554, u, 0.45, v, 0.47, 0.098, 0.47, a)
      g.box(0x9f5e43, 1.21 * u, 0.67, 1.21 * v, 0.07, 0.51, 0.49, a)
      g.rod(iron, u, 0.21, v, 0.092, 0.42)
    }
    g.rod(iron, 0, 4.3, 0, 0.022, 2.48)
    g.part('bulb', 0xffdfac, 0, 3.05, 0, 0.67, 0.49, 0.67)
  }
  for (const d of [-1, 1]) {
    f.rod(steel, 33, 5.25, d * 1.45, 0.16, 10.5)
    f.part('pane', cream, 33, 5.22, d * 1.42, 3.12, 10.4, 1, d > 0 ? 0 : Math.PI)
    for (const x of [31.52, 34.55]) f.rod(iron, x, 5.23, d * 1.44, 0.133, 10.46)
  }
  for (const y of [0, upper]) {
    for (const d of [-1, 1]) f.box(steel, 34.53, y + 1.5, d * 0.71, 0.13, 3, 1.39)
    f.sign('↕  ELEVATOR', 34.65, y + 3.26, 0, 2.24, 0.45, '#322f29', '#fff2ca', -half)
    f.part('lit', 0xffcf7f, 34.63, y + 1.32, 1.24, 0.12, 0.28, 0.11)
    f.box(iron, 32.99, y + 4.08, 0, 3.15, 1.49, 2.96)
    f.box(0x76543b, 31.5, y + 2.18, 0, 0.055, 3.47, 2.94)
    f.sign('↑ DINING   /   2', 31.44, y + 2.75, 0, 2.41, 0.47, '#4c3927', '#ffded2', half)
  }
}
// An original illustration of the Cascades for the long, unleased wall bays.
function mountainPanels(batch) {
  for (const side of [-1, 1]) {
    const f = batch.frame(0, 15.22 * side, side < 0 ? 0 : Math.PI, 0)
    for (const x of [13, 21, 29]) {
      const t = -side * x
      for (const y of [0.29, 3.99]) f.box(copper, t, y, 0.02, 7.89, 0.08, 0.15)
      for (const s of [-1, 1]) {
        f.box(0xc6b59e, t + s * 3.92, 2.09, 0, 0.24, 4.18, 0.32)
        f.part('lit', 0xffdfa0, t + s * 3.92, 2.86, 0.192, 0.18, 0.39, 0.11)
      }
      for (const h of [0, upper]) {
        f.box(0x9f8265, t, 2.18 + h, 0.071, 5.96, 2.68, 0.081)
        f.box(0x364e53, t, 2.18 + h, 0.132, 5.77, 2.5, 0.071)
        f.part('bulb', 0xffbb70, t + 1.36, 2.74 + h, 0.18, 0.74, 0.74, 0.034)
        for (let i = 0; i < 15; i++) {
          const u = i - 7
          const high = 1.63 - Math.abs(Math.sin(i * 0.36 + x)) * 0.82
          f.box(0x779995, t + u * 0.377, 1 + h + high * 0.5, 0.204, 0.361, high, 0.058)
          f.box(0xdddecd, t + u * 0.377, 1.02 + h + high, 0.223, 0.362, 0.052, 0.036)
        }
        f.sign(
          x === 21 ? 'WASHINGTON   SQUARE' : x === 13 ? 'T I G A R D' : 'O R E G O N',
          t,
          1.57 + h,
          0.262,
          3.76,
          0.47,
          '#254248',
          '#fff2d6',
        )
        f.box(iron, t, 3.66 + h, 0.25, 5.46, 0.082, 0.59)
        f.part('lit', 0xffebcc, t, 3.61 + h, 0.39, 5.27, 0.043, 0.073)
      }
    }
    for (let i = 0; i < 8; i++) {
      const z = side * (4.32 + i * 1.44)
      const g = batch.frame(10.84, z, half)
      g.box(copper, 0, 4.65, 0.1, 0.38, 0.41, 0.12)
      g.part('lit', 0xffedc4, 0, 4.65, 0.177, 0.26, 0.3, 0.115)
    }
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
      y = 2.56 + 7.3 * t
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
function ornaments(root, batch) {
  const f = batch.frame(0, 0)
  for (const x of [21, 29]) ribbon(root, batch, x)
  mountainPanels(batch)
  for (const [x, z] of [
    [38, 0],
    [0, 0],
    [0, 109.8],
    [89, -116.5],
  ]) {
    const g = batch.frame(x, z)
    for (let i = 0; i < 36; i++) {
      const p = (j) => [5.96 * Math.cos((j * Math.PI) / 18), 8.72, 5.96 * Math.sin((j * Math.PI) / 18)]
      g.link(copper, 0.205, p(i), p(i + 1))
      const [X, Y, Z] = p(i)
      if (i % 6 === 0) g.rod(steel, X, 9.74, Z, 0.044, 1.94)
      g.part('bulb', 0xffefbe, X, Y - 0.09, Z, 0.162, 0.126, 0.167)
    }
  }
  for (const k of [-1, 1]) {
    for (const x of [15, 22, 29, 36, 43, 50, 57, 64]) {
      f.box(plaster, x, 10.09, 9.94 * k, 6.94, 0.38, 10.62)
      for (const t of [-2, 0, 2]) f.part('lit', 0xffe8b5, x + t, 9.89, 12.41 * k, 0.26, 0.074, 0.26)
      f.box(copper, x, 9.89, 4.6 * k, 7.01, 0.086, 0.12)
    }
    for (const x of [12.4, 25.4, 39.2, 48.1, 57.2]) {
      f.rod(steel, x, 2.25, 3.45 * k, 0.35, 4.5)
      f.rod(iron, x, 0.35, 3.45 * k, 0.45, 0.7)
      f.rod(copper, x, 4.39, 3.45 * k, 0.51, 0.31)
    }
    for (const z of [-80, -59, -40, -24, 16, 37]) {
      const g = batch.frame(-75 + 6.9 * k, z)
      g.box(0x9e8c73, 0, 6.1, 0, 0.55, 0.32, 3.97)
      for (let i = -8; i < 9; i++)
        g.part(
          'bulb',
          i % 3 ? 0x426348 : 0x6b8347,
          0.16 * Math.sin(i),
          6.41 + 0.17 * Math.cos(i),
          i * 0.22,
          0.41,
          0.65,
          0.47,
        )
    }
  }
  for (const [x, z, a, label] of [
    [7, -22, half, 'UNIQLO'],
    [-7, 12, -half, 'Vuori'],
    [7, 28, half, 'Aritzia'],
    [-7, -61, -half, 'H&M'],
    [7, -86, half, 'MADE IN OREGON'],
  ]) {
    const g = batch.frame(x, z, a)
    g.box(iron, 0, 5.47, 0.93, 0.066, 0.075, 2.09)
    g.box(0xa4896a, 0, 4.89, 1.59, 0.107, 1.06, 0.72)
    for (const d of [-1, 1]) g.sign(label, d * 0.07, 4.89, 1.59, 0.7, 0.73, '#fff3df', '#382a21', d * half)
  }
  for (const [x, z] of [
    [37, -2.9],
    [43.1, 8],
    [28.3, -8.8],
  ]) {
    const m = batch.frame(x, z, 0, upper)
    m.rod(0x573926, 0, 0.48, 0, 0.96, 0.96)
    for (let i = 0; i < 14; i++)
      m.part(
        'bulb',
        i % 3 ? 0x54734e : 0x7a9045,
        0.36 * Math.cos(i * 2.4),
        1.48 + 0.25 * Math.cos(i),
        0.36 * Math.sin(i * 2.4),
        0.25,
        1.4,
        0.31,
        2.4 * i,
        0.58,
      )
  }
}
export function publicSpace(root, batch, mat) {
  ornaments(root, batch)
  perimeter(batch)
  dining(root, batch, mat)
  for (const [x, z] of lights) if (x === -75 || x === -42) hanging(batch.frame(x, z))
  for (const p of seats) lounge(batch.frame(...p))
  for (const p of islands) kiosk(batch, ...p)
  for (const [x, z, a, t] of [
    [-63, 0, -half, '↑ Food Court    •    Macy’s ↖'],
    [-75, -8, Math.PI, '← Nordstrom   |   Macy’s →'],
    [-0.3, -17, 0, '↑ Macy’s      JCPenney →'],
    [77, -116.5, -half, '← Macy’s    •    Food Court ↑'],
    [0, 101, 0, 'Nordstrom ←    ↑ Food Court'],
  ])
    directory(batch.frame(x, z, a), t)
  for (const [name, x, z, a, w] of anchors) {
    const f = batch.frame(x, z, (a * Math.PI) / 180)
    anchorDisplay(f, name, w)
  }
}
