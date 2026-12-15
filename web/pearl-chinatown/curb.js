import { half, iron, randomStream } from '../city/kit.js'
import { car } from '../city/props.js'

// Additional ground-level cues for the close views. Keep the far blocks on
// the city car and tree meshes. No separate photo textures are requested.
export function portlandCar(f, i, near) {
  car(f, i, near)
  if (!near) return
  const suv = i % 3 === 0
  // Lift the edge of the glass off the bodywork. The sill and A/C pillars
  // follow the two different roof profiles used by the city kit.
  const roof = suv ? 1.76 : 1.48
  const glass = 0x576d74
  const front = suv ? 1.351 : 1.318,
    top = suv ? 0.55 : 0.554
  const back = suv ? -1.848 : -1.524,
    rear = suv ? -1.707 : -1.042
  for (const s of [-1, 1]) {
    const z = 0.827 * s
    f.link(0x252d32, 0.063, [front, 0.994, z], [top, roof - 0.016, z])
    f.link(0x9da09c, 0.032, [front, 0.981, z], [top, roof - 0.002, z])
    f.link(0x222a2d, 0.062, [back, 1.011, z], [rear, roof - 0.087, z])
    f.link(glass, 0.033, [top, roof - 0.019, z], [rear + 0.21, roof - 0.019, z])
    f.link(glass, 0.034, [back + 0.035, 1.034, z], [front - 0.065, 1.034, z])
    f.box(0x2d383e, -0.201, (roof + 1.01) * 0.5, 0.858 * s, 0.093, roof - 1.05, 0.026)
    f.box(0x535451, -0.198, 0.727, s * 0.918, 0.012, 0.527, 0.019)
    f.box(0x202529, 0.861, 1.098, s * 0.962, 0.269, 0.071, 0.245)
    f.box(0x515c65, 0.734, 1.129, s * 0.961, 0.018, 0.091, 0.187)
    f.box(0x181d20, -0.035, 0.319, s * 0.914, 2.09, 0.073, 0.059)
    f.box(0x353632, -0.031, 0.412, s * 0.917, 1.871, 0.019, 0.016)
    f.box(0x36393a, -2.098, 0.504, s * 0.468, 0.069, 0.17, 0.56)
    f.box(iron, -2.139, 0.737, s * 0.63, 0.042, 0.204, 0.489)
    f.part('lit', 0xb82324, -2.172, 0.752, s * 0.63, 0.038, 0.104, 0.45)
    f.part('lit', 0xff7933, 2.124, 0.776, s * 0.836, 0.041, 0.105, 0.066)
    if (suv) {
      f.box(0x2d353c, -1.213, 1.348, z, 0.058, 0.652, 0.024)
      f.link(0x677174, 0.033, [-1.713, 1.524, z], [0.633, 1.524, z])
    }
  }
  // Reflected sky bands follow the front slope. Leave the lower glass darker.
  const dx = top - front,
    dy = roof - 1.023,
    tilt = Math.atan2(dx, dy)
  for (const [u, h, c] of [
    [0.77, 0.23, 0x536970],
    [0.93, 0.068, 0x75878b],
    [0.11, 0.041, 0x242c31],
  ]) {
    f.box(c, front + u * dx + 0.056, 1.004 + u * dy, 0, 1.53, h * Math.hypot(dx, dy), 0.022, -half, tilt)
  }
  f.box(iron, -2.046, 0.894, 0, 0.061, 0.045, 1.43)
  if (suv && i % 2 === 0) {
    f.part('auto', 0x333b3f, -0.23, 1.988, 0, 1.91, 0.289, 0.846)
    f.box(iron, -0.265, 1.921, 0, 1.824, 0.039, 0.872)
  }

  for (const j of [-1, 1]) {
    f.box(0xdddacc, j * 2.164, 0.597, 0, 0.024, 0.143, 0.314)
    f.box(0x3b5b57, j * 2.178, 0.615, 0, 0.009, 0.058, 0.21)
  }
  f.box(iron, 2.112, 0.663, 0, 0.074, 0.286, 0.94)
  for (let k = -2; k <= 2; k++) f.box(0x65696a, 2.151, 0.671 + k * 0.049, 0, 0.015, 0.014, 0.815)
  for (const s of [-1, 1]) {
    f.box(0x272b2f, 0.08, 0.961, 0.91 * s, 3.01, 0.038, 0.021)
    f.link(iron, 0.048, [0.577, 1.128, 0.849 * s], [0.79, 1.127, 0.952 * s])
    for (const j of [-1, 1]) {
      f.part('tire', 0x505759, j * 1.354, 0.362, s * 0.993, 0.304, 0.304, 0.024)
      for (let k = 0; k < 5; k++) {
        const a = k * Math.PI * 0.4
        f.link(
          0xc0c2bd,
          0.033,
          [j * 1.354, 0.362, s * 1.01],
          [j * 1.354 + 0.16 * Math.cos(a), 0.362 + 0.16 * Math.sin(a), s * 1.01],
        )
      }
      f.part('tire', 0xb9bdb8, j * 1.354, 0.362, s * 1.008, 0.106, 0.106, 0.024)
      f.box(0xb9c3c0, j * 0.601 - 0.257, 0.906, s * 0.913, 0.15, 0.039, 0.025)
    }
    f.part('lit', 0xffedc4, 2.143, 0.778, s * 0.682, 0.017, 0.045, 0.354)
    f.part('lit', 0xc93121, -2.145, 0.789, s * 0.671, 0.014, 0.047, 0.31)
    if (suv && i % 2 === 0) f.box(0x31363a, s * 0.596, 1.848, 0, 0.074, 0.045, 1.527)
  }
}

