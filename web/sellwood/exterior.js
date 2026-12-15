import * as T from 'three'
import { blocks, map, poles, planters, racks, rise, trees, directoryByKey } from './district.js'
import { palette, release, iron, wood, brass, linen, seeded } from './shapes.js'
import { front } from './windows.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import model from '../../world/sellwood/phonograph.glb?url'
import lamp from '../../world/sellwood/lamp.png?url'

const stone = 0xc2b497,
  trim = 0xe4cfaa
const colours = {
  335994723: 0xdfc69f,
  335994693: 0xdbc188,
  335994736: 0x9a3929,
  335994744: 0xe4c899,
  335994726: 0x9b533c,
  290626810: 0xb7a68f,
  335994739: 0x804437,
  316032156: 0xe8dec5,
  316032160: 0x9f9991,
  316032172: 0x9f9991,
  316032168: 0x9f9991,
  32353148: 0x9a4c36,
  290626811: 0x914735,
  290626812: 0x914735,
  290626813: 0x914735,
  351734750: 0xc7ae83,
  351734625: 0x874732,
  351734746: 0x874732,
  351734735: 0x874732,
  351734761: 0x874732,
  351734762: 0x874732,
}
// Street-facing unverified bays have no trade names. Cut a shallow physical
// display into each wall rather than rendering upper-storey cards at eye level.
function bay(f, b, w, near, start = -w / 2) {
  const { box, part, rod } = f
  const count = Math.max(1, Math.round(w / 2.75)),
    step = w / count
  const color = b.id === 335994693 ? 0x813c2a : iron
  for (let j = 0; j < count; j++) {
    const t = start + step * (0.5 + j)
    box(0x494038, t, 1.487, -1.286, step, 3.32, 0.129)
    for (const d of [-1, 1]) box(0x65503d, t + d * (step / 2 - 0.051), 1.483, -0.591, 0.11, 3.276, 1.357)
    box(color, t, 2.936, -0.569, step, 0.31, 1.427)
    box(color, t, 0.132, -0.559, step, 0.71, 1.425)
    box(trim, t, 0.503, 0.056, step, 0.067, 0.297)
    box(color, t, 2.34, 0.042, step, 0.074, 0.158)
    box(color, t, 1.669, 0.036, 0.067, 2.341, 0.144)
    if (!near) continue
    part('pane', 0xffffff, t, 1.61, 0.04, step - 0.08, 2.46, 1)
    box(wood, t, 0.82, -0.692, step * 0.75, 0.573, 0.384)
    box(trim, t, 1.118, -0.69, step * 0.8, 0.043, 0.444)
    for (let k = -1; k <= 1; k++) {
      const c = [0xb36948, 0xb9925e, 0x878d5a, 0x537673][(j + b.id + k) % 4]
      rod(c, t + k * step * 0.169, 1.26, -0.71, 0.137, 0.243)
      rod(brass, t + k * step * 0.169, 1.398, -0.71, 0.082, 0.063)
    }
    if (j % 2 === 0) {
      rod(iron, t, 2.53, -0.887, 0.026, 0.495)
      part('light', 0xffcb78, t, 2.254, -0.887, 0.2, 0.22, 0.2)
      part('shade', brass, t, 2.348, -0.887, 0.369, 0.183, 0.369)
    }
  }
}
function returnsToStreet(b, e) {
  if (
    b.x < -10 &&
    b.x > -39 &&
    b.z > 119 &&
    b.z < 150 &&
    e.z >= 133.7 &&
    e.z <= 138.5 &&
    Math.abs(Math.cos(e.a)) > 0.96 &&
    e.w > 3.1
  )
    return true
  if (e.w < 5.8) return false
  const s = Math.cos(e.a)
  return (
    (s > 0.92 && [335994693, 335994723, 290626812, 316032173].includes(b.id)) ||
    (s < -0.92 && [221409279, 316032166, 335994706, 290626810, 335994726].includes(b.id))
  )
}

