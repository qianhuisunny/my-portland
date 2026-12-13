import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { library, freeBatch, half, iron, cream, wood } from '../city/kit.js'
import { car, tree } from '../city/props.js'
import { ROAD } from '../terrain.js'
import { district, blocks, shops, local, rise } from './map.js'
import { signs, steps, showroom } from './display.js'
import bounce from '../../world/city/display.png'
import cabinetUrl from '../../world/nw23/cabinet.glb?url'
import lightUrl from '../../world/nw23/cabinet.png'

function upperWindow(f, x, y, w, h, seed, near, bay, trim) {
  const { box, pane } = f
  const face = (x, z, a, w) => {
    box(trim, x, y, z, w + 0.178, h + 0.216, 0.122, a)
    pane(seed % 8, x - 0.073 * Math.sin(a), y, z + 0.073 * Math.cos(a), w, h, a)
    if (near) {
      box(trim, x, y + h * 0.106, z + 0.089, w, 0.055, 0.038, a)
      box(trim, x, y - h / 2 - 0.097, z + 0.038, w + 0.281, 0.126, 0.179, a)
    }
  }
  if (!bay) return face(x, 0.069, 0, w)
  const dx = 0.39,
    dz = 0.49,
    a = Math.atan2(dz, dx)
  box(0x5d5043, x, y, 0.237, w + 0.38, h + 0.13, 0.47)
  face(x, 0.533, 0, w)
  for (const side of [-1, 1]) face(x + (side * (w + dx)) / 2, 0.29, -side * a, Math.hypot(dx, dz))
  for (const k of [-1, 1]) box(trim, x, y + k * (h / 2 + 0.19), 0.315, w + 0.979, 0.189, 0.741)
}

function architecture(batch, b, near) {
  const trim = b.style === 'brick' ? 0xd2b993 : 0xe3d9be
  if (b.style === 'house' && b.w > 3 && b.d > 3) {
    if (b.shopHouse) {
      const e = b.edges.find((e) => e.fronts.length)
      const f = batch.frame(e.x, e.z, e.a, b.high)
      const depth = Math.max(b.w, b.d)
      const w = e.w + 0.42,
        h = Math.min(w * 0.39, 3.17)
      const slope = Math.atan2(h, w / 2)
      for (const sign of [-1, 1]) {
        f.box(
          0x494540,
          (sign * w) / 4,
          h / 2,
          -depth / 2,
          depth + 0.85,
          0.211,
          Math.hypot(h, w / 2),
          half,
          -sign * slope,
        )
        f.link(trim, 0.201, [0, h, 0.408], [(sign * w) / 2, 0, 0.408])
      }
      for (let i = 0; i < 18; i++)
        f.box(b.color, 0, ((i + 0.5) * h) / 18, 0.031, w * (1 - i / 18), h / 18 + 0.003, 0.11)
      upperWindow(f, 0, h * 0.374, 0.864, 1.012, b.id, near, false, trim)
      f.box(0x834d37, 0.22 * w, 0.86, -depth * 0.62, 0.82, 3.76, 0.681)
    } else {
      batch.frame(b.x, b.z, 0, b.high).part('tent', 0x50453d, 0, 1.01, 0, b.w + 0.42, 2.15, b.d + 0.42)
    }
  }
  for (const e of b.edges) {
    const { w, x, z, a, fronts } = e
    if (w < 1.95) continue
    const f = batch.frame(x, z, a, 0)
    f.box(trim, 0, b.high - 0.123, 0.049, w + 0.072, 0.223, 0.25)
    if (b.retail && near) {
      f.box(0x795d47, 0, b.high - 0.321, 0.055, w, 0.092, 0.264)
      if (b.style === 'brick')
        for (let t = -w / 2 + 0.23; t < w / 2; t += 0.465)
          f.box(trim, t, b.high - 0.446, 0.063, 0.23, 0.153, 0.22)
    }
    const y0 = fronts.length
      ? Math.max(...fronts.map((s) => s.base + s.lift + s.h + 0.88))
      : rise(x, z) + 0.702
    const levels = Math.floor((b.high - y0 + 0.21) / 2.54)
    const bay = (b.style === 'bay' || b.shopHouse || b.id === 144654159) && fronts.length > 0
    const count = Math.max(1, Math.floor(w / (bay ? 3.55 : 2.88)))
    const span = w / count
    for (let j = 0; j < levels; j++) {
      const h = (b.high - y0) / levels
      if (near && j && b.style === 'bay') f.box(trim, 0, y0 + j * h, 0.041, w, 0.145, 0.167)
      for (let i = 0; i < count; i++) {
        const t = span * (i + 0.5) - w / 2
        upperWindow(
          f,
          t,
          y0 + h * (j + 0.47),
          Math.min(1.59, span * 0.51),
          Math.min(1.96, h * 0.602),
          i + j + b.id,
          near && j < 4,
          bay && i % 2 === 0,
          trim,
        )
      }
    }
    for (const s of fronts) {
      showroom(batch, s, near)
      if (s.lift && s.id !== 734) steps(batch, s)
      if (s.id === 734) {
        const p = batch.frame(s.x, s.z, s.a, s.base + s.lift)
        p.box(wood, 0, 0, 0.607, s.w, 0.17, 1.27)
        p.box(cream, 0, 1, 1.13, s.w, 0.08, 0.09)
        for (let i = -s.w / 2; i < s.w / 2; i += 0.215) p.rod(cream, i, 0.51, 1.13, 0.042, 0.98)
      }
    }
    if (near && b.shopHouse && fronts.length) {
      const q = e.w / 2 - 0.36
      const y = rise(e.x, e.z) + 0.206
      f.box(0x74513c, q, y + 0.23, 1.79, 0.7, 0.46, 1.22)
      for (let i = 0; i < 6; i++)
        f.leaf(7, q, y + 0.71, 1.77, 1.36, 1.02, i * 0.744, i % 2 ? 0x647735 : 0x485f33)
      for (let i = 0; i < 9; i++)
        f.part(
          'crown',
          i % 2 ? 0xb84d4e : 0xe7b14d,
          q + 0.24 * Math.cos(i * 2),
          y + 1.08 + 0.08 * Math.sin(i),
          1.37 + i * 0.114,
          0.16,
          0.137,
          0.16,
        )
    }
  }
}

