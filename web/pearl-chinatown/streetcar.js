import * as T from 'three'
import { cycle } from './flow.js'
import { contacts, flush } from './dynamic.js'
import { ROAD } from '../terrain.js'
import { measure } from '../city/guide.js'
import { half, iron, glass } from '../city/kit.js'
import { map, rise, shelters } from './district.js'

// A short visual service on each one-way OSM alignment. No timetable or live data.
function service(points, north) {
  const { lengths, metres } = measure(points)
  function project(z) {
    const i = points.findIndex((p) => (north ? p[1] < z : p[1] > z))
    const dz = points[i][1] - points[i - 1][1]
    return lengths[i - 1] + ((z - points[i - 1][1]) / dz) * (lengths[i] - lengths[i - 1])
  }
  const stops = shelters
    .filter((s) => s.name.startsWith(north ? 'NW 10th' : 'NW 11th'))
    .map((s) => project(s.z))
    .sort((a, b) => a - b)
  let d = project(north ? 148 : -213),
    hold = 0,
    v = 6.2
  const car = { north, stops }
  function locate(s) {
    const i = lengths.findIndex((n) => n >= s)
    const [x, z] = points[i - 1],
      [u, w] = points[i],
      l = lengths[i] - lengths[i - 1]
    const dx = (u - x) / l,
      dz = (w - z) / l
    return { x: x + dx * (s - lengths[i - 1]), z: z + dz * (s - lengths[i - 1]), dx, dz }
  }
  function hit(p, x, z, margin = 0) {
    const t = (x - p.x) * p.dx + (z - p.z) * p.dz
    const r = (z - p.z) * p.dx - (x - p.x) * p.dz
    return t >= -10.62 && t <= 10.62 + margin && Math.abs(r) < 1.59
  }
  Object.assign(car, locate(d))
  car.contains = (x, z) => hit(car, x, z)
  // A jump or switching from whitebox may put a pedestrian on the track.
  car.restart = () => {
    d = 11
    v = 6.2
    hold = 0
    Object.assign(car, locate(d))
  }
  // The boarding stop is also the holding point for the Couch crossing.
  // A long car needs the remaining phase to clear both sets of tracks.
  const gates = [project(north ? 111.5 : 70.9), project(north ? 28.2 : -5.545)]
  car.step = (dt, x, z, clock, motors = []) => {
    if (hold > 0) {
      hold -= dt
      return false
    }
    const next = stops.find((s) => s > d + 0.001) ?? Infinity
    let room = next - d
    if (clock !== undefined) {
      const phase = clock % cycle
      for (const gate of gates) {
        const gap = gate - d
        if (gap < -0.001 || gap > 22) continue
        const centre = locate(gate)
        const busy = motors.some(
          (c) => Math.abs(c.x - centre.x) < 4.5 && Math.abs(c.z - (centre.z + centre.dz * 18)) < 7.1,
        )
        if (phase > 12 || busy) room = Math.min(room, Math.max(0, gap))
      }
    }
    const speed = Math.min(6.2, Math.sqrt(2 * 1.24 * room), v + 1.04 * dt)
    const move = Math.min(room, dt * speed)
    const target = d + move > metres - 11 ? 11 : d + move
    const pose = locate(target)
    // Brake short of the pedestrian. Do not reserve the gap, so they can finish crossing.
    if (hit(pose, x, z, 1.1)) {
      v = 0
      return false
    }
    d = target
    v = speed
    if (next - d < 0.001) {
      hold = 7
      v = 0
    }
    Object.assign(car, pose)
    return move > 0
  }
  return car
}

export function services() {
  return map.rail.filter(([, type]) => type === 'tram').map(([, , p]) => service(p, p[0][1] > p.at(-1)[1]))
}

