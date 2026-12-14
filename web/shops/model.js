import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const loader = new GLTFLoader()

export function release(root) {
  const resources = new Set()
  root.traverse((o) => {
    if (o.isInstancedMesh) o.dispose()
    if (!o.geometry) return
    resources.add(o.geometry)
    for (const m of [o.material,o.userData.styled]) {
      if (!m) continue
      resources.add(m)
      if (m.map) resources.add(m.map)
      if (m.lightMap) resources.add(m.lightMap)
    }
  })
  resources.forEach(r=>r.dispose())
  root.removeFromParent()
}

export async function loadPart(file, atlas) {
  const [gltf,bake] = await Promise.all([loader.loadAsync(file),atlas && new T.TextureLoader().loadAsync(atlas)])
  if (bake) {
    bake.colorSpace = T.SRGBColorSpace
    bake.channel = 1
    bake.flipY = false
    bake.generateMipmaps = false
    bake.minFilter = bake.magFilter = T.LinearFilter
  }
  gltf.scene.traverse((mesh) => {
    if (!mesh.isMesh) return
    const { name, color } = mesh.material
    const opts = { color, vertexColors:!!mesh.geometry.attributes.color, side:T.DoubleSide }
    mesh.material.dispose()
    mesh.material = name === 'glass'
      ? new T.MeshPhongMaterial({...opts, transparent:true, opacity:0.13, depthWrite:false, shininess:92})
      : name === 'lamp' ? new T.MeshBasicMaterial(opts)
        : mesh.name.startsWith('room_')
          ? new T.MeshBasicMaterial({...opts, lightMap:bake, lightMapIntensity:Math.PI*1.45})
          : new T.MeshPhongMaterial({...opts, shininess:name==='steel'?65:12})
  })
  return gltf.scene
}

export function style(root, styled, chalk) {
  if (root.userData.look === styled) return
  root.userData.look = styled
  root.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh) return
    o.userData.styled ??= o.material
    o.material = styled ? o.userData.styled : chalk
  })
}
