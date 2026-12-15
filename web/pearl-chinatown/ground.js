import * as T from 'three'
import { ROAD, WALK, PLATFORM } from '../terrain.js'
import { marking, crosswalk } from '../city/pbot.js'
import { drape } from '../city/grade.js'
import { along, blocks, map, rise } from './district.js'

// Terrain and collision share local offsets. Split triangles where the DEM changes slope.
function layer(parent, walls = false) {
  const tiles = new Map(),
    palette = new Map()
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  function rgb(color) {
    if (!palette.has(color)) palette.set(color, new T.Color(color).toArray())
    return palette.get(color)
  }
  function emit(color, b, points) {
    const id = Math.floor(points[0][0] / 128) * 1000 + Math.floor(points[0][2] / 128)
    if (!tiles.has(id)) tiles.set(id, { pos: [], rgb: [], finish: [] })
    const tile = tiles.get(id)
    for (const [x, y, z] of points) {
      tile.pos.push(x, b ? y : y + rise(x, z), z)
      tile.rgb.push(...rgb(color))
      if (b) tile.finish.push(...rgb(b.color), b.masonry ? 1 : 4)
      else tile.finish.push(y)
    }
  }
  return {
    ground: (color, ...pts) => drape(pts, (...tri) => emit(color, null, tri)),
    wall: (b, ...p) => emit(0xeeeae1, b, p.length === 3 ? p : [p[0], p[1], p[2], p[0], p[2], p[3]]),
    finish() {
      for (const { pos, rgb, finish } of tiles.values()) {
        const geo = new T.BufferGeometry()
        geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
        geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
        geo.setAttribute('finish', new T.Float32BufferAttribute(finish, walls ? 4 : 1))
        geo.computeVertexNormals()
        const mesh = new T.Mesh(geo, material)
        mesh.userData.layer = walls ? 'walls' : 'ground'
        mesh.castShadow = walls
        mesh.receiveShadow = true
        parent.add(mesh)
      }
    },
  }
}

function triangles(rings, emit) {
  const contours = rings.map((r) => r.map(([x, z]) => new T.Vector2(x, z)))
  const indices = T.ShapeUtils.triangulateShape(contours[0], contours.slice(1))
  const flat = contours.flat()
  for (const [a, b, c] of indices) emit(flat[a], flat[c], flat[b])
}