// Keep the view across the street through both window rows. The car
// carries these unanimated riders with it in the same geometry batches.
function saloon(f, t, s, j, north) {
  const x = t + j * 1.242,
    frame = 0x182a33
  const seed = (north ? 1 : 2) + (s > 0 ? 21 : 0) + (t > 0 ? 6 : t < 0 ? 12 : 0) + (j + 2)
  const pane = (width, y, h, z) => f.part('pane', 0xc2d6da, x, y, s * z, width, h, 0.019, s < 0 ? Math.PI : 0)
  pane(1.169, 1.952, 1.281, 1.248)
  f.box(frame, x - 0.585, 1.95, s * 1.188, 0.079, 1.335, 0.097)
  f.box(frame, x, 2.375, s * 1.241, 1.212, 0.033, 0.04)
  f.box(0x607278, x, 2.548, s * 1.236, 1.186, 0.075, 0.031)
  f.box(0x677581, x, 1.329, s * 1.227, 1.172, 0.038, 0.035)
  f.box(0x324a57, x, 1.031, s * 0.908, 1.17, 0.66, 0.211)
  f.box(0x4b697e, x, 1.303, s * 0.922, 1.143, 0.234, 0.154)
  f.rod(0xc89740, x - 0.547, 1.94, s * 0.777, 0.033, 1.39)
  f.box(0xdbcdae, x, 2.448, s * 0.766, 1.226, 0.034, 0.045)
  if (seed % 3 === 0) return
  const standing = seed % 5 === 1
  const at = x + (seed % 2 ? -0.181 : 0.139)
  const face = standing ? 1.99 : 1.57
  const side = s * (standing ? 0.456 : 0.794)
  const clothing = [0x786166, 0x22405b, 0x536469, 0x79503a, 0x86523c, 0x355e54][seed % 6]
  const skin = [0xb2795a, 0xd8a483, 0x915e46, 0x946a59][seed % 4]
  const hair = seed % 7 === 0 ? 0x908882 : 0x2a2121
  f.part('rod', clothing, at, face - 0.473, side, 0.425, 0.574, 0.35)
  f.part('crown', clothing, at, face - 0.252, side, 0.544, 0.254, 0.393)
  f.rod(skin, at, face - 0.139, side, 0.135, 0.112)
  f.part('bulb', skin, at, face, side - s * 0.043, 0.236, 0.287, 0.232)
  f.part('crown', hair, at, face + 0.061, side, 0.299, 0.259, 0.268)
  if (standing) {
    f.link(clothing, 0.134, [at - 0.2, face - 0.244, side], [at - 0.31, face - 0.302, side + s * 0.168])
    f.link(clothing, 0.109, [at - 0.31, face - 0.302, side + s * 0.168], [x - 0.546, face - 0.121, s * 0.76])
    f.part('crown', skin, x - 0.543, face - 0.105, s * 0.778, 0.128, 0.143, 0.111)
  }
}

