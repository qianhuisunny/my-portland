// The measured attribute is trunk diameter at breast height in mm. Crown
// sizes in survey.json are estimates. Keep the same silhouette in both LODs.
import { half, randomStream } from '../city/kit.js'
import { tree } from '../city/props.js'
import { survey } from './district.js'

const broadleaf = [
  [0x6c813a, 0x9a9a48, 0xb8a243],
  [0x526d42, 0x779044, 0x97a64e],
  [0x698347, 0x87a551, 0x9caa4d],
  [0x64763f, 0x85944c, 0xb6a246],
  [0x924623, 0xb9702e, 0xd99037],
  [0x92944a, 0xb19c36, 0xd5aa39],
]
const conifer = [0x294a42, 0x385a42, 0x48674b]
const trunk = [0x726151, 0x655744, 0x796c5d, 0x544939]
export const girth = (row) => (row.length > 3 ? Math.max(0.048, row[3] / 1000) : 0.362)

function treeWell(f, d) {
  const w = Math.max(0.91, Math.min(1.28, d * 2.2 + 0.75))
  const hue = 0x50483f
  const soil = 0x403429
  f.box(soil, 0, 0.006, 0, w, 0.019, w * 1.16)
  for (const s of [-1, 1]) {
    f.box(hue, s * w * 0.49, 0.02, 0, 0.043, 0.028, w * 1.18)
    f.box(hue, 0, 0.02, s * w * 0.576, w, 0.029, 0.043)
  }
  if (d < 0.42) {
    const central = Math.min(w * 0.7, d + 0.31)
    for (let i = -6; i <= 6; i++) {
      const x = (i * w) / 14
      const z = Math.abs(x) > central * 0.5 ? 0 : Math.sqrt((central / 2) ** 2 - x ** 2)
      const l = w * 0.57 - z
      for (const s of [-1, 1]) f.box(0x484642, x, 0.016, s * (z + l / 2), w * 0.049, 0.026, l)
    }
  }
}

// The three Acer palmatum outside the carts have been pruned into low
// umbrellas. Their branch crotches and drooping outer shoots are visible
// from both sides of the guardrail.
function japaneseMaple(f, row, near, random) {
  const [, , , , h, w] = row,
    d = girth(row)
  const bark = 0x5b5240
  const palette = [0x44532f, 0x4e673a, 0x637f34, 0x869840, 0x718938]
  const fork = [0.013, 1.058, -0.047]
  f.link(bark, d * 1.13, [0, -0.06, 0], fork)
  for (let i = 0; i < 4; i++) f.leaf(4, 0, h * 0.716, 0, w * 0.887, h * 0.487, i * 0.786, palette[1])
  if (!near) return
  for (let j = 0; j < 7; j++) {
    const a = j * 2.399 + random() * 0.15
    const X = Math.cos(a),
      Z = Math.sin(a),
      y = h * (0.748 + random() * 0.146)
    const crotch = [X * 0.381, y * 0.56, Z * 0.416],
      tip = [X * w * 0.287, y, Z * w * 0.277]
    f.link(j % 2 ? bark : 0x4f493a, d * 0.48, fork, crotch)
    f.link(bark, d * 0.33, crotch, tip)
    f.link(bark, d * 0.13, tip, [X * w * 0.393, y * 0.874, Z * w * 0.406])
    for (const k of [-1, 1]) {
      const t = a + k * 0.228,
        u = Math.cos(t),
        v = Math.sin(t)
      const offset = w * (0.259 + random() * 0.129),
        width = w * (0.266 + random() * 0.155)
      const elevation = h * (0.614 + random() * 0.154)
      for (const b of [0, half])
        f.leaf(
          3 + (j % 4),
          u * offset,
          elevation,
          v * offset,
          width,
          h * (0.347 + random() * 0.17),
          b + t,
          palette[1 + (j % 4)],
        )
      for (let i = 0; i < 3; i++) {
        const px = u * w * 0.426 + (i - 1) * 0.192,
          pz = v * w * 0.416
        f.leaf(
          3 + (j % 4),
          px,
          elevation - 0.495 - i * 0.065,
          pz,
          width * 0.419,
          0.842,
          t + i * 1.711,
          palette[(j + i) % 4],
        )
      }
    }
  }
}

