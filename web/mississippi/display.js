import * as T from 'three'
import { shops, blocks } from './district.js'

const roomURL = new URL('../../world/mississippi/shops/hypnos-coffee/interior.glb', import.meta.url)
const lightURL = new URL(
  '../../world/mississippi/shops/hypnos-coffee/lightmaps/millwork.png',
  import.meta.url,
)

// The outer lobby, canopy and glass stay in the normal streamed tile. Only
// the window insert is replaced, so its placement never changes shop hits.
export const coffeeWindow = shops.find((s) => s.name === 'Hypnos Coffee')
const block = blocks.find((b) => b.id === coffeeWindow.building)
function release(model) {
  model.removeFromParent()
  model.traverse((obj) => {
    if (!obj.isMesh) return
    obj.geometry.dispose()
    obj.material.map?.dispose()
    obj.material.dispose()
  })
}

async function readDisplay() {
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js')
  const [gltf, light] = await Promise.allSettled([
    new GLTFLoader().loadAsync(roomURL.href),
    new T.TextureLoader().loadAsync(lightURL.href),
  ])
  if (gltf.status === 'rejected' || light.status === 'rejected') {
    if (gltf.value) release(gltf.value.scene)
    light.value?.dispose()
    throw gltf.reason ?? light.reason
  }
  const { scene } = gltf.value
  const receiver = scene.getObjectByName('Millwork')
  if (!receiver?.geometry?.attributes.uv1 || !receiver.geometry.attributes.color) {
    release(scene)
    light.value.dispose()
    throw Error('Hypnos: missing baked UVs or vertex color')
  }
  const texture = light.value
  texture.channel = 1
  texture.colorSpace = T.NoColorSpace
  texture.flipY = false
  texture.anisotropy = 4
  receiver.material.dispose()
  // Millwork has all diffuse lighting baked with a linear gain of 1/2.
  // Cutlery, cups and the metal machine retain the authored PBR materials.
  receiver.material = new T.MeshBasicMaterial({
    map: texture,
    vertexColors: true,
    color: new T.Color(2, 2, 2),
  })
  scene.position.set(coffeeWindow.x, block.base, coffeeWindow.z)
  scene.rotation.y = -coffeeWindow.a
  scene.traverse((node) => {
    if (!node.isMesh) return
    node.castShadow = true
    node.receiveShadow = node !== receiver
  })
  return scene
}

export function displayInsert(parent, rebuild, load = readDisplay) {
  let pending,
    model,
    requested = false,
    closed = false,
    failed = false,
    pin = false
  function detach() {
    if (!model) return
    release(model)
    model = undefined
    if (!closed) rebuild(block)
  }
  function update(pos) {
    const d = Math.hypot(pos.x - coffeeWindow.x, pos.z - coffeeWindow.z)
    requested = !closed && (pin || d < (requested ? 87 : 55))
    if (!requested) {
      detach()
      return
    }
    if (model || pending || failed) return pending
    pending = load()
      .then((group) => {
        if (!requested || closed) {
          release(group)
          return
        }
        model = group
        parent.add(group)
        rebuild(block)
        return true
      })
      .catch((error) => {
        failed = true
        console.warn('Hypnos — keeping the procedural display', error)
      })
      .finally(() => {
        pending = undefined
      })
    return pending
  }
  return {
    update,
    get installed() {
      return !!model
    },
    async prepare() {
      pin = true
      await update(coffeeWindow)
      if (!model) throw Error('Missing Hypnos display for camera review')
    },
    dispose() {
      closed = true
      requested = false
      detach()
    },
  }
}