function vehicle(lib, north) {
  const group = new T.Group(),
    batch = lib.batch(group),
    f = batch.frame(0, 0, 0, 0)
  const trim = north ? 0xe5ae2b : 0x75538c,
    silver = 0xcdd1ca,
    dark = 0x1c3038
  const destination = north ? 'NS   NW 23RD' : 'NS   S WATERFRONT'
  for (const t of [-6.91, 0, 6.91]) {
    f.box(silver, t, 0.786, 0, 6.39, 1.006, 2.37)
    f.box(silver, t, 2.842, 0, 6.39, 0.456, 2.37)
    for (const k of [-1, 1]) {
      f.box(dark, t + k * 3.141, 1.944, 0, 0.117, 1.353, 2.424)
      f.part('lit', 0xece1c9, t, 2.595, k * 0.535, 6.137, 0.027, 0.117)
    }
    f.box(trim, t, 3.138, 0, 6.42, 0.185, 2.41)
    f.box(iron, t, 3.39, 0, 4.78, 0.329, 1.63)
    for (const s of [-1, 1]) {
      f.box(trim, t, 0.758, s * 1.192, 6.4, 0.86, 0.057)
      f.box(iron, t, 0.346, s * 1.177, 6.423, 0.156, 0.102)
      f.box(silver, t, 1.147, s * 1.229, 6.411, 0.048, 0.019)
      f.box(dark, t, 1.257, s * 1.191, 6.41, 0.145, 0.091)
      f.box(dark, t, 2.701, s * 1.191, 6.41, 0.315, 0.091)
      for (const k of [-1, 1]) f.box(dark, t + k * 3.105, 1.931, s * 1.193, 0.197, 1.383, 0.082)
      for (let j = -2; j <= 2; j++) {
        const door = t === 0 ? Math.abs(j) === 2 : j === -2 * Math.sign(t)
        const x = t + j * 1.242
        if (door) {
          f.box(silver, x, 1.541, s * 1.235, 1.236, 2.36, 0.044)
          f.box(dark, x, 1.55, s * 1.262, 0.038, 2.321, 0.038)
          f.part('tire', iron, x + 0.441, 1.251, s * 1.293, 0.105, 0.105, 0.025)
          f.part('tire', 0xe9d15c, x + 0.441, 1.251, s * 1.308, 0.081, 0.081, 0.015)
          f.box(0xe3c477, x, 0.377, s * 1.253, 1.201, 0.044, 0.038)
          for (const k of [-1, 1]) f.box(glass, x + k * 0.283, 1.652, s * 1.266, 0.48, 1.961, 0.036)
        } else {
          saloon(f, t, s, j, north)
        }
      }
      if (!t) f.sign(destination, 0, 0.78, s * 1.236, 2.71, 0.333, '#273941', '#ffce6b', s < 0 ? Math.PI : 0)
    }
  }
  for (const s of [-1, 1]) {
    for (let i = -2; i <= 2; i++)
      f.box(i % 2 === 0 ? iron : 0x626269, 3.456 * s + i * 0.104, 1.784, 0, 0.099, 2.78, 2.29)
    for (const j of [-1, 1]) {
      for (const k of [-1, 1]) f.part('tire', iron, s * 6.8 + j * 0.86, 0.347, k * 0.72, 0.671, 0.671, 0.153)
      f.part('lit', s > 0 ? 0xfff2bf : 0xfa6841, s * 10.227, 0.83, j * 0.875, 0.092, 0.185, 0.341)
    }
    f.box(iron, s * 10.121, 0.313, 0, 0.147, 0.185, 2.15)
    f.box(iron, s * 10.227, 0.59, 0, 0.087, 0.331, 0.855)
    f.box(silver, s * 10.269, 0.555, 0, 0.056, 0.078, 0.502)
    f.box(silver, s * 10.171, 1.21, 0, 0.117, 0.073, 2.32)
    f.box(trim, s * 10.125, 0.832, 0, 0.168, 0.932, 2.342)
    f.box(dark, s * 10.136, 2.14, 0, 0.101, 1.67, 2.34)
    f.box(glass, s * 10.209, 1.971, 0, 0.073, 1.13, 2.174)
    for (const j of [-1, 1]) {
      f.box(0x63818b, s * 10.248, 2.38, j * 0.529, 0.017, 0.238, 1.039)
      f.link(iron, 0.031, [s * 10.258, 1.439, j * 0.229], [s * 10.258, 1.816, j * 0.802])
      f.box(iron, s * 10.142, 1.9, j * 1.117, 0.177, 1.22, 0.049)
      f.link(iron, 0.045, [s * 10.036, 2.432, j * 1.133], [s * 10.144, 2.37, j * 1.307])
      f.box(dark, s * 10.14, 2.258, j * 1.315, 0.126, 0.295, 0.084)
      f.box(0xb8c4be, s * 10.059, 2.258, j * 1.315, 0.04, 0.237, 0.076)
    }
    f.sign(destination, s * 10.212, 2.75, 0, 1.956, 0.294, '#142629', '#ffc555', -s * half)
    f.link(iron, 0.064, [0.544, 3.47, s * 0.44], [-0.96, 4.47, s * 0.44])
    f.link(iron, 0.064, [-0.96, 4.47, s * 0.44], [0.37, 5.658, s * 0.44])
  }
  f.box(iron, 0.37, 5.668, 0, 0.083, 0.064, 1.73)
  batch.finish()
  // Short, overlapping contact patches sit just above the rail bed.
  const shade = contacts(group, 3, 0.68)
  for (const t of [-6.46, 0, 6.46]) {
    shade.setMatrixAt(shade.count++, new T.Matrix4().makeScale(11.448, 1, 3.935).setPosition(t, 0.012, 0))
  }
  flush(shade)
  // The scenery uses a cached static shadow map.
  for (const mesh of group.children) mesh.castShadow = false
  return group
}

export function traffic(root, lib) {
  const cars = services().map((car) => {
    const mesh = vehicle(lib, car.north)
    root.add(mesh)
    return { car, mesh }
  })
  function occupied(x, z) {
    return cars.some(({ car }) => car.contains(x, z))
  }
  function advance(dt, x, z, clock, motors) {
    let dirty = false
    for (const { car, mesh } of cars) {
      if (car.contains(x, z)) car.restart()
      const moved = car.step(dt, x, z, clock, motors)
      const visible = Math.hypot(x - car.x, z - car.z) < 222
      dirty ||= visible !== mesh.visible || (visible && moved)
      mesh.visible = visible
      if (!visible) continue
      const { x: u, z: w, dx, dz } = car
      const h0 = rise(u - 8 * dx, w - 8 * dz),
        h1 = rise(u + 8 * dx, w + 8 * dz)
      mesh.position.set(u, (h0 + h1) / 2 + ROAD + 0.017, w)
      mesh.rotation.set(0, -Math.atan2(dz, dx), Math.atan2(h1 - h0, 16), 'YXZ')
    }
    return dirty
  }
  return { occupied, advance, cars: cars.map(({ car }) => car) }
}
