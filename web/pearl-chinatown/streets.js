import { iron, cream, wood, half } from '../city/kit.js'
import { payStation, portlandCar, sidewalkTree } from './curb.js'
import { bikeStation } from './bicycles.js'
import { car, tree } from '../city/props.js'
import { map, rise, shelters, along } from './district.js'
import { signalAt, signalStructure } from './signals.js'
import { lantern } from './landmarks.js'

const chinatown = (x, z) => x > 254 && z < 68 && z > -247 && x < 511

function pole(f, red, near) {
  const c = red ? 0x89392c : iron
  f.rod(c, 0, 2.58, 0, 0.127, 5.15)
  f.rod(c, 0, 0.312, 0, 0.31, 0.624)
  for (const y of [0.209, 0.59, 3.86, 4.326]) f.rod(c, 0, y, 0, 0.218, 0.118)
  for (const s of [-1, 1]) {
    f.link(c, 0.074, [0, 4.08, 0], [s * 0.477, 4.47, 0])
    f.rod(c, s * 0.477, 4.63, 0, 0.104, 0.338)
    f.part('bulb', 0xffe6ad, s * 0.477, 4.941, 0, 0.39, 0.546, 0.39)
    f.rod(c, s * 0.477, 5.212, 0, 0.315, 0.055)
  }
  if (!near) return
  if (red) {
    f.link(c, 0.044, [0.047, 4.04, 0], [0.849, 3.805, 0])
    lantern(f, 0.846, 3.529, 0)
  } else {
    f.box(iron, 0, 3.814, 0, 1.28, 0.067, 0.067)
    for (const s of [-1, 1]) {
      f.link(iron, 0.022, [s * 0.555, 3.8, 0], [s * 0.555, 3.258, 0])
      f.part('crown', 0x46623e, s * 0.555, 3.221, 0, 0.624, 0.435, 0.663)
      f.part('crown', 0x995040, s * 0.555, 3.323, 0.104, 0.46, 0.272, 0.471)
    }
  }
}

function fixture(f, kind, near, red) {
  if (kind === 'meter') return payStation(f)
  if (kind === 'twin') return pole(f, false, false)
  if (kind === 'lamp') return pole(f, red, near)
  if (kind === 'bench') {
    for (let j = -2; j < 3; j++) f.box(wood, 0, 0.483, j * 0.101, 1.54, 0.066, 0.089)
    for (const s of [-1, 1]) f.box(iron, s * 0.588, 0.222, 0, 0.077, 0.45, 0.492)
    for (let i = 0; i < 3; i++) f.box(wood, 0, 0.662 + i * 0.122, -0.24, 1.54, 0.11, 0.069)
  } else if (kind === 'hydrant') {
    f.rod(0xa2452b, 0, 0.397, 0, 0.266, 0.794)
    f.rod(0xdba55a, 0, 0.78, 0, 0.336, 0.115)
    f.box(iron, 0, 0.558, 0, 0.476, 0.146, 0.177)
  } else {
    f.rod(iron, 0, 0.532, 0, 0.499, 1.06)
    f.rod(0x626761, 0, 0.774, 0, 0.555, 0.051)
  }
}

function corner(f, red, near, one, two, signals) {
  const c = red ? 0x853b33 : iron
  f.rod(c, 0, 2.616, 0, 0.151, 5.22)
  f.rod(c, 0, 0.415, 0, 0.249, 0.826)
  if (!near) return
  const label = red ? '#36282c' : '#16543f'
  for (const [name, b, y] of [
    [one, 0, 3.67],
    [two, half, 3.27],
  ]) {
    const w = Math.min(2.3, 0.56 + name.length * 0.079)
    f.box(label, 0, y, 0, w, 0.315, 0.041, b)
    for (const s of [-1, 1])
      f.sign(
        name,
        -Math.sin(b) * s * 0.045,
        y,
        Math.cos(b) * s * 0.045,
        w,
        0.28,
        label,
        '#fffef0',
        b + (s < 0 ? Math.PI : 0),
      )
  }
  if (signals) return
  f.box(c, 1.74, 5.119, 0, 3.718, 0.099, 0.088)
  f.box(0x3b3938, 3.429, 4.45, 0, 0.399, 1.269, 0.381)
  for (let i = 0; i < 3; i++)
    f.part('bulb', [0xd65331, 0x5d4c31, 0x3a493e][i], 3.429, 4.85 - i * 0.384, 0.207, 0.236, 0.25, 0.132)
}

