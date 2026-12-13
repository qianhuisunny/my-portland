import * as T from 'three'
import { edges } from './blocks.js'
import { buildMap } from '../model.js'

export function districtBlocks(map, rise, style) {
  return map.blocks.map(([id, kind, levels, h, ring]) => {
    const box = new T.Box2().setFromPoints(ring.map(([x, z]) => new T.Vector2(x, z)))
    const { x, y: z } = box.getCenter(new T.Vector2())
    const area = ring.slice(1).reduce((s, [u, v], i) => s + ring[i][0] * v - ring[i][1] * u, 0) / 2
    const { type, color } = style(id, kind, levels, h)
    return {
      id,
      kind,
      levels,
      ring,
      h,
      x,
      z,
      type,
      area: Math.abs(area),
      flip: area > 0,
      color,
      base: rise(x, z),
      bays: new Map(),
      box,
    }
  })
}

export function visibleShop(shops, x, z, yaw, open) {
  let best = 11,
    found
  const dx = -Math.sin(yaw),
    dz = -Math.cos(yaw)
  for (const shop of shops) {
    const u = Math.cos(shop.a),
      v = Math.sin(shop.a)
    const d = (shop.x - x) * v - (shop.z - z) * u
    const facing = dx * v - dz * u
    if (d < 0 || facing < 0.22 || d / facing > best) continue
    const t = d / facing
    const offset = Math.abs((x + t * dx - shop.x) * u + (z + t * dz - shop.z) * v)
    if (offset > shop.w / 2 + 0.04) continue
    // Avoid discovering a rear tenant through an intervening solid shell.
    if (open && !open(x + t * 0.5 * dx, z + t * 0.5 * dz)) continue
    best = t
    found = shop
  }
  return found
}

export function districtBase(scene, { map, blocks, windows, rise, detail, aprons = [] }) {
  const data = [
    ...blocks.map((b) => ['block', b.h, b.ring]),
    ...aprons.map((p) => ['apron', 0, p]),
    ...map.lots.map((p) => ['lot', 0, p]),
    ...(map.water ?? []).map((p) => ['water', 0, p]),
    ...map.greens.map((p) => ['green', 0, p]),
  ]
  const atlas = typeof document === 'undefined' ? { add() {}, finish() {} } : undefined
  const terrain = buildMap(
    scene,
    {
      data,
      blocks,
      windows,
      rise,
      details: detail,
      district: { plazas: detail.plazas, creek: [], bays: [], extent: map.extent, tracks: map.tracks },
      marketSpace: () => false,
    },
    atlas,
  )
  // Each facade blocks the player's radius. Also reject map clicks inside shells.
  for (const b of blocks) {
    edges(b, (x, z, a, w) => terrain.rect(x, z, a, w, 0.15))
  }
  const areas = new Map()
  const key = (x, z) => Math.floor(x / 32) * 1000 + Math.floor(z / 32)
  for (const b of blocks) {
    const { min, max } = b.box
    for (let x = Math.floor(min.x / 32) * 32; x <= max.x; x += 32)
      for (let z = Math.floor(min.y / 32) * 32; z <= max.y; z += 32) {
        const id = key(x, z)
        if (!areas.has(id)) areas.set(id, [])
        areas.get(id).push(b)
      }
  }
  const outside = (x, z) => {
    for (const { box, ring } of areas.get(key(x, z)) || []) {
      if (x < box.min.x || x > box.max.x || z < box.min.y || z > box.max.y) continue
      let inside = false
      for (let i = 1; i < ring.length; i++) {
        const [u, v] = ring[i - 1],
          [a, b] = ring[i]
        if (v > z !== b > z && x < u + ((z - v) * (a - u)) / (b - v)) inside = !inside
      }
      if (inside) return false
    }
    return true
  }
  return { terrain, outside }
}