function facade(batch, b, near, white) {
  const { id, h, y } = b
  const colour = white
    ? 0xf3f1e9
    : (colours[id] ??
      (b.trade
        ? [0x93482e, 0xd1bdaa, 0x9c5744, 0x9b7963, 0x9c644c, 0xb49b7d]
        : [0x8b9c8b, 0xb9b59d, 0x878e91, 0xc9b894, 0x90a398, 0xb29477])[id % 6])
  for (const e of b.edges) {
    const { x, z, a, w } = e
    const f = batch.frame(x, z, a, y),
      { box, card } = f
    const named = e.shops && !white
    const visible =
      (x * Math.sin(a) > 0 && Math.abs(x) < 18 && Math.abs(Math.sin(a)) > 0.83) ||
      (z * Math.cos(a) < 0 && Math.abs(z) < 19 && Math.abs(Math.cos(a)) > 0.83)
    const unlettered =
      !named && !white && b.trade && ((visible && w > 2.22 && h >= 3.86) || returnsToStreet(b, e))
    const base = named || unlettered ? 3.08 : Math.min(-0.51, rise(x, z) - y - w * 0.036 - 0.18)
    const kind = white
      ? 'box'
      : b.house || [335994693, 335994736, 335994740, 316032168, 316032172, 316032160].includes(id)
        ? 'siding'
        : b.trade && id !== 316032156 && id !== 335994723
          ? 'brick'
          : 'box'
    f.part(kind, colour, 0, (base + h) / 2, -0.077, w + 0.028, h - base, 0.172)
    if (white) continue
    if (named) {
      for (const s of e.shops) front(f, s, near)
      if (e.remainder > 0.01) bay(f, b, e.remainder, near, w / 2 - e.remainder)
    }
    if (w < 1.28) continue
    box(b.house ? iron : stone, 0, h - 0.047, -0.025, w + 0.13, 0.15, 0.329)
    if (b.trade) {
      box(colour, 0, h - 0.237, 0.03, w + 0.16, 0.17, 0.243)
      box(iron, 0, h - 0.384, 0.008, w, 0.062, 0.12)
      if (h > 6.2) {
        box(trim, 0, 4.42, 0.044, w, 0.202, 0.304)
        box(wood, 0, 4.276, 0.034, w, 0.075, 0.208)
      }
      if (near && w > 3 && visible) {
        for (let k = -w / 2 + 0.24; k < w / 2; k += 0.44)
          box(colour, k, h - 0.394, 0.094, 0.184, 0.173, 0.183)
      }
    }
    if (unlettered) bay(f, b, w, near)
    const bottom = b.trade ? 4.56 : 0.602
    const floors = Math.max(0, Math.floor((h - bottom + 0.45) / 2.86))
    if (w < 1.86 || !floors) continue
    const count = Math.max(1, Math.floor(w / (b.house ? 3.6 : 2.87))),
      step = w / count
    const H = (h - bottom) / floors
    for (let i = 0; i < floors; i++) {
      for (let j = 0; j < count; j++) {
        const t = -w / 2 + step * (j + 0.5),
          Y = bottom + (i + 0.475) * H
        const W = Math.min(step * 0.59, 1.67),
          height = Math.min(H * 0.57, 1.91)
        card([256 * ((id + i + j) % 8), 0, 256, 256], t, Y, 0.071, W, height)
        if (near) {
          box(b.house ? linen : trim, t, Y, 0.031, W + 0.17, height + 0.15, 0.065)
          box(stone, t, Y - height / 2 - 0.086, 0.09, W + 0.25, 0.126, 0.247)
          box(b.trade ? trim : linen, t, Y + height / 2 + 0.081, 0.071, W + 0.246, 0.121, 0.157)
        }
      }
    }
  }
  const roof = batch.frame(b.x, b.z, 0, y)
  if (!white && b.house) {
    roof.part(
      'roof',
      id % 2 ? 0x4b514c : 0x634338,
      0,
      h + 0.836,
      0,
      b.r - b.l + 0.38,
      1.855,
      b.s - b.n + 0.38,
    )
    if (near) roof.box(0x834332, 0.4, h + 1.23, 1, 0.72, 2.21, 0.56)
  }
  if (white) return
  if (id === 335994693 || id === 351734750) {
    const wall = b.edges.find((e) => e.shops),
      f = batch.frame(wall.x, wall.z, wall.a, y)
    const red = id === 335994693 ? 0x973c2c : 0x49372b
    const span = id === 335994693 ? 4.37 : wall.w + 1,
      depth = id === 335994693 ? 2.17 : 8
    for (let i = -17; i <= 17; i++) {
      const dh = (1 - Math.abs(i / 18)) * span * 0.37
      f.box(0xdfcfab, (span * i) / 35, h + dh * 0.5, -0.09, span / 35 + 0.003, dh, 0.23)
    }
    for (const side of [-1, 1]) {
      f.box(
        red,
        span * side * 0.25,
        h + span * 0.2,
        -depth * 0.5 + 0.32,
        span * 0.667,
        0.168,
        depth,
        0,
        0,
        -0.637 * side,
      )
      f.box(red, side * (wall.w / 2 - 0.14), h / 2, 0.131, 0.222, h, 0.219)
    }
    f.box(red, 0, h + 0.437, 0.093, 1.104, 0.987, 0.183)
    f.card([0, 0, 256, 256], 0, h + 0.437, 0.192, 0.875, 0.842)
  }
  if (id === 335994736) {
    roof.box(0x552e23, 0, h + 0.39, 0, 3.86, 1.162, 3.04)
    roof.box(iron, 0, h + 1.064, 0, 4.44, 0.169, 3.54)
    for (const j of [-1, 0, 1]) roof.box(0x627980, 1.961, h + 0.536, j * 0.883, 0.104, 0.581, 0.692)
  }
  if (id === 290626812)
    batch
      .frame(-19.9, -9.675, 0, b.y)
      .sign('SELLWOOD  1912', 0, 7.39, 0.156, 7.4, 0.61, null, '#dec8ae', 'bold 44px Georgia')
}

