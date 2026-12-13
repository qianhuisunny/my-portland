import * as T from 'three'
import data from '../world/map.json' with { type: 'json' }
import details from '../world/detail.json' with { type: 'json' }
import { ground, ROAD, WALK, PLATFORM } from './terrain.js'
import { streetFurniture } from './furniture.js'

// Shared flat-shaded geometry. Split into tiles for street-level frustum culling.
function batch(scene, castShadow = false) {
  const tiles = new Map(),
    palette = new Map()
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  function face(c, ...pts) {
    if (!palette.has(c)) palette.set(c, new T.Color(c).toArray())
    const color = palette.get(c)
    const key = Math.floor(pts[0][0] / 150) * 1000 + Math.floor(pts[0][2] / 150)
    if (!tiles.has(key)) tiles.set(key, { pos: [], rgb: [] })
    const { pos, rgb } = tiles.get(key)
    for (const i of pts.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3]) {
      pos.push(...pts[i])
      rgb.push(...color)
    }
  }
  function finish() {
    for (const { pos, rgb } of tiles.values()) {
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
      geo.computeVertexNormals()
      const mesh = new T.Mesh(geo, material)
      mesh.userData.layer = castShadow ? 'walls' : 'ground'
      mesh.castShadow = castShadow
      mesh.receiveShadow = true
      scene.add(mesh)
    }
    tiles.clear()
  }
  return { face, finish }
}

