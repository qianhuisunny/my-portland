import * as T from 'three'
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
  car.step = (dt, x, z) => {
    if (hold > 0) {
      hold -= dt
      return false
    }
    const next = stops.find((s) => s > d + 0.001) ?? Infinity
    const speed = Math.min(6.2, Math.sqrt(2 * 1.24 * (next - d)), v + 1.04 * dt)
    const move = Math.min(next - d, dt * speed)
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
    return true
  }
  return car
}

export function services() {
  return map.rail.filter(([, type]) => type === 'tram').map(([, , p]) => service(p, p[0][1] > p.at(-1)[1]))
}

function vehicle(lib, north) {
  const group = new T.Group(),
    batch = lib.batch(group),
    f = batch.frame(0, 0, 0, 0)
  const trim = north ? 0xe5ae2b : 0x9c3543,
    silver = 0xcdd1ca,
    dark = 0x1c3038
  const destination = north ? 'NS   NW 23RD' : 'NS   S WATERFRONT'
  for (const t of [-6.91, 0, 6.91]) {
    f.box(silver, t, 1.68, 0, 6.39, 2.78, 2.37)
    f.box(trim, t, 3.138, 0, 6.42, 0.185, 2.41)
    f.box(iron, t, 3.39, 0, 4.78, 0.329, 1.63)
    for (const s of [-1, 1]) {
      f.box(trim, t, 0.758, s * 1.192, 6.4, 0.86, 0.057)
      f.box(iron, t, 0.346, s * 1.177, 6.423, 0.156, 0.102)
      f.box(silver, t, 1.147, s * 1.229, 6.411, 0.048, 0.019)
      f.box(dark, t, 2.036, s * 1.2, 6.41, 1.594, 0.058)
      for (let j = -2; j <= 2; j++) {
        const door = t === 0 ? Math.abs(j) === 2 : j === -2 * Math.sign(t)
        const x = t + j * 1.242
        if (door) {
          f.box(silver, x, 1.541, s * 1.235, 1.236, 2.36, 0.044)
          for (const k of [-1, 1]) f.box(glass, x + k * 0.283, 1.652, s * 1.266, 0.48, 1.961, 0.036)
        } else {
          f.box(glass, x, 1.981, s * 1.232, 1.173, 1.249, 0.029)
          f.box(0x59757b, x, 2.354, s * 1.254, 1.176, 0.332, 0.03)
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
    }
    f.sign(destination, s * 10.212, 2.75, 0, 1.956, 0.294, '#142629', '#ffc555', -s * half)
    f.link(iron, 0.064, [0.544, 3.47, s * 0.44], [-0.96, 4.47, s * 0.44])
    f.link(iron, 0.064, [-0.96, 4.47, s * 0.44], [0.37, 5.658, s * 0.44])
  }
  f.box(iron, 0.37, 5.668, 0, 0.083, 0.064, 1.73)
  batch.finish()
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
  function advance(dt, x, z) {
    let dirty = false
    for (const { car, mesh } of cars) {
      if (car.contains(x, z)) car.restart()
      const moved = car.step(dt, x, z)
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
  return { occupied, advance }
}