function shelter(f, w, name) {
  const tram = /1[01]th/.test(name)
  for (const t of [-w * 0.45, w * 0.45]) f.rod(iron, t, 1.503, 0, 0.121, 3.02)
  f.box(iron, 0, 2.989, 0, w, 0.119, 1.73)
  f.box(0x97abae, 0, 3.07, 0, w + 0.141, 0.078, 1.93)
  f.box(wood, 0, 0.497, 0, w * 0.53, 0.134, 0.459)
  f.box(iron, 0, 0.235, 0, w * 0.43, 0.47, 0.32)
  f.box(tram ? 0x476261 : 0x264569, 0, 2.691, 0, w, 0.522, 0.189)
  const text = (tram ? 'STREETCAR' : 'MAX') + '   ' + name
  for (const s of [-1, 1])
    f.sign(
      text,
      0,
      2.7,
      s * 0.106,
      Math.min(w - 0.13, 4.512),
      0.401,
      tram ? '#355955' : '#174067',
      '#fff8ec',
      s < 0 ? Math.PI : 0,
    )
  f.box(0xdad8cc, -w * 0.433, 1.653, 0, 0.662, 1.077, 0.194)
  for (let j = 0; j < 6; j++) f.box(0x4d646c, -w * 0.433, 1.95 - j * 0.119, 0.106, 0.529, 0.044, 0.021)
}

export function streets(index, terrain) {
  const add = (x, z, a, fn) =>
    index(x, z, (batch, near) => fn(batch.frame(x, z, a, rise(x, z) + terrain.height(x, z)), near))
  index(...map.bikeBays.share.slice(0, 2), bikeStation)
  map.trees.forEach(([x, z, fir, diameter, angle], i) =>
    add(x, z, angle ?? i, (f, near) => {
      if (diameter) {
        const side = angle > 1 ? (x < -210 ? 1 : -1) : z < 12 ? 1 : -1
        return sidewalkTree(f, i, diameter, near, side, z > 96)
      }
      tree(f, i, fir, near)
      if (near && terrain.height(x, z) > 0.1) {
        f.box(0x463b30, 0, 0.005, 0, 1.155, 0.028, 1.155, -i - 0.026)
        for (let j = 0; j < 4; j++) f.leaf(7, 0, 0.188, 0, 1.188, 0.412, j * 0.9, 0x65783e)
      }
    }),
  )
  map.cars.forEach(([x, z, a], i) => {
    const model = x > -250 && x < -147 && z > 0 && z < 121 ? portlandCar : car
    add(x, z, a, (f, near) => model(f, i, near))
  })
  for (const [x, z, k, a] of map.fixtures) add(x, z, a, (f, near) => fixture(f, k, near, chinatown(x, z)))
  for (const [x, z, a, one, two] of map.corners) {
    const signals = signalAt(x, z)
    add(x, z, a, (f, near) => corner(f, chinatown(x, z), near, one, two, signals))
    if (signals) index(x, z, (batch) => signalStructure(batch, x, z, rise(x, z) + terrain.height(x, z)))
  }
  for (const { x, z, a, w, name } of shelters) add(x, z, a, (f) => shelter(f, w, name))
  for (const [, , p] of map.rail)
    for (let j = 1; j < p.length; j++) {
      const [x, z] = p[j - 1],
        [u, v] = p[j],
        n = Math.ceil(Math.hypot(x - u, z - v) / 24)
      const a = Math.atan2(v - z, u - x)
      for (let k = 0; k < n; k++) {
        const X = x + ((u - x) * k) / n,
          Z = z + ((v - z) * k) / n
        const U = x + ((u - x) * (k + 1)) / n,
          V = z + ((v - z) * (k + 1)) / n
        index(X, Z, (batch) => {
          const y = rise(X, Z) + 5.77,
            h = rise(U, V) + 5.77
          batch.beam([X, y, Z], [U, h, V], 0.033, iron)
          batch.beam([X, y + 0.3, Z], [U, h + 0.3, V], 0.023, iron)
          if (n > 1 || j % 3 === 0) {
            const [l, t] = along(X, Z, a, 0, -8),
              [r, b] = along(X, Z, a, 0, 8)
            batch.beam([l, y + 0.57, t], [r, y + 0.57, b], 0.021, iron)
            batch.beam([X, y, Z], [X, y + 0.57, Z], 0.035, iron)
          }
        })
      }
    }
  for (const z of [-29, -55, -113]) {
    const x = 444 + z * 0.024
    index(x, z, (batch) => {
      const f = batch.frame(x, z, -0.026, rise(x, z))
      for (let i = -8; i <= 8; i++) {
        const y = 5.57 + 0.013 * i * i
        f.link(iron, 0.032, [i, y, 0], [i + 1, 5.57 + 0.013 * (i + 1) ** 2, 0])
        if (i % 3 === 0) lantern(f, i, y - 0.237, 0)
        else f.part('bulb', 0xffe9aa, i, y - 0.117, 0, 0.111, 0.157, 0.111)
      }
    })
  }
}
