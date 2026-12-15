import { half, iron } from '../city/kit.js'
import { along, map, rise } from './district.js'
import { ROAD } from '../terrain.js'

// Positive t is the direction of travel. The front basket faces the sidewalk
// and the rear wheel faces the parked lane. All dimensions are in metres.
const rubber = 0x202329,
  hub = 0xb8c1be,
  orange = 0xf35826
export function bicycle(f, near, paint = 0xdadbd9, shared = true) {
  function wheel(x) {
    const pos = (a) => [x + 0.338 * Math.cos(a), 0.361 + 0.338 * Math.sin(a), 0]
    const n = near ? 16 : 9
    for (let j = 0; j < n; j++) {
      const a = (Math.PI * 2 * j) / n
      f.link(rubber, 0.05, pos(a), pos(a + (2 * Math.PI) / n))
      if (near && j % 2 === 0) f.link(0x7e878b, 0.009, pos(a), [x, 0.361, 0])
    }
    if (near) f.part('tire', 0x464b4b, x, 0.36, 0, 0.134, 0.134, 0.131)
  }
  wheel(-0.55)
  wheel(0.55)
  const crank = [-0.08, 0.308, 0],
    stem = [0.346, 0.905, 0],
    saddle = [-0.246, 0.897, 0]
  for (const s of [-1, 1]) {
    const back = [-0.55, 0.36, s * 0.061]
    f.link(paint, 0.036, back, crank)
    f.link(paint, 0.032, back, [-0.199, 0.711, 0])
    f.link(rubber, 0.047, [0.55, 0.36, 0.067 * s], [0.402, 0.724, 0.046 * s])
    if (near) {
      f.link(rubber, 0.031, [0.336, 1.064, 0], [0.218, 1.071, s * 0.308])
      f.link(rubber, 0.039, [0.262, 1.075, s * 0.205], [0.21, 1.068, s * 0.333])
      f.box(0xe2b55a, 0.242, 1.072, s * 0.324, 0.038, 0.032, 0.022)
      f.link(0x7a7571, 0.027, [-0.08, 0.308, 0.085 * s], [-0.08, 0.308 + 0.145 * s, 0.112 * s])
      f.box(iron, -0.08, 0.308 + 0.145 * s, 0.148 * s, 0.092, 0.022, 0.108)
    }
  }
  // PBOT's Cosmo has a pale step-through frame, an orange wheel
  // shield, a low solid basket and a screen between the grips.
  f.link(paint, 0.062, crank, saddle)
  f.link(paint, shared ? 0.117 : 0.056, crank, [0.401, shared ? 0.802 : 0.806, 0])
  f.link(paint, shared ? 0.084 : 0.067, [0.405, 0.642, 0], stem)
  f.link(iron, 0.046, stem, [0.325, 1.066, 0])
  f.box(rubber, -0.227, 0.919, 0, 0.244, 0.055, 0.157)
  if (!near) f.box(rubber, 0.28, 1.06, 0, 0.059, 0.042, 0.6)
  if (!shared) {
    f.link(paint, 0.041, [-0.228, 0.822, 0], [0.379, 0.803, 0])
    return
  }
  f.link(paint, 0.081, [0.55, 0.361, 0], [0.394, 0.806, 0])
  f.link(hub, 0.044, [-0.216, 0.762, 0], [-0.252, 0.909, 0])
  f.link(paint, 0.117, crank, [-0.552, 0.365, 0])
  f.part('tire', paint, -0.08, 0.309, 0, 0.2, 0.184, 0.148)
  f.link(hub, 0.044, [-0.169, 0.661, 0], [-0.55, 0.361, 0])
  for (const s of [-1, 1]) {
    f.brand(s > 0 ? 'ride' : 'rideBack', -0.483, 0.565, s * 0.068, 0.607, 0.298, s > 0 ? 0 : Math.PI)
    if (near)
      f.brand(s > 0 ? 'frameRight' : 'frameLeft', 0.158, 0.555, s * 0.06, 0.394, 0.394, s > 0 ? 0 : Math.PI)
  }
  f.link(hub, 0.064, [-0.79, 0.635, 0], [-0.618, 0.718, 0])
  f.box(0xb0291a, -0.784, 0.635, 0, 0.041, 0.044, 0.081)
  f.box(0x50565a, 0.569, 0.84, 0, 0.331, 0.101, 0.386)
  f.box(0x404446, 0.569, 0.905, 0, 0.342, 0.037, 0.411)
  f.box(0x414446, 0.569, 0.929, 0, 0.292, 0.024, 0.352)
  f.box(0xf8efca, 0.451, 0.735, 0, 0.107, 0.038, 0.082)
  if (!near) return
  f.box(hub, 0.307, 1.063, 0, 0.127, 0.082, 0.101)
  f.box(0x26363c, 0.307, 1.107, 0, 0.119, 0.018, 0.085)
  f.box(0xe7dbc1, 0.307, 1.117, 0, 0.067, 0.006, 0.012)
}

