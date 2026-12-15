import { half, randomStream } from '../city/kit.js'
import { shelving, depth, halfEntry } from '../../shops/washington-square-sephora/floor.js'

const paper = 0xf5f1ed,
  ink = 0x161619,
  steel = 0xb9b6ad
function glass(f, entry, end, height, count) {
  for (const side of [-1, 1]) {
    const panel = (end - entry) / count
    for (let i = 0; i < count; i++) {
      const t = side * (entry + panel * (i + 0.5))
      for (const a of [0, Math.PI]) f.part('pane', paper, t, height / 2, 0, panel - 0.014, height - 0.03, 1, a)
      f.box(steel, t - (panel * side) / 2, height / 2, 0, 0.021, height, 0.063)
    }
    f.box(ink, (side * (entry + end)) / 2, 0.047, 0, end - entry, 0.071, 0.082)
    f.rod(steel, side * (entry + 0.09), 1.08, 0.058, 0.033, 1.12)
    for (const h of [0.54, 1.62]) f.box(steel, side * (entry + 0.09), h, 0.019, 0.034, 0.034, 0.13)
  }
}
const tint = [
  0xea8f83, 0xf4c0b8, 0x8ebbbb, 0xf4967c, 0xf1eada, 0x9ba5eb, 0xd4b776, 0x559fd8, 0xf0abab, 0xe9d3cb,
]
function mini(f, t, y, s, r, col, tube, detail) {
  const h = 0.074 + r() * 0.092
  if (tube) {
    f.rod(col, t, y + h / 2, s, 0.074, h)
    f.rod(detail ? paper : ink, t, y + h + 0.015, s, 0.071, 0.029)
    if (detail) {
      f.rod(0xf8d8bc, t, y + h * 0.45, s, 0.075, h * 0.465)
      f.print('box-' + (col % 16), t, y + h * 0.466, s + 0.038, 0.044, h * 0.438)
      f.part('lit', 0xe3c8b2, t - 0.022, y + h * 0.5, s + 0.029, 0.002, h * 0.77, 0.003)
    }
  } else {
    f.box(col, t, y + h / 2, s, 0.089, h, 0.083)
    if (detail) {
      f.print('box-' + (col % 16), t, y + h * 0.511, s + 0.0421, 0.069, Math.min(h * 0.812, 0.091), 0, 0.79)
      f.box(0xfff2cd, t, y + h - 0.009, s + 0.0418, 0.082, 0.003, 0.002)
    }
  }
}

function gondola(f, t, s, w, r, fragrance, front) {
  for (const side of [-1, 1]) {
    for (let row = 0; row < 4; row++) {
      const color = [0xe8c6af, 0xd38977, 0xa84943, 0x5d3631, ink, 0xc2a697]
      const y = 0.43 + 0.238 * row
      const n = front ? 14 : 9
      for (let i = 0; i < n; i++) {
        const u = t + w * 0.88 * ((i + 0.5) / n - 0.5)
        const v = s + side * 0.362
        const paint = fragrance
          ? tint[(row + Math.floor(i / 3)) % tint.length]
          : color[(Math.floor(i / 3) + row) % 6]
        const h = (fragrance ? 0.14 : 0.094) + r() * 0.048
        if (fragrance || row === 2) {
          f.box(paint, u, y + h * 0.45, v, 0.109, h * 0.91, 0.108)
          f.box(ink, u, y + h, v, 0.059, 0.05, 0.065)
        } else {
          f.rod(paint, u, y + h / 2, v, 0.073, h)
          if (front) f.rod(ink, u, y + h, v, 0.074, 0.043)
        }
      }
      f.box(ink, t, y - 0.009, s + 0.497 * side, w, 0.036, 0.018)
      if (front) {
        for (let j = -2; j <= 2; j++)
          f.box(paper, t + j * w * 0.156, y - 0.011, s + side * 0.509, 0.132, 0.018, 0.005)
      }
    }
    const ang = side > 0 ? 0 : Math.PI
    const name = Math.round(Math.abs(t) + Math.abs(s)) % 16
    f.print('test-' + name, t, 1.43, s + side * (front ? 0.587 : 0.484), Math.min(w * 0.624, 1.12), 0.178, ang)
    if (front && s > -5) f.print('gift', t, 1.763, s + side * 0.036, 1.612, 0.445, ang, 1.109)
  }
}

