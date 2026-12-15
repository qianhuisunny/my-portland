import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { podLegs } from '../../world/pearl-chinatown/furniture.js'
import { map, rise } from './district.js'

// Dimensions reference Pete Beeman's 14 × 14 × 30 ft description. The arm
// profile and suspension are an interpretation for walking.
export function sculpture(parent, clay = false) {
  const group = new T.Group()
  const [x, z] = map.pod
  group.position.set(x, rise(x, z) + 0.195, z)
  parent.add(group)
  const steel = clay
    ? new T.MeshLambertMaterial({ color: 0xeeeae1 })
    : new T.MeshStandardMaterial({
        color: 0xc0c1b8,
        roughness: 0.34,
        metalness: 0.68,
        envMapIntensity: 1.23,
      })
  const weight = clay
    ? steel
    : new T.MeshStandardMaterial({ color: 0x77503c, metalness: 0.68, roughness: 0.4 })
  const dark = clay ? steel : new T.MeshStandardMaterial({ color: 0x534f48, metalness: 0.4 })
  function put(p, geo, mat = steel) {
    const m = new T.Mesh(geo, mat)
    m.receiveShadow = m.castShadow = true
    p.add(m)
    return m
  }
  const path = new T.Shape()
  path.moveTo(1.951, 0.397)
  path.bezierCurveTo(1.768, 2.345, 1.42, 3.893, 0.001, 3.939)
  path.lineTo(0.001, 4.271)
  path.bezierCurveTo(1.936, 4.271, 2.249, 2.403, 2.355, 0.405)
  path.closePath()
  const brace = new T.ExtrudeGeometry(path, {
    depth: 0.196,
    bevelEnabled: true,
    bevelThickness: 0.023,
    bevelSize: 0.021,
    bevelSegments: 2,
    curveSegments: 19,
  })
  brace.translate(0, 0, -0.098)
  const disk = new T.CylinderGeometry(0.396, 0.396, 0.26, 36)
  disk.rotateX(Math.PI / 2)
  const bolt = new T.CylinderGeometry(0.128, 0.128, 0.33, 28)
  bolt.rotateX(Math.PI / 2)
  for (const a of podLegs) {
    const pivot = new T.Group()
    pivot.rotation.y = -a
    group.add(pivot)
    put(pivot, brace)
    put(pivot, disk).position.set(2.161, 0.386, 0)
    put(pivot, bolt, dark).position.set(2.161, 0.386, 0)
  }
  put(group, new T.CylinderGeometry(0.364, 0.338, 0.212, 32)).position.y = 4.104
  const pivot = new T.Group()
  pivot.position.y = 4.149
  group.add(pivot)
  const lathe = new T.LatheGeometry(
    [
      [0, -0.628],
      [0.167, -0.558],
      [0.303, -0.351],
      [0.356, -0.094],
      [0.331, 0.18],
      [0.212, 0.413],
      [0.057, 0.572],
      [0, 0.681],
    ].map((v) => new T.Vector2(...v)),
    32,
  )
  put(pivot, lathe, weight).position.y = -1.524
  put(pivot, new T.CylinderGeometry(0.074, 0.045, 1.174, 16), dark).position.y = -0.493
  const reeds = []
  for (let i = 0; i < 48; i++) {
    const a = 2.39996 * i,
      r = Math.sqrt((i + 1) / 49) * 0.242,
      h = 4.925 - ((i * 13) % 17) * 0.014
    const g = new T.CylinderGeometry(0.0125, 0.017, h, 6, 11)
    g.translate(0, h / 2, 0)
    const p = g.attributes.position
    for (let j = 0; j < p.count; j++) {
      const k = p.getY(j) / h
      const factor = r * (0.5 + 0.502 * k)
      p.setX(j, p.getX(j) + factor * Math.cos(a))
      p.setZ(j, p.getZ(j) + factor * Math.sin(a))
    }
    reeds.push(g)
  }
  put(pivot, mergeGeometries(reeds))
  for (const g of reeds) g.dispose()
}
