import * as T from 'three'
import { library, iron, cream, freeBatch } from './kit.js'
import { tree, car } from './tiles.js'
import { randomStream } from './blocks.js'
import { building } from './buildings.js'
import { footTraffic } from './walkers.js'
import { surfaces } from '../watson/surfaces.js'
import { ground } from '../terrain.js'

// Reuse the collider dimensions so white mode never leaves an invisible
// parklet, seat or trunk across the walking path.
function massing(height, solids, map) {
  const result = new T.Group()
  const material = new T.MeshLambertMaterial({ color: 0xd5dddb, flatShading: true })
  function instances(geometry, rows, transform) {
    const mesh = new T.InstancedMesh(geometry, material, rows.length)
    rows.forEach((row, i) => {
      const [x, z, a, w, d, h, y = 0] = transform(row, i)
      const matrix = new T.Matrix4().makeRotationY(-a)
      matrix.scale(new T.Vector3(w, h, d)).setPosition(x, height(x, z) + y + h / 2, z)
      mesh.setMatrixAt(i, matrix)
    })
    mesh.castShadow = mesh.receiveShadow = true
    result.add(mesh)
  }
  instances(new T.BoxGeometry(), solids, (s) => s)
  instances(new T.CylinderGeometry(0.5, 0.5, 1, 6), map.trees, ([x, z]) => [x, z, 0, 0.36, 0.36, 4.3])
  instances(new T.IcosahedronGeometry(0.5, 0), map.trees, ([x, z, fir], i) => {
    const w = fir ? 3.4 : 4.1 + (i % 5) * 0.54
    return [x, z, 0, w, w, fir ? 9 : 5.5, 2.1]
  })
  return result
}

export function buildDistrict(scene, display, options) {
  const {
    map,
    baseMap,
    blocks,
    rise,
    grade,
    facade,
    makeAtlas,
    landmarks,
    inBounds,
    drawBlock = building,
  } = options
  const { terrain, outside } = baseMap(scene)
  const decor = ground(),
    solids = []
  function rect(x, z, a, w, d, h) {
    decor.rect(x, z, a, w, d)
    solids.push([x, z, a, w, d, h])
  }
  const group = new T.Group()
  scene.add(group)
  const sheet = library(display, makeAtlas(), rise)
  const size = 80,
    tiles = new Map(),
    cache = new Map()
  function index(x, z, draw) {
    const i = Math.floor(x / size),
      j = Math.floor(z / size),
      key = i * 1000 + j
    if (!tiles.has(key)) tiles.set(key, { x: (i + 0.5) * size, z: (j + 0.5) * size, list: [] })
    tiles.get(key).list.push(draw)
  }
  for (const b of blocks) {
    if (b.kind === 'garage' || b.kind === 'shed' || b.area < 15) continue
    index(b.x, b.z, (_frame, near, batch) => drawBlock(batch, b, near, facade))
  }
  map.trees.forEach(([x, z, fir], i) => {
    decor.post(x, z, 0.181)
    index(x, z, (frame, near) => tree(frame(x, z, i), i, fir, near))
  })
  map.cars.forEach(([x, z, a], i) => {
    decor.car(x, z, a)
    solids.push([x, z, a, 4.29, 1.86, 1.45])
    index(x, z, (frame, near) => car(frame(x, z, a), i, near))
  })
  for (const [x, z] of map.bus) {
    decor.post(x, z, 0.077)
    solids.push([x, z, 0, 0.15, 0.15, 3.12])
    index(x, z, (frame) => {
      const f = frame(x, z, Math.abs(x - 300) > 250 ? Math.PI / 2 : 0)
      f.rod(iron, 0, 1.559, 0, 0.085, 3.12)
      f.box(0x264a76, 0, 2.571, 0, 0.598, 1.071, 0.087)
      f.box(0xdc6f3a, 0, 3.094, 0, 0.608, 0.14, 0.091)
      f.box(cream, 0, 1.595, 0, 0.389, 0.519, 0.11)
      for (const s of [-1, 1])
        f.sign('TriMet', 0, 2.73, s * 0.051, 0.574, 0.231, '#264a76', '#fff', s < 0 ? Math.PI : 0)
    })
  }
  landmarks(index, { rect, group, step: grade.step }, rise)
  const clear = (x, z) => inBounds(x, z) && outside(x, z)
  const open = (x, z) => clear(x, z) && !terrain.blocked(x, z) && !decor.blocked(x, z)
  const height = (x, z) => rise(x, z) + terrain.height(x, z)
  let lastX = Infinity,
    lastZ = Infinity
  function update({ x, z }) {
    if (Math.hypot(lastX - x, lastZ - z) < 10) return false
    lastX = x
    lastZ = z
    for (const [key, tile] of tiles) {
      const dist = Math.hypot(x - tile.x, z - tile.z)
      const existing = cache.get(key)
      const near = dist < (existing?.near ? 134 : 114)
      if (existing && (dist > 290 || near !== existing.near)) {
        freeBatch(existing.group)
        cache.delete(key)
      }
      if (dist > 272 || cache.has(key)) continue
      const local = new T.Group()
      const batch = sheet.batch(local)
      const frame = (x, z, a = 0) => batch.frame(x, z, a, height(x, z))
      for (const draw of tile.list) draw(frame, near, batch)
      batch.finish()
      group.add(local)
      cache.set(key, { group: local, near })
    }
    return true
  }
  let white
  function layers(gold) {
    if (!gold && !white) {
      white = massing(height, solids, map)
      scene.add(white)
    }
    group.visible = gold
    for (const node of scene.children) if (node.userData.whitebox) node.visible = !gold
    if (white) white.visible = !gold
  }
  return { group, terrain, decor, height, open, clear, update, layers }
}