export function payStation(f) {
  const green = 0x19483f
  f.box(green, 0, 0.71, 0, 0.344, 1.413, 0.318)
  f.box(0x212e30, 0, 1.427, 0, 0.401, 0.082, 0.338)
  f.rod(iron, 0.353, 1.37, 0, 0.047, 2.726)
  for (const s of [-1, 1]) {
    f.box(0x182a2f, 0, 1.094, s * 0.162, 0.287, 0.516, 0.015)
    f.box(0x6a9a91, 0, 1.241, s * 0.178, 0.209, 0.111, 0.019)
    f.box(0xdaddd5, 0, 1.068, s * 0.183, 0.161, 0.024, 0.012)
    f.brand('meter', 0.353, 2.507, s * 0.032, 0.346, 0.471, s < 0 ? Math.PI : 0)
    f.brand('meter', 0, 1.152, s * 0.186, 0.112, 0.159, s < 0 ? Math.PI : 0)
  }
}

// Keep low growth clear of windows. Mature limbs spread over the curb and
// young street trees next to the new patio have a much smaller crown.
export function sidewalkTree(f, index, diameter, near, side, patio) {
  const rand = randomStream(271 + index * 281)
  const d = diameter
  const mature = d > 0.14,
    shade = mature
      ? [0x5c853e, 0x789741, 0x758d45, 0x8b993e, 0x597e44]
      : [0x96ac4f, 0xa8ab49, 0xb5a740, 0x749441]
  const tint = (n) => shade[n % shade.length]
  // The small new plantings along the former slip lane sit below the
  // two restaurant and arcade signs when viewed from the bookshop.
  const young = patio && !mature
  const size = mature ? Math.min(5.5, 2.56 + d * 6.4) : young ? 0.792 : 1.269
  const h = young ? 1.966 + rand() * 0.138 : (mature ? 2.998 : 2.11) + rand() * 0.35
  const top = h + size * 1.29
  const bark = index % 3 ? 0x524336 : 0x6a5749
  const trunk = [0.094 * side, h, 0.078 * side]
  f.link(bark, d, [0, -0.035, 0], trunk)
  f.link(0x645142, d * 0.69, trunk, [0.1, top, side * 0.37])
  if (near) {
    f.box(0x544a3b, 0, 0.012, -side * 0.158, 1.649, 0.039, 0.913)
    f.rod(0x4c4034, 0, 0.136, 0, d * 1.22, 0.266)
    if (mature) {
      for (let k = -8; k <= 8; k++) {
        if (Math.abs(k) < 3) continue
        f.box(0x5b5550, k * 0.088, 0.041, -side * 0.157, 0.062, 0.014, 0.868)
      }
      for (let n = 0; n < 5; n++) {
        const a = n * 1.256 + index
        f.link(bark, d * 0.31, [0, 0.611, 0], [d * 0.737 * Math.cos(a), 0.035, d * 0.69 * Math.sin(a)])
      }
    }
  }
  const n = mature ? (near ? 9 : 4) : near ? 6 : 3
  for (let j = 0; j < n; j++) {
    const a = j * 2.399 + index
    const span = (0.52 + 0.279 * rand()) * size
    const x = Math.cos(a) * span,
      z = side * (size * 0.23 + Math.sin(a) * span * 0.865)
    const y = h + size * (0.38 + rand() * 0.432)
    const fork = [x * 0.358, y * 0.5 + h * 0.516, z * 0.412]
    if (near) {
      f.link(bark, d * 0.371, trunk, fork)
      f.link(0x60513e, d * 0.235, fork, [x, y, z])
      f.link(0x625746, d * 0.13, fork, [x * 0.69, y + (young ? 0.291 : 0.52), z * 0.641])
    }
    const spread = size * (mature ? (near ? 0.878 : 1.36) : 0.615)
    for (const b of [0, half]) f.leaf(3 + (j % 4), x, y, z, spread, spread * 0.959, b + a, tint(j + index))
    if (near && mature)
      f.leaf(
        3 + ((j + 1) % 4),
        x * 1.134,
        y - size * 0.129,
        z * 1.114,
        size * 0.543,
        size * 0.583,
        a - 0.62,
        tint(j + 3),
      )
  }
  if (!mature) {
    f.leaf(5, 0, top - size * 0.16, side * 0.189, size * 0.767, size * 0.748, index, tint(index))
    return
  }
  for (let k = 0; k < 3; k++)
    f.leaf(
      3 + k,
      0,
      top - size * 0.153,
      side * 0.642,
      1.36 * size,
      1.33 * size,
      index + k * 1.047,
      tint(k + index),
    )
}