function lamp(f) {
  f.rod(iron, 0, 2.44, 0, 0.112, 4.88)
  f.rod(iron, 0, 0.44, 0, 0.241, 0.88)
  f.rod(iron, 0, 0.112, 0, 0.341, 0.243)
  f.rod(iron, 0, 4.93, 0, 0.411, 0.119)
  f.part('bulb', 0xffda90, 0, 5.249, 0, 0.551, 0.634, 0.551)
  f.rod(iron, 0, 5.56, 0, 0.292, 0.085)
  f.box(iron, 0, 3.979, 0, 1.38, 0.069, 0.075)
  for (const k of [-1, 1]) {
    f.link(iron, 0.027, [k * 0.593, 3.957, 0], [k * 0.593, 3.38, 0])
    f.part('crown', 0x5f7735, k * 0.593, 3.29, 0, 0.793, 0.519, 0.746)
    for (let j = 0; j < 6; j++)
      f.part(
        'crown',
        j % 2 ? 0xe39269 : 0xa84756,
        k * 0.593 + 0.25 * Math.cos(j),
        3.34 + 0.16 * Math.sin(j * 2),
        0.25 * Math.sin(j),
        0.265,
        0.259,
        0.244,
      )
  }
}
function junction(f, name, controlled) {
  f.rod(iron, 0, 1.99, 0, 0.073, 4.04)
  for (const [text, y, a] of [
    ['NW 23rd Ave', 3.826, half],
    [
      name === 'Burnside' ? 'W Burnside St' : name === 'Westover' ? 'NW Westover Rd' : 'NW ' + name + ' St',
      3.498,
      0,
    ],
  ]) {
    f.box(iron, 0, y, 0, 1.73, 0.32, 0.074, a)
    for (const k of [-1, 1])
      f.sign(
        text,
        -k * Math.sin(a) * 0.074,
        y,
        k * Math.cos(a) * 0.074,
        1.69,
        0.278,
        '#174e44',
        '#fffceb',
        k > 0 ? a : a + Math.PI,
      )
  }
  if (controlled) {
    f.box(iron, 0, 2.61, 0, 0.412, 1.099, 0.339)
    for (let i = 0; i < 3; i++)
      f.part('tire', i === 2 ? 0xb9493b : 0x171b1e, 0, 2.27 + i * 0.34, 0.183, 0.255, 0.255, 0.052)
  }
}

