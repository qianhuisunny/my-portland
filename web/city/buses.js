import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import model from '../../world/city/bus.glb?url&inline'
import { rise } from './grade.js'
import { iron, cream, half } from './kit.js'

// Centre/heading on the two Transit Center service loops. Static layover.
import { berths } from './transit.js'
export function busDepot(lib, root, refresh) {
  const g = new T.Group(),
    batch = lib.batch(g)
  root.add(g)
  const f = batch.frame(465, -574, -0.964)
  for (const t of [-16, 0, 16]) {
    f.box(0x39494b, t, 3.5, 0, 13.9, 0.22, 4.53)
    f.box(0x738788, t, 3.725, 0, 13.55, 0.25, 4.17)
    for (const s of [-4, 0, 4]) {
      f.rod(iron, t + s, 1.75, 0, 0.18, 3.5)
      f.link(iron, 0.134, [t + s, 2.5, 0], [t + s, 3.41, -1.78])
      f.link(iron, 0.134, [t + s, 2.5, 0], [t + s, 3.41, 1.78])
    }
    f.box(iron, t, 0.636, 0, 4.24, 0.16, 1.08)
    for (const v of [-1, 1])
      f.sign(
        'Beaverton Transit Center',
        t,
        2.94,
        v * 0.162,
        5.42,
        0.523,
        '#193a58',
        '#ffffff',
        v < 0 ? Math.PI : 0,
      )
  }
  for (const [x, z, a] of berths) {
    const side = batch.frame(x, z, a, rise(x, z) + 0.046)
    side.sign('BEAVERTON  TC', 6.127, 2.79, 0, 1.935, 0.266, '#192125', '#ffc250', -half)
    for (const s of [-1, 1]) {
      side.sign('TriMet', 2.34, 1.01, 1.275 * s, 1.48, 0.306, '#e7e4d9', '#16406c', s < 0 ? Math.PI : 0)
      side.sign('trimet.org', -3.66, 2.84, 1.268 * s, 1.514, 0.187, '#204b94', '#ffffff', s < 0 ? Math.PI : 0)
    }
  }
  batch.finish()
  new GLTFLoader().load(model, ({ scene }) => {
    scene.traverse((m) => {
      if (m.isMesh) m.castShadow = m.receiveShadow = true
    })
    for (const [x, z, a] of berths) {
      const bus = scene.clone()
      bus.rotation.y = -a
      bus.position.set(x, rise(x, z) + 0.046, z)
      g.add(bus)
    }
    refresh()
  })
  return (pos) => {
    g.visible = Math.hypot(pos.x - 455, pos.z + 577) < 253
  }
}
