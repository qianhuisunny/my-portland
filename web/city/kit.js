import { shopGlass } from './glass.js'
import * as T from 'three'
import { rise } from './grade.js'

export function randomStream(seed) {
  let state = seed >>> 0
  return () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296
}

export const iron = 0x25373a,
  cream = 0xe8dbc0,
  gold = 0xf1ba62,
  wood = 0xac683b,
  glass = 0x304652
const up = new T.Vector3(0, 1, 0)
export const half = Math.PI * 0.5
// Extruded vehicle cross-sections keep a curved roof, raked glass and rounded
// corners while sharing the same instance batches across every parking lot.
function profile(points, rounding) {
  const curve = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)))
  const g = new T.ExtrudeGeometry(curve, {
    depth: 1 - 2 * rounding,
    bevelSegments: 1,
    bevelSize: rounding,
    bevelThickness: rounding,
  })
  g.translate(0, 0, -0.5 + rounding)
  return g
}
const meshTypes = {
  auto: () =>
    profile(
      [
        [-0.47, -0.4],
        [-0.47, 0.23],
        [-0.41, 0.39],
        [-0.23, 0.5],
        [0.23, 0.5],
        [0.41, 0.26],
        [0.477, 0.13],
        [0.477, -0.37],
        [0.43, -0.47],
        [-0.42, -0.47],
      ],
      0.025,
    ),
  coupe: () =>
    profile(
      [
        [-0.47, -0.5],
        [-0.31, 0.37],
        [-0.21, 0.47],
        [0.22, 0.44],
        [0.47, -0.5],
      ],
      0.023,
    ),
  wagon: () =>
    profile(
      [
        [-0.47, -0.5],
        [-0.445, 0.32],
        [-0.38, 0.46],
        [0.225, 0.43],
        [0.47, -0.5],
      ],
      0.025,
    ),
  box: () => new T.BoxGeometry(),
  rod: () => new T.CylinderGeometry(0.5, 0.5, 1, 9),
  crown: () => new T.IcosahedronGeometry(0.5, 0),
  tent: () => new T.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4),
  tire: () => new T.CylinderGeometry(0.5, 0.5, 1, 12).rotateX(half),
  bounce: () => new T.PlaneGeometry(),
  pane: () => new T.PlaneGeometry(),
  lit: () => new T.BoxGeometry(),
  bulb: () => new T.IcosahedronGeometry(0.5, 1),
  disc: () => new T.CircleGeometry(0.5, 12).rotateX(-half),
}
function atlasTexture(canvas) {
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

// Labels, storefront glazing and vegetation use the same per-tile triangle batch.
function atlas() {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 2048
  const ctx = canvas.getContext('2d'),
    cache = new Map()
  const random = randomStream(1124)
  let next = 0,
    dirty = true
  for (let n = 0; n < 8; n++) {
    ctx.save()
    ctx.translate(256 * n, 0)
    ctx.beginPath()
    ctx.rect(0, 0, 256, 256)
    ctx.clip()
    {
      // Upper floors, drawn blinds, cloud reflections and curtains
      const sky = ctx.createLinearGradient(0, 0, 0, 256)
      sky.addColorStop(0, n === 1 ? '#84979c' : '#607482')
      sky.addColorStop(1, n === 1 ? '#3f5155' : '#192831')
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, 256, 256)
      ctx.fillStyle = '#23343a7f'
      ctx.fillRect(0, 148, 256, 108)
      ctx.fillStyle = '#d7cfbd62'
      for (let k = 0; k < (n === 7 ? 13 : 5); k++) ctx.fillRect(0, k * 10, 256, 8)
      if (n === 5) {
        ctx.fillRect(0, 0, 60, 256)
        ctx.fillRect(160, 0, 96, 256)
      }
      ctx.fillStyle = '#152532'
      ctx.fillRect(123, 0, 10, 256)
      ctx.fillRect(0, 64, 256, 6)
    }
    ctx.restore()
  }
  // Crossed, non-billboarding botanical cards. Branch silhouettes vary with species.
  for (let n = 0; n < 8; n++) {
    ctx.save()
    ctx.translate(256 * n + 128, 258)
    ctx.beginPath()
    ctx.rect(-126, 0, 252, 252)
    ctx.clip()
    const fir = n < 3,
      shrub = n === 7
    const dot = (x, y, r, a) => {
      ctx.fillStyle = 'hsl(0,0%,' + (48 + random() * 51) + '%)'
      ctx.beginPath()
      ctx.ellipse(x, y, r, r * 0.55, a, 0, Math.PI * 2)
      ctx.fill()
    }
    for (let j = 0; j < (fir ? 89 : 60); j++) {
      const angle = 2.4 * j + n,
        q = (j + 0.5) / (fir ? 89 : 60)
      const y = fir ? 5 + 239 * q : 119 + Math.sin(angle) * 101 * Math.sqrt(q)
      const x = fir
        ? (j % 2 ? 1 : -1) * (6 + 111 * q ** 0.8) * (0.61 + 0.37 * random())
        : Math.cos(angle) * 99 * Math.sqrt(q)
      const v = fir ? y - 21 * q : 150
      ctx.lineWidth = fir ? 1.7 : 1.25
      if (fir || j % 9 === 0) {
        ctx.beginPath()
        ctx.moveTo(0, v + random() * 20)
        ctx.quadraticCurveTo(x * 0.81, v - 9, x, y)
        ctx.strokeStyle = '#706753'
        ctx.stroke()
      }
      for (let k = 0; k < 46; k++) {
        const t = random(),
          a = random() * 6.28
        if (fir)
          dot(
            t * x + random() * 7,
            v + (y - v) * t + 5 * Math.sin(t * 3.14) + random() * 12,
            2 + random() * 7,
            Math.sign(x) * 0.6,
          )
        else {
          const X = x + Math.cos(a) * random() * 30,
            Y = y + Math.sin(a) * random() * 31
          const r = 2 + random() * (shrub ? 11 : 6.5)
          const val = Math.round(42 + random() * 39 + 17 * (1 - Y / 252))
          ctx.save()
          ctx.translate(X, Y)
          ctx.rotate(a)
          ctx.fillStyle = 'rgb(' + val + '% ' + val + '% ' + val + '%)'
          ctx.beginPath()
          for (let n = 0; n < 10; n++) {
            const t = n * Math.PI * 0.2,
              L = n % 2 ? r * 0.57 : r * 1.19
            ctx.lineTo(Math.cos(t) * L, Math.sin(t) * L)
          }
          ctx.closePath()
          ctx.fill()
          ctx.restore()
        }
      }
    }
    ctx.restore()
  }
  const map = atlasTexture(canvas)
  function label(text, bg, fg, aspect) {
    const key = text + bg + fg
    const crop = (rect) => {
      const width = Math.min(512, Math.max(rect[2], aspect * 46))
      return [rect[0] + (512 - width) / 2, rect[1], width, 48]
    }
    if (cache.has(key)) return crop(cache.get(key))
    if (next >= 128) throw Error('Street atlas full')
    const x = (next % 4) * 512,
      y = 512 + Math.floor(next / 4) * 48
    ctx.fillStyle = bg
    ctx.fillRect(x, y, 512, 48)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = fg
    ctx.font = (text.length > 18 ? '600 30px ' : 'bold 35px ') + (text.length % 3 === 1 ? 'Georgia' : 'Arial')
    ctx.fillText(text, x + 256, y + 25, 477)
    // Crop short names to their ink bounds so a five-letter name is legible.
    const w = Math.min(512, Math.max(120, ctx.measureText(text).width * 1.22))
    const r = [x, y, w, 48]
    cache.set(key, r)
    next++
    dirty = true
    return crop(r)
  }
  return {
    label,
    map,
    flush() {
      if (dirty) map.needsUpdate = true
      dirty = false
    },
  }
}