function mast(f, reach, facing, tram) {
  const y = tram ? 7.48 : 6.61
  f.rod(iron, 0, y / 2, 0, 0.189, y + 0.36)
  f.rod(iron, 0, 0.2, 0, 0.34, 0.42)
  f.link(iron, 0.127, [0, y - 0.48, 0], [reach * 0.19, y, 0])
  f.link(iron, 0.118, [reach * 0.19, y, 0], [reach, y, 0])
  f.link(iron, 0.06, [0, y, 0], [reach * 0.19, y, 0])
  for (const offset of [0.54, 0.96]) {
    const t = reach * offset
    f.box(iron, t, y - 0.58, 0, 0.48, 1.28, 0.27)
    for (let i = 0; i < 3; i++) {
      const dy = y - 0.21 - 0.366 * i
      f.part('tire', i === 0 ? 0xc9482b : 0x20292a, t, dy, 0.15 * facing, 0.293, 0.293, 0.064)
      f.box(iron, t, dy + 0.144, 0.215 * facing, 0.32, 0.047, 0.196)
    }
  }
  // Square pedestrian head mounted below the street name blades.
  f.box(iron, 0, 2.54, 0.23 * facing, 0.47, 0.51, 0.25)
  f.box(0x201f20, 0, 2.54, 0.36 * facing, 0.39, 0.43, 0.012)
  f.box(0xd47b42, 0, 2.52, 0.37 * facing, 0.11, 0.105, 0.014)
  for (let i = 0; i < 4; i++) f.box(0xe28846, -0.045 + i * 0.03, 2.598, 0.37 * facing, 0.017, 0.09, 0.013)
}

function cabinet(root, dirty) {
  const s = shops.find((s) => s.id === 838)
  let active = false,
    token = 0,
    object,
    light
  function release(group, tex) {
    group.removeFromParent()
    group.traverse((mesh) => {
      if (!mesh.isMesh) return
      mesh.geometry.dispose()
      mesh.material.dispose()
    })
    tex.dispose()
  }
  return (pos) => {
    const d = Math.hypot(s.x - pos.x, s.z - pos.z)
    if (active && d > 92) {
      active = false
      token++
      if (object) release(object, light)
      object = null
      return
    }
    if (active || d > 75) return
    active = true
    const request = ++token
    Promise.all([new GLTFLoader().loadAsync(cabinetUrl), new T.TextureLoader().loadAsync(lightUrl)])
      .then(([{ scene }, tex]) => {
        if (token !== request) return release(scene, tex)
        object = scene
        light = tex
        tex.flipY = false
        tex.colorSpace = T.SRGBColorSpace
        tex.channel = 0 // Unique, packed UV islands on this untextured object.
        scene.traverse((m) => {
          if (!m.isMesh) return
          m.material.emissive.set(0xffffff)
          m.material.emissiveIntensity = 0.61
          m.material.emissiveMap = tex
          m.castShadow = m.receiveShadow = true
        })
        const [x, z] = local(s, -1.99, -1)
        scene.position.set(x, s.base + 0.116, z)
        scene.rotation.y = -s.a
        root.add(scene)
        dirty()
      })
      .catch((err) => console.error('Cabinet load failed', err))
  }
}

