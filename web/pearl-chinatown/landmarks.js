import { gold, iron, half } from '../city/kit.js'
import { map, edges, along, rise, gateAngle, pillars, lions } from './district.js'

const red = 0xa43c26,
  teal = 0x286464,
  tile = 0xca6828,
  stone = 0xb9afa0
function roof(f, x, y, w, depth, clay) {
  // Curved eaves, stepped purlins, ridge caps and individual pan tiles.
  const count = Math.ceil(w / 0.164)
  f.box(iron, x, y - 0.065, 0, w * 0.96, 0.22, depth * 0.89)
  for (const s of [-1, 1]) {
    f.box(clay, x, y + 0.244, s * depth * 0.241, w * 0.94, 0.114, depth * 0.59, 0, s * 0.39)
    for (let k = 0; k <= count; k++) {
      const t = k / count - 0.5,
        up = Math.pow(Math.abs(t * 2), 7)
      const edge = [x + t * w, y + 0.054 + up * 0.346, s * depth * 0.512]
      f.link(clay, 0.152, [x + t * w * 0.91, y + 0.085 + depth * 0.204 + up * 0.167, 0], edge)
      f.part('crown', clay === tile ? 0xe4a047 : 0x6b6b65, ...edge, 0.157, 0.16, 0.16)
    }
    f.box(clay, x, y + 0.162 + depth * 0.2, 0, w * 0.93, 0.215, 0.28)
    f.link(
      clay,
      0.174,
      [x + s * w * 0.455, y + 0.2 + depth * 0.2, 0],
      [x + s * w * 0.518, y + 0.485 + depth * 0.2, 0],
    )
    for (let k = 0; k < 3; k++)
      f.part('crown', clay, x + s * (w * 0.408 - k * 0.237), y + 0.375 + depth * 0.2, 0, 0.24, 0.26, 0.21)
  }
}

function lion(f, t, direction) {
  const dark = 0x3d403e
  f.box(stone, t, 0.57, 2.71, 1.46, 1.14, 2.04)
  f.box(0x7f786d, t, 1.161, 2.71, 1.54, 0.16, 2.1)
  const mass = (x, y, z, w, h, d, c = dark) => f.part('crown', c, t + x, y, z, w, h, d)
  mass(0, 1.975, 2.48, 1.28, 1.74, 1.55)
  mass(0, 2.71, 3.056, 1.32, 1.24, 1.23)
  for (let k = 0; k < 12; k++) {
    const a = (Math.PI * k) / 6
    mass(0.568 * Math.cos(a), 2.77 + 0.54 * Math.sin(a), 3.213, 0.357, 0.374, 0.326)
  }
  for (const s of [-1, 1]) {
    mass(s * 0.364, 1.78, 3.154, 0.432, 1.078, 0.541)
    mass(s * 0.364, s === direction ? 1.765 : 1.383, 3.445, 0.417, 0.312, 0.406)
    mass(s * 0.228, 2.832, 3.584, 0.204, 0.157, 0.18, iron)
    mass(s * 0.284, 2.648, 3.59, 0.436, 0.258, 0.36, 0x525352)
  }
  mass(0, 2.654, 3.71, 0.352, 0.249, 0.23, 0x272a29)
  mass(0, 2.413, 3.463, 0.76, 0.215, 0.462)
  mass(0.364 * direction, 1.485, 3.46, 0.5, 0.493, 0.48, 0x52534f)
}
export function gateway(batch) {
  const f = batch.frame(...map.gate, gateAngle, rise(...map.gate) + 0.055)
  for (const t of pillars) {
    const h = Math.abs(t) < 5 ? 8.2 : 5.96
    f.box(stone, t, 0.898, 0, 0.831, 1.78, 2.23)
    f.box(0xaaa398, t, 0.239, 0, 0.945, 0.367, 2.51)
    f.rod(red, t, (h + 1.7) / 2, 0, 0.482, h - 1.7)
    for (const y of [1.78, h - 1.16, h - 0.21]) f.rod(gold, t, y, 0, 0.537, 0.135)
  }
  for (const t of lions) lion(f, t, t < 0 ? 1 : -1)
  function beam(x, y, w) {
    f.box(teal, x, y, 0, w, 0.561, 0.469)
    for (const s of [-1, 1]) {
      for (const dy of [-0.274, 0.274]) f.box(gold, x, y + dy, s * 0.251, w, 0.042, 0.051)
      for (let i = 0; i < w / 0.38; i++) {
        const u = x - w / 2 + i * 0.38 + 0.151
        f.part('crown', i % 3 === 0 ? gold : 0x6baba4, u, y, s * 0.258, 0.306, 0.34, 0.092)
      }
    }
  }
  beam(0, 6.115, 9.47)
  beam(0, 6.765, 9.42)
  for (const s of [-1, 1]) {
    beam(s * 5.7, 4.575, 2.52)
    f.box(red, s * 1.939, 8.192, 0, 0.22, 2.54, 0.512)
    for (let j = 0; j < 5; j++) f.box(teal, s * (1.25 + j * 0.137), 8.201, 0, 0.052, 2.132, 0.29)
  }
  f.box(0xeddabe, 0, 8.06, 0, 3.38, 1.91, 0.369)
  f.brand('gateway', 0, 8.06, 0.21, 3.23, 1.55)
  f.brand('back', 0, 8.06, -0.21, 3.23, 1.55, Math.PI)
  beam(0, 9.079, 4.2)
  for (const [x, y, w] of [
    [0, 10.37, 6.21],
    [-3.53, 8.58, 4.02],
    [3.53, 8.58, 4.02],
    [-6.16, 6.15, 3.53],
    [6.16, 6.15, 3.53],
  ]) {
    for (let k = 0; k < Math.round(w / 0.61); k++) {
      const u = x - w * 0.433 + (k * (w * 0.866)) / (Math.round(w / 0.61) - 1)
      for (let j = 0; j < 3; j++)
        f.box(
          j === 1 ? 0x884732 : teal,
          u,
          y - 0.754 + j * 0.225,
          0,
          0.235 + j * 0.16,
          0.2,
          0.481 + j * 0.419,
        )
    }
    roof(f, x, y, w, 2.4, tile)
  }
}