export function buildGround(scene, terrain) {
  const base = layer(scene),
    walls = layer(scene, true)
  const cover = new T.Group(),
    plugs = layer(cover, true)
  scene.add(cover)
  const face = base.ground
  function pad(rings, h, color, curb = false) {
    triangles(rings, (...corners) => {
      const pts = corners.map((p) => [p.x, h, p.y])
      face(color, ...pts)
      terrain.triangle(...pts)
    })
    if (curb)
      for (const ring of rings)
        ring.forEach(([x, z], i) => {
          const [u, v] = ring[(i + 1) % ring.length]
          face(0xa39d94, [x, 0, z], [x, h, z], [u, h, v], [u, 0, v])
        })
  }
  for (const p of map.asphalt) pad(p, ROAD, 0x757f88)
  for (const p of map.walk) pad(p, WALK, 0xd9d6cc, true)
  // The closed slip runs below the island, between two intact curbs.
  for (const rings of map.podWalk)
    triangles(rings, (...pts) => face(0xaba499, ...pts.map((p) => [p.x, ROAD + 0.009, p.y])))
  triangles([map.patio], (...pts) => face(0xc1ab91, ...pts.map((p) => [p.x, WALK + 0.008, p.y])))
  function curbFace(a, b) {
    face(0xa39d94, a, b, [b[0], 0, b[2]], [a[0], 0, a[2]])
  }
  for (const [, , triangles] of map.aprons) {
    const rim = new Map()
    for (const [warning, ...vertices] of triangles) {
      const points = vertices.map(([x, z, t]) => [x, ROAD + t * (WALK - ROAD), z])
      terrain.triangle(...points)
      face(warning ? 0xe5ac42 : 0xcfc6b7, ...points)
      for (let i = 0; i < 3; i++) {
        const a = points[i],
          b = points[(i + 1) % 3]
        const id = [a.join(','), b.join(',')].sort().join('/')
        if (rim.has(id)) rim.delete(id)
        else rim.set(id, [a, b])
      }
    }
    for (const [a, b] of rim.values()) if (Math.min(a[1], b[1]) < WALK - 0.002) curbFace(a, b)
  }
  for (const p of map.lot) pad(p, 0.018, 0x99a2a6)
  for (const p of map.green) pad(p, 0.024, 0x92b187)
  for (const [, ring] of map.platforms) pad([ring], PLATFORM, 0xafa89a, true)

  function stripe(x, z, a, w, d, y, c, s = 0) {
    const pt = (t, k) => {
      const [X, Z] = along(x, z, a, t, s + k)
      return [X, y, Z]
    }
    face(c, pt(0, -d / 2), pt(0, d / 2), pt(w, d / 2), pt(w, -d / 2))
  }
  function segments(p, fn) {
    for (let i = 1; i < p.length; i++) {
      const [x, z] = p[i - 1],
        [u, v] = p[i]
      const w = Math.hypot(u - x, v - z)
      if (w > 0.005) fn(x, z, Math.atan2(v - z, u - x), w)
    }
  }
  const centered = (x, z, a, w, d, s, c, y) => stripe(...along(x, z, a, -w / 2), a, w, d, y, c, s)
  for (const [type, start, end] of map.cross)
    segments([start, end], (x, z, a, w) => crosswalk(centered, [...along(x, z, a, w / 2), a, w, type]))
  for (const [code, path] of map.paint) marking(centered, code, path)
  // The central slope and triangular wings replace the pavement, including in collision.
  for (const [x, z, u, v] of map.ramps) {
    const point = (t, s, y = ROAD + ((WALK - ROAD) * t) / 1.8) => [x + t * u - s * v, y, z + t * v + s * u]
    function ramp(a, b, c) {
      terrain.triangle(a, b, c)
      face(0xcfc6b7, a, b, c)
    }
    const back = [point(1.8, -1.65), point(1.8, 1.65)]
    const lip = [point(0, -0.9), point(0, 0.9)]
    ramp(lip[0], lip[1], back[0])
    ramp(back[0], lip[1], back[1])
    ramp(point(0, -1.65, WALK), lip[0], back[0])
    ramp(point(0, 1.65, WALK), back[1], lip[1])
    // Close the triangular curb faces under the two sloping wings.
    // Otherwise the sky is visible beneath the ramp at pedestrian height.
    curbFace(point(0, -1.65, WALK), lip[0])
    curbFace(lip[1], point(0, 1.65, WALK))
    curbFace(...lip)
    for (let j = 0; j < 6; j++) {
      const start = 0.18 + j * 0.074
      const marker = (t, s) => point(t, s, ROAD + ((WALK - ROAD) * t) / 1.8 + 0.006)
      face(
        0xe5ac42,
        marker(start, -0.85),
        marker(start, 0.85),
        marker(start + 0.047, 0.85),
        marker(start + 0.047, -0.85),
      )
    }
  }
  for (const [x, z] of map.stalls) {
    for (const side of [-1, 1]) stripe(x + side * 1.32, z - 2.6, Math.PI / 2, 5.2, 0.063, 0.023, 0xeae5d6)
  }
  // Flush running rails in the roadway. The dark grooves straddle the steel head.
  for (const [, , p] of map.rail)
    segments(p, (x, z, a, w) => {
      for (const s of [-0.7175, 0.7175]) {
        stripe(x, z, a, w, 0.25, 0.059, 0x3b3837, s)
        stripe(x, z, a, w, 0.089, 0.065, 0xbfc2be, s)
      }
    })
  for (const b of blocks) {
    const roof = b.base + b.h
    triangles([b.ring], (...p) => walls.wall(b, ...p.map((q) => [q.x, roof, q.y])))
    for (const e of b.sides) {
      const { x, z, a, w } = e
      const pt = (t, y) => {
        const [X, Z] = along(x, z, a, t)
        return [X, y ?? rise(X, Z) - 0.75, Z]
      }
      function segment(batch, left, right, low, high) {
        if (right - left < 0.001) return
        batch.wall(b, pt(left, low), pt(right, low), pt(right, high), pt(left, high))
      }
      let left = -w / 2
      for (const f of e.reveals ?? e.openings) {
        const from = f.t - f.w / 2,
          to = f.t + f.w / 2
        segment(walls, left, from, null, roof)
        segment(walls, from, to, f.base + (f.lintel ?? 3.54), roof)
        segment(plugs, from, to, null, f.base + (f.lintel ?? 3.54))
        left = to
      }
      segment(walls, left, w / 2, null, roof)
    }
  }
  base.finish()
  walls.finish()
  plugs.finish()
  return cover
}
