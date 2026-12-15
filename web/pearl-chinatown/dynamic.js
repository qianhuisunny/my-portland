import * as T from 'three'

// One pooled buffer per primitive. A soft ground contact is independent
// of the cached sun map, so it follows feet and tyres from frame to frame.
export function instances(parent, shape, material, capacity) {
  const mesh = new T.InstancedMesh(shape, material, capacity)
  mesh.count = 0
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.frustumCulled = false
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}
export function flush(mesh) {
  mesh.visible = mesh.count > 0
  if (!mesh.visible) return
  for (const attr of [mesh.instanceMatrix, mesh.instanceColor]) {
    if (!attr) continue
    attr.clearUpdateRanges()
    attr.addUpdateRange(0, mesh.count * attr.itemSize)
    attr.needsUpdate = true
  }
}
export function contacts(root, capacity, opacity) {
  const n = 48,
    pixels = new Uint8Array(n * n * 4)
  for (let i = 0; i < n * n; i++) {
    const x = (((i % n) + 0.5) / n) * 2 - 1,
      y = ((Math.floor(i / n) + 0.5) / n) * 2 - 1
    pixels.set([255, 255, 255, Math.round(255 * Math.max(0, 1 - x * x - y * y) ** 1.54)], i * 4)
  }
  const map = new T.DataTexture(pixels, n, n)
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
  const mat = new T.MeshBasicMaterial({
    map,
    color: 0x150f0c,
    transparent: true,
    opacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
  })
  return instances(root, new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat, capacity)
}
