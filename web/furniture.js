import { rise } from './city/grade.js'
import * as T from 'three'

// One atlas for both sides of every real street name, stop sign and station board.
function signAtlas(scene, rise, detail) {
  // Fit the whole district into the same texture, including station labels.
  const names = new Set(['STOP', ...detail.platform.map(([name]) => name)])
  for (const [kind, , , , label] of detail.prop)
    if (kind === 'sign') for (const name of label.split('|')) names.add(name)
  const rows = Math.max(32, Math.ceil(names.size / 4))
  const atlas = document.createElement('canvas')
  atlas.width = 2048
  atlas.height = 4096
  const ctx = atlas.getContext('2d'),
    labels = new Map(),
    positions = [],
    uv = []
  ctx.scale(1, 32 / rows)
  function add(text, x, y, z, a, w, h, style = 'street') {
    if (!text) return
    if (!labels.has(text)) {
      const i = labels.size
      labels.set(text, i)
      ctx.save()
      ctx.translate((i % 4) * 512, Math.floor(i / 4) * 128)
      if (style === 'stop') {
        ctx.translate(256, 64)
        ctx.scale(4, 1)
        ctx.beginPath()
        for (let k = 0; k < 8; k++) {
          const t = ((k + 0.5) * Math.PI) / 4
          ctx.lineTo(Math.cos(t) * 62, Math.sin(t) * 62)
        }
        ctx.closePath()
        ctx.fillStyle = '#c53226'
        ctx.fill()
        ctx.strokeStyle = '#fff'
        ctx.lineWidth = 4
        ctx.stroke()
        ctx.scale(0.25, 1)
        ctx.translate(-256, -64)
      } else {
        ctx.fillStyle = style === 'station' ? '#153852' : '#12644c'
        ctx.fillRect(0, 0, 512, 128)
        ctx.strokeStyle = 'white'
        ctx.lineWidth = 5
        ctx.strokeRect(7, 7, 498, 114)
      }
      ctx.fillStyle = 'white'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = style === 'stop' ? 'bold 38px Arial' : 'bold 79px Arial'
      if (style === 'stop') {
        ctx.translate(256, 64)
        ctx.scale(4, 1)
        ctx.fillText('STOP', 0, 1, 96)
      } else ctx.fillText(text, 256, 67, 450)
      ctx.restore()
    }
    const i = labels.get(text)
    for (const side of [1, -1]) {
      const u = Math.cos(a) * side,
        v = Math.sin(a) * side
      for (const [s, t] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 0],
        [1, 1],
        [0, 1],
      ]) {
        positions.push(
          x + u * (s - 0.5) * w - v * 0.04,
          rise(x, z) + y + (t - 0.5) * h,
          z + v * (s - 0.5) * w + u * 0.04,
        )
        uv.push(((i % 4) + 0.005 + s * 0.99) / 4, 1 - (Math.floor(i / 4) + 0.015 + (1 - t) * 0.97) / rows)
      }
    }
  }
  function finish() {
    const tex = new T.CanvasTexture(atlas)
    tex.colorSpace = T.SRGBColorSpace
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    scene.add(new T.Mesh(geo, new T.MeshBasicMaterial({ map: tex, alphaTest: 0.45 })))
  }
  return { add, finish }
}

