import * as T from 'three'
import { shopGlass } from '../city/glass.js'
import displayURL from '../../world/city/display.png?inline'
import { rise } from './district.js'

export const iron = 0x233038,
  brass = 0xc68e4b,
  wood = 0x955633,
  linen = 0xf1e6cb
export function seeded(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}

// Single atlas for rendered type, tree clusters and domestic upper windows.
// Shop glass, the space behind it and its contents are separate geometry.
function atlas() {
  const rnd = seeded(2359),
    c = document.createElement('canvas')
  c.width = c.height = 2048
  const g = c.getContext('2d')
  const texture = new T.CanvasTexture(c)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  for (let i = 0; i < 8; i++) {
    const x = i * 256
    const sky = g.createLinearGradient(0, 0, 0, 254)
    sky.addColorStop(0, i % 3 ? '#85a0ae' : '#efc486')
    sky.addColorStop(1, i % 3 ? '#1a2b32' : '#644833')
    g.fillStyle = sky
    g.fillRect(x, 0, 256, 256)
    g.fillStyle = '#e4d2b040'
    for (let k = 0; k < ((i % 4) + 1) * 4; k++) g.fillRect(x, k * 9, 256, 7)
    if (i % 2) g.fillRect(x, 0, 67, 256)
    g.fillStyle = '#253036'
    g.fillRect(x + 124, 0, 8, 256)
    g.fillRect(x, 78, 256, 8)
    g.save()
    g.translate(x + 128, 384)
    g.beginPath()
    g.rect(-126, -126, 252, 252)
    g.clip()
    const fir = i < 3
    for (let j = 0; j < 94; j++) {
      const a = j * 2.4,
        r = Math.sqrt(rnd()),
        t = j / 94
      const u = fir ? (j % 2 ? -1 : 1) * t * 106 : r * Math.cos(a) * 97,
        v = fir ? t * 217 - 114 : r * Math.sin(a) * 96
      const y = fir ? v - 30 : 65
      g.lineWidth = 1.7
      g.strokeStyle = '#7d7259'
      if (fir || j % 7 === 1) {
        g.beginPath()
        g.moveTo(0, y)
        g.quadraticCurveTo(u * 0.7, v + 14, u, v)
        g.stroke()
      }
      for (let l = 0; l < 29; l++) {
        const b = rnd() * Math.PI * 2,
          rad = rnd() * (fir ? 19 : 37),
          f = fir ? rnd() : 0.85 + rnd() * 0.19
        const X = u * f + rad * Math.cos(b),
          Y = y + (v - y) * f + rad * Math.sin(b)
        const shade = Math.round(85 + rnd() * 150 - Y * 0.2)
        g.fillStyle = 'rgb(' + shade + ',' + shade + ',' + shade + ')'
        g.beginPath()
        if (fir) g.ellipse(X, Y, 4 + rnd() * 8, 2 + 3 * rnd(), Math.sign(X) * 0.68, 0, Math.PI * 2)
        else {
          for (let m = 0; m < 10; m++) {
            const s = m % 2 ? 4 : 7 + rnd() * 5
            g.lineTo(X + Math.cos(m * 0.628 + b) * s, Y + Math.sin(m * 0.628 + b) * s)
          }
        }
        g.fill()
      }
    }
    g.restore()
  }
  const cache = new Map()
  // Pack narrow house numbers alongside the longer business names.
  let column = 0,
    row = 512
  function label(text, bg, ink, font) {
    const key = [text, bg, ink, font].join('/')
    if (cache.has(key)) return cache.get(key)
    g.font = font || 'bold 43px Arial'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    const w = Math.min(508, Math.max(90, Math.ceil(g.measureText(text).width) + 28))
    if (column + w + 4 > 2048) {
      column = 0
      row += 64
    }
    if (row >= 2048) throw Error('Street lettering atlas full')
    const x = column + 2,
      y = row
    column += w + 4
    if (bg) {
      g.fillStyle = bg
      g.fillRect(x - 2, y, w + 4, 64)
    } else {
      g.lineWidth = 3
      g.strokeStyle = '#332d26'
      g.strokeText(text, x + w / 2, y + 34, w - 24)
    }
    g.fillStyle = ink || '#fff3dc'
    g.fillText(text, x + w / 2, y + 34, w - 24)
    const rect = [x, y, w, 64]
    cache.set(key, rect)
    texture.needsUpdate = true
    return rect
  }
  return { texture, label }
}

