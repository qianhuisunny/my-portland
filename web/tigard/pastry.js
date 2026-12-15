import { half } from '../city/kit.js'
const milk = 0xfff7e5,
  toast = 0xc5823e
const both = [-1, 1]

export function sweets(f, t, y, s, kind, count) {
  for (let i = 0; i < count; i++) {
    const u = t + (i - (count - 1) * 0.5) * 0.164
    if (kind === 'pretzel') {
      for (const k of both) {
        f.detail('loop', 0xb65e1d, u + 0.027 * k, y + 0.019, s, 0.085, 0.121, 0.104, -k * 0.64, half)
        f.link(0xe5963f, 0.019, [u - 0.012 * k, y + 0.043, s + 0.006], [u + 0.062 * k, y + 0.016, s + 0.039])
        f.rod(milk, u + 0.051 * k, y + 0.028, s, 0.008, 0.004)
      }
    } else if (kind === 'pastry') {
      f.rod(toast, u, y + 0.041, s, 0.129, 0.077)
      for (const d of [0.109, 0.064, 0.025]) f.detail('loop', milk, u, y + 0.082, s, d, d, 0.152, 0, half)
    } else if (kind === 'donut') {
      f.detail('loop', toast, u, y + 0.03, s, 0.113, 0.113, 0.197, 0, half)
      f.detail('loop', i % 2 ? 0xfddbbb : 0xa45172, u, y + 0.051, s, 0.103, 0.103, 0.094, 0, half)
    } else {
      f.detail('visor', i % 3 === 1 ? toast : 0xe0a85d, u, y + 0.036, s, 0.128, 0.069, 0.148)
      for (const j of both) f.box(0xf6d6ac, u + 0.023 * j, y + 0.065, s, 0.009, 0.008, 0.079, 0.38)
    }
  }
}
