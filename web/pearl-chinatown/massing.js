import * as T from 'three'
import { map, rise, shelters, track } from './district.js'
import { bookColumn } from './storefront.js'
import { gateway, garden, historicSign } from './landmarks.js'

// Keep landmarks and the solids that limit walking visible in the massing study.
export function massing(cover, lib, terrain) {
  const group = new T.Group(),
    batch = lib.batch(group)
  for (const draw of [gateway, garden, historicSign, bookColumn]) draw(batch)
  const at = (x, z, a = 0) => batch.frame(x, z, a, rise(x, z) + terrain.height(x, z))
  for (const [x, z] of map.trees) {
    const f = at(x, z)
    f.rod(0, 0, 2.4, 0, 0.33, 4.8)
    f.part('crown', 0, 0, 6.1, 0, 4.9, 5.3, 4.9)
  }
  for (const [x, z, a, w, d] of [map.bikeBays.share, map.bikeBays.corral])
    at(x, z, a).box(0, 0, 0.42, 0, w, 0.84, d)
  for (const [x, z, a] of map.cars) at(x, z, a).box(0, 0, 0.72, 0, 4.29, 1.42, 1.85)
  for (const [x, z, k, a] of map.fixtures) {
    const f = at(x, z, a)
    if (k === 'bench') f.box(0, 0, 0.305, 0, 1.55, 0.61, 0.53)
    else if (k === 'lamp' || k === 'twin') f.rod(0, 0, 2.56, 0, 0.16, 5.12)
    else f.rod(0, 0, 0.47, 0, k === 'bin' ? 0.48 : 0.28, 0.94)
  }
  for (const [x, z] of map.corners) at(x, z).rod(0, 0, 2.6, 0, 0.19, 5.2)
  for (const { x, z, a, w } of shelters) {
    const f = at(x, z, a)
    f.box(0, 0, 3, 0, w, 0.16, 1.8)
    f.box(0, 0, 0.26, 0, w * 0.54, 0.52, 0.5)
    for (const s of [-1, 1]) f.rod(0, s * 0.45 * w, 1.5, 0, 0.16, 3)
  }
  at(-396.26, -102.72, 1.545).box(0, 0, 0.6, 0, 58.9, 1.2, 1.43)
  at(-77.4, -49.5, 1.544).box(0, 0, 0.56, 0, 8, 0.9, 0.35)
  batch.finish()
  const clay = new T.MeshLambertMaterial({ color: 0xeeeae1, flatShading: true })
  for (const mesh of group.children) {
    if (!mesh.isInstancedMesh) {
      mesh.visible = false
      continue
    }
    mesh.instanceColor = null
    mesh.material = clay
  }
  cover.add(group)
}

// Join adjacent cross sections so the path stays continuous at turns.
export function trail() {
  const pos = [],
    indices = []
  track.path.forEach(([x, z], i, points) => {
    const [u, v] = points[i - 1] ?? points[i],
      [X, Z] = points[i + 1] ?? points[i]
    const a = Math.atan2(Z - v, X - u)
    for (const s of [-1.6, 1.6]) pos.push(x - s * Math.sin(a), rise(x, z) + 0.3, z + s * Math.cos(a))
    if (i) {
      const k = i * 2
      indices.push(k - 2, k - 1, k, k - 1, k + 1, k)
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(indices)
  const mesh = new T.Mesh(
    g,
    new T.MeshBasicMaterial({
      color: 0xd96220,
      side: T.DoubleSide,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      opacity: 0.94,
    }),
  )
  mesh.renderOrder = 10
  return mesh
}