export function canopy(f, row, index, near) {
  const [, , fir, mm, h, w, species, cutout] = row
  if (mm === undefined) return tree(f, index, fir, near)
  const genus = survey.species[species].split(' ')[0]
  const random = randomStream((index + 1) * 381 + species * 471)
  if (
    survey.species[species] === 'Acer palmatum' &&
    row[0] > -49 &&
    row[0] < -47 &&
    row[1] > -386 &&
    row[1] < -365
  )
    return japaneseMaple(f, row, near, random)
  // Less amber under the leaves, warmer at the tips in the evening sun.
  const tint = fir
    ? conifer
    : broadleaf[genus === 'Ginkgo' ? 5 : genus === 'Acer' && index % 11 === 2 ? 4 : (species + index) % 4]
  const d = girth(row)
  const bark = genus === 'Betula' ? 0xb5afa2 : trunk[(index + species) % 4]
  // Along the two curbs lift the lower sprays to the crown base of a
  // street-pruned tree. All surveyed trunks stay in place.
  const avenue = Math.abs(row[0] + 42) < 10 || Math.abs(row[0] - 647) < 11
  const clear = Math.min(
    (fir ? 0.17 : 0.545) * h,
    fir ? 1.76 : (avenue ? 2.47 : 2.25) + Math.min(d * (avenue ? 4.45 : 2.46), 1.7),
  )
  const branch = clear + (h - clear) * 0.18
  const crown = h - clear
  const type = fir ? index % 3 : 3 + ((species + index) % 4)
  const lean = row[0] === -35.92 && row[1] === -136.27 ? 0.494 : 0.113 * Math.cos(index)
  const start = [0.087 * Math.sin(index), branch, lean]
  const fork = [start[0] * 0.78, branch * 0.54, lean * 0.574]
  f.link(bark, d, [0, -0.068, 0], fork)
  f.link(bark, d * 0.94, fork, start)
  f.link(bark, d * 0.58, start, [0.062, clear + crown * 0.7, lean * 1.19])
  const y = clear + crown * 0.51
  for (let j = 0; j < 3; j++) f.leaf(type, 0, y, 0, w * 0.94, crown, index + (j * Math.PI) / 3, tint[1])
  if (!near) return
  if (cutout) treeWell(f, d)
  if (d > 0.09) {
    f.rod(bark, 0, 0.21, 0, d * 1.13, 0.427)
    for (let j = 0; j < 5; j++) {
      const a = j * 2.4 + random() * 0.5,
        x = Math.cos(a),
        z = Math.sin(a)
      const r = d * (0.5 + random() * 0.27)
      f.link(bark, d * 0.34, [x * r, 0.012, z * r], [x * d * 0.31, 0.23 + random() * 0.24, z * d * 0.31])
    }
  }
  const clusters = Math.min(14, Math.ceil(w * 0.92) + 7)
  for (let j = 0; j < clusters; j++) {
    const t = (j + 0.72) / clusters
    const a = j * 2.4 + random() * 0.45
    const reach = w * (0.28 + random() * 0.12) * (fir ? 1 - t : Math.sin(t * 2.55 + 0.33))
    const x = Math.cos(a) * reach,
      z = Math.sin(a) * reach
    const tip = [x, clear + crown * (0.12 + t * 0.7), z + lean]
    const knee = [x * 0.44 + 0.04, clear + crown * (0.034 + t * 0.56), z * 0.47 - 0.04]
    const base = t < 0.55 ? start : [start[0], clear + crown * (0.012 + t * 0.32), lean]
    const limb = Math.min(0.153, d * 0.35) * (1 - t * 0.44)
    f.link(bark, limb, base, knee)
    f.link(bark, limb * 0.61, knee, tip)
    if (j % 2 === 1)
      f.link(bark, limb * 0.32, knee, [x * 0.7 + z * 0.24, tip[1] + crown * 0.11, z * 0.7 - x * 0.24])
    if (avenue && !fir && j % 2 === 0) {
      for (let k = 0; k < 3; k++) {
        const u = x + 0.151 * w * Math.sin(a + k),
          v = tip[2] + 0.138 * w * Math.cos(a + k)
        const alt = tip[1] + 0.067 * crown * k
        f.link(bark, limb * 0.225, tip, [u, alt + 0.092, v])
        f.leaf(type, u, alt, v, w * 0.236, h * 0.139, a + k * 2.141, tint[(j + k) % 3])
      }
    }
    const diameter = w * (0.34 + random() * 0.23)
    for (let k = 0; k < 2; k++) {
      const cl = Math.min(2, Math.floor(0.53 + t * 1.62 + random() * 0.41) + (k === 1 && j % 4 === 0 ? 1 : 0))
      f.leaf(type, x, tip[1], tip[2], diameter, crown * (0.283 + random() * 0.154), a + k * half, tint[cl])
    }
  }
  if (!fir)
    for (let j = 0; j < 12; j++) {
      const a = random() * 6.28,
        r = random() * Math.min(2, w / 2)
      f.part(
        'disc',
        j % 3 ? 0x966032 : 0xbc8b3f,
        Math.cos(a) * r,
        0.019,
        Math.sin(a) * r,
        0.073 + random() * 0.052,
        0.007,
        0.048,
        a,
      )
    }
}