export function streetscape(root, dirty, height) {
  const light = new T.TextureLoader().load(bounce, dirty)
  light.colorSpace = T.SRGBColorSpace
  const lib = library(light, signs(), rise)
  const ice = cabinet(root, dirty)
  const size = 62,
    tiles = new Map()
  function index(x, z, draw) {
    const i = Math.floor(x / size),
      j = Math.floor(z / size),
      key = i * 1000 + j
    if (!tiles.has(key)) tiles.set(key, { x: (i + 0.5) * size, z: (j + 0.5) * size, items: [] })
    tiles.get(key).items.push(draw)
  }
  for (const b of blocks) index(b.x, b.z, (batch, near) => architecture(batch, b, near))
  district.trees.forEach(([x, z, fir], i) =>
    index(x, z, (b, near) => {
      const f = b.frame(x, z, i, height(x, z))
      tree(f, i, fir, near)
      if (near) {
        f.part('disc', 0x584830, 0, 0.015, 0, 1.1, 0.01, 1.11)
        for (let j = 0; j < 4; j++)
          f.link(
            0x634934,
            0.119,
            [0, 0.239, 0],
            [0.36 * Math.cos(j * 1.57), 0.023, 0.36 * Math.sin(j * 1.57)],
          )
      }
    }),
  )
  district.cars.forEach(([x, z, a], i) =>
    index(x, z, (b, near) => car(b.frame(x, z, a, rise(x, z) + ROAD), i, near)),
  )
  for (const [x, z, a] of district.lights) index(x, z, (b) => lamp(b.frame(x, z, a, height(x, z))))
  for (const [x, z, a, length, side, name] of district.masts)
    index(x, z, (b) => mast(b.frame(x, z, a, height(x, z)), length, side, name === 'Lovejoy'))
  for (const [name, x, z, signal] of district.markers)
    index(x, z, (b) =>
      junction(
        b.frame(x, z, name === 'Burnside' ? 0.19 : -0.026, height(x, z)),
        name,
        signal && !district.masts.some(([u, v]) => Math.hypot(x - u, z - v) < 0.45),
      ),
    )
  for (const [x, z, type] of district.posts)
    index(x, z, (b) => {
      const f = b.frame(x, z, 0, rise(x, z) + ROAD)
      if (type === 'CSTK') {
        f.box(0x615c55, 0, 0.053, 0, 0.22, 0.11, 0.64)
        return
      }
      const h = type === 'WWND32' ? 0.813 : 0.914
      f.rod(iron, 0, 0.025, 0, 0.25, 0.05)
      f.rod(type === 'TMY36' ? 0xeeb349 : cream, 0, h / 2, 0, 0.094, h)
      for (const dy of [0.13, 0.24]) f.rod(0xa2a59d, 0, h - dy, 0, 0.098, 0.055)
    })
  for (const [x, z] of district.bus)
    index(x, z, (b) => {
      const f = b.frame(x, z, 0, height(x, z))
      f.rod(iron, 0, 1.661, 0, 0.071, 3.35)
      f.box(0x265281, 0, 2.92, 0, 0.599, 0.812, 0.077)
      f.box(0xe77043, 0, 3.27, 0, 0.603, 0.148, 0.085)
      f.sign('TriMet', 0, 2.96, 0.049, 0.572, 0.199, '#265281', '#fff7db')
    })
  // Kearney BIKETOWN and the corral on the avenue use their mapped spans
  // and rack counts. Individual bicycles and occupancy are illustrative.
  for (const [cx, cz, a, length, n, kind] of district.bikes)
    index(cx, cz, (b, near) => {
      const shared = kind === 'BSHARE'
      for (let i = 0; i < n; i++) {
        const u = length * ((i + 0.5) / n - 0.5),
          x = cx + Math.cos(a) * u,
          z = cz + Math.sin(a) * u
        const f = b.frame(x, z, a, rise(x, z) + ROAD)
        if (shared) {
          f.box(0xd76b38, 0, 0.426, -0.43, 0.164, 0.851, 0.278)
          f.box(iron, 0, 0.824, -0.43, 0.216, 0.122, 0.324)
        } else {
          for (const k of [-1, 1]) f.rod(iron, 0, 0.4, k * 0.33, 0.06, 0.8)
          f.box(iron, 0, 0.8, 0, 0.06, 0.06, 0.72)
        }
        if (!near || i % 3 === 0) continue
        const color = shared ? 0xe75e25 : i % 2 ? 0x51614d : 0x986036
        for (const side of [-1, 1]) {
          f.part('tire', iron, 0.17, 0.34, 0.554 * side, 0.65, 0.65, 0.076, half)
          f.part('tire', 0xa6aaa0, 0.17, 0.34, 0.554 * side, 0.534, 0.534, 0.081, half)
          f.link(color, 0.066, [0.17, 0.34, 0.554 * side], [0.17, 0.65, 0.05])
        }
        f.link(iron, 0.054, [0.17, 0.34, 0.554], [0.17, 1.019, 0.4])
        f.link(color, 0.054, [0.17, 0.65, 0.05], [0.17, 0.84, -0.19])
        f.box(iron, 0.17, 1.018, 0.4, 0.49, 0.041, 0.048)
        f.box(iron, 0.17, 0.84, -0.19, 0.17, 0.073, 0.298)
      }
    })
  // Portland Streetcar curve on Lovejoy. Align the wire to the surveyed track nodes.
  for (const p of district.tracks)
    p.slice(1).forEach(([x, z], i) => {
      const [u, v] = p[i]
      index(x, z, (b) => b.beam([u, rise(u, v) + 5.6, v], [x, rise(x, z) + 5.6, z], 0.042, iron))
    })
  let lastX = Infinity,
    lastZ = Infinity
  return (pos) => {
    if (Math.hypot(pos.x - lastX, pos.z - lastZ) < 9) return false
    lastX = pos.x
    lastZ = pos.z
    ice(pos)
    for (const tile of tiles.values()) {
      const d = Math.hypot(tile.x - pos.x, tile.z - pos.z)
      const near = d < (tile.near ? 106 : 92)
      if (tile.group && (tile.near !== near || d > 226)) {
        freeBatch(tile.group)
        tile.group = null
      }
      if (tile.group || d > 218) continue
      const group = new T.Group(),
        batch = lib.batch(group)
      for (const draw of tile.items) draw(batch, near)
      batch.finish()
      root.add(group)
      tile.group = group
      tile.near = near
    }
    return true
  }
}