export function city(scene, atlas) {
  const terrain = ground(),
    base = batch(scene),
    buildings = batch(scene, true),
    trees = []
  const { face } = base
  function surface(rings, y, color, wall, walkable = true) {
    const contours = rings.map((loop) => loop.map(([x, z]) => new T.Vector2(x, z)))
    const tris = T.ShapeUtils.triangulateShape(contours[0], contours.slice(1))
    const vertices = contours.flat().map((p) => [p.x, y, p.y])
    for (const [a, b, c] of tris) {
      const pts = [vertices[a], vertices[c], vertices[b]]
      if (walkable) terrain.triangle(...pts)
      const paint = walkable ? face : buildings.face
      paint(color, ...pts)
    }
    if (wall)
      for (const ring of rings) {
        for (let i = 0; i < ring.length; i++) {
          const [x, z] = ring[i],
            [a, b] = ring[(i + 1) % ring.length]
          if (a === x && b === z) continue
          if (walkable) face(wall, [x, 0, z], [x, y, z], [a, y, b], [a, 0, b])
          else {
            const band = (bottom, top, c) =>
              buildings.face(c, [x, bottom, z], [x, top, z], [a, top, b], [a, bottom, b])
            band(0, 0.38, 0xbdbcb5)
            band(0.38, y - 0.14, wall)
            band(y - 0.14, y, 0xfdfbf4)
          }
        }
      }
  }
  function strip(x, z, u, v, length, width, y, c, offset = 0) {
    const pt = (d, w) => [x + d * u - (offset + w) * v, y, z + d * v + (offset + w) * u]
    face(c, pt(0, -width / 2), pt(0, width / 2), pt(length, width / 2), pt(length, -width / 2))
  }
  function along(points, fn) {
    for (let i = 1; i < points.length; i++) {
      const [x, z] = points[i - 1],
        a = points[i][0] - x,
        b = points[i][1] - z,
        l = Math.hypot(a, b)
      if (l > 0.001) fn(x, z, a / l, b / l, l)
    }
  }
  face(0xdcdcd0, [-4000, 0, -4000], [-4000, 0, 4000], [4000, 0, 4000], [4000, 0, -4000])
  for (const [k, h, p] of data) {
    if (k === 'tree') {
      trees.push(p[0])
      terrain.post(...p[0], 0.23)
    }
    if (k === 'block') surface([p], h, 0xfffdf7, 0xeeeae2, false)
    if (k === 'lot') surface([p], 0.018, 0x929a9e)
    if (k === 'green') surface([p], 0.024, 0xb0c9a0)
    if (k === 'water') surface([p], 0.026, 0x8ebed1)
    if (k === 'rail')
      along(p, (x, z, u, v, l) => {
        strip(x, z, u, v, l, 3.08, 0.061, 0x89847d)
        for (let d = 0.1; d < l; d += 0.68) strip(x + u * d, z + v * d, u, v, 0.2, 2.5, 0.075, 0x605956)
        for (const s of [-0.72, 0.72]) {
          strip(x, z, u, v, l, 0.16, 0.091, 0x454649, s)
          strip(x, z, u, v, l, 0.08, 0.105, 0xc1c4c4, s)
        }
      })
  }
  for (const rings of details.pavement) surface(rings, ROAD, 0x737d84)
  for (const rings of details.walk) surface(rings, WALK, 0xdddcd3, 0x9a9b96)
  for (const rings of details.island) surface(rings, WALK, 0x88ac79, 0xc3c2b8)
  for (const [x, z, u, v] of details.ramp) {
    const corner = (d, s) => [x + d * u - s * v, ROAD + 0.003 + (d + 0.15) * 0.075, z + d * v + s * u]
    const a = corner(-0.15, -1.2),
      b = corner(-0.15, 1.2),
      c = corner(1.85, 1.2),
      d = corner(1.85, -1.2)
    face(0xcacac4, a, b, c, d)
    terrain.triangle(a, b, c)
    terrain.triangle(a, c, d)
    for (const s of [-1.2, 1.2]) {
      const f = corner(-0.15, s)
      face(0xb3b5b0, f, [f[0], WALK, f[2]], corner(1.85, s))
    }
    for (let i = 0; i < 7; i++) {
      const t = 0.1 + i * 0.075
      strip(x + u * t, z + v * t, u, v, 0.064, 1.82, corner(t, 0)[1] + 0.006, 0xeeb452)
    }
  }
  for (const [style, p] of details.cross) {
    const [x, z] = p[0],
      [a, b] = p.at(-1),
      l = Math.hypot(a - x, b - z)
    if (l < 1) continue
    const u = (a - x) / l,
      v = (b - z) / l
    if (style === 'lines' || style === 'ladder') {
      for (const s of [-1.35, 1.35]) strip(x, z, u, v, l, 0.16, ROAD + 0.009, 0xfffcf2, s)
    }
    if (style !== 'lines')
      for (let i = 0.2; i < l - 0.35; i += 0.82)
        strip(x + u * i, z + v * i, u, v, 0.39, 2.55, ROAD + 0.01, 0xfaf8ec)
  }
  for (const [type, p] of details.paint)
    along(p, (x, z, u, v, l) => {
      if (type === 'dash') {
        for (let d = 0; d < l; d += 8)
          strip(x + u * d, z + v * d, u, v, Math.min(3, l - d), 0.14, ROAD + 0.006, 0xf8f5e6)
      } else if (type === 'yellow') {
        for (const s of [-0.105, 0.105]) strip(x, z, u, v, l, 0.106, ROAD + 0.007, 0xffca61, s)
      } else strip(x, z, u, v, l, 0.14, ROAD + 0.006, 0xfafaf4)
    })
  for (const [x, z, u, v, s] of details.stall) {
    for (const d of [0, 2.7]) strip(x + u * d, z + v * d, -s * v, s * u, 5.2, 0.095, 0.032, 0xf8f6e9)
    strip(x - 5.2 * s * v, z + 5.2 * s * u, u, v, 2.7, 0.08, 0.032, 0xf8f6e9)
  }
  for (const [, p] of details.platform) {
    surface([p], PLATFORM, 0xd3d2c8, 0x858885)
    along(p, (x, z, u, v, l) => {
      if (l > 12) strip(x, z, u, v, l, 0.19, PLATFORM + 0.01, 0xffbe52)
    })
  }
  base.finish()
  buildings.finish()
  streetFurniture(scene, terrain, trees, details, atlas)
  return terrain
}