export function lantern(f, t, y, s) {
  f.part('bulb', 0xdb4b2f, t, y, s, 0.61, 0.459, 0.616)
  for (const dir of [-1, 1]) f.rod(gold, t, y + dir * 0.209, s, 0.19, 0.052)
  f.rod(0xd0942d, t, y - 0.329, s, 0.048, 0.236)
}
export function historicSign(batch) {
  const f = batch.frame(371.96, -12.34, 0.78, rise(372, -12.3) + 0.195)
  for (const t of [-0.58, 0.58]) {
    f.link(iron, 0.071, [t, 5.13, -0.23], [t, 12.37, -0.23])
    f.link(iron, 0.074, [t, 7.64, -5.22], [t, 12.22, -0.23])
    f.link(iron, 0.056, [t, 7.64, -5.22], [t, 9.96, -0.23])
  }
  f.box(iron, 0, 7.58, 0, 1.34, 7.41, 0.241)
  f.brand('hung', 0, 7.58, 0.14, 1.32, 7.28)
  f.brand('ribs', 0, 11.547, 0.15, 3.117, 0.681)
  f.brand('cocktails', 0, 3.949, 0.15, 1.99, 0.43)
  f.part('crown', teal, 0, 12.359, 0, 1.87, 1.27, 0.324)
  for (const s of [-1, 1]) f.link(gold, 0.153, [0, 12.41, 0.14], [s * 0.886, 13.018, 0.14])
}

