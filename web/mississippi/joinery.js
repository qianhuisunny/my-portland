// All distances below are local metres. Positive z faces the pavement.
import * as T from 'three'
import { iron, cream, wood, half } from '../city/kit.js'
import { print } from './lettering.js'

export const black = 0x242526,
  brass = 0xba8850,
  enamel = 0xe9e3d4,
  silver = 0xa9afaa
const color = new T.Color()
const carved = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true })

// Fold the occasional curved masonry reveal / roof slope into one tile mesh.
// Straight rails and shop fittings stay in the shared instanced batches.
export function ornament(batch, group) {
  const coords = [],
    rgb = []
  const frame = batch.frame
  batch.frame = (...props) => {
    const f = frame(...props)
    f.face = (c, p, q, r, s) => {
      color.set(c)
      for (const v of s ? [p, q, r, p, r, s] : [p, q, r]) {
        coords.push(...f.point(...v))
        rgb.push(color.r, color.g, color.b)
      }
    }
    return f
  }
  const finish = batch.finish
  batch.finish = () => {
    finish()
    if (!coords.length) return
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
    g.computeVertexNormals()
    const shell = new T.Mesh(g, carved)
    shell.castShadow = shell.receiveShadow = true
    group.add(shell)
  }
  return batch
}

// Cylindrical arches, with a return revealing the fanlight rather than a flat decal.
export function arch(f, x, y, z, rx, ry, trim, c, wall, fill = 0x36413f) {
  const n = 18
  function end(i, d = 0, depth = z) {
    const a = (i * Math.PI) / n
    return [x + (rx + d) * Math.cos(a), y + (ry + d) * Math.sin(a), depth]
  }
  for (let j = 0; j < n; j++) {
    const a = end(j),
      b = end(j + 1)
    f.face(c, a, end(j, trim), end(j + 1, trim), b)
    f.face(c, a, b, end(j + 1, 0, z - 0.11), end(j, 0, z - 0.11))
    if (wall)
      f.face(
        wall,
        end(j, trim, z - 0.04),
        end(j + 1, trim, z - 0.04),
        [end(j + 1, trim)[0], y + ry + trim + 0.01, z - 0.04],
        [end(j, trim)[0], y + ry + trim + 0.01, z - 0.04],
      )
    f.face(fill, [x, y, z - 0.125], end(j, 0, z - 0.125), end(j + 1, 0, z - 0.125))
  }
  for (const s of [-1, 1]) f.box(c, x + s * rx, y, z - 0.03, trim * 2, 0.072, 0.17)
}

export function lamp(f, x, y, z = 0.12, reach = 0.48) {
  const tip = z + reach
  f.box(black, x, y - 0.07, z, 0.12, 0.21, 0.087)
  const span = [
    [0, 0],
    [0.19, 0.14],
    [0.48, 0.2],
    [0.79, 0.17],
    [1, 0],
    [1, -0.13],
  ]
  for (let j = 1; j < span.length; j++) {
    const p = ([u, v]) => [x, y + v, z + u * reach]
    f.link(black, 0.023, p(span[j - 1]), p(span[j]))
  }
  f.rod(black, x, y - 0.162, tip, 0.085, 0.112)
  f.rod(black, x, y - 0.207, tip, 0.204, 0.061)
  f.rod(black, x, y - 0.247, tip, 0.298, 0.025)
  f.part('bulb', 0xffdc8b, x, y - 0.267, tip, 0.158, 0.06, 0.158)
}
export function globe(f, x, y, z, scale = 0.23, ceiling = 3) {
  f.rod(0x524736, x, (ceiling + y) / 2, z, 0.014, ceiling - y)
  f.rod(brass, x, y + scale * 0.49, z, 0.087, 0.08)
  f.part('bulb', 0xffdaa1, x, y, z, scale, scale, scale)
}
export function blade(f, key, x, y, w, h, c, near = true, z = 0.75) {
  f.box(black, x, y + h * 0.5 + 0.16, z, 0.048, 0.048, w + 0.32)
  f.link(black, 0.034, [x, y + h * 0.5 + 0.43, 0.12], [x, y + h * 0.5 + 0.16, z])
  for (const k of [-1, 1]) f.rod(black, x, y + h * 0.5 + 0.092, z + k * w * 0.31, 0.018, 0.17)
  f.box(c, x, y, z, 0.083, h, w)
  if (near) for (const k of [-1, 1]) print(f, key, x + k * 0.047, y, z, w * 0.958, h * 0.956, -k * half)
}

