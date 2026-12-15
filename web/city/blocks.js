import district from '../../world/city/district.json' with { type: 'json' }
import data from '../../world/map.json' with { type: 'json' }
import layout from '../../world/watson/facades.json' with { type: 'json' }
import { rise } from './grade.js'

// The center pillar at the Happy Lamb entrance separates two doors.
export function mallPosts(building, edge, width) {
  if (building.id === 317887960 && edge === 4) return [-7.33, 1.3, 7.33]
  const count = Math.ceil(width / 8)
  return Array.from({length:count}, (_,i) => (i + .5) * width / count - width / 2)
}

const residential = /house|detached|apartments|residential|terrace/
const heights = new Map([
  // Small OSM buildings at either end of the platform include map pylons.
  [327190175, 2.78],
  [327190215, 2.78],
  [1090620857, 2.56],
  [97898731, 21],
  [97898751, 20],
  [915322837, 18.5],
  [96737741, 10.6],
  [1027654720, 11],
  [130696049, 15],
  [234684388, 6.4],
  [367864242, 4.1],
])
const palette = {
  brick: [0x9c5741, 0x8d5037, 0x885448, 0x704443, 0x98604d],
  wood: [0x9fada1, 0x899494, 0xa5947d, 0x708591, 0xb5afa2, 0xa4a998],
  civic: [0xc3bba8, 0xb6b5ad, 0xbfb09b],
  retail: [0xc5bda9, 0xb8ada0, 0xaaa9a5, 0xccc5b8],
  urban: [0x92867e, 0x6c7278, 0xaba8a0, 0x9e978a],
}
export { randomStream } from './kit.js'
export function edges(b, fn) {
  for (let i = 1; i < b.ring.length; i++) {
    let [x, z] = b.ring[i - 1],
      [X, Z] = b.ring[i]
    if (b.flip) {
      ;[x, X] = [X, x]
      ;[z, Z] = [Z, z]
    }
    const a = Math.atan2(Z - z, X - x),
      w = Math.hypot(X - x, Z - z)
    if (w > 0.3) fn((x + X) / 2, (z + Z) / 2, a, w, i - 1)
  }
}
export const blocks = data
  .filter((d) => d[0] === 'block')
  .map(([, height, ring], index) => {
    const [id, kind, name, levels] = district.blocks[index]
    const xs = ring.map((v) => v[0]),
      zs = ring.map((v) => v[1])
    const minX = Math.min(...xs),
      maxX = Math.max(...xs),
      minZ = Math.min(...zs),
      maxZ = Math.max(...zs)
    const x = (minX + maxX) / 2,
      z = (minZ + maxZ) / 2
    const area = ring.slice(1).reduce((s, [u, v], i) => s + ring[i][0] * v - u * ring[i][1], 0) / 2
    const h = heights.get(id) ?? height
    const mall = x > 470 && z < -405 && z > -695 && x < 740
    const town = x > -180 && x < 315 && z < 80 && z > -211
    const small = Math.abs(area) < 470
    const type = mall
      ? 'retail'
      : id === 96737741
        ? 'brick'
        : id === 97898731 || id === 234684388 || id === 1027654720
          ? 'civic'
          : town && h < 11
            ? 'brick'
            : h > 11 || (z < -406 && z > -605 && x < 120 && x > -180)
              ? 'urban'
              : residential.test(kind) || (small && (z > 52 || z < -710 || x < -330))
                ? 'wood'
                : 'retail'
    const swatches = palette[type]
    const color =
      id === 234665782
        ? 0x625f5b
        : id === 130696049
          ? 0x6b6a63
          : id === 234722862
            ? 0x794334
            : swatches[id % swatches.length]
    return {
      x,
      z,
      ring,
      id,
      kind,
      name,
      h,
      levels: Number(levels) || Math.max(1, Math.floor((h - 1) / 3.2)),
      flip: area > 0,
      area: Math.abs(area),
      type,
      mall,
      town,
      color,
      base: rise(x, z),
      span: Math.hypot(maxX - minX, maxZ - minZ) / 2,
    }
  })

export function isFront(id, x, z) {
  return layout.fronts.some(([i, u, v]) => i === id && Math.hypot(u - x, v - z) < 0.02)
}
export const marketSpace = (x, z) => x > 114 && x < 182 && z > 136 && z < 218
export const buildingByID = new Map(blocks.map((b) => [b.id, b]))
