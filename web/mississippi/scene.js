import * as T from 'three'
import { map, baseMap, blocks, rise, grade } from './district.js'
import { courtyards } from './courts.js'
import { workshopAtlas, architecture } from './architecture.js'
import { ornament } from './joinery.js'
import { library, iron, cream, freeBatch } from '../city/kit.js'
import { canopy, girth } from './canopy.js'
import { car } from '../city/props.js'
import { park } from './vehicles.js'
import { randomStream } from '../city/blocks.js'
import { footTraffic } from '../city/walkers.js'
import { surfaces } from '../watson/surfaces.js'
import { ground } from '../terrain.js'
import { contactPass } from './contact.js'
import { glazing } from './glazing.js'
import { finishes } from './finishes.js'
import { displayInsert } from './display.js'

// Reuse the collider dimensions so white mode never leaves an invisible
// parklet, seat or trunk across the walking path.
function massing(height, solids) {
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
  instances(new T.CylinderGeometry(0.5, 0.5, 1, 6), map.trees, (row) => [
    row[0],
    row[1],
    0,
    girth(row),
    girth(row),
    (row[4] ?? 8) * 0.56,
  ])
  instances(new T.IcosahedronGeometry(0.5, 0), map.trees, ([x, z, fir, , h, spread], i) => {
    if (h) {
      const base = Math.min(h * 0.5, fir ? 1.76 : 2.25 + Math.min(girth(map.trees[i]) * 2.46, 1.7))
      return [x, z, 0, spread, spread, h - base, base]
    }
    const w = fir ? 3.4 : 4.1 + (i % 5) * 0.54
    return [x, z, 0, w, w, fir ? 9 : 5.5, 2.1]
  })
  return result
}

export function district(scene, display, fit) {
  const { terrain, outside } = baseMap(scene)
  const decor = ground(),
    solids = []
  function rect(x, z, a, w, d, h) {
    decor.rect(x, z, a, w, d)
    solids.push([x, z, a, w, d, h])
  }
  const group = new T.Group()
  scene.add(group)
  const sheet = library(display, workshopAtlas())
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
    index(b.x, b.z, (_frame, near, batch) => architecture(batch, b, near, !!insert?.installed))
  }
  map.trees.forEach((row, i) => {
    const [x, z] = row
    decor.post(x, z, girth(row) / 2)
    index(x, z, (frame, near) => canopy(frame(x, z, row.length > 3 ? 0 : i), row, i, near))
  })
  map.cars.forEach(([x, z, a], i) => {
    decor.car(x, z, a)
    solids.push([x, z, a, 4.29, 1.86, 1.45])
    index(x, z, (frame, near, batch) => {
      if (near) batch.cars.push([i, x, height(x, z), z, a])
      else car(frame(x, z, a), i, false)
    })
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
  courtyards(index, { rect })
  const clear = (x, z) => x >= -140 && x <= 785 && z >= -487 && z <= 407 && outside(x, z)
  const open = (x, z) => clear(x, z) && !terrain.blocked(x, z) && !decor.blocked(x, z)
  const height = (x, z) => rise(x, z) + terrain.height(x, z)
  let lastX = Infinity,
    lastZ = Infinity
  // Invalidate the single tile which hosts the window when its insert changes.
  const insert = fit
    ? displayInsert(group, (block) => {
        const key = Math.floor(block.x / size) * 1000 + Math.floor(block.z / size)
        const tile = cache.get(key)
        if (tile) {
          freeBatch(tile.group)
          cache.delete(key)
          lastX = Infinity
        }
      })
    : null
  function update({ x, z }) {
    insert?.update({ x, z })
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
      const batch = ornament(sheet.batch(local), local)
      batch.cars = []
      const frame = (x, z, a = 0) => batch.frame(x, z, a, height(x, z))
      for (const draw of tile.list) draw(frame, near, batch)
      batch.finish()
      if (batch.cars.length) park(local, batch.cars)
      fit?.(local)
      group.add(local)
      cache.set(key, { group: local, near })
    }
    return true
  }
  let white
  function layers(gold) {
    if (!gold && !white) {
      white = massing(height, solids)
      scene.add(white)
    }
    group.visible = gold
    for (const node of scene.children) if (node.userData.whitebox) node.visible = !gold
    if (white) white.visible = !gold
  }
  return { group, terrain, decor, height, open, clear, update, layers, insert }
}

export function renderStreet(canvas, path, display, sky, lowPower) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(65, 1, 0.1, 400)
  const sun = new T.DirectionalLight(),
    hemi = new T.HemisphereLight()
  let materials
  const model = district(scene, display, (tile) => materials.apply(tile))
  const { group, terrain, decor, clear } = model
  const animate = footTraffic(group, terrain, decor, { path, clear, rise })
  const dress = surfaces(scene, group, randomStream(903), null, sky, grade)
  const contact = contactPass(renderer, camera, lowPower)
  renderer.info.autoReset = false
  const glass = glazing(scene, group, lowPower)
  materials = finishes(glass, sky, grade)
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
  function resize(width = innerWidth, height = innerHeight, ratio = devicePixelRatio, vertical = 65) {
    renderer.setPixelRatio(Math.min(ratio, lowPower ? 1.32 : 1.55))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.fov = vertical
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
    materials.pulse.value += dt
    renderer.info.reset()
    camera.rotation.set(pitch, yaw, camera.rotation.z, 'YXZ')
    if (group.visible) glass.reflect(renderer, camera, yaw, changed || renderer.shadowMap.needsUpdate)
    contact.draw(scene, group.visible)
  }
  function dispose() {
    model.insert?.dispose()
    contact.dispose()
    glass.dispose()
    materials.dispose()
    scene.traverse((mesh) => {
      mesh.geometry?.dispose()
      if (mesh.isInstancedMesh) mesh.dispose()
      mesh.material?.map?.dispose()
      mesh.material?.dispose()
    })
    sun.shadow.dispose()
    renderer.dispose()
  }
  return { ...model, renderer, scene, camera, pos: camera.position, draw, resize, mode, dispose }
}
