import { Group } from 'three'
import { site, decks, platforms, buses } from '../../world/tigard/plan.js'
import { car, tree } from '../city/props.js'
import { half, iron, randomStream } from '../city/kit.js'
import { slab, strip, rect, behindNordstrom } from './halls.js'
const stone = 0xe2d8ca,
  brass = 0xb57b45,
  steel = 0x7b817e
function block(root, batch, [id, height, name, p]) {
  const anchor = [58560974, 58560976, 339260421, 961737872].includes(id)
  const color =
    id === 58560976
      ? 0x994f39
      : id === 961737872
        ? 0xcac2b2
        : id === 339260421
          ? 0xc8c8ba
          : id === 58560974
            ? 0xdfc6a0
            : 0xb4ada3
  const cap = slab(root, p, height, anchor ? 0xc8c2b8 : 0xaba8a0)
  cap.castShadow = true
  let best = 0,
    front
  for (let i = 1; i < p.length; i++) {
    const [x, z] = p[i - 1],
      [X, Z] = p[i],
      w = Math.hypot(x - X, z - Z)
    if (id === 961737872 && behindNordstrom((x + X) * 0.5, (z + Z) * 0.5)) continue
    const a = Math.atan2(Z - z, X - x)
    const f = batch.frame((x + X) / 2, (z + Z) / 2, a)
    f.box(color, 0, height / 2, 0, w + 0.059, height, 0.24)
    f.box(steel, 0, height, 0, w + 0.122, 0.34, 0.39)
    if (name && w > best) {
      best = w
      front = f
    }
    if (anchor) {
      f.box(0xb09f88, 0, 0.48, 0, w + 0.09, 0.96, 0.33)
      f.box(id === 58560976 ? 0x502d27 : 0xc2ad93, 0, height - 1.06, 0, w + 0.08, 1.35, 0.34)
      for (let j = 0; j < Math.floor(w / 6); j++)
        f.box(0x988b7c, (j + 0.5) * 6 - w / 2, height / 2, 0, 0.052, height, 0.26)
    }
  }
  if (!anchor && name && best > 10) {
    for (const d of [-1, 1])
      front.sign(
        name,
        0,
        height * 0.72,
        d * 0.25,
        Math.min(10, best * 0.66),
        1.05,
        '#283e42',
        '#fff6e1',
        d === 1 ? 0 : Math.PI,
      )
  }
}
function anchorDoor(batch, x, z, a, name, h, w) {
  const f = batch.frame(x, z, a)
  const brick = name === 'JCPenney'
  f.box(brick ? 0x6a3829 : stone, 0, h * 0.51, 0.26, w + 0.92, h * 0.98, 1.17)
  f.box(brick ? 0x432823 : 0xe8ddcc, 0, h - 1.95, 0.96, w + 1.07, 3.89, 0.37)
  if (name === 'NORDSTROM') f.box(0x857567, 0, h - 1.87, 1.18, w, 2.88, 0.21)
  f.brand(name, 0, h - 1.87, 1.31, w * 0.88, 1.9, 0, 0.103)
  f.box(iron, 0, 4.14, 1.56, w, 0.28, 3.07)
  f.box(0x384751, 0, 2.05, 1, w - 0.67, 3.92, 0.65)
  for (let i = -3; i <= 3; i++) {
    const t = (i * (w - 0.99)) / 7
    f.part('pane', stone, t, 1.95, 1.39, (w - 0.96) / 7, 3.77, 1)
    f.box(steel, t - (w - 0.99) / 14, 1.93, 1.46, 0.09, 3.86, 0.11)
    f.rod(0xe0d4bc, t + 0.13, 1.29, 1.55, 0.041, 0.66)
    f.part('lit', 0xffebbf, t, 3.968, 2.43, 0.135, 0.06, 0.125)
  }
  f.box(steel, 0, 3.07, 1.48, w - 0.59, 0.095, 0.08)
}
function western(batch) {
  const storefronts = [
    [-99.7, -76, 'The Cheesecake Factory', 0xd99358],
    [-76, -69, 'LOVESAC', 0x746254],
    [-69, -61, 'Arc’teryx', 0x393834],
    [-61, -47, 'SEPHORA', 0x1e1f20],
    [-47, -34, 'Avocado', 0xa29c75],
    [-34, -16, 'Altar’d State', 0xbd8670],
    [-16, -6.6, 'YETI', 0x403533],
    [6.6, 21, 'Williams Sonoma', 0xf4e7d3],
    [21, 56.8, 'Pottery Barn', 0xd3c6b9],
  ]
  const rand = randomStream(1025)
  for (const [start, end, name, c] of storefronts) {
    const w = end - start,
      f = batch.frame(-112.27, (start + end) / 2, half)
    const yeti = name === 'YETI',
      kitchen = name === 'Williams Sonoma',
      arch = name === 'Altar’d State' || name.startsWith('The Cheese')
    const h = yeti ? 9.63 : arch ? 11.22 : 10.49
    const frame = arch ? 0x644135 : 0x302c28
    const beauty = name === 'SEPHORA'
    if (!beauty) f.box(0xbba692, 0, 5.37, -3.66, w, 10.74, 0.18)
    else {
      f.box(0xc3b09c, 0, 7.256, -2.26, w, 6.953, 0.217)
      f.box(0xddd4c4, -w / 2 + 1.4725, 1.89, -2.26, 2.945, 3.78, 0.217)
      f.box(0xe2d5c3, 0, 0.016, -1.12, w, 0.04, 2.215)
      f.box(0xf0e9d4, 0, 3.833, -1.12, w, 0.12, 2.215)
      f.box(0xd6cebe, w / 2 - 0.079, 1.908, -1.12, 0.156, 3.792, 2.21)
    }
    f.box(c, 0, h - 0.95, 0, w, 1.95, 0.66)
    f.box(c, 0, h + 0.05, 0, w + 0.12, 0.167, 0.85)
    f.box(frame, 0, h - 1.95, 0.01, w, 0.13, 0.93)
    if (name === 'SEPHORA')
      for (let i = 0; i < 10; i++)
        f.box(i % 2 ? 0xffffff : 0x272625, w * 0.396, 0.5 + i * 0.84, 0.42, w * 0.17, 0.84, 0.115)
    if (['LOVESAC', 'Avocado'].includes(name)) f.box(0xe7e3d8, 0, h - 1.031, 0.398, w * 0.797, 1.43, 0.081)
    f.brand(name, 0, h - 1.053, 0.449, w * 0.789, 1.285, 0, 0.084)
    if (kitchen) {
      f.box(0x4a372b, 0, 6.33, 0.67, w - 2.6, 3.58, 0.17, 0, -0.22)
      for (let i = -1; i <= 1; i++) f.box(0x705343, i * 3.21, 6.33, 0.79, 0.044, 3.57, 0.19, 0, -0.22)
    }
    const n = arch ? 6 : Math.ceil(w / 3.35)
    for (let i = 0; i < n; i++) {
      const width = w / n,
        t = width * (i + 0.5) - w / 2
      const m = h - 2
      f.box(frame, t - width / 2, m * 0.5, 0.075, 0.162, m, 0.23)
      if (!beauty) f.box(c, t - width / 2, m * 0.5, -1.58, 0.126, m, 3.4)
      f.part('pane', stone, t, m * 0.5, 0.1, width - 0.1, m, 1)
      f.box(frame, t, m * 0.52, 0, width, 0.158, 0.33)
      f.box(frame, t, 2.98, 0.07, width, 0.087, 0.16)
      f.box(c, t, 0.224, 0, width, 0.446, 0.5)
      if (beauty) {
        f.part('pane', stone, t, m * 0.5, 0.102, width - 0.1, m, 1, Math.PI)
        for (const k of [-1, 1]) f.box(0x161616, t + k * 0.142, 1.216, 0.155, 0.031, 0.759, 0.119)
        for (let j = 0; j < 5; j++)
          f.box(j % 2 ? 0xffffff : 0x222020, t, 4.469 + j * 0.803, -0.249, width - 0.016, 0.813, 0.156)
        continue
      }
      f.part('bounce', yeti ? 0x987659 : 0xf1d7a0, t, m * 0.245, -3.45, width, m * 0.49, 1)
      f.box(kitchen ? 0x893526 : brass, t, 0.779, -1.34, width * 0.79, 0.751, 1.12)
      for (let j = -1; j <= 1; j++) {
        const u = t + j * 0.58,
          col = [0xa9532c, 0x2f625a, 0xe5ad62, 0x8c4b4d, 0xffedd0][Math.floor(rand() * 5)]
        f.rod(col, u, 1.445, -1.24, 0.367, 0.59)
        f.rod(frame, u, 1.755, -1.24, 0.384, 0.083)
        f.box(0xf1d7a8, u, 2.4, -2.61, 0.52, 0.56, 0.36)
      }
      f.box(0x593f2e, t, 2, -2.54, width - 0.23, 0.11, 0.68)
      f.part('lit', 0xffe1a5, t, 3.91, -1.65, 1.17, 0.056, 0.26)
      if (yeti) {
        // Timber and a second merchandise layer behind the upper transom.
        for (let j = -5; j <= 5; j++) {
          const tint = i === 1 ? 0xdac8b4 : j % 2 ? 0x855231 : 0x9b6032
          f.box(tint, t + (j * width) / 11, 5.86, -0.88, width / 11 - 0.014, 3.77, 0.124)
        }
        f.box(0x403326, t, 3.94, 0.18, width, 0.25, 0.41)
        f.box(0x352b28, t, 7.54, 0.33, width, 0.19, 0.69)
        f.part('lit', 0xffdc91, t, 7.431, -0.331, width - 0.28, 0.051, 0.29)
        for (let j = -1; j < 2; j++) {
          const x = t + j * 0.742
          f.box([0x337066, 0xc7b595, 0x375375][j + 1], x, 0.751, -0.44, 0.661, 0.456, 0.39)
          f.box(0xe3caa4, x, 0.984, -0.44, 0.674, 0.05, 0.399)
          f.box(iron, x, 0.769, -0.234, 0.23, 0.1, 0.026)
        }
      }
      if (kitchen) {
        f.box(0x8a3024, t, 0.673, -0.648, width - 0.14, 0.72, 0.222)
        f.box(0xe9dfc8, t, 1.062, -0.679, width - 0.08, 0.077, 0.498)
        for (const k of [-1, 1]) {
          f.box(0xa34129, t + k * 0.59, 0.697, -0.511, 1.07, 0.51, 0.072)
          f.box(brass, t + k * 0.59, 0.804, -0.46, 0.24, 0.04, 0.041)
          f.rod(0xdfceac, t + k * 0.576, 1.184, -0.712, 0.428, 0.176)
          f.rod(0xf6ede0, t + k * 0.576, 1.272, -0.712, 0.503, 0.041)
        }
        for (let j = -2; j <= 2; j++) {
          f.rod(0x864c31, t + j * 0.373, 2.34, -1.89, 0.291, 0.207)
          f.link(steel, 0.031, [t + j * 0.373, 2.4, -1.89], [t + j * 0.373, 2.97, -1.89])
        }
      }
      if (arch) {
        for (const d of [-1, 1]) {
          let prev = [t + d * width * 0.495, 0.1, 0.27]
          for (let j = 0; j <= 10; j++) {
            const p = [t + d * width * 0.495 * (1 - (j / 10) ** 2), 5.68 + j * 0.359, 0.27]
            f.link(0xffe0ba, 0.156, prev, p)
            prev = p
          }
        }
      }
    }
    for (const d of [-1, 1]) f.box(c, (w / 2 - 0.296) * d, h * 0.49, 0, 0.6, h, 0.69)
  }
  for (const k of [-1, 1]) {
    const f = batch.frame(-106.85, 6.88 * k, half)
    f.box(stone, 0, 5.33, 0, 0.4, 10.66, 10.82)
    f.box(0x766550, 0, 0.31, 0, 0.46, 0.62, 10.77)
  }
  const f = batch.frame(-116.7, 0, half)
  f.box(0xc3b8ab, 0, -0.056, -2.23, 156, 0.12, 4.72)
  f.box(0xb84828, -22, 0.023, 0, 33, 0.071, 0.26)
  f.box(0xb84828, 22, 0.023, 0, 33, 0.071, 0.26)
  for (let i = -3; i <= 3; i++) f.box(0xe7b55d, i * 1.73, 0.025, 3.3, 0.073, 0.024, 6.25, 0.26)
  for (const t of [-15, -9, 9, 15]) {
    f.rod(0xe5dfd2, t, 1.86, -0.57, 0.115, 3.72)
    f.rod(steel, t, 3.74, -0.57, 0.6, 0.086)
    f.part('bulb', 0xffe3b1, t, 3.62, -0.57, 0.4, 0.24, 0.41)
  }
  for (const i of [-32, -18, 19, 35]) tree(batch.frame(-115.3, i), 42 + i, false, true)
}
export function exterior(root, batch) {
  for (const b of site.blocks) block(root, batch, b)
  for (const [x, z, a, n, h, w] of [
    [-113.25, 109.8, half, 'NORDSTROM', 18.4, 15],
    [-75, 166.27, 0, 'NORDSTROM', 18.4, 16],
    [0, -226.25, Math.PI, 'macy’s', 16, 17],
    [-64.6, -140.6, half, 'macy’s', 16, 15],
    [114, -203, Math.PI, 'DICK’S', 13.5, 14],
    [207, -150.1, Math.PI, 'JCPenney', 14.3, 16],
    [228, -79, 0, 'JCPenney', 14.3, 18],
  ])
    anchorDoor(batch, x, z, a, n, h, w)
  western(batch)
  slab(root, site.works, 0.002, 0xb69c7b)
  for (let j = 1; j < site.works.length; j++)
    strip(batch, site.works[j - 1], site.works[j], 1.36, 0.24, 2.72, 0x7e827a)
  for (const [x, z] of platforms) {
    const f = batch.frame(x, z, half)
    f.box(0x344d55, 0, 3.29, 0, 12.8, 0.24, 3.24)
    for (const t of [-5, 0, 5]) {
      f.rod(iron, t, 1.63, 0, 0.15, 3.26)
      for (const k of [-1, 1]) f.link(steel, 0.105, [t, 2.48, 0], [t, 3.22, 1.35 * k])
    }
    f.box(iron, 0, 0.64, 0, 6.8, 0.14, 0.91)
    f.sign('Washington Square TC', 0, 2.85, -0.14, 5.85, 0.54, '#1b4271', '#fffefa')
  }
  for (const [x, z] of buses)
    batch.frame(x, z, half).sign('WASHINGTON SQ', 6.13, 2.83, 0, 1.98, 0.263, '#141918', '#ffc354', -half)
  for (const { id, ring, columns } of decks) {
    const h = id === 113970042 ? 3.63 : 4.27
    slab(root, ring, h, 0x817e77).castShadow = true
    for (let i = 1; i < ring.length; i++) {
      strip(batch, ring[i - 1], ring[i], h - 0.31, 0.48, 0.64, 0xb0aaa0)
      strip(batch, ring[i - 1], ring[i], h + 0.41, 0.19, 0.82, 0xc2bcb0)
    }
    for (const [x, z] of columns) {
      const f = batch.frame(x, z)
      f.box(0xb0aaa1, 0, h / 2, 0, 0.59, h, 0.59)
      f.box(0xbdb5ac, 0, h - 0.28, 0, 6, 0.47, 1.11)
      f.box(0xd8a34e, 0, 0.72, 0, 0.608, 0.66, 0.608)
      f.part('lit', 0xffdfa2, 0, h - 0.31, 2, 0.1, 0.065, 1.31)
    }
  }
}
export function streets(root, batch, asphalt) {
  slab(root, rect(-720, -710, 795, 735), -0.205, 0x879768)
  for (const ring of site.lawns) slab(root, ring, -0.19, 0x719251)
  for (const ring of site.lots) slab(root, ring, -0.122, asphalt)
  for (const { ring } of decks) slab(root, ring, -0.12, asphalt)
  for (const ring of site.mall) slab(root, ring, -0.14, stone)
  slab(root, site.transit, -0.065, 0xbfb8a5)
  slab(root, rect(-125, -108, -107, 57), -0.088, asphalt)
  slab(root, rect(-113, -7.1, -101.49, 7.1), 0.001, 0xb9ada1)
  slab(root, rect(41.22, 94, 62, 126), -0.103, asphalt)
  slab(root, rect(41.27, 103, 48, 116), 0.001, 0xcfc3ad)
  slab(root, rect(70, -11, 95, 11), -0.098, asphalt)
  slab(root, rect(76.11, -7, 83, 7), 0.002, 0xbfb2a2)
  slab(root, rect(146, -151, 156, -133.1), -0.101, asphalt)
  slab(root, rect(-86, -110, -70, -94), -0.075, 0xbfb5ab)
  slab(root, rect(81, -78, 97, -67), -0.098, 0xbab0a6)
  for (const [layer, w, path] of site.roads) {
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        [u, v] = path[i],
        d = Math.hypot(x - u, z - v)
      if (!d) continue
      const f = batch.frame((x + u) / 2, (z + v) / 2, Math.atan2(v - z, u - x))
      if (layer === 'rail') {
        for (const k of [-1, 1]) f.box(iron, 0, -0.09, k * 0.72, d, 0.185, 0.109)
      } else if (layer === 'crossing') {
        for (let j = -d / 2 + 0.26; j < d / 2; j += 0.86) f.box(0xede7ce, j, -0.009, 0, 0.413, 0.028, w)
      } else if (layer === 'walk') {
        f.box(0xc9c1b3, 0, -0.084, 0, d + 0.28, 0.147, w)
      } else {
        f.box(w < 8 ? 0x5b5a57 : 0x4c5151, 0, -0.129, 0, d + 0.68, 0.096, w)
        if (w >= 8) {
          for (let j = -d / 2; j < d / 2 - 1; j += 6) f.box(0xdabe78, j + 0.72, -0.071, 0, 1.57, 0.015, 0.113)
          for (const k of [-1, 1]) f.box(0xded4bf, 0, -0.072, k * (w / 2 - 0.39), d, 0.017, 0.105)
        }
      }
    }
  }
  for (const [x, z, a, k] of site.parks) {
    const f = batch.frame(x, z, a)
    f.box(0xddd6be, 1.36, -0.083, 0, 0.077, 0.02, 4.58)
    if (k < 0) {
      f.box(0xb3a997, 0, 0.019, 0, 2.35, 0.27, 4.66)
      f.box(0x687c43, 0, 0.167, 0, 2.21, 0.04, 4.48)
    }
  }
}
// Swap at cell boundaries with hysteresis. Large static contours stay resident.
export function tiles(root, lib, build, span = 44, detail = 74, range = 164) {
  const cells = new Map()
  function index(x, z, draw) {
    const i = Math.floor(x / span),
      j = Math.floor(z / span),
      key = i * 1000 + j
    if (!cells.has(key)) cells.set(key, { x: (i + 0.5) * span, z: (j + 0.5) * span, items: [], mode: 0 })
    const cell = cells.get(key)
    cell.items.push(draw)
    return cell
  }
  build(index)
  return (pos, dispose) => {
    for (const cell of cells.values()) {
      const r = pos ? Math.hypot(pos.x - cell.x, pos.z - cell.z) : Infinity
      const mode =
        r < (cell.mode === 2 ? detail + 6 : detail) ? 2 : r < (cell.mode ? range + 13 : range) ? 1 : 0
      if (mode === cell.mode) continue
      if (cell.group) dispose(cell.group)
      cell.mode = mode
      cell.group = null
      if (!mode) continue
      const g = new Group()
      root.add(g)
      const batch = lib.batch(g)
      for (const draw of cell.items) draw(batch, mode === 2)
      batch.finish()
      cell.group = g
    }
  }
}
export function surroundings(index) {
  for (const [i, [x, z]] of site.trees.entries())
    index(x, z, (b, near) => tree(b.frame(x, z), i + 2, i % 4 === 0, near))
  for (const [i, [x, z, a, k]] of site.parks.entries()) {
    if (k < 0) index(x, z, (b, near) => tree(b.frame(x, z, a, 0.19), i + 13, i % 7 === 0, near))
    if (k > 0) index(x, z, (b, near) => car(b.frame(x, z, a + half * (i % 2 ? 1 : -1), -0.086), k, near))
  }
}
