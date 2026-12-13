import { cream, gold, half, iron } from '../city/kit.js'

// Broadway-facing blade and lighted projecting canopy of the Schnitz.
function marquee(f, near) {
  const burgundy = 0x92372c,
    green = 0x245449
  f.box(green, 0, 12.4, 1.31, 0.76, 15.3, 2.64)
  f.box(burgundy, 0, 12.1, 2.68, 0.72, 15, 0.09)
  for (const s of [-1, 1]) {
    for (const z of [0.12, 2.55]) {
      f.box(gold, 0.39 * s, 12.4, z, 0.12, 15.22, 0.1)
      if (near)
        for (let i = 0; i < 56; i++)
          f.part('bulb', 0xffc255, 0.463 * s, 5 + i * 0.267, z, 0.106, 0.106, 0.106)
    }
    for (const [j, c] of [...'PORTLAND'].entries()) {
      const y = 18.8 - j * 1.84
      f.box(burgundy, 0.4 * s, y, 1.34, 0.14, 1.76, 2.13)
      f.sign(c, 0.49 * s, y, 1.34, 2, 1.68, '#922e22', '#ffe092', -s * half)
    }
    f.box(green, s * 5.85, 4, 2.1, 0.2, 1.55, 4.2)
    f.sign('SCHNITZ', s * 5.97, 4, 2.1, 3.9, 0.85, '#245449', '#ffd988', -s * half)
  }
  f.box(green, 0, 4, 2.1, 11.68, 1.49, 4.2)
  f.sign('ARLENE SCHNITZER CONCERT HALL', 0, 4.06, 4.23, 11.25, 0.93, '#f6ddae', '#3a302b')
  for (const y of [3.25, 4.75]) f.box(gold, 0, y, 4.24, 11.96, 0.105, 0.16)
  if (near)
    for (let i = -18; i <= 18; i++) {
      f.part('bulb', 0xffd07a, 0.306 * i, 3.29, 4.33, 0.116, 0.116, 0.116)
      for (const z of [0.8, 2.1, 3.4]) f.part('lit', 0xffe4a1, 0.306 * i, 3.23, z, 0.087, 0.04, 0.088)
    }
}

// The terraces descend east towards SW 3rd, above a shallow stepped basin.
export function arts(index, { rect }) {
  index(-324.6, -1095, (frame, near) => marquee(frame(-324.6, -1095, 0.363 - half), near))
  const x = -169,
    z = -639,
    a = 0.363 - half
  rect(x, z, a, 29, 22, 1.2)
  index(x, z, (frame, near) => {
    const f = frame(x, z, a)
    f.box(0x948876, 0, -0.34, 0, 29, 1.35, 22)
    f.box(0x497a79, 0, 0.346, 0, 28.5, 0.05, 21.3)
    for (let i = -3; i <= 3; i++) {
      const t = i * 3.92
      const h = 3.3 + Math.cos(i * 5.4) * 1.3
      for (let j = 0; j < 3; j++) {
        const s = -7.6 + j * 4.1 + 1.5 * Math.cos(i * 3.2 + j),
          y = 0.48 + h * (1 - j * 0.35)
        f.box(0x9c8f78, t, (y - 0.85) / 2, s, 3.91, y + 0.85, 5.4)
        f.box(0x517979, t, y + 0.02, s, 3.66, 0.044, 5.4)
        f.box(0x98bfc0, t, y - 0.62, s + 2.71, 3.64, 1.32, 0.092)
        if (near)
          for (let k = -7; k <= 7; k++) {
            const dx = t + k * 0.234
            f.box(
              k % 2 ? 0xdaebe5 : 0xaecaca,
              dx,
              y - 0.56,
              s + 2.79,
              0.153,
              1.12 + 0.38 * Math.cos(i + k),
              0.13,
            )
            f.part('crown', 0xc9ded5, dx, y - 1.15, s + 3, 0.56, 0.31, 0.83)
          }
      }
    }
  })
  index(-124, -621, (frame) => {
    const f = frame(-124, -621, 0.363 + half)
    f.box(iron, 0, 4.4, 0, 17, 1.4, 1.2)
    f.sign('KELLER AUDITORIUM', 0, 4.4, 0.61, 15.5, 1.06, '#252f32', '#faf0d4')
    f.box(cream, 0, 3.66, 0, 17, 0.14, 1.28)
  })
}
