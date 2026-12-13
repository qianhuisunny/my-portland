import * as T from 'three'
import { rise } from './grade.js'
import district from '../../world/city/district.json' with { type: 'json' }
import { iron, cream, glass, half } from './kit.js'

export const berths = [
  [450, -589.5, 2.16],
  [472, -557, -0.975],
  [429, -558, 2.18],
]

export function trackPath(line) {
  const lengths = [0]
  for (let i = 1; i < line.length; i++)
    lengths.push(lengths[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]))
  function at(s) {
    let l = 1,
      r = line.length - 1
    while (r > l) {
      const i = (l + r) >> 1
      if (lengths[i] < s) l = i + 1
      else r = i
    }
    const [x, z] = line[l - 1],
      [u, v] = line[l]
    const k = (s - lengths[l - 1]) / (lengths[l] - lengths[l - 1])
    return [x + (u - x) * k, z + (v - z) * k, Math.atan2(v - z, u - x)]
  }
  const distance = (x, z) => {
    let best = Infinity,
      d
    for (let i = 1; i < line.length; i++) {
      const [X, Z] = line[i - 1],
        [u, v] = line[i],
        len = lengths[i] - lengths[i - 1]
      const t = T.MathUtils.clamp(((x - X) * (u - X) + (z - Z) * (v - Z)) / (len * len), 0, 1)
      const r = Math.hypot(x - X - t * (u - X), z - Z - t * (v - Z))
      if (r < best) {
        best = r
        d = lengths[i - 1] + t * len
      }
    }
    return d
  }
  return { at, distance, length: lengths.at(-1) }
}
export const track = trackPath(district.track)
const central = track.distance(-12, -493)
const transit = track.distance(437, -602)
const stops = [0, central, transit, track.length]
const dwell = 14,
  accel = 10,
  speed = 11
// A repeating demonstration run, not a live timetable. Linear acceleration,
// cruise and braking within each interval. Start with a train at Central.
export function service(seconds) {
  const start = central / speed + accel
  const period = track.length / speed + 3 * accel + 2 * dwell
  let time = (seconds + start) % period
  for (let i = 1; i < stops.length; i++) {
    const length = stops[i] - stops[i - 1],
      duration = length / speed + accel
    if (time < duration) {
      const ramp = (t) => (speed * t * t) / (2 * accel)
      return (
        stops[i - 1] +
        (time < accel
          ? ramp(time)
          : time > duration - accel
            ? length - ramp(duration - time)
            : speed * (time - accel / 2))
      )
    }
    time -= duration
    if (time < dwell) return stops[i]
    time -= dwell
  }
  return 0
}

