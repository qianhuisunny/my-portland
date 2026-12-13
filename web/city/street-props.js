import { iron, half, randomStream } from './kit.js'

const colors = [0x8e3529, 0xa49782, 0xe3dfd6, 0x2a3949, 0x525b5a, 0xc8c6bb, 0x304c5f, 0x355451]
export function car(f, i, near) {
  const c = colors[i % colors.length],
    suv = i % 3 === 0
  const h = suv ? 1.76 : 1.48
  f.box(0x24292e, 0, 0.297, 0, 4.07, 0.27, 1.79)
  f.part('auto', c, 0, 0.694, 0, 4.29, 0.747, 1.82)
  f.part(
    suv ? 'wagon' : 'coupe',
    0x33444b,
    suv ? -0.23 : -0.106,
    (h + 0.964) / 2,
    0,
    suv ? 3.39 : 3.01,
    h - 0.957,
    1.638,
  )
  f.box(c, suv ? -0.51 : -0.103, h - 0.023, 0, suv ? 2.22 : 1.39, 0.066, 1.542)
  for (const s of [-1, 1]) {
    f.box(iron, 2.095 * s, 0.487, 0, 0.076, 0.119, 1.583)
    f.box(0xd9ddd1, 2.145 * s, 0.616, 0, 0.051, 0.168, 0.363)
    for (const k of [-1, 1]) {
      f.box(k === 1 ? 0xffe1aa : 0xa3251d, 2.078 * k, 0.768, s * 0.636, 0.122, 0.148, 0.473)
      if (near) {
        f.part('tire', 0x1e2226, k * 1.354, 0.362, s * 0.833, 0.669, 0.669, 0.246)
        f.part('tire', 0x99a2a7, k * 1.354, 0.362, s * 0.963, 0.397, 0.397, 0.043)
        f.box(c, k * 0.92, 0.927, s * 0.916, 0.275, 0.046, 0.055)
      }
    }
    if (near) {
      f.box(c, -0.209, (h + 0.94) / 2, s * 0.823, 0.091, h - 0.93, 0.069)
      f.box(c, 0.86, 1.1, s * 0.961, 0.245, 0.151, 0.237)
      if (suv) f.box(iron, -0.48, h + 0.058, s * 0.631, 2.07, 0.081, 0.077)
    }
  }
}
export function tree(f, i, fir, near) {
  const random = randomStream(i * 381 + 145)
  random()
  random()
  const h = fir ? 11 + random() * 10 : 6.4 + random() * 5
  const w = fir ? h * (0.29 + random() * 0.16) : h * (0.52 + random() * 0.26)
  const shades = fir
    ? [0x335542, 0x285044, 0x436249, 0x355747]
    : [0xaf6b2e, 0x899345, 0xb69032, 0xc0662e, 0x92432a, 0x778444, 0xd9952d, 0x67824b, 0x858642]
  const c = shades[i % shades.length]
  f.rod(i % 8 === 0 ? 0x998c7b : 0x624835, 0, h * 0.355, 0, h * 0.03, h * 0.72)
  const n = fir ? i % 3 : 3 + (i % 4),
    leafH = fir ? h * 0.91 : h * 0.695
  const y = h - leafH / 2
  for (let j = 0; j < 3; j++) f.leaf(n, 0, y, 0, w, leafH, i + (j * Math.PI) / 3, c)
  if (near) {
    for (let j = 0; j < 11; j++) {
      const a = j * 2.4 + i,
        reach = w * (0.14 + random() * 0.19),
        x = Math.cos(a) * reach,
        z = Math.sin(a) * reach
      const Y = y + leafH * (random() - 0.5) * 0.49
      if (j % 2) f.link(0x675340, 0.094, [0, Math.min(Y - h * 0.181, h * 0.47), 0], [x, Y, z])
      for (let k = 0; k < 2; k++)
        f.leaf(
          n,
          x,
          Y,
          z,
          w * 0.54,
          leafH * 0.46,
          a + k * half,
          shades[(i + Number(j % 5 === 0)) % shades.length],
        )
    }
    if (fir || i % 4 === 0) {
      for (let j = 0; j < 5; j++) f.leaf(7, 0, 0.497, 0, 1.94, 0.92, j * 0.643, 0x627943)
    }
    if (!fir)
      for (let j = 0; j < 14; j++) {
        const a = random() * 6.28,
          r = random() * 2
        f.part('disc', c, Math.cos(a) * r, 0.021, Math.sin(a) * r, 0.137, 0.01, 0.084, a)
      }
  }
}