export function garden(batch) {
  for (const { x, z, a, w, side } of edges(map.garden)) {
    const f = batch.frame(x, z, a, rise(x, z) + 0.195)
    const gate = (map.entrance[1] - z) / Math.sin(a)
    const pieces =
      side === 'W'
        ? [
            [-w / 2, gate - 5.1],
            [gate - 5.1, gate + 9.08, true],
            [gate + 9.08, w / 2],
          ]
        : [[-w / 2, w / 2]]
    for (const [from, to, fence] of pieces) {
      if (to <= from) continue
      const width = to - from,
        t = (to + from) / 2
      if (fence) {
        for (const y of [0.139, 1.64, 2.176]) f.box(iron, t, y, 0, width, 0.067, 0.062)
        for (let k = from; k < to; k += 0.166)
          if (Math.abs(k - gate) > 1.1) f.rod(iron, k, 1.11, 0, 0.032, 2.22)
        for (let i = 0; i < 36; i++) {
          const pt = (j) => [
            gate + 1.048 * Math.cos((Math.PI * j) / 18),
            1.155 + 1.047 * Math.sin((Math.PI * j) / 18),
            0.03,
          ]
          f.link(iron, 0.061, pt(i), pt(i + 1))
        }
        for (const s of [-1, 1]) f.rod(iron, gate + s * 1.132, 1.151, 0, 0.111, 2.29)
        f.rod(iron, gate, 1.09, 0, 0.051, 2.18)
      } else {
        const n = Math.ceil(width / 6)
        for (let k = 0; k < n; k++) {
          const c = from + ((k + 0.5) * width) / n,
            h = 2.61 + 0.31 * (k % 3)
          f.box(0xe8decb, c, h / 2 - 0.18, 0, width / n + 0.012, h + 0.36, 0.299)
          f.box(0x696867, c, 0.148, 0, width / n, 0.312, 0.371)
          f.box(0x4c5050, c, h, 0.02, width / n + 0.12, 0.179, 0.604)
          for (let j = 0; j < width / n / 0.2; j++)
            f.box(0x5a5e5c, from + (k * width) / n + j * 0.2, h + 0.048, 0.028, 0.137, 0.167, 0.613)
          f.box(0x5a5041, c, 1.56, 0.17, 1.39, 1.249, 0.06)
          for (let j = -3; j <= 3; j++) {
            f.box(0xb5aa93, c + j * 0.175, 1.56, 0.246, 0.046, 1.17, 0.069)
            f.box(0xc6bda4, c, 1.56 + j * 0.16, 0.241, 1.37, 0.052, 0.072)
          }
        }
      }
    }
  }
  const g = batch.frame(...map.gardenArch, half - 0.024, rise(...map.gardenArch) + 0.195)
  for (const t of [-3.1, -1.83, 1.83, 3.1]) {
    g.box(stone, t, 2.25, 0, 0.284, 4.5, 0.338)
    g.box(0x968c7d, t, 0.352, 0, 0.497, 0.709, 0.624)
    for (const k of [-1, 1]) g.link(stone, 0.144, [t, 3, 0], [t + k * 0.59, 3.74, 0])
  }
  for (const y of [3.57, 4.39]) g.box(stone, 0, y, 0, 7, 0.271, 0.349)
  g.box(stone, 0, 4.079, 0, 2.366, 1.071, 0.323)
  g.brand('garden', 0, 4.079, 0.184, 2.228, 0.918)
  const wall = batch.frame(465, -181.6, half - 0.025, rise(465, -181.6) + 0.15)
  wall.box(0xe1d8c5, 0, 1.727, 0, 14, 3.526, 0.34)
  roof(wall, 0, 3.699, 14.5, 1.2, 0x545552)
  for (const t of [-4.9, 4.9]) {
    wall.box(0x473a31, t, 1.79, 0.195, 1.78, 1.54, 0.113)
    for (let j = -4; j <= 4; j++) wall.box(0xe2d3b0, t + j * 0.172, 1.78, 0.264, 0.044, 1.4, 0.057)
    for (let j = -3; j <= 3; j++) wall.box(0xe2d3b0, t, 1.78 + j * 0.191, 0.264, 1.62, 0.044, 0.057)
  }
  for (const [x, z] of [
    [452, -174.8],
    [452, -188.7],
  ]) {
    const f = batch.frame(x, z, 0, rise(x, z) + 0.195)
    f.rod(0x8b3425, 0, 1.756, 0, 0.12, 3.5)
    f.box(0x6a4532, 0, 3.5, 0, 0.158, 0.118, 1.094)
    for (const s of [-1, 1]) lantern(f, 0, 3.164, s * 0.38)
  }
  for (const [x, z] of [
    [451.5, -178],
    [451, -186.6],
    [454, -177.7],
    [461, -181.8],
    [460, -186.8],
    [449, -192],
  ]) {
    const f = batch.frame(x, z, 0, rise(x, z) + 0.2)
    for (let j = 0; j < 6; j++) f.leaf(7, 0, 0.683, 0, 2.4, 1.4, j * 0.683, 0x527037)
  }
}

export function gardenRoof(batch, b) {
  const width = b.r - b.l,
    depth = b.b - b.t
  const f = batch.frame(b.x, b.z, -0.025, b.base)
  roof(f, 0, b.h, Math.min(18, width + 1), Math.min(6, depth + 1), 0x45494b)
  for (const e of b.sides) {
    const r = batch.frame(e.x, e.z, e.a, b.base)
    for (let i = 0.3; i < e.w; i += 0.82) {
      r.box(0x593b29, i - e.w / 2, b.h / 2, 0.089, 0.136, b.h, 0.193)
      r.box(0x49372c, i - e.w / 2, b.h * 0.62, 0.041, 0.73, b.h * 0.61, 0.05)
    }
  }
}