export function renderDistrict(options, canvas, path, display, sky, lowPower) {
  const { rise, grade } = options
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(65, 1, 0.1, 400)
  const sun = new T.DirectionalLight(),
    hemi = new T.HemisphereLight()
  const model = buildDistrict(scene, display, options)
  const { group, terrain, decor, clear } = model
  const animate = footTraffic(group, terrain, decor, { path, clear, rise })
  const dress = surfaces(scene, group, randomStream(903), null, sky, grade)
  scene.add(hemi, sun, sun.target)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  sun.castShadow = true
  const extent = 54
  const resolution = lowPower ? 1024 : 2048
  sun.shadow.mapSize.set(resolution, resolution)
  Object.assign(sun.shadow.camera, {
    left: -extent,
    right: extent,
    bottom: -extent,
    top: extent,
    near: 2,
    far: 270,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias = -0.00023
  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio, lowPower ? 1.32 : 1.8))
    renderer.setSize(innerWidth, innerHeight, false)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  resize()
  function mode(gold) {
    dress(gold)
    model.layers(gold)
    sun.shadow.normalBias = gold ? 0.03 : 0.062
    hemi.color.setHex(gold ? 0xd2e1ff : 0xf5faff)
    hemi.groundColor.setHex(gold ? 0xffbc86 : 0xfff4e9)
    hemi.intensity = gold ? 1.9 : 1.94
    sun.color.setHex(gold ? 0xffca86 : 0xfff7e8)
    sun.intensity = gold ? 3.21 : 1.67
    sun.shadow.radius = gold ? 3 : 1
    scene.background = new T.Color(gold ? 0xf0d1ad : 0xc9dbe2)
    scene.fog = new T.Fog(scene.background, 34, 215)
    renderer.shadowMap.needsUpdate = true
  }
  mode(true)
  function draw(yaw, pitch, dt) {
    const p = camera.position
    const changed = group.visible && model.update(p)
    if (group.visible) animate(p, dt)
    if (
      changed ||
      renderer.shadowMap.needsUpdate ||
      Math.hypot(p.x - sun.target.position.x, p.z - sun.target.position.z) > 11
    ) {
      sun.target.position.copy(p)
      sun.position.set(-0.65, 0.52, 1).multiplyScalar(98).add(p)
      renderer.shadowMap.needsUpdate = true
    }
    camera.rotation.set(pitch, yaw, camera.rotation.z, 'YXZ')
    renderer.render(scene, camera)
  }
  return { ...model, renderer, scene, camera, pos: camera.position, draw, resize, mode }
}
