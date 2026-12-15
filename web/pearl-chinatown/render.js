import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import displayUrl from '../../world/city/display.png'
import shelfUrl from '../../world/pearl-chinatown/shelf.glb?url'
import bakeUrl from '../../world/pearl-chinatown/shelf.png'
import { library, freeBatch, randomStream } from '../city/kit.js'
import { surfaces } from '../watson/surfaces.js'
import { pedestrians } from '../city/pedestrians.js'
import grade from '../../world/pearl-chinatown/grade.json' with { type: 'json' }
import { WALK } from '../terrain.js'
import { map, rise, blocks, collision, track } from './district.js'
import { plaza } from './plaza.js'
import { sculpture } from './pod.js'
import { buildGround } from './ground.js'
import { lettering } from './lettering.js'
import { streets } from './streets.js'
import { bookColumn, cases } from './powells.js'
import { historicSign, gateway, garden } from './landmarks.js'
import { facade } from './facades.js'
import { traffic } from './streetcar.js'
import { streetPeople } from './people.js'
import { streetTraffic } from './motors.js'
import { massing, trail } from './massing.js'

function detailTiles(root, lib, terrain) {
  const cells = new Map(),
    cache = new Map()
  const size = 72
  function index(x, z, draw, high = false) {
    const i = Math.floor(x / size),
      j = Math.floor(z / size),
      key = (i * 1000 + j) * 2 + Number(high)
    if (!cells.has(key)) cells.set(key, { x: (i + 0.5) * size, z: (j + 0.5) * size, high, items: [] })
    cells.get(key).items.push(draw)
  }
  // Upper windows of the towers stay visible above the retail blocks.
  // Keep their far cells independent of parked cars and other street props.
  blocks.forEach((b, i) => index(b.x, b.z, (batch, near) => facade(batch, b, map.exposed[i], near), b.h > 37))
  streets(index, terrain)
  index(...map.gate, gateway)
  index(...map.entrance, garden)
  index(372, -12, historicSign)
  index(-231, 20, bookColumn)
  index(...map.pod, (batch, near) => plaza(batch, near, terrain))
  index(-77, -49, (batch) => {
    const f = batch.frame(-77.4, -49.5, 1.544, rise(-77.4, -49.5))
    f.box(0x784634, 0, 0.568, 0, 8, 0.863, 0.34)
    f.brand('fullers', 0, 0.603, 0.171, 7.89, 0.76)
  })
  let lastX = Infinity,
    lastZ = Infinity
  return (x, z) => {
    if (Math.hypot(x - lastX, z - lastZ) < 10) return false
    lastX = x
    lastZ = z
    for (const [key, cell] of cells) {
      const d = Math.hypot(x - cell.x, z - cell.z),
        prev = cache.get(key)
      const range = cell.high ? 338 : 244
      const near = d < (prev?.near ? 106 : 91)
      if (prev && (prev.near !== near || d > range + 18)) {
        freeBatch(prev.group)
        cache.delete(key)
      }
      if (cache.has(key) || d > range) continue
      const group = new T.Group(),
        batch = lib.batch(group)
      for (const draw of cell.items) draw(batch, near)
      batch.finish()
      root.add(group)
      cache.set(key, { group, near })
    }
    return true
  }
}

// GLB and Cycles lighting are needed only near Powell's. Release both on departure.
function bookcases(root, refresh) {
  let active = false,
    loading = false,
    mesh
  async function load() {
    loading = true
    try {
      const [gltf, light] = await Promise.all([
        new GLTFLoader().loadAsync(shelfUrl),
        new T.TextureLoader().loadAsync(bakeUrl),
      ])
      const shelf = gltf.scene.children[0]
      if (!active) {
        light.dispose()
        shelf.geometry.dispose()
        shelf.material.dispose()
        return
      }
      light.channel = 1
      light.flipY = false
      light.colorSpace = T.SRGBColorSpace
      const material = shelf.material
      material.lightMap = light
      material.lightMapIntensity = 2.1
      const transforms = cases()
      mesh = new T.InstancedMesh(shelf.geometry, material, transforms.length)
      transforms.forEach(([x, y, z, a], i) =>
        mesh.setMatrixAt(i, new T.Matrix4().makeRotationY(-a).setPosition(x, y, z)),
      )
      root.add(mesh)
      refresh()
    } finally {
      loading = false
    }
  }
  return (x, z) => {
    const visible = Math.hypot(x + 199, z - 50) < (active ? 134 : 109)
    if (visible === active) return
    active = visible
    if (active && !loading) load().catch((error) => console.warn('Display case', error))
    if (!active && mesh) {
      mesh.removeFromParent()
      mesh.material.lightMap.dispose()
      mesh.material.dispose()
      mesh.geometry.dispose()
      mesh.dispose()
      mesh = null
    }
  }
}