function carShape(pts) {
  const shape = new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y)))
  return new T.ExtrudeGeometry(shape, {
    depth: 0.94,
    bevelSegments: 1,
    bevelThickness: 0.03,
    bevelSize: 0.024,
  }).translate(0, 0, -0.47)
}
export function palette(refresh) {
  const sheet = atlas()
  const display = new T.TextureLoader().load(displayURL, refresh)
  display.colorSpace = T.SRGBColorSpace
  const solid = new T.MeshLambertMaterial({ flatShading: true })
  // Use metre-scaled coordinates so brick courses meet at the corners.
  function cladding(siding) {
    const mat = solid.clone()
    mat.customProgramCacheKey = () => (siding ? 'weatherboard' : 'brick')
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying vec3 wallPt;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
    #include <begin_vertex>
    wallPt=(instanceMatrix*vec4(position,1.)).xyz;
   `,
        )
      shader.fragmentShader =
        'varying vec3 wallPt;\n' +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          `
    #include <color_fragment>
    vec2 p=vec2(wallPt.x+wallPt.z,wallPt.y);
    float y=p.y*${siding ? '6.2' : '11.5'};
    float fade=1.-smoothstep(15.,37.,distance(cameraPosition,wallPt));
    float joint=smoothstep(.43,.492,abs(fract(y)-.5));
    float x=p.x*4.2+mod(floor(y),2.)*.5;
    float variance=fract(sin(dot(floor(vec2(x,y)),vec2(88.1,137.7)))*3463.23);
    ${
      siding
        ? `
     diffuseColor.rgb*=1.-(.095*(1.-fract(y))+.34*joint)*fade;
    `
        : `
     joint=max(joint,smoothstep(.467,.498,abs(fract(x)-.5)));
     diffuseColor.rgb*=1.+fade*.24*(variance-.5);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.416,.334,.277),.51*joint*fade);
    `
    }
   `,
        )
    }
    return mat
  }
  const glow = new T.MeshBasicMaterial()
  const materials = {
    brick: cladding(false),
    siding: cladding(true),
    pane: shopGlass(),
    lit: glow,
    light: glow,
    bounce: new T.MeshLambertMaterial({ emissive: 0xffffff, emissiveIntensity: 0.38, emissiveMap: display }),
  }
  const cards = new T.MeshBasicMaterial({
    map: sheet.texture,
    side: T.DoubleSide,
    alphaTest: 0.46,
    vertexColors: true,
  })
  const faces = {
    box: new T.BoxGeometry(),
    rod: new T.CylinderGeometry(0.5, 0.5, 1, 9),
    globe: new T.IcosahedronGeometry(0.5, 1),
    disc: new T.CylinderGeometry(0.5, 0.5, 1, 20).rotateX(Math.PI / 2),
    rim: new T.TorusGeometry(0.444, 0.056, 6, 24),
    shade: new T.CylinderGeometry(0.24, 0.5, 1, 16),
    roof: new T.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4),
    body: carShape([
      [-0.46, -0.44],
      [-0.46, 0.25],
      [-0.36, 0.46],
      [0.22, 0.46],
      [0.46, 0.21],
      [0.47, -0.34],
      [0.39, -0.46],
    ]),
    cab: carShape([
      [-0.47, -0.5],
      [-0.31, 0.39],
      [-0.19, 0.48],
      [0.21, 0.48],
      [0.46, -0.45],
    ]),
    pane: new T.PlaneGeometry(),
    bounce: new T.PlaneGeometry(),
  }
  faces.siding = faces.brick = faces.lit = faces.box
  faces.light = faces.globe
  function batch() {
    const bins = {},
      points = [],
      uv = [],
      rgb = []
    const color = new T.Color()
    const vector = new T.Vector3(),
      rotation = new T.Quaternion(),
      scale = new T.Vector3()
    const up = new T.Vector3(0, 1, 0),
      euler = new T.Euler()
    function record(type, c) {
      const m = new T.Matrix4().compose(vector, rotation, scale)
      ;(bins[type] ??= []).push([m, c])
    }
    function frame(x, z, a = 0, y = rise(x, z)) {
      const u = Math.cos(a),
        v = Math.sin(a)
      const at = (t, h, d) => [x + t * u - d * v, y + h, z + t * v + d * u]
      function part(kind, c, t, h, d, w, H, D, angle = 0, tilt = 0, roll = 0) {
        if (Math.min(w, H, D) <= 0) return
        vector.set(...at(t, h, d))
        rotation.setFromEuler(euler.set(tilt, -a - angle, roll, 'YXZ'))
        scale.set(w, H, D)
        record(kind, c)
      }
      const box = (...args) => part('box', ...args)
      const rod = (c, t, h, d, w, H) => part('rod', c, t, h, d, w, H, w)
      function beam(c, r, p, q) {
        const end = new T.Vector3(...at(...q))
        vector.set(...at(...p))
        const axis = end.clone().sub(vector)
        scale.set(r, axis.length(), r)
        vector.lerp(end, 0.5)
        rotation.setFromUnitVectors(up, axis.normalize())
        record('rod', c)
      }
      function card(rect, t, h, d, w, H, b = 0, c = 0xffffff) {
        const [l, top, W, height] = rect,
          [X, Y, Z] = at(t, h, d)
        color.set(c)
        for (const [i, j] of [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 0],
          [1, 1],
          [0, 1],
        ]) {
          points.push(
            X + (i - 0.5) * w * Math.cos(a + b),
            Y + (j - 0.5) * H,
            Z + (i - 0.5) * w * Math.sin(a + b),
          )
          uv.push((l + 1 + i * (W - 2)) / 2048, 1 - (top + 1 + (1 - j) * (height - 2)) / 2048)
          rgb.push(color.r, color.g, color.b)
        }
      }
      function sign(text, t, h, d, w, H, bg, ink, font, b = 0) {
        const rect = sheet.label(text, bg, ink, font)
        const W = Math.min(w, (H * rect[2]) / 53)
        card(rect, t, h, d, W, Math.min(H, (W * 82) / rect[2]), b)
      }
      return { part, box, rod, beam, card, sign, at }
    }
    function finish() {
      const group = new T.Group()
      for (const [name, list] of Object.entries(bins)) {
        const material = materials[name] || solid
        const mesh = new T.InstancedMesh(faces[name], material, list.length)
        for (let i = 0; i < list.length; i++) {
          mesh.setMatrixAt(i, list[i][0])
          mesh.setColorAt(i, color.set(list[i][1]))
        }
        mesh.castShadow = material === solid || name === 'brick' || name === 'siding'
        mesh.receiveShadow = true
        group.add(mesh)
      }
      if (points.length) {
        const geo = new T.BufferGeometry()
        geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
        geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
        geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
        const mesh = new T.Mesh(geo, cards)
        mesh.castShadow = true
        group.add(mesh)
      }
      return group
    }
    return { frame, finish }
  }
  return batch
}
export function release(group) {
  group.removeFromParent()
  for (const mesh of group.children) {
    if (mesh.isInstancedMesh) mesh.dispose()
    else mesh.geometry.dispose()
  }
}
