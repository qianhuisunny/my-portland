import { fuel } from './shops.js'
import { footTraffic } from './walkers.js'
import layout from '../../world/watson/facades.json' with { type: 'json' }
import * as T from 'three'
import district from '../../world/city/district.json' with { type: 'json' }
import detail from '../../world/detail.json' with { type: 'json' }
import { rise } from './grade.js'
import { blocks, randomStream, edges } from './blocks.js'
import { building } from './buildings.js'
import { precincts } from './places.js'
import { railService, fountain, berths } from './transit.js'
import { library, freeBatch, iron, wood, glass, cream, half } from './kit.js'

const colors = [0x8e3529, 0xa49782, 0xe3dfd6, 0x2a3949, 0x525b5a, 0xc8c6bb, 0x304c5f, 0x355451]
export function car(f, i, near) {
  const c = colors[i % colors.length],
    suv = i % 3 === 0
  const h = suv ? 1.76 : 1.48
  f.box(0x24292e, 0, 0.297, 0, 4.07, 0.27, 1.79)
  f.part('auto', c, 0, 0.694, 0, 4.29, 0.747, 1.82)
  f.part(
    suv ? 'wagon' : 'coupe',
    0x33444b,
    suv ? -0.23 : -0.106,
    (h + 0.964) / 2,
    0,
    suv ? 3.39 : 3.01,
    h - 0.957,
    1.638,
  )
  f.box(c, suv ? -0.51 : -0.103, h - 0.023, 0, suv ? 2.22 : 1.39, 0.066, 1.542)
  for (const s of [-1, 1]) {
    f.box(iron, 2.095 * s, 0.487, 0, 0.076, 0.119, 1.583)
    f.box(0xd9ddd1, 2.145 * s, 0.616, 0, 0.051, 0.168, 0.363)
    for (const k of [-1, 1]) {
      f.box(k === 1 ? 0xffe1aa : 0xa3251d, 2.078 * k, 0.768, s * 0.636, 0.122, 0.148, 0.473)
      if (near) {
        f.part('tire', 0x1e2226, k * 1.354, 0.362, s * 0.833, 0.669, 0.669, 0.246)
        f.part('tire', 0x99a2a7, k * 1.354, 0.362, s * 0.963, 0.397, 0.397, 0.043)
        f.box(c, k * 0.92, 0.927, s * 0.916, 0.275, 0.046, 0.055)
      }
    }
    if (near) {
      f.box(c, -0.209, (h + 0.94) / 2, s * 0.823, 0.091, h - 0.93, 0.069)
      f.box(c, 0.86, 1.1, s * 0.961, 0.245, 0.151, 0.237)
      if (suv) f.box(iron, -0.48, h + 0.058, s * 0.631, 2.07, 0.081, 0.077)
    }
  }
}
export function tree(f, i, fir, near) {
  const random = randomStream(i * 381 + 145)
  random()
  random()
  const h = fir ? 11 + random() * 10 : 6.4 + random() * 5
  const w = fir ? h * (0.29 + random() * 0.16) : h * (0.52 + random() * 0.26)
  const shades = fir
    ? [0x335542, 0x285044, 0x436249, 0x355747]
    : [0xaf6b2e, 0x899345, 0xb69032, 0xc0662e, 0x92432a, 0x778444, 0xd9952d, 0x67824b, 0x858642]
  const c = shades[i % shades.length]
  f.rod(i % 8 === 0 ? 0x998c7b : 0x624835, 0, h * 0.355, 0, h * 0.03, h * 0.72)
  const n = fir ? i % 3 : 3 + (i % 4),
    leafH = fir ? h * 0.91 : h * 0.695
  const y = h - leafH / 2
  for (let j = 0; j < 3; j++) f.leaf(n, 0, y, 0, w, leafH, i + (j * Math.PI) / 3, c)
  if (near) {
    for (let j = 0; j < 11; j++) {
      const a = j * 2.4 + i,
        reach = w * (0.14 + random() * 0.19),
        x = Math.cos(a) * reach,
        z = Math.sin(a) * reach
      const Y = y + leafH * (random() - 0.5) * 0.49
      if (j % 2) f.link(0x675340, 0.094, [0, Math.min(Y - h * 0.181, h * 0.47), 0], [x, Y, z])
      for (let k = 0; k < 2; k++)
        f.leaf(
          n,
          x,
          Y,
          z,
          w * 0.54,
          leafH * 0.46,
          a + k * half,
          shades[(i + Number(j % 5 === 0)) % shades.length],
        )
    }
    if (fir || i % 4 === 0) {
      for (let j = 0; j < 5; j++) f.leaf(7, 0, 0.497, 0, 1.94, 0.92, j * 0.643, 0x627943)
    }
    if (!fir)
      for (let j = 0; j < 14; j++) {
        const a = random() * 6.28,
          r = random() * 2
        f.part('disc', c, Math.cos(a) * r, 0.021, Math.sin(a) * r, 0.137, 0.01, 0.084, a)
      }
  }
}

export function streetscape(root, terrain, obstacles, display) {
  for (const [x, z, a] of berths) obstacles.rect(x, z, a, 12.26, 2.63)
  for (const [x, z] of layout.trees) obstacles.post(x, z, 0.18)
  for (const t of [-16, 0, 16]) {
    const a = -0.964
    const register = (u, w, d) => obstacles.rect(465 + Math.cos(a) * u, -574 + Math.sin(a) * u, a, w, d)
    register(t, 4.24, 1.08)
    for (const s of [-4, 4]) register(t + s, 0.19, 0.19)
  }
  const lib = library(display)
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
  const people = footTraffic(root, terrain, obstacles)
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