export function environment(renderer, refresh) {
  const scene = new T.Scene(),
    sun = new T.DirectionalLight(),
    hemi = new T.HemisphereLight()
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  const fill = new T.DirectionalLight(0xe0edff, 0.78)
  fill.position.set(3, 0.85, 1)
  scene.add(sun, sun.target, hemi, fill)
  const { terrain, open } = collision()
  const cover = buildGround(scene, terrain)
  const detail = new T.Group()
  scene.add(detail)
  sculpture(detail)
  sculpture(cover, true)
  const configure = surfaces(scene, detail, randomStream(1482), null, null, grade)
  const display = new T.TextureLoader().load(displayUrl, refresh)
  display.colorSpace = T.SRGBColorSpace
  const lib = library(display, lettering(), rise)
  const height = (x, z) => rise(x, z) + terrain.height(x, z)
  const people = pedestrians(
    detail,
    track.path,
    height,
    (x, z) => !(x > -245 && x < -141 && z > 0 && z < 141) && terrain.height(x, z) === WALK && open(x, z),
  )
  const trams = traffic(detail, lib)
  const motors = streetTraffic(detail, lib)
  const occupied = (x, z) => trams.occupied(x, z) || motors.occupied(x, z)
  const locals = streetPeople(detail, height, open, terrain, occupied)
  let clock = 0
  // Continue to simulate all lanes and walkers. Only build animated
  // matrices within a padded view cone, including for look-around turns.
  let vx = 0,
    vz = 0,
    limit = -1,
    ox = 0,
    oz = 0
  function inView(x, z, radius) {
    const dx = x - ox,
      dz = z - oz
    return dx * vx + dz * vz + radius >= limit * Math.sqrt(dx * dx + dz * dz)
  }
  function advance(dt, x, z, yaw, pitch) {
    ox = x
    oz = z
    vx = -Math.sin(yaw)
    vz = -Math.cos(yaw)
    limit = Math.abs(pitch) > 0.81 ? -1 : 0.429
    clock += dt
    const moving = trams.advance(dt, x, z, clock, motors.cars)
    const street = motors.advance(dt, clock, x, z, trams.cars, inView)
    const busy = locals(clock, dt, x, z, inView)
    return people({ x, z }, dt) || moving || street || busy
  }
  const tiles = detailTiles(detail, lib, terrain),
    books = bookcases(detail, refresh)
  let previous,
    model = false
  const path = trail()
  cover.add(path)
  function render(camera, mode, x, z) {
    const styled = mode === 'gold',
      aerial = mode === 'map'
    const changed = previous !== mode
    if (changed) {
      previous = mode
      configure(styled)
      detail.visible = styled
      fill.visible = !styled && !aerial
      cover.visible = !styled
      if (!styled && !model) {
        massing(cover, lib, terrain)
        model = true
      }
      path.visible = aerial
      const sky = styled ? 0xf0d1ad : aerial ? 0xe4dfd3 : 0xc6e0ee
      scene.background = new T.Color(sky)
      scene.fog = aerial ? null : new T.Fog(styled ? 0xeddec9 : sky, styled ? 46 : 80, styled ? 303 : 340)
      hemi.color.setHex(styled ? 0xd2e1ff : 0xf5faff)
      hemi.groundColor.setHex(styled ? 0xffbc86 : 0xfff4e9)
      hemi.intensity = styled ? 1.9 : aerial ? 1.94 : 1.24
      sun.color.setHex(styled ? 0xffca86 : 0xfff7e8)
      sun.intensity = styled ? 3.21 : 1.67
      sun.shadow.radius = styled ? 3 : 1
    }
    books(styled ? x : Infinity, z)
    const updated = styled && tiles(x, z)
    const extent = aerial ? 900 : styled ? 57 : 108
    if (
      changed ||
      updated ||
      Math.hypot(sun.target.position.x - x, sun.target.position.z - z) > extent * 0.21
    ) {
      const cam = sun.shadow.camera
      Object.assign(cam, {
        left: -extent,
        right: extent,
        bottom: -extent,
        top: extent,
        near: 1,
        far: extent * 5,
      })
      cam.updateProjectionMatrix()
      sun.shadow.normalBias = extent * 0.00049
      sun.shadow.bias = -0.00021
      sun.target.position.set(x, rise(x, z), z)
      sun.position
        .set(...(styled ? [-0.65, 0.52, 1] : [-1.1, 1.76, 0.84]))
        .multiplyScalar(extent * 1.8)
        .add(sun.target.position)
      renderer.shadowMap.needsUpdate = true
    }
    renderer.render(scene, camera)
  }
  return { scene, terrain, render, open, occupied, advance, height }
}
