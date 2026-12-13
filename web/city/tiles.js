import { brandAtlas } from './marks.js'
import { tree, car } from './props.js'
import { fuel, signs } from './shops.js'
import { clear } from './clearance.js'
import path from '../../world/city/walk.json' with { type: 'json' }
import { footTraffic } from './walkers.js'
import layout from '../../world/watson/facades.json' with { type: 'json' }
import * as T from 'three'
import district from '../../world/city/district.json' with { type: 'json' }
import detail from '../../world/detail.json' with { type: 'json' }
import { rise } from './grade.js'
import { blocks, edges } from './blocks.js'
import { building } from './buildings.js'
import { precincts } from './places.js'
import { railService, fountain, berths } from './transit.js'
import { library, freeBatch, iron, wood, glass, cream, half } from './kit.js'

export function streetscape(root, terrain, obstacles, display) {
  for (const [x, z, a] of berths) obstacles.rect(x, z, a, 12.26, 2.63)
  for (const [x, z] of layout.trees) obstacles.post(x, z, 0.18)
  for (const t of [-16, 0, 16]) {
    const a = -0.964
    const register = (u, w, d) => obstacles.rect(465 + Math.cos(a) * u, -574 + Math.sin(a) * u, a, w, d)
    register(t, 4.24, 1.08)
    for (const s of [-4, 4]) register(t + s, 0.19, 0.19)
  }
  const lib = library(display, brandAtlas(signs))
  const visit = precincts(lib, root, terrain, obstacles)
  const run = railService(lib, root, obstacles),
    spray = fountain(root)
  const size = 84,
    tiles = new Map(),
    cache = new Map()
  function index(x, z, draw) {
    const i = Math.floor(x / size),
      j = Math.floor(z / size)
    const key = i * 1000 + j
    if (!tiles.has(key)) tiles.set(key, { x: (i + 0.5) * size, z: (j + 0.5) * size, list: [] })
    tiles.get(key).list.push(draw)
  }
  for (const [x, z, name] of fuel) {
    index(x, z, (batch) => {
      const f = batch.frame(x, z)
      f.rod(iron, 0, 2.5, 0, 0.177, 5)
      f.box(cream, 0, 4.72, 0, 2.49, 1.163, 0.292)
      for (const side of [-1, 1]) f.brand(name, 0, 4.72, side * 0.155, 2.4, 1.12, side > 0 ? 0 : Math.PI)
    })
    obstacles.post(x, z, 0.112)
  }
  for (const b of blocks) {
    index(b.x, b.z, (batch, near) => building(batch, b, near))
    if (b.mall)
      edges(b, (x, z, a, w) => {
        if (w <= 4 || b.h <= 4) return
        const n = Math.ceil(w / 8)
        for (let i = 0; i < n; i++) {
          const t = ((i + 0.5) * w) / n - w / 2
          obstacles.post(
            x + Math.cos(a) * t - Math.sin(a) * 2.08,
            z + Math.sin(a) * t + Math.cos(a) * 2.08,
            0.279,
          )
        }
      })
  }
  for (let i = -10; i <= 10; i += 4)
    obstacles.post(225.5 + i * 0.989 - 4 * 0.148, 232 + i * 0.148 + 4 * 0.989, 0.205)
  district.trees.forEach(([x, z, fir], i) => {
    if (i >= district.mappedTrees) obstacles.post(x, z, 0.172)
    const y = rise(x, z) + terrain.height(x, z)
    index(x, z, (batch, near) => tree(batch.frame(x, z, i, y), i, fir, near))
  })
  district.cars.forEach(([x, z, a], i) => {
    obstacles.rect(x, z, a, 4.29, 1.86)
    index(x, z, (batch, near) => car(batch.frame(x, z, a, rise(x, z) + 0.02), i, near))
  })
  district.bus.forEach(([x, z, a], i) => {
    obstacles.post(x, z, 0.072)
    index(x, z, (batch) => {
      const f = batch.frame(x, z, a, rise(x, z) + terrain.height(x, z))
      f.rod(iron, 0, 1.55, 0, 0.091, 3.1)
      f.box(0x214b76, 0, 2.64, 0, 0.66, 1.051, 0.084)
      f.box(0xf17c34, 0, 3.08, 0, 0.67, 0.19, 0.091)
      f.box(cream, 0, 1.64, 0, 0.38, 0.56, 0.122)
      for (const s of [-1, 1]) {
        f.sign('TriMet', 0, 2.83, 0.053 * s, 0.64, 0.22, '#144a78', '#ffffff', s > 0 ? 0 : Math.PI)
        f.sign('BUS', 0, 2.447, 0.053 * s, 0.55, 0.287, '#efeee4', '#143256', s > 0 ? 0 : Math.PI)
      }
    })
  })
  for (const [kind, x, z] of detail.prop)
    if (kind === 'lamp' && Math.hypot(x - 68, z + 46) > 50) {
      index(x, z, (batch) => {
        const f = batch.frame(x, z)
        f.rod(0xffd496, 0, 5.57, 0, 0.392, 0.46)
        if (x > -160 && x < 278 && z > -630 && z < 277) {
          f.box(iron, 0, 4.36, 0, 1.29, 0.049, 0.08)
          for (let s of [-1, 1]) {
            f.link(iron, 0.021, [s * 0.59, 4.33, 0], [s * 0.59, 3.78, 0])
            f.part('crown', 0x42613f, s * 0.59, 3.61, 0, 0.78, 0.57, 0.78)
            f.part('crown', 0xac5367, s * 0.59, 3.75, 0.16, 0.49, 0.35, 0.46)
          }
        }
      })
    }
  function groundAt(x, z) {
    return terrain.height(x, z) + rise(x, z)
  }
  function clearWalk(x, z) {
    const h = terrain.height(x, z)
    return (
      h !== 0.045 &&
      h !== 0 &&
      h !== 0.018 &&
      h !== 0.35 &&
      clear(x, z) &&
      !terrain.blocked(x, z) &&
      !obstacles.blocked(x, z)
    )
  }
  const people = footTraffic(root, path, groundAt, clearWalk)
  let lastX = Infinity,
    lastZ = Infinity
  function update(pos) {
    if (Math.hypot(pos.x - lastX, pos.z - lastZ) < 12) return false
    lastX = pos.x
    lastZ = pos.z
    visit(pos)
    for (const [id, { x, z, list }] of tiles) {
      const d = Math.hypot(x - pos.x, z - pos.z)
      const prev = cache.get(id)
      const near = d < (prev?.near ? 146 : 127)
      if (prev && (d > 326 || prev.near !== near)) {
        freeBatch(prev.group)
        cache.delete(id)
      }
      if (d > 311 || cache.has(id)) continue
      const group = new T.Group(),
        batch = lib.batch(group)
      for (const draw of list) draw(batch, near)
      batch.finish()
      root.add(group)
      cache.set(id, { group, near })
    }
    return true
  }
  return {
    lib,
    update,
    trainAt: run.contains,
    animate(pos, dt) {
      const train = run(pos, dt),
        water = spray(pos, dt)
      return people(pos, dt) || train || water
    },
  }
}