// Geometry-only pass used to validate the same rendered placements in Node.
export function library(display, art, elevation = rise) {
  const sheet = typeof document === 'undefined' ? { label: () => [0, 0, 1, 1], map: null, flush() {} } : atlas()
  const shapes = Object.fromEntries(Object.entries(meshTypes).map(([key, make]) => [key, make()]))
  const lettering = new T.MeshBasicMaterial({
    map: art?.canvas ? atlasTexture(art.canvas) : null,
    vertexColors: true,
    alphaTest: 0.32,
  })
  // One non-overlapping UV island on the receiver plane. The Cycles pass
  // is just the extra warm contribution, never a second sky/sun.
  const receiver = new T.MeshLambertMaterial({
    emissive: 0xffffff,
    emissiveIntensity: 0.37,
    emissiveMap: display || null,
  })
  const glaze = shopGlass()
  const glow = new T.MeshBasicMaterial()
  const solid = new T.MeshLambertMaterial({ flatShading: true })
  const panels = new T.MeshBasicMaterial({
    map: sheet.map,
    vertexColors: true,
    alphaTest: 0.52,
    side: T.DoubleSide,
  })
  const v = new T.Vector3(),
    rot = new T.Quaternion(),
    mat = new T.Matrix4(),
    color = new T.Color()
  function batch(parent) {
    const names = { coords: [], uv: [], rgb: [] }
    const bins = {},
      coords = [],
      uv = [],
      rgb = []
    function shape(type, c, x, y, z, w, h, d, a = 0, tilt = 0) {
      if (!(w > 0 && h > 0 && d > 0)) return
      const q = rot.setFromEuler(new T.Euler(tilt, -a, 0, 'YXZ'))
      mat.compose(v.set(x, y, z), q, new T.Vector3(w, h, d))
      ;(bins[type] ??= []).push([mat.clone(), c])
    }
    function beam(p, q, r, c) {
      const a = new T.Vector3(...p),
        b = new T.Vector3(...q)
      const diff = b.clone().sub(a)
      mat.compose(
        a.lerp(b, 0.5),
        rot.setFromUnitVectors(up, diff.clone().normalize()),
        v.set(r, diff.length(), r),
      )
      ;(bins.rod ??= []).push([mat.clone(), c])
    }
    function frame(x, z, a = 0, base = elevation(x, z)) {
      const u = Math.cos(a),
        v = Math.sin(a)
      const point = (t, y, s) => [x + t * u - s * v, y + base, z + t * v + s * u]
      const part = (kind, c, t, y, s, w, h, d, b = 0, tilt = 0) =>
        shape(kind, c, ...point(t, y, s), w, h, d, a + b, tilt)
      const box = (...args) => part('box', ...args)
      const rod = (c, t, y, s, d, h) => part('rod', c, t, y, s, d, h, d)
      function card(rect, t, y, s, w, h, b = 0, c = 0xffffff, brand = false) {
        const size = brand ? 4096 : 2048
        const target = brand ? names : { coords, uv, rgb }
        const [X, Y, Z] = point(t, y, s),
          [l, top, W, H] = rect
        const dx = Math.cos(a + b) * w,
          dz = Math.sin(a + b) * w
        color.set(c)
        for (const [i, j] of [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 0],
          [1, 1],
          [0, 1],
        ]) {
          target.coords.push(X + (i - 0.5) * dx, Y + (j - 0.5) * h, Z + (i - 0.5) * dz)
          target.uv.push((l + 1 + i * (W - 2)) / size, 1 - (top + 1 + (1 - j) * (H - 2)) / size)
          target.rgb.push(color.r, color.g, color.b)
        }
      }
      function sign(text, t, y, s, w, h, bg = '#183d3d', fg = '#fff3cb', angle = 0) {
        const rect = sheet.label(text, bg, fg, w / h)
        card(rect, t, y, s, w, h, angle)
        // A second face prevents mirrored lettering on freestanding signs.
        card(rect, t + 0.004 * Math.sin(angle), y, s - 0.004 * Math.cos(angle), w, h, angle + Math.PI)
      }
      const pane = (n, ...args) => card([(n % 8) * 256, 0, 256, 256], ...args)
      const leaf = (n, ...args) => card([(n % 8) * 256, 256, 256, 256], ...args)
      const link = (c, r, p, q) => beam(point(...p), point(...q), r, c)
      const brand = (name, t, y, s, w, h, b = 0) => {
        const rect = art?.rect(name) ?? [0, 0, 400, 88]
        const aspect = rect[2] / rect[3]
        const width = art?.stretch ? w : Math.min(w, h * aspect * 1.22)
        const height = art?.stretch ? h : Math.min(h, (width / aspect) * 1.22)
        card(rect, t, y, s, width, height, b, 0xffffff, true)
        return [width, height]
      }
      return { point, part, box, rod, card, sign, pane, leaf, link, brand }
    }
    function finish() {
      for (const [kind, items] of Object.entries(bins)) {
        const material =
          kind === 'bounce'
            ? receiver
            : kind === 'pane'
              ? glaze
              : kind === 'lit' || kind === 'bulb'
                ? glow
                : solid
        const mesh = new T.InstancedMesh(shapes[kind], material, items.length)
        items.forEach(([m, c], i) => {
          mesh.setMatrixAt(i, m)
          mesh.setColorAt(i, color.set(c))
        })
        mesh.castShadow = kind !== 'disc' && material === solid
        mesh.receiveShadow = true
        parent.add(mesh)
      }
      for (const [data, material] of [
        [names, lettering],
        [{ coords, uv, rgb }, panels],
      ]) {
        if (!data.coords.length) continue
        const g = new T.BufferGeometry()
        g.setAttribute('position', new T.Float32BufferAttribute(data.coords, 3))
        g.setAttribute('uv', new T.Float32BufferAttribute(data.uv, 2))
        g.setAttribute('color', new T.Float32BufferAttribute(data.rgb, 3))
        const mesh = new T.Mesh(g, material)
        mesh.castShadow = material === panels
        parent.add(mesh)
      }
      sheet.flush()
    }
    return { frame, finish, beam }
  }
  return { batch }
}

export function freeBatch(group) {
  for (const mesh of group.children) {
    if (mesh.isInstancedMesh) mesh.dispose()
    else mesh.geometry.dispose()
  }
  group.removeFromParent()
}
