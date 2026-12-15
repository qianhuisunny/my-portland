import * as T from 'three'
import { map, rise, along } from './district.js'
import { iron, half } from '../city/kit.js'
import { WALK } from '../terrain.js'
import { cycle, phase, scrambleStart } from './flow.js'
import { instances, flush } from './dynamic.js'

// Far-side heads point towards the approaching traffic. Both arms
// share the same inventoried poles as the two street-name blades.
export const signalAt = (x, z) =>
  (x > -172 && x < -150 && z > 77 && z < 102) ||
  (z > -1 && z < 21 && ((x > -169 && x < -153) || (x > -251 && x < -228)))

function arms(x, z) {
  const centre = z > 70 ? [-159.4, 89.26] : x < -200 ? [-239.31, 13.07] : [-161.31, 10.51]
  const west = x < centre[0],
    north = z < centre[1]
  return [
    { a: (north ? 0 : Math.PI) - 0.024, reach: (north === west ? 1 : -1) * 4.58, eastWest: false },
    { a: (west ? half : -half) - 0.024, reach: (north === west ? 1 : -1) * 4.16, eastWest: true },
  ]
}

export function signalStructure(batch, x, z, base) {
  const metal = 0x3a3431
  for (const { a, reach, eastWest } of arms(x, z)) {
    const f = batch.frame(x, z, a, base)
    const h = eastWest ? 5.38 : 5.61
    f.rod(metal, 0, 5.23, 0, 0.149, 0.919)
    f.box(metal, reach * 0.476, h, 0, Math.abs(reach) * 1.107, 0.133, 0.148)
    f.link(metal, 0.057, [0, h - 0.51, 0], [reach * 0.295, h, 0])
    f.rod(metal, reach, h - 0.431, 0, 0.079, 0.91)
    f.box(0x262625, reach, 4.59, 0, 0.453, 1.213, 0.329)
    f.box(0x333536, reach, 4.59, 0.158, 0.55, 1.306, 0.058)
    for (let i = 0; i < 3; i++) {
      const y = 4.977 - i * 0.38
      f.part('tire', 0x191d1d, reach, y, 0.215, 0.337, 0.337, 0.095)
      f.box(0x242323, reach, y + 0.159, 0.334, 0.34, 0.043, 0.283, 0, 0.097)
    }
    const k = Math.sign(reach)
    f.box(iron, 0.214 * k, 2.42, 0.05, 0.458, 0.056, 0.07)
    f.box(0x2a2e2d, 0.469 * k, 2.46, 0.177, 0.471, 0.467, 0.31)
    f.box(0x181c1b, 0.469 * k, 2.46, 0.339, 0.426, 0.398, 0.035)
    f.box(metal, 0.469 * k, 2.707, 0.287, 0.524, 0.061, 0.457)
    f.box(0xabae9f, 0, 1.31, 0.115, 0.214, 0.415, 0.05)
    f.part('tire', 0xddc895, 0, 1.206, 0.168, 0.129, 0.129, 0.102)
  }
}
export function trafficLights(root) {
  const heads = new T.Group()
  const stations = []
  const corners = map.corners.filter(([x, z]) => signalAt(x, z))
  const bulbs = instances(
    heads,
    new T.IcosahedronGeometry(0.5, 1),
    new T.MeshBasicMaterial(),
    corners.length * 6,
  )
  bulbs.frustumCulled = true
  const m = new T.Matrix4(),
    color = new T.Color()
  for (const [x, z] of corners) {
    const base = rise(x, z) + WALK
    for (const { a, reach, eastWest } of arms(x, z)) {
      for (let i = 0; i < 3; i++) {
        const [u, v] = along(x, z, a, reach, 0.27)
        m.makeRotationY(-a)
          .scale(new T.Vector3(0.275, 0.275, 0.047))
          .setPosition(u, base + 4.977 - i * 0.38, v)
        bulbs.setMatrixAt(bulbs.count++, m)
      }
      const [u, v] = along(x, z, a, Math.sign(reach) * 0.469, 0.365)
      const scramble = x < -200
      // On 11th only the east crossing accompanies the streetcar.
      // Across 11th only the north crossing accompanies traffic on Couch.
      const parallel = eastWest ? z < 13.07 : x > -239.31
      stations.push({ x: u, z: v, y: base + 2.46, a, eastWest, scramble, parallel })
    }
  }
  const lit = new T.MeshBasicMaterial()
  const glyph = instances(heads, new T.BoxGeometry(), lit, stations.length * 9)
  const rotation = new T.Quaternion(),
    scale = new T.Vector3(),
    euler = new T.Euler(),
    point = new T.Vector3()
  root.add(heads)
  let state
  return (time, x, z) => {
    heads.visible = Math.abs(x + 198) < 157 && Math.abs(z - 49) < 159
    if (!heads.visible) return
    const token = Math.floor(time % cycle)
    if (state === token) return
    state = token
    glyph.count = 0
    for (const [j, { x, z, y, a, eastWest, scramble, parallel }] of stations.entries()) {
      const signal = phase(time, eastWest, scramble)
      const active = ['red', 'amber', 'green'].indexOf(signal)
      for (let i = 0; i < 3; i++)
        bulbs.setColorAt(
          j * 3 + i,
          color.set((i === active ? [0xff3824, 0xffbc26, 0x49e3ac] : [0x481e1a, 0x42321c, 0x163a34])[i]),
        )
      const clock =
        scramble && time % cycle >= scrambleStart
          ? (time % cycle) - scrambleStart
          : scramble && !parallel
            ? Infinity
            : (time + cycle - (eastWest ? 23 : 0)) % cycle
      const crossing = clock < 7
      if (!crossing && clock < 16 && clock % 2 > 1) continue
      function mark(t, h, w, d, angle = 0) {
        point.set(x + Math.cos(a) * t, y + h, z + Math.sin(a) * t)
        rotation.setFromEuler(euler.set(0, -a, angle, 'YXZ'))
        glyph.setMatrixAt(glyph.count, m.compose(point, rotation, scale.set(w, d, 0.016)))
        glyph.setColorAt(glyph.count++, color.set(crossing ? 0xe6fef6 : 0xff6228))
      }
      if (crossing) {
        mark(0.014, 0.113, 0.052, 0.055)
        mark(0, 0.021, 0.049, 0.129, -0.18)
        for (const s of [-1, 1]) {
          mark(s * 0.053, 0.017, 0.026, 0.105, s * 0.81)
          mark(s * 0.048, -0.091, 0.028, 0.131, s * 0.632)
        }
      } else {
        mark(0, -0.039, 0.146, 0.121)
        for (let k = 0; k < 4; k++) mark((k - 1.5) * 0.042, 0.055, 0.028, 0.115 + (k % 3) * 0.023)
        mark(-0.096, -0.037, 0.032, 0.113, 0.68)
      }
    }
    flush(bulbs)
    flush(glyph)
  }
}