export function beautyDisplay(f, near) {
  glass(f, halfEntry, 6.59, 3.786, 2)
  f.brand('SEPHORA', 0, 4.319, 0.206, 5.73, 0.745, 0, near ? 0.072 : 0)
  // A second set of windows faces the parking lot. The glazing is offset
  // relative to the internal threshold by the existing exterior wall returns.
  for (let i = 0; i < 5; i++) {
    const t = -3.56 + (i + 0.5) * 2.19
    for (const a of [0, Math.PI]) f.part('pane', paper, t, 1.67, -depth, 2.14, 3.04, 1, a)
  }
  if (!near) return
  const r = randomStream(65241)
  for (const k of [-1, 1]) {
    f.brand('CLIENT SERVICES', 0, 2.536, -9.4 + k * 0.592, 2.26, 0.224, k === 1 ? 0 : Math.PI)
    f.brand('SEPHORA flame', k * 7.224, 2.15, -2.68, 0.94, 2.06, k * half, 0.023)
    f.veneer('cream', paper, k * 7.237, 2.14, -2.68, 3.9, 3.15, k * half)
    for (let i = 0; i < 10; i++) {
      const s = -5.95 - i * 2.41
      for (let row = 0; row < 5; row++) {
        const y = 0.439 + row * 0.306
        for (let j = 0; j < 9; j++) {
          const c = row < 2 ? 0xb86a53 : tint[(row + i + Math.floor(j / 3)) % 10]
          const h = 0.13 + 0.092 * r()
          const t = 6.924 * k,
            v = s + (j - 4) * 0.222
          f.box(c, t, y + h / 2, v, 0.135, h, 0.163)
          if (row % 2 === 0) f.rod(ink, t, y + h + 0.023, v, 0.081, 0.048)
        }
      }
      f.print('test-' + ((i + (k === 1 ? 3 : 0)) % 16), k * 6.766, 1.999, s, 1.137, 0.163, k * half)
      if (i % 3 === 1) {
        const label = ['cream', 'rose', 'blue', 'bottle'][Math.floor(i / 3)]
        f.print(label, k * 7.36, 2.859, s, 1.048, 1.444, k * half, 0.9)
      }
    }
  }
  // Visible vents and several adjustable spots supplement the five GLB rails.
  for (const k of [-1, 1]) {
    for (const y of [2.7, 10, 16.8, 25]) {
      for (let j = -5; j <= 5; j++) f.box(0x524f4a, 4.4 * k, 3.781, -y + j * 0.042, 0.383, 0.018, 0.014)
    }
    for (let j = 0; j < 11; j++) {
      const y = -2.12 - j * 2.482
      f.rod(0xe3e2dc, k * 3.3, 3.56, y, 0.039, 0.249)
      f.detail('round', paper, k * 3.3, 3.453, y, 0.128, 0.194, 0.128, k * half, k * 0.508)
      f.part('bulb', 0xfff8ea, k * 3.345, 3.356, y, 0.106, 0.054, 0.106, k * half, k * 0.508)
    }
    // Striped back window casing. It stops well above the door opening.
    for (let j = 0; j < 5; j++)
      f.box(j % 2 ? ink : paper, k * 2.64 + 2, 3.221 + 0.114 * j, -depth + 0.144, 5.24, 0.111, 0.101)
  }
  for (const [x, y, w, , kind] of shelving) {
    if (kind === 'minis') {
      const black = 0x17171b
      f.box(0x1a191d, x, 1.368, -y + 0.386, 2.716, 0.031, 0.067)
      f.brand('MINIS & MORE', x, 1.494, -y + 0.386, 2.293, 0.308, 0, 0.023)
      // Foam board dividers, clear front lips, a thin chrome shelf and
      // instrumented packaging faces give a readable close view at eye level.
      f.veneer('nickel', 0x474443, x, 1.205, -y + 0.56, 3.87, 0.017)
      f.veneer('nickel', 0x414143, x, 1.344, -y + 0.562, 3.87, 0.011)
      for (let j = 0; j < 4; j++) {
        const edge = 0.539 - j * 0.082
        f.part('pane', paper, 0, 0.74 + j * 0.122, -y + edge, 3.84, 0.089, 1)
        f.box(0xd8d4d2, 0, 0.768 + j * 0.122, -y + edge, 3.84, 0.006, 0.007)
      }
      for (let i = -3; i <= 3; i++) {
        f.print('test-' + ((8 + i) % 16), i * 0.546, 0.56, -y + 0.563, 0.441, 0.074)
        f.box(black, i * 0.546, 0.55, -y + 0.56, 0.45, 0.094, 0.003)
      }
      f.brand('MOISTURIZERS & MASKS', x - 0.96, 1.274, -y + 0.565, 1.43, 0.092)
      f.brand('TREATMENTS & TONERS', x + 0.96, 1.274, -y + 0.565, 1.4, 0.092)
      for (const d of [-1, 1]) {
        for (let i = -4; i <= 4; i++) {
          f.box(0xe7e2de, x + i * 0.46, 0.946, -y + d * 0.28, 0.009, 0.592, 0.465)
          f.box(0xb6a89c, x + i * 0.46, 0.957, -y + d * 0.512, 0.012, 0.522, 0.01)
        }
        for (let i = 0; i < 32; i++) {
          const t = (i - 15.5) * 0.115
          for (let j = 0; j < 4; j++) {
            const shade = i < 9 ? 2 : i < 15 ? 7 : i < 24 ? 8 : 0
            mini(
              f,
              t,
              0.69 + j * 0.122,
              -y + d * (0.451 - j * 0.083),
              r,
              tint[j === 0 ? shade + 1 : shade === 2 ? 2 : shade === 8 && i % 4 === 0 ? 1 : shade],
              i < 10 || i > 26,
              d === 1,
            )
          }
        }
      }
    } else if (kind === 'service') {
      for (const k of [-1, 1]) {
        f.box(steel, k * 1.305, 2.76, -y, 0.021, 0.859, 1.195)
        f.print('bottle', k * 2.201, 1.497, -y + 0.271, 0.492, 0.748, 0, 0.83)
        f.box(paper, k * 2.201, 1.484, -y + 0.244, 0.509, 0.801, 0.042)
        for (let j = 0; j < 4; j++) {
          const t = k * (0.231 + j * 0.206)
          f.box(j % 2 ? paper : 0xfce5d2, t, 1.193, -y + 0.61, 0.18, 0.135, 0.149)
          f.print('box-' + (j + 4), t, 1.184, -y + 0.687, 0.174, 0.132)
        }
      }
      f.box(paper, 0, 1.487, -y + 0.132, 0.558, 0.681, 0.041)
      f.print('gift', 0, 1.587, -y + 0.16, 0.511, 0.371)
      f.print('test-5', 0, 1.306, -y + 0.16, 0.508, 0.104)
      for (const x of [-1.836, -0.59, 0.59, 1.836]) f.print('screen-6', x, 1.367, -y - 0.087, 0.422, 0.278)
      for (const j of [-1, 0, 1]) {
        f.box(0xf9e9de, j * 0.691, 2.327, -y, 0.671, 0.026, 0.899)
        f.part('lit', 0xffe9da, j * 0.691, 2.311, -y, 0.66, 0.006, 0.885)
      }
      for (let i = -4; i <= 4; i++) {
        const t = i * 0.467,
          s = -y + 0.548
        f.box(paper, t, 1.269, s, 0.293, 0.203, 0.194)
        if (i % 3 === 0) {
          f.box(paper, t, 1.369, s, 0.35, 0.134, 0.48)
          for (let m = 0; m < 3; m++)
            for (let j = 0; j < 4; j++)
              f.part('tire', ink, t + (j - 1.5) * 0.085, 1.224 + 0.127 * m, s + 0.074, 0.05, 0.05, 0.012)
        } else for (let j = -1; j <= 1; j++) mini(f, t + j * 0.09, 1.375, s, r, tint[(i + 4) % 9], true, true)
      }
    } else gondola(f, x, -y, w, r, kind === 'fragrance', y < 13)
  }
}
