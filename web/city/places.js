import { carts } from './shops.js'
import * as T from 'three'
import { gold, iron, cream, wood, glass, half } from './kit.js'
import { rise } from './grade.js'
import { randomStream } from './blocks.js'
import detail from '../../world/detail.json' with { type: 'json' }

export function precincts(lib, root, terrain, obstacles) {
  const areas = []
  const rng = randomStream(420)
  function area(x, z, build) {
    const group = new T.Group(),
      batch = lib.batch(group)
    root.add(group)
    areas.push({ x, z, group })
    build(batch)
    batch.finish()
  }
  function local(batch, x, z, a) {
    const f = batch.frame(x, z, a, rise(x, z) + terrain.height(x, z))
    f.hit = (t, s, w, d) => {
      const [X, , Z] = f.point(t, 0, s)
      obstacles.rect(X, Z, a, w, d)
    }
    return f
  }
  function table(f, t, s) {
    f.hit(t, s, 1.82, 1.62)
    for (let j = -2; j <= 2; j++) f.box(wood, t, 0.79, s + j * 0.151, 1.87, 0.068, 0.141)
    for (const side of [-1, 1]) {
      f.box(0xb97943, t, 0.46, s + side * 0.696, 1.85, 0.08, 0.33)
      f.box(iron, t + side * 0.66, 0.44, s, 0.075, 0.092, 1.64)
      for (const q of [-1, 1])
        f.link(iron, 0.079, [t + side * 0.66, 0.01, s + q * 0.53], [t + side * 0.66, 0.76, s + q * 0.23])
    }
  }
  function canopy(f, w, d, c, y = 2.43) {
    f.part('tent', c, 0, y + 0.42, 0, w, 0.89, d)
    for (const i of [-1, 1]) {
      f.box(c, 0, y - 0.08, (i * d) / 2, w, 0.2, 0.04)
      f.box(c, (i * w) / 2, y - 0.08, 0, 0.04, 0.2, d)
      for (const j of [-1, 1]) {
        f.rod(cream, i * (w / 2 - 0.12), y / 2, j * (d / 2 - 0.12), 0.057, y)
        f.hit(i * (w / 2 - 0.12), j * (d / 2 - 0.12), 0.08, 0.08)
      }
    }
    f.rod(0xefd294, 0, y + 0.9, 0, 0.078, 0.14)
  }
  function person(f, t, s, j) {
    const c = [0x436460, 0x935032, 0x877445, 0x415370, 0x712d36, 0xa2a197][j % 6]
    const skin = [0xaa6b42, 0xdca87c, 0x8a533a][j % 3]
    const h = 0.96 + rng() * 0.12
    f.part('crown', skin, t, 1.593 * h, s, 0.23, 0.314, 0.257)
    f.part('crown', 0x302720, t, 1.684 * h, s - 0.018, 0.273, 0.221, 0.294)
    if (j % 3 === 0) {
      f.part('crown', 0xb45324, t, 1.737 * h, s, 0.31, 0.182, 0.31)
      f.box(0x873421, t, 1.693 * h, s + 0.123, 0.259, 0.038, 0.153)
    }
    for (const side of [-1, 1]) {
      f.part('crown', 0x292528, t + 0.046 * side, 1.594 * h, s + 0.109, 0.021, 0.029, 0.019)
      f.part('crown', skin, t + 0.108 * side, 1.563 * h, s, 0.042, 0.071, 0.071)
    }
    f.box(0x614335, t, 1.523 * h, s + 0.095, 0.052, 0.012, 0.017)
    f.rod(c, t, 1.17 * h, s, 0.42, 0.589 * h)
    f.box(0x272c32, t, 1.154 * h, s + 0.2, 0.023, 0.514 * h, 0.015)
    f.rod(j % 2 ? 0xc58a4e : 0x42484c, t, 1.449 * h, s, 0.307, 0.117)
    if (j % 2) {
      f.rod(cream, t + 0.153, 1.201 * h, s + 0.253, 0.089, 0.165)
      f.rod(iron, t + 0.153, 1.292 * h, s + 0.253, 0.108, 0.022)
    }
    f.part('crown', c, t, 1.39 * h, s, 0.57, 0.24, 0.35)
    for (const i of [-1, 1]) {
      f.link(0x29313c, 0.159, [t + 0.087 * i, 0.93 * h, s], [t + 0.127 * i, 0.097, s + i * 0.061])
      f.box(0x40352d, t + 0.126 * i, 0.052, s + 0.047 + i * 0.06, 0.139, 0.105, 0.277)
      f.link(c, 0.136, [t + 0.2 * i, 1.38 * h, s], [t + 0.272 * i, 1.109 * h, s + 0.045])
      f.link(c, 0.115, [t + 0.272 * i, 1.109 * h, s + 0.045], [t + 0.17 * i, 1.074 * h, s + 0.225])
      f.part('crown', skin, t + 0.16 * i, 1.059 * h, s + 0.256, 0.104, 0.155, 0.12)
    }
    f.hit(t, s, 0.34, 0.36)
  }

  area(100, -40, (b) => {
    for (let j = 0; j < 4; j++) {
      const x = 83 + j * 14,
        z = -46 + (x - 64) * 0.149
      const f = local(b, x, z, 0.148)
      canopy(f, 6.3, 5.8, 0xfff6db, 2.51)
      for (const side of [-1, 1]) {
        table(f, 0, side * 1.48)
        for (let i = 0; i < 5; i++)
          f.box(i % 2 ? 0x4c4946 : 0x9c5439, 0, 0.16 + i * 0.17, side * 2.9, 6.18, 0.143, 0.062)
        f.hit(0, side * 2.9, 6.18, 0.08)
      }
      if (j % 2) person(f, -2.11, 1.71, j)
      for (let n = 0; n < 4; n++) f.rod(gold, n - 1.5, 2.19, 0, 0.087, 0.118)
    }
    // Timber distribution line on the south side of the pedestrian block.
    const f = local(b, 105, -32, 0.148)
    for (let j = -1; j <= 1; j++) {
      f.rod(0x74533d, j * 24, 5, 0, 0.226, 10)
      f.hit(j * 24, 0, 0.25, 0.25)
      f.box(wood, j * 24, 9.52, 0, 0.17, 0.166, 2.66)
      for (const side of [-1, 0, 1]) {
        f.rod(0x577368, j * 24, 9.71, side, 0.145, 0.29)
        if (j < 1)
          for (let k = 0; k < 8; k++) {
            const pt = (n) => [j * 24 + n * 3, 9.84 - 0.82 * Math.sin((n * Math.PI) / 8), side]
            f.link(iron, 0.031, pt(k), pt(k + 1))
          }
      }
    }
  })

  area(146, 178, (b) => {
    const goods = [
      'ORCHARD • PEARS',
      'FRESH CUT FLOWERS',
      'OREGON BERRIES',
      'LOCAL HONEY',
      'BREAD & PASTRY',
      'MUSHROOMS',
      'FARM GREENS',
      'CIDER',
    ]
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 9; j++) {
        // Leave the mapped east-west planting strip clear. The two inner
        // counters face the walking aisle, not the back of the next tent.
        const dx = [-19, -6, 6, 19][i],
          dz = j < 5 ? -20.27 + j * 4.05 : 4.7 + (j - 5) * 4.05
        const x = 149 + dx * 0.989 - dz * 0.148,
          z = 176 + dz * 0.989 + dx * 0.148
        const angle = 0.149 + (i < 2 ? -half : half)
        const f = local(b, x, z, angle)
        const idx = (j * 3 + i) % goods.length,
          c = [0x9b4134, 0x316451, 0xd89a3e, 0xfcf2da, 0x325679][(j + 2 * i) % 5]
        canopy(f, 3.87, 3.9, j % 3 ? 0xf9edd6 : c)
        f.sign(goods[idx], 0, 2.14, 1.97, 3.52, 0.43, ['#395440', '#782a28', '#875122'][j % 3])
        f.box(c, 0, 0.431, 1.09, 3.53, 0.84, 0.95)
        f.hit(0, 1.09, 3.52, 0.95)
        for (let k = -2; k <= 2; k++) {
          const u = k * 0.68
          const color = [0xabc344, 0xe7a243, 0x603562, 0xd89424, 0xde9950, 0xd7b897, 0x4f832e, 0xd08021][idx]
          f.box(wood, u, 0.878, 1.09, 0.633, 0.16, 0.74)
          f.box(0x613e2a, u, 0.968, 1.09, 0.565, 0.024, 0.658)
          if (idx === 1) {
            f.rod(0x647279, u, 1.073, 1.069, 0.33, 0.29)
            for (let t = 0; t < 7; t++) {
              const X = u + Math.sin(t * 2.4) * 0.235,
                Z = 1.08 + Math.cos(t * 2.4) * 0.232,
                h = 1.42 + rng() * 0.169
              f.link(0x4c753d, 0.018, [u, 1.08, 1.073], [X, h, Z])
              f.part(
                'crown',
                [0xffb133, 0xbf4134, 0xffd943, 0xf8eee0][(t + j) % 4],
                X,
                h,
                Z,
                0.146,
                0.157,
                0.14,
              )
            }
          } else
            for (let l = 0; l < 6; l++) {
              const X = u + ((l % 3) - 1) * 0.182,
                Z = 0.94 + Math.floor(l / 3) * 0.295
              const h = 1.047 + rng() * 0.037
              if (idx === 3 || idx === 7) {
                const bottle = idx === 7
                f.rod(color, X, bottle ? 1.152 : 1.068, Z, 0.145, bottle ? 0.34 : 0.18)
                f.rod(cream, X, bottle ? 1.153 : 1.066, Z, 0.15, 0.08)
                if (bottle) f.rod(color, X, 1.36, Z, 0.07, 0.092)
                f.rod(iron, X, bottle ? 1.421 : 1.164, Z, bottle ? 0.074 : 0.157, 0.03)
              } else if (idx === 5) {
                f.rod(cream, X, h, Z, 0.093, 0.183)
                f.part('crown', color, X, h + 0.089, Z, 0.172, 0.108, 0.172)
              } else {
                const size = idx === 4 ? 0.259 : idx === 6 ? 0.233 : 0.18
                f.part(
                  'crown',
                  idx === 2 && k % 2 === 0 ? 0xae3026 : color,
                  X,
                  h,
                  Z,
                  0.173,
                  idx === 0 ? 0.22 : 0.159,
                  size,
                )
                if (idx === 0) f.rod(wood, X, h + 0.113, Z, 0.023, 0.067)
              }
            }
        }
        person(f, -0.81, 0.18, i + j)
        if ((j + i) % 3 === 0 || (j === 8 && i === 2)) {
          const [X, , Z] = f.point(0.583, 0, 2.329)
          person(local(b, X, Z, angle + Math.PI), 0, 0, i + j + 3)
        }
      }
    const f = local(b, 150, 211, 0.148)
    for (const x of [-4, 4]) {
      f.rod(iron, x, 2, 0, 0.112, 4)
      f.hit(x, 0, 0.12, 0.12)
    }
    f.box(iron, 0, 3.45, 0, 8.3, 1.05, 0.154)
    f.sign('BEAVERTON FARMERS MARKET', 0, 3.45, 0.098, 8.22, 1, '#2d5848')
    f.sign('BEAVERTON FARMERS MARKET', 0, 3.45, -0.098, 8.22, 1, '#2d5848', '#fff0ce', Math.PI)
  })
  area(-91, -362, (b) => {
    const colors = [0xa5492c, 0x2e5650, 0xdd972d, 0x435970, 0x8b3139, 0x768445, 0xf4e6cc]
    function cart({ x, z, a, name }, j) {
      const f = local(b, x, z, a),
        c = colors[j % 7]
      f.hit(0, 0, 4.54, 2.53)
      f.box(c, 0, 0.654, 0, 4.58, 0.798, 2.53)
      f.box(c, 0, 2.519, 0, 4.58, 0.526, 2.53)
      f.box(c, 0, 1.66, -1.207, 4.58, 1.23, 0.116)
      for (const side of [-1, 1]) f.box(c, side * 2.22, 1.66, 0, 0.145, 1.23, 2.53)
      f.box(c, 1.67, 1.66, 1.196, 1.199, 1.23, 0.14)
      f.box(c, -2.131, 1.66, 1.196, 0.327, 1.23, 0.14)
      f.box(0x435352, -0.423, 1.7, -0.83, 3.24, 1.329, 0.079)
      f.box(0xbebab0, -0.423, 1.312, -0.636, 3.29, 0.079, 0.466)
      f.part('lit', 0xffc564, -0.424, 2.142, -0.647, 2.414, 0.067, 0.172)
      for (let k = 0; k < 6; k++) f.rod(colors[(k + j) % 7], k * 0.416 - 1.62, 1.49, -0.571, 0.184, 0.316)
      f.box(iron, 0.287, 1.208, 0.7, 0.528, 0.38, 0.46)
      f.box(cream, 0, 2.83, 0, 4.71, 0.176, 2.7)
      f.box(0xa5a7a2, -1.1, 3.13, 0.08, 0.98, 0.55, 0.85)
      f.rod(iron, 1.28, 3.24, -0.3, 0.38, 0.81)
      f.box(iron, -0.42, 1.67, 1.359, 0.068, 1.21, 0.064)
      if (j % 3 === 1)
        for (let n = 0; n < 7; n++) {
          f.box(n % 2 ? cream : c, -1.8 + n * 0.46, 2.25, 2.175, 0.463, 0.234, 0.052)
        }
      if (j % 3 === 0) {
        f.box(wood, 0.38, 0.486, 2.29, 0.644, 0.955, 0.17)
        f.sign('MENU', 0.38, 0.76, 2.391, 0.561, 0.19)
        for (let n = 0; n < 5; n++) f.box(cream, 0.38, 0.58 - 0.073 * n, 2.382, 0.416, 0.015, 0.023)
        f.hit(0.38, 2.29, 0.644, 0.19)
      }
      if (j % 4 === 1 || j % 5 === 2) person(f, -0.84, 2.284, j)
      f.box(cream, -0.42, 1.04, 1.443, 3.32, 0.076, 0.54)
      f.box(cream, -0.42, 2.36, 1.72, 3.25, 0.082, 0.94, 0, -0.15)
      f.box(iron, 0, 2.85, 1.34, 3.96, 0.72, 0.12)
      f.brand(name, 0, 2.85, 1.415, 3.83, 0.647)
      f.box(cream, 1.58, 1.66, 1.28, 0.68, 1.25, 0.11)
      for (let i = 0; i < 6; i++) {
        f.box(iron, 1.58, 2.03 - i * 0.146, 1.349, 0.48, 0.023, 0.024)
        f.rod(colors[(i + j) % 7], i * 0.21 - 1.76, 1.22, 1.42, 0.119, 0.291)
      }
      for (const d of [-1, 1]) f.part('tire', iron, d * 1.4, 0.351, 1.22, 0.68, 0.68, 0.21)
    }
    carts.forEach(cart)
    const f = local(b, -93, -368, 0.15)
    f.part('disc', 0x568447, 0, 0.046, 0, 13, 0.01, 18)
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 3; k++) {
        const P = f.point((k - 1) * 3.29, 0, j * 3.39 + 9)
        const t = local(b, P[0], P[2], 0.15)
        table(t, 0, 0)
        if ((j + k) % 3 !== 0) {
          // Seated visitors share the picnic table's collision volume.
          const side = (j + k) % 2 ? 1 : -1,
            u = (k - 1) * 0.288,
            s = 0.704 * side
          const c = colors[(j * 2 + k) % 7]
          t.rod(c, u, 0.806, s, 0.395, 0.608)
          t.part('crown', 0xc18d61, u, 1.233, s, 0.237, 0.326, 0.257)
          t.part('crown', iron, u, 1.324, s + 0.044 * side, 0.266, 0.231, 0.28)
          t.rod(cream, u, 0.928, 0.169 * side, 0.114, 0.204)
          t.rod(iron, u, 1.037, 0.169 * side, 0.131, 0.023)
          for (const i of [-1, 1]) {
            const a = u + i * 0.101
            t.link(0x23384a, 0.178, [a, 0.563, s], [a, 0.546, s - 0.294 * side])
            t.link(0x23384a, 0.153, [a, 0.549, s - 0.294 * side], [a, 0.093, s - 0.359 * side])
            t.box(iron, a, 0.069, s - 0.381 * side, 0.156, 0.136, 0.289)
            t.link(c, 0.135, [u + i * 0.184, 1.033, s], [u + i * 0.21, 0.881, s - 0.377 * side])
            t.link(0xc18d61, 0.077, [u + i * 0.21, 0.881, s - 0.377 * side], [a, 0.909, 0.167 * side])
          }
        }
        if (k === 1 && j % 2 === 0) canopy(t, 3.1, 3.1, cream)
      }
    for (let j = 0; j < 5; j++) person(f, 8, 4 - j * 3, j)
    for (let j = 0; j < 3; j++) {
      const g = local(b, -92 + 4 * j, -389 + j * 19, 0.17)
      for (let i of [-1, 1]) {
        g.rod(iron, 10 * i, 2.43, 0, 0.092, 4.86)
        g.hit(10 * i, 0, 0.12, 0.12)
      }
      for (let i = 0; i < 16; i++) {
        const p = (k) => [k * 1.25 - 10, 4.82 - 0.76 * Math.sin((k * Math.PI) / 16), 0]
        g.link(iron, 0.027, p(i), p(i + 1))
        g.rod(0xffd270, ...p(i), 0.131, 0.2)
      }
    }
    const gate = local(b, -102, -390, 1.81)
    gate.box(iron, 0, 3.74, 0, 7.4, 1.17, 0.21)
    for (const t of [-3.42, 3.42]) {
      gate.rod(iron, t, 1.84, 0, 0.17, 3.7)
      gate.hit(t, 0, 0.17, 0.17)
    }
    gate.sign('BG’S  FOOD  CARTEL', 0, 3.74, 0.134, 7.31, 1.1, '#263638', '#f5c678')
  })
  area(-11, -506, (b) => {
    // Concentric walls and segmented turf along the inner radius of The Round.
    for (let i = 0; i < 26; i++) {
      const a = (i - 12.5) * 0.099 - 0.338
      for (const r of [14, 18, 22]) {
        const x = -11 + Math.sin(a) * r,
          z = -511 - Math.cos(a) * r
        if (i === 6 || i === 7 || i === 16 || i === 17 || x < -32 || z < -539) continue
        const f = local(b, x, z, a)
        f.box(0x637b41, 0, 0.034, 0, r * 0.101, 0.065, 3.98)
        f.box(0xbbb1a1, 0, 0.19, 1.84, r * 0.103, 0.39, 0.37)
      }
    }
    for (const [i, [, p]] of districtPlatforms().entries()) {
      const x = (Math.min(...p.map((v) => v[0])) + Math.max(...p.map((v) => v[0]))) / 2
      const z = (Math.min(...p.map((v) => v[1])) + Math.max(...p.map((v) => v[1]))) / 2
      const f = local(b, x, z, -0.342)
      for (const t of [-7, 0, 7]) {
        f.link(iron, 0.128, [t, 2.15, 0], [t, 3.37, 1.48])
        f.link(iron, 0.128, [t, 2.15, 0], [t, 3.37, -1.48])
      }
      for (const side of [-1, 1]) {
        f.box(iron, 0, 3.47, side * 0.94, 19, 0.085, 1.91, 0, -side * 0.13)
        f.box(0x527483, 0, 3.61, side * 1.83, 19, 0.14, 0.11)
      }
      f.box(0x2c414e, 10, 1, 0, 1.06, 2, 0.65)
      f.hit(10, 0, 1, 0.7)
      f.sign('Tickets', 10, 1.61, 0.346, 0.99, 0.235)
      f.box(0x9dbccd, 10, 1.13, 0.34, 0.69, 0.55, 0.037)
      f.box(iron, -4, 0.48, 0, 3, 0.11, 0.65)
      f.hit(-4, 0, 3, 0.65)
      for (const t of [-5, -3]) f.rod(iron, t, 0.26, 0, 0.1, 0.52)
      for (let j = 0; j < 3; j++) person(f, 1.53 + j * 1.78, i === 0 ? 0.69 : -0.55, i + j)
      f.sign(
        i === 0 ? '← Hillsboro   •   Red / Blue' : 'Portland   •   Red / Blue →',
        0,
        2.38,
        i === 0 ? 0.198 : -0.198,
        5.57,
        0.36,
        '#244062',
        '#ffffff',
        i === 0 ? 0 : Math.PI,
      )
    }
    // An original twisting blue steel marker at the mapped Ribbon plaza.
    const f = local(b, 50, -579, 0)
    f.rod(cream, 0, 0.32, 0, 3, 0.68)
    f.hit(0, 0, 2.4, 2.4)
    for (let j = 0; j < 32; j++) {
      const P = (t) => [Math.sin(t * 0.21) * 1.6, 0.69 + t * 0.321, Math.cos(t * 0.21) * 0.81]
      f.link(0x217a9b, 0.68, P(j), P(j + 1))
    }
  })
  return (pos) => {
    for (const { x, z, group } of areas) group.visible = Math.hypot(x - pos.x, z - pos.z) < 254
  }
}
const districtPlatforms = () => detail.platform.filter(([n]) => n === 'Beaverton Central')
