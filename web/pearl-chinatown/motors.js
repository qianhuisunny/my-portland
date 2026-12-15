import * as T from 'three'
import { ROAD } from '../terrain.js'
import { rise } from './district.js'
import { portlandCar } from './curb.js'
import { contacts, flush, instances } from './dynamic.js'
import { motorTraffic } from './flow.js'
import { trafficLights } from './signals.js'

// Compile the same car geometry as the parked row into shared dynamic
// instance buffers. A new car does not add a new set of draw calls.
export function streetTraffic(root, lib) {
  const traffic = motorTraffic()
  const lights = trafficLights(root)
  const variants = new Map()
  const sources = traffic.cars.map((car, i) => {
    const variant = [2, 3, 0, 7, 4, 5, 6, 1, 9, 10, 13][i % 11]
    if (!variants.has(variant)) {
      const proto = new T.Group(),
        batch = lib.batch(proto)
      portlandCar(batch.frame(0, 0, 0, 0), variant, true)
      batch.finish()
      const model = []
      for (const mesh of proto.children) {
        const shapes = []
        for (let j = 0; j < mesh.count; j++) {
          const m = new T.Matrix4(),
            color = new T.Color()
          mesh.getMatrixAt(j, m)
          mesh.getColorAt(j, color)
          // Keep the hub and its five spokes in axle-local coordinates.
          const [t, y, s] = m.elements.slice(12, 15)
          const wheel = y < 0.717 && Math.abs(s) > 0.67 && Math.abs(Math.abs(t) - 1.354) < 0.355
          const axle = wheel ? (t > 0 ? 1 : 0) : -1
          if (wheel) {
            m.elements[12] -= Math.sign(t) * 1.354
            m.elements[13] -= 0.362
          }
          shapes.push({ m, color, axle, detail: wheel && Math.abs(s) > 0.99 })
        }
        model.push({ geo: mesh.geometry, mat: mesh.material, shapes })
        mesh.dispose()
      }
      variants.set(variant, model)
    }
    return variants.get(variant)
  })
  const layers = new Map()
  for (const model of sources)
    for (const { geo, mat, shapes } of model) {
      if (!layers.has(geo)) layers.set(geo, { mat, count: 0 })
      layers.get(geo).count += shapes.length
    }
  for (const [geo, layer] of layers) layer.mesh = instances(root, geo, layer.mat, layer.count)
  const shadow = contacts(root, sources.length, 0.66)
  const q = new T.Quaternion(),
    e = new T.Euler(),
    m = new T.Matrix4(),
    world = new T.Matrix4(),
    scale = new T.Vector3()
  const pos = new T.Vector3(),
    color = new T.Color()
  const axles = [new T.Matrix4(), new T.Matrix4()]
  let active = false
  function advance(dt, clock, x, z, trams, inView) {
    lights(clock, x, z)
    traffic.step(dt, clock, x, z, trams)
    const visible = x > -322 && x < -40 && z > -104 && z < 206
    if (!active && !visible) return false
    active = visible
    for (const { mesh } of layers.values()) mesh.count = 0
    shadow.count = 0
    for (let i = 0; visible && i < traffic.cars.length; i++) {
      const car = traffic.cars[i],
        { x: u, z: v, a } = car
      const distance = Math.hypot(u - x, v - z)
      if (distance > 127 || !inView(u, v, 3.7)) continue
      const dx = Math.cos(a),
        dz = Math.sin(a)
      const slope = (rise(u + dx, v + dz) - rise(u - dx, v - dz)) * 0.5
      const cross = (rise(u - dz, v + dx) - rise(u + dz, v - dx)) * 0.5
      const y = rise(u, v) + ROAD
      q.setFromEuler(e.set(-Math.atan(cross), -a, Math.atan(slope), 'YXZ'))
      world.compose(pos.set(u, y + 0.009, v), q, scale.set(1, 1, 1))
      for (let j = 0; j < 2; j++) {
        axles[j]
          .makeRotationZ(distance < 47 ? car.roll : 0)
          .setPosition(j ? 1.354 : -1.354, 0.362, 0)
          .premultiply(world)
      }
      for (const { geo, shapes } of sources[i]) {
        const { mesh } = layers.get(geo)
        for (const shape of shapes) {
          if (shape.detail && distance >= 47) continue
          mesh.setMatrixAt(
            mesh.count,
            m.multiplyMatrices(shape.axle < 0 ? world : axles[shape.axle], shape.m),
          )
          const braking =
            car.v < 0.2 && shape.m.elements[12] < -2.1 && shape.color.r > 0.4 && shape.color.g < 0.085
          mesh.setColorAt(mesh.count++, braking ? color.set(0xff2714) : shape.color)
        }
      }
      shadow.setMatrixAt(shadow.count++, world.scale(scale.set(5.9, 1, 3.2)))
    }
    for (const layer of layers.values()) flush(layer.mesh)
    flush(shadow)
    return true
  }
  return { advance, occupied: (x, z) => active && traffic.occupied(x, z), cars: traffic.cars }
}