// Keep opaque sides and back panels separate from the foreground glass. The
// inner setback leaves a real display volume under the map's 3.02 m lintel.
export function room(
  f,
  w,
  near,
  { color = 0x946d52, floor = 0x72533e, depth = 3.12, y = 0.17, glow = 0xb18562 } = {},
) {
  const h = 3.024 - y
  f.box(floor, 0, y - 0.079, -depth / 2, w, 0.157, depth + 0.045)
  f.box(0x443631, 0, 3, -depth * 0.5, w, 0.054, depth)
  f.box(0x363332, 0, y - 0.258, 0.016, w, 0.475, 0.13)
  for (const s of [-1, 1])
    f.box(color, s * (w / 2 - 0.036), y + h / 2, -depth / 2, 0.073, h + 0.08, depth + 0.036)
  f.box(color, 0, y + h / 2, -depth - 0.06, w, h + 0.08, 0.13)
  if (near) {
    const n = Math.max(1, Math.floor(w / 2.2))
    for (let j = 0; j < n; j++)
      f.part('bounce', glow, w * ((j + 0.5) / n - 0.5), y + h / 2, -depth + 0.02, w / n - 0.007, h - 0.018, 1)
    for (let j = 1; j < depth / 0.22; j++) f.box(0x423026, 0, y + 0.002, -j * 0.22, w - 0.1, 0.006, 0.009)
    f.box(0x473831, 0, y + 0.13, -depth + 0.063, w, 0.261, 0.093)
  }
  return depth
}
export function pane(
  f,
  x,
  w,
  bottom,
  top,
  c,
  near,
  { z = 0.055, n = 1, topBar, bar = 0.06, low, transom = false } = {},
) {
  const y = (bottom + top) / 2,
    h = top - bottom
  if (transom) f.box(0x212e30, x, y, z - 0.03, w, h, 0.038)
  if (near) f.part('pane', 0xffffff, x, y, z, w, h, 1)
  else f.pane(1, x, y, z, w, h)
  for (const level of [bottom, top]) f.box(c, x, level, z + 0.019, w + bar, bar * 1.25, 0.117)
  for (let j = 0; j <= n; j++) {
    const a = x + w * (j / n - 0.5)
    f.box(c, a, y, z + 0.013, bar, h, 0.13)
    if (near) f.box(0x928671, a + bar * 0.27, y, z + 0.082, 0.009, h, 0.011)
  }
  if (topBar) f.box(c, x, topBar, z + 0.018, w, bar, 0.098)
  if (low != null) f.box(c, x, (bottom + low) / 2, z - 0.031, w, bottom - low, 0.175)
}
export function door(
  f,
  x,
  w,
  c,
  near,
  z = 0.072,
  { base = 0.168, height = 2.36, double = false, kick = 0.24, handle = brass } = {},
) {
  const top = base + height
  pane(f, x, w, base, top, c, near, { z, n: double ? 2 : 1, bar: 0.094 })
  f.box(c, x, base + kick / 2, z + 0.018, w, kick, 0.106)
  f.box(silver, x, base + 0.019, z + 0.054, w, 0.036, 0.182)
  f.box(c, x, top - 0.053, z + 0.012, w, 0.116, 0.121)
  if (near)
    for (const k of double ? [-1, 1] : [1]) {
      const u = x + (double ? 0.115 : w * 0.36) * k
      f.rod(handle, u, base + 1.09, z + 0.146, 0.032, 0.43)
      for (const j of [-1, 1]) f.box(handle, u, base + 1.09 + j * 0.176, z + 0.099, 0.033, 0.034, 0.12)
      f.part('tire', silver, u, base + 0.73, z + 0.08, 0.058, 0.058, 0.045)
    }
  if (z < 0) {
    for (const s of [-1, 1])
      f.box(c, x + s * (w / 2 + 0.039), base + height / 2, z / 2, 0.1, height, -z + 0.13)
    f.box(0x686361, x, base - 0.032, z / 2, w, 0.083, -z + 0.13)
    f.box(black, x, top + 0.033, z / 2, w, 0.07, -z + 0.12)
  }
}
export function grid(f, x, y, z, w, h, columns, rows = 1, c = silver) {
  const step = w / columns,
    rise = h / rows
  for (let j = 0; j < columns; j++)
    for (let k = 0; k < rows; k++) {
      const u = x - w / 2 + step * j,
        v = y - h / 2 + rise * k
      for (const s of [0, 1]) f.link(c, 0.018, [u, v + s * rise, z], [u + step, v + (1 - s) * rise, z])
    }
}
export function sashes(f, x, y, w, h, n, c, near, sill = c, z = 0.102) {
  const k = w / n
  for (let i = 0; i < n; i++) {
    const u = x + (i - (n - 1) / 2) * k
    f.box(0x262828, u, y, z - 0.049, k + 0.04, h + 0.15, 0.131)
    f.pane([1, 7, 5][i % 3], u, y, z + 0.03, k - 0.102, h - 0.08)
    for (const s of [-1, 1]) {
      f.box(c, u + s * (k / 2 - 0.03), y, z + 0.049, 0.077, h + 0.086, 0.096)
      f.box(c, u, y + s * (h / 2), z + 0.048, k, 0.069, 0.116)
    }
    if (near) f.box(c, u, y + 0.12, z + 0.052, k, 0.046, 0.08)
  }
  f.box(sill, x, y - h / 2 - 0.094, z + 0.076, w + 0.21, 0.122, 0.236)
}
export function potted(f, x, y, z, h = 1, c = 0x84613a) {
  const p = h * 0.36
  f.rod(c, x, y + p * 0.49, z, p * 0.87, p)
  f.rod(c, x, y + p * 0.91, z, p, 0.078)
  f.rod(0x322c23, x, y + p, z, p * 0.82, 0.017)
  for (let j = 0; j < 11; j++) {
    const a = j * 2.4,
      dx = Math.cos(a),
      dz = Math.sin(a),
      r = h * (0.106 + j * 0.008),
      end = y + h * (0.89 + 0.09 * Math.sin(j * 1.8) - 0.028 * j)
    const q = [x + dx * r, end, z + dz * r]
    f.link(0x485734, 0.013, [x, y + p, z], q)
    f.part(
      'crown',
      [0x748244, 0x567443, 0x435438, 0x506631][j % 4],
      ...q,
      h * 0.123,
      h * 0.295,
      h * 0.089,
      a,
      0.23 + j * 0.068,
    )
  }
}
export function bottles(f, x, y, z, w, n, row = 0) {
  const palette = [0x873a34, 0xecddb7, 0x263f36, 0x9b7e43, 0xd4d8cf, 0x395b60, 0x413323]
  for (let j = 0; j < n; j++) {
    const u = x + ((j + 0.5) / n - 0.5) * w,
      h = 0.135 + 0.027 * ((j * 37 + row) % 5),
      d = Math.min(0.098, (w / n) * 0.76)
    const c = palette[(Math.floor(j / 3) + row * 3) % palette.length]
    f.rod(c, u, y + h / 2, z, d, h)
    f.rod(0x323132, u, y + h + 0.024, z, 0.043, 0.05)
    f.box(j % 4 ? cream : 0x9f4737, u, y + h * 0.53, z + d * 0.48, d * 0.78, h * 0.39, 0.01)
  }
}
export function chair(f, x, y, z, dir = 1, c = wood) {
  f.box(c, x, y + 0.462, z, 0.429, 0.071, 0.421)
  for (const i of [-1, 1]) {
    f.box(black, x + i * 0.181, y + 0.49, z + dir * 0.18, 0.034, 0.936, 0.032)
    f.box(black, x + i * 0.181, y + 0.228, z - dir * 0.18, 0.034, 0.424, 0.034)
  }
  for (let j = -2; j <= 2; j++) f.box(c, x + j * 0.068, y + 0.737, z + dir * 0.177, 0.025, 0.39, 0.027)
  f.box(c, x, y + 0.93, z + dir * 0.178, 0.423, 0.071, 0.047)
}
export function bistro(f, x, y, z, c = wood) {
  f.rod(black, x, y + 0.071, z, 0.43, 0.078)
  f.rod(black, x, y + 0.39, z, 0.061, 0.72)
  f.box(c, x, y + 0.763, z, 1.08, 0.073, 0.677)
  for (const j of [-1, 1]) {
    f.rod(cream, x + j * 0.248, y + 0.818, z, 0.205, 0.023)
    f.rod(0xc6b28a, x + j * 0.347, y + 0.875, z - 0.189, 0.084, 0.154)
    chair(f, x + 0.103 * j, y, z + 0.499 * j, j)
  }
}