export function streetFurniture(scene, terrain, trees, detail, signs, heightAt = rise) {
  signs ??= signAtlas(scene, heightAt, detail)
  const geometry = {
    box: new T.BoxGeometry(),
    rod: new T.CylinderGeometry(0.5, 0.5, 1, 8),
    leaf: new T.IcosahedronGeometry(0.5, 1),
  }
  const material = new T.MeshLambertMaterial({ flatShading: true })
  const bins = new Map()
  function shape(type, color, x, y, z, w, h, d, angle = 0) {
    const sampleTree = (type === 'leaf' && y >= 3) || (type === 'rod' && color === 0x7f6851)
    const key = (sampleTree ? 'sample:' : '') + type + ':' + Math.floor(x / 250) + ':' + Math.floor(z / 250)
    if (!bins.has(key)) bins.set(key, { type, sampleTree, items: [] })
    const matrix = new T.Matrix4().makeRotationY(-angle)
    matrix.scale(new T.Vector3(w, h, d)).setPosition(x, y + heightAt(x, z), z)
    bins.get(key).items.push([matrix, color])
  }
  const iron = 0x344549,
    wood = 0xbb7949,
    metal = 0x808a89
  trees.forEach(([x, z], i) => {
    const r = 2 + (i % 9) * 0.23
    shape('rod', 0x7f6851, x, 2.5, z, 0.45, 5, 0.45)
    shape('leaf', [0x89aa81, 0x82a08d, 0x9bb383][i % 3], x, r + 2, z, r * 2, r * 2.4, r * 2)
  })
  for (const [ring] of detail.island) {
    const x = ring.reduce((s, p) => s + p[0], 0) / ring.length
    const z = ring.reduce((s, p) => s + p[1], 0) / ring.length
    shape('leaf', 0x658962, x, 0.51, z, 1.63, 1.22, 1.57)
    terrain.post(x, z, 0.61)
  }
  for (const [kind, x, z, a, label] of detail.prop) {
    const y = terrain.height(x, z),
      u = Math.cos(a),
      v = Math.sin(a)
    const rod = (color, h, d, bottom = 0) => shape('rod', color, x, y + bottom + h / 2, z, d, h, d)
    const box = (color, h, w, H, d, X = 0, Z = 0) =>
      shape('box', color, x + X * u - Z * v, y + h, z + X * v + Z * u, w, H, d, a)
    terrain.post(x, z, kind === 'planter' ? 0.68 : kind === 'bin' ? 0.31 : 0.115)
    if (kind === 'stop' || kind === 'sign') {
      rod(metal, 2.65, 0.067)
      if (kind === 'stop') signs.add('STOP', x, y + 2.34, z, a + Math.PI / 2, 0.82, 0.82, 'stop')
      else {
        const [first, second] = label.split('|')
        signs.add(first, x, y + 2.81, z, a, 1.6, 0.34)
        signs.add(second, x, y + 2.46, z, a + Math.PI / 2, 1.6, 0.34)
      }
    } else if (kind === 'lamp') {
      rod(iron, 5.3, 0.105)
      rod(iron, 0.62, 0.22)
      rod(iron, 0.13, 0.34)
      rod(0xffe7bc, 0.53, 0.38, 5.14)
      rod(iron, 0.11, 0.57, 5.67)
      rod(iron, 0.12, 0.35, 5.78)
    } else if (kind === 'signal') {
      rod(iron, 6.05, 0.22)
      rod(iron, 0.72, 0.36)
      box(iron, 5.91, 0.15, 0.16, 5.4, 0, -2.6)
      for (const offset of [-1.65, -4.75]) {
        box(0xeaa73e, 5.18, 0.32, 1.4, 0.58, 0, offset)
        box(0x27343b, 5.18, 0.11, 1.3, 0.47, -0.18, offset)
        for (let j = 0; j < 3; j++)
          box([0xf14d39, 0x806331, 0x225548][j], 5.57 - j * 0.39, 0.055, 0.255, 0.25, -0.25, offset)
      }
    } else if (kind === 'hydrant') {
      rod(0xb5422c, 0.72, 0.23)
      rod(0xd64e30, 0.1, 0.32, 0.67)
      rod(0xa53526, 0.12, 0.16, 0.77)
      box(0xd45132, 0.48, 0.48, 0.17, 0.17)
    } else if (kind === 'bin') {
      rod(iron, 0.92, 0.56)
      rod(0x526461, 0.12, 0.63, 0.87)
      rod(0x263638, 0.03, 0.38, 0.99)
    } else if (kind === 'bench') {
      for (const d of [-0.68, 0.68]) {
        box(iron, 0.25, 0.09, 0.5, 0.54, d)
        box(iron, 0.65, 0.075, 0.58, 0.075, d, -0.23)
        terrain.post(x + d * u, z + d * v, 0.25)
      }
      for (let j = 0; j < 4; j++) box(wood, 0.48, 1.86, 0.07, 0.116, 0, -0.21 + j * 0.14)
      for (const h of [0.69, 0.86]) box(wood, h, 1.86, 0.138, 0.066, 0, -0.23)
    } else if (kind === 'planter') {
      box(0x987e63, 0.35, 1.64, 0.68, 1.18)
      box(0x635144, 0.68, 1.7, 0.09, 1.24)
      shape('leaf', 0x63885e, x, 0.98, z, 1.76, 1.08, 1.28)
      rod(wood, 2.7, 0.13)
      shape('leaf', 0x87a66c, x, 3.35, z, 2.8, 3.48, 2.6)
    } else if (kind === 'pole') {
      rod(wood, 10, 0.28)
      box(wood, 9.4, 2.55, 0.15, 0.18)
    } else {
      rod(iron, 0.85, 0.16)
      rod(0xffc560, 0.1, 0.17, 0.61)
    }
  }
  for (const [name, ring] of detail.platform) {
    const segments = ring.slice(1).map(([x, z], i) => [x - ring[i][0], z - ring[i][1]])
    const [dx, dz] = segments.sort((a, b) => Math.hypot(...b) - Math.hypot(...a))[0]
    const a = Math.atan2(dz, dx),
      u = Math.cos(a),
      v = Math.sin(a)
    const x = (Math.min(...ring.map((p) => p[0])) + Math.max(...ring.map((p) => p[0]))) / 2
    const z = (Math.min(...ring.map((p) => p[1])) + Math.max(...ring.map((p) => p[1]))) / 2
    shape('box', 0x315769, x, 3.65, z, 18, 0.28, 3.6, a)
    for (const d of [-7, 0, 7]) {
      shape('rod', iron, x + u * d, 1.8, z + v * d, 0.22, 3.6, 0.22)
      terrain.post(x + u * d, z + v * d, 0.12)
    }
    signs.add(name, x, 3.16, z, a, 5.6, 0.65, 'station')
  }
  signs.finish()
  for (const { type, sampleTree, items } of bins.values()) {
    const mesh = new T.InstancedMesh(geometry[type], material, items.length)
    items.forEach(([matrix, c], i) => {
      mesh.setMatrixAt(i, matrix)
      mesh.setColorAt(i, new T.Color(c))
    })
    mesh.userData.planterTree = sampleTree
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
  }
}