function dock(f, near) {
  f.box(0x93341d, 0, 0.033, 0, 0.225, 0.05, 0.38)
  f.box(orange, 0, 0.291, 0, 0.169, 0.509, 0.142)
  f.link(orange, 0.151, [0, 0.478, 0], [0, 0.601, -0.068])
  f.part('tire', orange, 0, 0.632, -0.061, 0.196, 0.212, 0.076)
  if (near) {
    f.part('tire', 0x4a392d, 0, 0.646, -0.061, 0.076, 0.076, 0.095)
    f.box(0xffcab2, 0, 0.364, 0.074, 0.096, 0.043, 0.005)
  }
}

export function staple(f, c = 0x1a456e) {
  for (const s of [-1, 1]) {
    f.rod(c, s * 0.362, 0.374, 0, 0.051, 0.75)
    f.rod(0x848383, s * 0.362, 0.026, 0, 0.113, 0.057)
    f.link(c, 0.051, [s * 0.362, 0.74, 0], [s * 0.328, 0.801, 0])
    f.link(c, 0.051, [s * 0.328, 0.801, 0], [s * 0.264, 0.823, 0])
    f.rod(0xcbd8dd, s * 0.362, 0.472, 0, 0.054, 0.036)
  }
  f.link(c, 0.051, [-0.268, 0.823, 0], [0.268, 0.823, 0])
}

export function bikeStation(batch, near) {
  const {
    share: [x, z, a, w, d, count],
    corral,
    racks,
  } = map.bikeBays
  const at = (x, z, a) => batch.frame(x, z, a, rise(x, z) + ROAD)
  const station = (t, s, angle = a) => at(...along(x, z, a, t, s), angle)
  const post = (f) => {
    f.rod(0x5d5959, 0, 0.026, 0, 0.211, 0.051)
    f.rod(0xf1ede0, 0, 0.392, 0, 0.071, 0.779)
    for (const y of [0.556, 0.704]) f.rod(0xb5bdbd, 0, y, 0, 0.074, 0.064)
  }
  const interval = (w - 1.24) / count
  // The occupancy is a scene choice. Leave occasional free docks and a
  // continuous clear aisle on the sidewalk, independent of live rentals.
  for (let i = 0; i < count; i++) {
    const offset = -w / 2 + 1.136 + (i + 0.5) * interval
    const f = station(offset, 0.344)
    f.box(0x636365, 0, 0.019, 0, interval, 0.042, 0.481)
    dock(f, near)
    if ([0, 2, 3, 6, 8, 9, 11, 14, 16].includes(i)) bicycle(station(offset - 0.19, -0.022, a - half), near)
  }
  for (const i of [-1, -0.42, 0.2, 1]) post(station(i * (w / 2 - 0.081), d * 0.46))
  const sign = station(-w / 2 + 0.49, -0.02)
  sign.box(0x484540, 0, 0.393, 0, 0.158, 0.763, 0.502)
  sign.box(orange, 0, 1.395, 0, 0.193, 1.478, 0.825)
  for (const s of [-1, 1]) {
    sign.brand('bikeMarker', s * 0.101, 1.388, 0, 0.816, 1.46, -s * half)
    sign.rod(0x8b8980, 0, 0.038, s * 0.285, 0.24, 0.084)
  }
  for (const [i, [u, v]] of racks.entries()) {
    staple(at(u, v, corral[2] + half))
    if ([0, 1, 5, 9].includes(i))
      bicycle(
        at(u + 0.18, v + 0.106, corral[2] + half * (i % 2 ? 1 : -1)),
        near,
        [0x80392c, 0x368273, 0x60636a, 0xc0ab74][i % 4],
        false,
      )
  }
  for (const i of [-1, 1]) {
    const f = at(...along(...corral.slice(0, 3), i * (corral[3] * 0.5 - 0.34)), corral[2])
    f.box(0x444442, 0, 0.058, 0, 0.16, 0.115, 1.83)
    for (const s of [-1, 1]) f.box(0xc1a355, 0, 0.119, 0.62 * s, 0.16, 0.012, 0.213)
  }
}