function carriage(lib, group, i) {
  const b = lib.batch(group),
    f = b.frame(0, 0, 0, 0)
  const blue = 0x174a83,
    grey = 0xd6d6d0,
    black = 0x142535
  f.box(iron, 0, 0.491, 0, 12.16, 0.48, 2.39)
  f.box(grey, 0, 1.961, 0, 12.44, 2.89, 2.55)
  f.box(blue, 0, 1.05, 0, 12.53, 1.02, 2.62)
  f.box(black, 0, 2.16, 0, 12.49, 1.23, 2.626)
  f.box(blue, 0, 3.24, 0, 12.46, 0.19, 2.59)
  f.box(0x828e99, 0, 3.58, 0, 8, 0.37, 2.03)
  if (i % 2 === 0) {
    f.link(iron, 0.093, [0, 3.74, 0], [1.41, 4.71, 0])
    f.link(iron, 0.09, [1.41, 4.71, 0], [-0.43, 5.68, 0])
    f.box(iron, -0.43, 5.68, 0, 0.12, 0.071, 1.88)
  }
  for (const s of [-1, 1]) {
    const a = s > 0 ? 0 : Math.PI
    for (let j = -2; j <= 2; j++) {
      const t = 2.37 * j
      if (Math.abs(j) === 1) {
        f.box(grey, t, 1.64, s * 1.322, 1.82, 2.49, 0.048)
        for (const n of [-1, 1]) {
          f.box(black, t + n * 0.41, 1.63, s * 1.359, 0.79, 2.24, 0.04)
          f.box(0x405361, t + n * 0.41, 1.92, s * 1.382, 0.658, 1.41, 0.026)
        }
      } else {
        f.pane(5, t, 2.17, s * 1.32, 2.09, 1.08, a, 0x9eb0b8)
        f.box(black, t, 2.18, s * 1.347, 0.09, 1.12, 0.065)
      }
    }
    f.sign('MAX    •    TriMet', 0, 1.06, s * 1.331, 2.92, 0.516, '#154679', '#ffffff', a)
    f.box(0xe2953a, 0, 1.54, s * 1.329, 12.4, 0.081, 0.04)
    for (const t of [-4.1, -3.2, 3.2, 4.1]) f.part('tire', iron, t, 0.441, s * 0.79, 0.759, 0.759, 0.31)
  }
  if (i === 0 || i === 3) {
    const end = i === 0 ? 1 : -1
    f.box(blue, 6.23 * end, 1.75, 0, 0.5, 2.63, 2.58)
    f.box(black, 6.52 * end, 2.22, 0, 0.17, 1.73, 2.45)
    f.box(glass, 6.62 * end, 2.13, 0, 0.061, 1.17, 2.15)
    f.sign('BLUE   •   GRESHAM', 6.63 * end, 2.97, 0, 2.21, 0.253, '#131b26', '#ffd263', -half * end)
    for (const z of [-0.91, 0.91]) f.box(end === 1 ? 0xffefbc : 0xe85741, 6.55 * end, 1.16, z, 0.124, 0.19, 0.4)
  }
  if (i < 3) f.box(iron, -6.32, 1.99, 0, 0.61, 2.6, 2.36)
  b.finish()
  // The sun atlas is cached while walking. Moving cars must not leave ghosts.
  for (const mesh of group.children) mesh.castShadow = false
}
export function railService(lib, root, obstacles) {
  const cars = Array.from({ length: 4 }, (_, i) => {
    const car = new T.Group()
    root.add(car)
    carriage(lib, car, i)
    return car
  })
  const lines = new T.Group(),
    batch = lib.batch(lines)
  root.add(lines)
  let prev
  for (let s = 0; s < track.length; s += 34) {
    const [x, z, a] = track.at(s),
      f = batch.frame(x, z, a)
    // Span the two main tracks. Keep the platform centre and shelter clear.
    const platform = Math.abs(s - central) < 49 || Math.abs(s - transit) < 60
    const offset = platform ? 7 : 3.18
    if (!platform) {
      f.rod(iron, 0, 3.49, offset, 0.162, 7)
      f.box(iron, 0, 6.38, -0.71, 0.093, 0.128, 8.03)
      f.link(iron, 0.062, [0, 5.37, offset], [0, 6.38, offset - 2])
      obstacles.post(x - Math.sin(a) * offset, z + Math.cos(a) * offset, 0.093)
    }
    if (prev) {
      for (const v of [0, -4.72]) {
        batch.beam(prev.point(0, 5.7, v), f.point(0, 5.7, v), 0.033, iron)
        batch.beam(prev.point(0, 6.41, v), f.point(0, 6.41, v), 0.021, iron)
        f.rod(iron, 0, 6.04, v, 0.029, 0.68)
      }
    }
    prev = f
  }
  batch.finish()
  let t = 0
  function move(pos, dt) {
    // Yield before entering an occupied crossing. Ignore cars on distant tiles.
    const [nx, nz, na] = track.at(service(t + dt) + 26.4)
    const dx = pos.x - nx,
      dz = pos.z - nz
    if (
      Math.abs(dx * Math.cos(na) + dz * Math.sin(na)) > 1.19 ||
      Math.abs(dz * Math.cos(na) - dx * Math.sin(na)) > 1.72
    )
      t += dt
    const d = service(t),
      [x, z] = track.at(d)
    const visible = Math.hypot(pos.x - x, pos.z - z) < 246
    for (let i = 0; i < 4; i++) {
      const car = cars[i]
      car.visible = visible
      if (!visible) continue
      const s = d + (1.5 - i) * 12.82
      const [x, z] = track.at(s),
        [l, b] = track.at(s - 5),
        [r, u] = track.at(s + 5)
      car.position.set(x, rise(x, z), z)
      car.rotation.set(0, -Math.atan2(u - b, r - l), Math.atan((rise(r, u) - rise(l, b)) / 10), 'YXZ')
    }
    return visible
  }
  move.contains = (x, z) =>
    cars.some((car) => {
      if (!car.visible || !car.position.lengthSq()) return false
      const a = -car.rotation.y,
        u = Math.cos(a),
        v = Math.sin(a)
      const X = x - car.position.x,
        Z = z - car.position.z
      return Math.abs(X * u + Z * v) < 6.87 && Math.abs(Z * u - X * v) < 1.66
    })
  return move
}

export function fountain(root) {
  const count = 896,
    points = new T.BufferGeometry()
  const pos = new T.BufferAttribute(new Float32Array(count * 3), 3)
  points.setAttribute('position', pos)
  const jets = new T.Points(
    points,
    new T.PointsMaterial({ color: 0xbadff4, size: 0.095, transparent: true, opacity: 0.81, depthWrite: false }),
  )
  jets.frustumCulled = false
  root.add(jets)
  let time = 0
  return (eye, dt) => {
    jets.visible = Math.hypot(eye.x - 114, eye.z - 250) < 72
    if (!jets.visible) return false
    time += dt
    for (let i = 0; i < count; i++) {
      const a = ((i % 14) * Math.PI) / 7,
        phase = (Math.floor(i / 14) / 64 + time * 0.97 + a * 0.088) % 1
      const r = 4.14 - 2.51 * phase + Math.sin(i * 3.9) * 0.041,
        x = 114 + r * Math.sin(a),
        z = 250 + r * Math.cos(a)
      const y = 0.12 + 4 * phase * (1 - phase) * (1.88 + 0.52 * Math.sin(a * 3 + time * 1.6))
      pos.setXYZ(i, x, rise(x, z) + y, z)
    }
    pos.needsUpdate = true
    return true
  }
}