// Reusable roof silhouettes also close non-rectangular outlines in map view.
function roofMesh() {
  const p = []
  for (const b of blocks) {
    const ring = b.p.slice(0, -1).map((q) => new T.Vector2(...q))
    for (const face of T.ShapeUtils.triangulateShape(ring, []))
      for (const i of face) p.push(ring[i].x, b.y + b.h - 0.027, ring[i].y)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  geo.computeVertexNormals()
  const material = new T.MeshLambertMaterial({ side: T.DoubleSide })
  const mesh = new T.Mesh(geo, material)
  mesh.receiveShadow = true
  return mesh
}

function tree(f, i, fir, d, near) {
  const rnd = seeded(781 * i + 14)
  const h = (fir ? 10 : 5.15) + Math.min(fir ? 12 : 9, d * 0.267) + rnd() * 1.64
  const width = h * (fir ? 0.376 : 0.54 + rnd() * 0.235)
  const H = h * (fir ? 0.89 : 0.681),
    y = h - H / 2
  const colors = fir
    ? [0x22503e, 0x345a46, 0x4b6544]
    : [0xb0772e, 0x798a46, 0xd87a28, 0x986031, 0xb99b40, 0x577f45, 0xa84225, 0x738442]
  const rect = [(fir ? i % 3 : 3 + (i % 5)) * 256, 256, 256, 256]
  f.rod(0x614436, 0, h * 0.326, 0, 0.095 + Math.min(0.55, d * 0.021), h * 0.682)
  for (let n = 0; n < 3; n++)
    f.card(rect, 0, y, 0, width, H, i + (n * Math.PI) / 3, colors[i % colors.length])
  if (!near) return
  for (let j = 0; j < 11; j++) {
    const a = j * 2.4 + i,
      r = width * (0.12 + 0.2 * rnd()),
      x = r * Math.cos(a),
      z = r * Math.sin(a),
      Y = y + H * (rnd() - 0.5) * 0.53
    if (j % 2 === 0) f.beam(0x664632, 0.089, [0, Math.min(Y - h * 0.141, h * 0.443), 0], [x, Y, z])
    for (const k of [0, Math.PI / 2])
      f.card(
        rect,
        x,
        Y,
        z,
        width * 0.514,
        H * 0.477,
        a + k,
        colors[(i + Number(j % 5 === 1)) % colors.length],
      )
  }
  f.rod(0x594938, 0, 0.154, 0, 0.935, 0.036)
  for (let j = 0; j < 12; j++) {
    const a = rnd() * 6.28,
      r = rnd() * 1.7
    f.box(colors[(i + j) % colors.length], r * Math.cos(a), 0.163, r * Math.sin(a), 0.087, 0.003, 0.046, a)
  }
}

function car(f, i, near) {
  const c = [0x8c4136, 0x424647, 0x9a9f92, 0x345463, 0xe1dace, 0x4d655f, 0x80563e][i % 7]
  const high = i % 3 === 0
  f.box(iron, 0, 0.303, 0, 4.084, 0.247, 1.667)
  f.part('body', c, 0, 0.751, 0, 4.38, 0.826, 1.84)
  f.part('cab', 0x314450, -0.13, high ? 1.36 : 1.29, 0, high ? 3.41 : 3.1, high ? 0.748 : 0.571, 1.661)
  f.box(c, -0.29, high ? 1.731 : 1.563, 0, high ? 1.926 : 1.552, 0.086, 1.589)
  for (const s of [-1, 1]) {
    f.box(iron, s * 2.127, 0.514, 0, 0.104, 0.116, 1.584)
    f.box(linen, s * 2.143, 0.662, 0, 0.044, 0.16, 0.386)
    f.box(c, -0.27, 1.316, s * 0.821, 0.098, 0.537, 0.064)
    for (const d of [-1, 1]) {
      f.part('disc', 0x1c2325, d * 1.383, 0.364, s * 0.811, 0.669, 0.669, 0.256)
      if (near) {
        f.part('disc', 0x969da1, d * 1.383, 0.364, s * 0.954, 0.418, 0.418, 0.032)
        f.box(c, d * 0.873, 0.973, s * 0.934, 0.22, 0.051, 0.044)
      }
      f.box(d > 0 ? 0xffdfa0 : 0xaf3322, d * 2.065, 0.787, s * 0.597, 0.14, 0.139, 0.412)
    }
    if (near) f.box(c, 0.855, 1.136, s * 0.97, 0.262, 0.15, 0.245)
  }
}
function pole(f, x, z, names, signal) {
  const height = signal ? 6.46 : 3.53
  f.rod(iron, 0, height / 2, 0, signal ? 0.142 : 0.082, height)
  f.rod(iron, 0, 0.41, 0, 0.214, 0.814)
  for (const [i, name] of names.entries()) {
    const a = name.endsWith('Ave') ? Math.PI / 2 : 0
    const y = 2.84 + i * 0.336
    const t = (a === 0 ? (x > 0 ? -1 : 1) : z > 0 ? -1 : 1) * 0.986
    const X = t * Math.cos(a),
      Z = t * Math.sin(a)
    f.box(0x204d40, X, y, Z, 1.868, 0.298, 0.059, a)
    for (const d of [-1, 1])
      f.sign(
        name,
        X + Math.sin(a) * d * 0.034,
        y,
        Z - Math.cos(a) * d * 0.034,
        1.831,
        0.274,
        '#215343',
        '#ffffff',
        'bold 43px Arial',
        a + (d > 0 ? Math.PI : 0),
      )
  }
  if (!signal) return
  const dx = x < 0 ? 1 : -1,
    dz = z < 0 ? 1 : -1
  const along = dx === dz
  const a = along ? 0 : Math.PI / 2
  const u = along ? dx : 0,
    v = along ? 0 : dz
  f.beam(iron, 0.125, [0, 6.29, 0], [u * 5.4, 6.29, v * 5.4])
  f.beam(iron, 0.058, [0, 5.32, 0], [u * 2.23, 6.29, v * 2.23])
  for (const k of [2.21, 5.19]) {
    f.box(0xb78232, k * u, 5.566, k * v, 0.603, 1.46, 0.387, a)
    for (const d of [-1, 1]) {
      f.box(iron, k * u - v * 0.201 * d, 5.55, k * v + u * 0.201 * d, 0.521, 1.35, 0.042, a)
      for (let i = 0; i < 3; i++)
        f.part(
          'disc',
          i === (along ? 0 : 2) ? (along ? 0xd33824 : 0x4eaa6c) : 0x222828,
          k * u - v * 0.265 * d,
          5.961 - i * 0.409,
          k * v + u * 0.265 * d,
          0.307,
          0.307,
          0.115,
          a,
        )
    }
  }
}
function phonograph(parent, refresh) {
  let asset
  const shop = directoryByKey.collective
  const b = blocks.find((b) => b.id === shop.id)
  const loader = new GLTFLoader()
  return (pos, styled) => {
    const visible = styled && Math.hypot(pos.x - shop.x, pos.z - shop.z) < 51
    if (!asset && visible) {
      asset = new T.Group()
      parent.add(asset)
      const texture = new T.TextureLoader().load(lamp, refresh)
      texture.flipY = false
      texture.channel = 1
      texture.colorSpace = T.SRGBColorSpace
      loader.load(model, ({ scene }) => {
        scene.traverse((obj) => {
          if (!obj.isMesh) return
          obj.material.lightMap = texture
          obj.material.lightMapIntensity = 2.3
          obj.castShadow = obj.receiveShadow = true
        })
        asset.add(scene)
        refresh()
      })
      const t = shop.w / 12
      asset.position.set(
        shop.x + t * Math.cos(shop.a) + 1.37 * Math.sin(shop.a),
        b.y + 1.156,
        shop.z + t * Math.sin(shop.a) - 1.37 * Math.cos(shop.a),
      )
      asset.rotation.y = -shop.a
    }
    if (asset) asset.visible = visible
  }
}
export function exterior(scene, refresh) {
  const batch = palette(refresh),
    tiles = new Map()
  const roofs = roofMesh()
  scene.add(roofs)
  const prop = phonograph(scene, refresh)
  const span = 64
  function add(x, z, draw) {
    const i = Math.floor(x / span),
      j = Math.floor(z / span),
      key = i * 1024 + j
    if (!tiles.has(key)) tiles.set(key, { x: (i + 0.5) * span, z: (j + 0.5) * span, draw: [] })
    tiles.get(key).draw.push(draw)
  }
  for (const b of blocks) add(b.x, b.z, (g, near, white) => facade(g, b, near, white))
  trees.forEach(([x, z, fir, d], i) =>
    add(x, z, (g, near, white) => {
      if (!white) tree(g.frame(x, z), i, fir, d, near)
    }),
  )
  map.cars.forEach(([x, z, a], i) =>
    add(x, z, (g, near, white) => {
      if (!white) car(g.frame(x, z, a), i, near)
    }),
  )
  for (const [x, z, names, signal] of poles)
    add(x, z, (g, near, white) => {
      if (!white) pole(g.frame(x, z), x, z, names, signal)
    })
  for (const [x, z] of planters)
    add(x, z, (g, near, white) => {
      if (white || !near) return
      const f = g.frame(x, z)
      f.part('shade', 0x955038, 0, 0.41, 0, 0.548, 0.543, 0.548, 0, Math.PI)
      f.rod(0xba6c48, 0, 0.655, 0, 0.598, 0.116)
      f.rod(0x503321, 0, 0.72, 0, 0.487, 0.021)
      for (let j = 0; j < 5; j++) {
        f.card([1792, 256, 256, 256], 0, 0.967, 0, 0.821, 0.85, j * 0.63, j % 2 ? 0x659340 : 0x51743a)
        f.part(
          'globe',
          j % 2 ? 0xf1b74a : 0x9b4035,
          0.227 * Math.cos(j * 2.4),
          1.126 + 0.116 * Math.sin(j),
          0.224 * Math.sin(j * 2.4),
          0.126,
          0.117,
          0.126,
        )
      }
    })
  for (const [x, z] of racks)
    add(x, z, (g, near, white) => {
      if (white || !near) return
      const f = g.frame(x, z, Math.abs(x) < 9 ? 0 : Math.PI / 2)
      for (const dir of [-1, 1]) f.rod(iron, dir * 0.275, 0.554, 0, 0.057, 0.808)
      f.box(iron, 0, 0.941, 0, 0.593, 0.058, 0.058)
      f.box(brass, 0, 0.781, 0, 0.571, 0.046, 0.046)
    })
  for (const [x, z] of map.stops)
    add(x, z, (g, near, white) => {
      if (white) return
      const f = g.frame(x, z, Math.PI / 2)
      f.rod(iron, 0, 1.651, 0, 0.071, 3.26)
      f.box(0x204065, 0, 2.807, 0, 0.601, 0.861, 0.104)
      for (const dir of [-1, 1])
        f.sign(
          'TriMet',
          0,
          3.017,
          0.056 * dir,
          0.55,
          0.197,
          '#1c4262',
          '#ffffff',
          'bold 44px Arial',
          dir > 0 ? 0 : Math.PI,
        )
    })
  return (pos, styled) => {
    roofs.material.color.setHex(styled ? 0x675850 : 0xdddcd5)
    prop(pos, styled)
    let changed = false
    for (const tile of tiles.values()) {
      const d = Math.hypot(pos.x - tile.x, pos.z - tile.z)
      const lod = d > 205 ? 0 : !styled ? 1 : d < 89 ? 3 : 2
      if (tile.lod === lod) continue
      if (tile.group) release(tile.group)
      tile.lod = lod
      if (!lod) {
        tile.group = null
        continue
      }
      const next = batch()
      for (const draw of tile.draw) draw(next, lod === 3, lod === 1)
      tile.group = next.finish()
      scene.add(tile.group)
      changed = true
    }
    return changed
  }
}
