import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { createPrints, collatePrints } from './prints.js'
import { contactMaterial, crustMaterial } from './joinery.js'
import { shopArt } from './shop-art.js'
import { glazing } from './windows.js'
import { finishMaterials } from './surfaces.js'
import * as T from 'three'
import { signs } from './identity.js'

// Keep the sub-pixel contour while removing long runs of nearly collinear
// triangulation. Tolerance is 0.21 raster pixels, independent of sign width.
// Splitting the closed loop first also preserves dots and letter counters.
export function simplifyEdges(links) {
  const result = []
  const nodes = new Map()
  function node(id, x, y) {
    if (!nodes.has(id)) nodes.set(id, { x, y, edges: [] })
    return nodes.get(id)
  }
  for (const [i, x, y, j, u, v] of links) {
    const a = node(i, x, y),
      b = node(j, u, v)
    const pair = { a, b }
    a.edges.push(pair)
    b.edges.push(pair)
  }
  function segment(path, lo, hi) {
    const a = path[lo],
      b = path[hi]
    const dx = b.x - a.x,
      dy = b.y - a.y,
      len2 = dx * dx + dy * dy
    let tol = 0.21 * 0.21,
      best = -1
    for (let k = lo + 1; k < hi; k++) {
      const x = path[k].x - a.x,
        y = path[k].y - a.y
      const t = len2 ? Math.max(0, Math.min(1, (x * dx + y * dy) / len2)) : 0
      const error = (x - dx * t) ** 2 + (y - dy * t) ** 2
      if (error > tol) {
        best = k
        tol = error
      }
    }
    if (best < 0) {
      if (len2 > 0.0001) result.push(a.x, a.y, b.x, b.y)
    } else {
      segment(path, lo, best)
      segment(path, best, hi)
    }
  }
  for (const start of nodes.values()) {
    let current = start,
      edge
    const path = [current]
    while ((edge = current.edges.find((e) => !e.visited))) {
      edge.visited = true
      current = current === edge.a ? edge.b : edge.a
      path.push(current)
    }
    if (path.length >= 2) segment(path, 0, path.length - 1)
  }
  return result
}

// Trace the alpha silhouette once per type design. The cut edges include
// counters (e.g. O and D), serifs, detached dots and non-text devices.
// Coarse LOD uses the same unscaled face with no edge geometry.
function profile(canvas, rect, scratch) {
  const scale = canvas.width / 4096
  const w = Math.min(560, Math.ceil((72 * rect[2]) / rect[3]))
  const h = Math.min(102, Math.round((w * rect[3]) / rect[2]))
  const ctx = scratch.getContext('2d', { willReadFrequently: true })
  ctx.clearRect(0, 0, w + 2, h + 2)
  ctx.drawImage(canvas, ...rect.map((x) => x * scale), 1, 1, w, h)
  const data = ctx.getImageData(0, 0, w + 2, h + 2).data
  const alpha = (x, y) => data[4 * (x + y * (w + 2)) + 3] - 106.5
  const links = []
  const zero = (a, b) => a / (a - b)
  for (let j = 0; j <= h; j++) {
    for (let i = 0; i <= w; i++) {
      const tl = alpha(i, j),
        tr = alpha(i + 1, j),
        br = alpha(i + 1, j + 1),
        bl = alpha(i, j + 1)
      const hits = []
      const u = i - 0.5,
        v = j - 0.5
      const edge = 2 * (i + j * (w + 2))
      if (tl * tr < 0) hits.push([edge, u + zero(tl, tr), v])
      if (tr * br < 0) hits.push([edge + 3, u + 1, v + zero(tr, br)])
      if (bl * br < 0) hits.push([edge + 2 * (w + 2), u + zero(bl, br), v + 1])
      if (tl * bl < 0) hits.push([edge + 1, u, v + zero(tl, bl)])
      if (hits.length === 4 && tl > 0) hits.push(hits.shift())
      for (let k = 1; k < hits.length; k += 2) links.push([...hits[k - 1], ...hits[k]])
    }
  }
  const coords = simplifyEdges(links)
  return Float32Array.from(coords, (n, i) => (i % 2 ? 0.5 - n / h : n / w - 0.5))
}

// Wall finishes use real-world coordinates. A continuous running bond and
// long grain prevent a small printed sample stretching across a corner.
function facing() {
  const mat = new T.MeshLambertMaterial({ vertexColors: true })
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      'attribute vec3 metric; varying vec3 surface;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nsurface=metric;')
    s.fragmentShader =
      `
   varying vec3 surface;
   float salt(vec2 p) {
    vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
   }
   float noise2(vec2 p){
    vec2 q=floor(p),t=fract(p);
    t=t*t*(3.-2.*t);
    return mix(mix(salt(q),salt(q+vec2(1,0)),t.x),
     mix(salt(q+vec2(0,1)),salt(q+vec2(1,1)),t.x),t.y);
   }
   float joints(vec2 uv,float w){
    vec2 d=abs(fract(uv)-.5);
    vec2 m=smoothstep(.5-w-fwidth(uv),.5+fwidth(uv)*.24,d);
    return max(m.x,m.y);
   }\n` +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
    #include <color_fragment>
    float wash=smoothstep(1.4,3.94,surface.y);
    vec2 p=surface.xy;
    float offset=abs(fract((p.x-.42)/2.48)-.5);
    float downlight=exp(-offset*offset*(6.+wash*8.));
    float elevation=mod(p.y,5.15);
    diffuseColor.rgb*=vec3(1.036,1.,.974)*(.858+.135*wash+.237*downlight*exp(-pow(abs(elevation-3.23),2.)*.376));
    float type=surface.z;
    float grain=noise2(p*148.);
    float variation=noise2(p*3.2);
    diffuseColor.rgb*=.92+.11*grain+.04*variation;
    if(type<.5) {
     vec2 uv=p/vec2(1.72,1.37);
     diffuseColor.rgb*=.99+.035*salt(floor(uv))-.182*joints(uv,.0017);
    }else if(type<1.5) {
     vec2 uv=p/vec2(.245,.077);
     uv.x+=mod(floor(uv.y),2.)*.5;
     float line=joints(uv,.045);
     diffuseColor.rgb=mix(diffuseColor.rgb*(.56+.53*salt(floor(uv))+.18*variation),vec3(.22,.21,.19),.68*line);
    }else if(type<2.5){
     vec2 uv=p/vec2(.154,3.05);
     float fiber=noise2(vec2(uv.x*14.+.81*variation,uv.y*4.6));
     diffuseColor.rgb*=.61+.25*salt(floor(uv))+.28*fiber+.19*grain-.43*joints(uv,.011);
    }else if(type<3.5){
     diffuseColor.rgb*=.78+.32*noise2(p*vec2(1.,360.))+.09*variation;
     vec3 eye=normalize(vViewPosition);
     diffuseColor.rgb+=vec3(.62,.77,.87)*(.018+.056*pow(1.-abs(eye.z),2.));
    }else if(type<4.5){
     float t=fract(p.x*13.);
     float value=smoothstep(.02,.25,t)*(1.-smoothstep(.86,.96,t));
     diffuseColor.rgb*=.39+.61*value;
    }else if(type<5.5){
     vec2 uv=p/vec2(.8,.43);
     float lines=smoothstep(.91,1.,sin(dot(p,vec2(1.7,8.4))+variation*2.176+noise2(p*vec2(4.,13.))*.712));
     diffuseColor.rgb*=.934+.127*variation-.058*lines-.178*joints(uv,.003);
    }else if(type<6.5){
     // Random-length reclaimed boards. Grain follows the long edge.
     float row=floor(p.y/.132);
     float stagger=salt(vec2(4.37,row));
     vec2 uv=vec2(p.x/(.87+.77*stagger)+4.04*stagger,p.y/.132);
     float hue=salt(floor(uv));
     float fiber=noise2(vec2(p.x*3.,p.y*115.+1.43*variation+row*.27));
     diffuseColor.rgb=mix(diffuseColor.rgb*vec3(1.,.84,.767),vec3(.224,.217,.201),hue*.54);
     diffuseColor.rgb*=.34+.88*hue+.31*fiber+.143*grain-.29*joints(uv,.012);
    }else{
     vec2 uv=p/vec2(.251,.092);
     uv.x+=.5*mod(floor(uv.y),2.);
     diffuseColor.rgb*=.964+.081*salt(floor(uv))-.354*joints(uv,.014);
    }
    `,
      )
  }
  return mat
}
const finishIndex = {
  brick: 1,
  walnut: 2,
  oak: 2,
  nickel: 3,
  mineral: 3,
  onyx: 3,
  bronze: 3,
  reeds: 4,
  pearl: 5,
  linen: 5,
  reclaimed: 6,
  subway: 7,
}

function cutStone() {
  const geo = new T.BufferGeometry(),
    vertices = []
  const point = (index, r, z) => [Math.cos((index * Math.PI) / 4) * r, Math.sin((index * Math.PI) / 4) * r, z]
  for (let i = 0; i < 8; i++) {
    const a = point(i, 0.5, 0.059),
      b = point(i + 1, 0.5, 0.059)
    const u = point(i + 0.5, 0.309, 0.39),
      v = point(i + 1.5, 0.309, 0.39)
    vertices.push(...a, ...b, ...u, ...u, ...b, ...v, ...u, ...v, 0, 0, 0.42, ...b, ...a, 0, 0, -0.48)
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.computeVertexNormals()
  return geo
}

// Additional surfaces share a material and draw call within each loading cell.
// No changes to the Beaverton geometry kit or to other neighbourhoods.
export function trims(lib, art, blend) {
  const stock = createPrints()
  let catalogue
  const windows = glazing(blend)
  const scratch = document.createElement('canvas')
  scratch.width = 564
  scratch.height = 106
  const contours = new Map()
  const metal = new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: true })
  const facingMaterial = facing()

  const shapes = {
    fir: new T.ConeGeometry(0.5, 1, 13),
    pearl: new T.IcosahedronGeometry(0.5, 0),
    jewel: cutStone(),
    shade: new T.PlaneGeometry().rotateX(-Math.PI / 2),
    // The jewellery shop's display plinths have cropped corners, not
    // uniformly rounded edges. The rim, riser and glass are separate layers.
    octagon: new T.CylinderGeometry(0.5412, 0.5412, 1, 8, 1, false, Math.PI / 8).rotateX(Math.PI / 2),
    bust: new T.LatheGeometry(
      [
        [0, -0.495],
        [0.353, -0.495],
        [0.478, -0.366],
        [0.499, 0.041],
        [0.451, 0.152],
        [0.29, 0.303],
        [0.272, 0.487],
        [0.266, 0.5],
        [0, 0.5],
      ].map((v) => new T.Vector2(...v)),
      16,
    ),
    strap: new T.LatheGeometry(
      [
        [0.439, -0.5],
        [0.492, -0.5],
        [0.5, -0.466],
        [0.5, 0.466],
        [0.492, 0.5],
        [0.439, 0.5],
        [0.439, -0.5],
      ].map((point) => new T.Vector2(...point)),
      38,
    ).rotateZ(Math.PI / 2),
    handset: new RoundedBoxGeometry(1, 1, 1, 2, 0.122),
    bezel: new RoundedBoxGeometry(1, 1, 1, 1, 0.048),
    band: new T.TorusGeometry(0.476, 0.024, 5, 24),
    lens: new T.CylinderGeometry(0.5, 0.5, 1, 16).rotateX(Math.PI / 2),
    loop: new T.TorusGeometry(0.377, 0.123, 5, 14),
    sphere: new T.SphereGeometry(0.5, 10, 8),
    cushion: new RoundedBoxGeometry(1, 1, 1, 1, 0.145),
    bun: new T.SphereGeometry(0.5, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 2, 1).translate(0, -0.5, 0),
    visor: new T.SphereGeometry(0.5, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2)
      .scale(1, 2, 1)
      .translate(0, -0.5, 0),
    taper: new T.CylinderGeometry(0.5, 0.37, 1, 18),
    wingPane: new T.PlaneGeometry().rotateX(-Math.PI / 2),
    round: new T.CylinderGeometry(0.5, 0.5, 1, 32),
    bodice: new T.LatheGeometry(
      [
        [0.39, -0.5],
        [0.354, -0.28],
        [0.35, 0.06],
        [0.47, 0.31],
        [0.5, 0.412],
        [0.31, 0.5],
        [0, 0.52],
      ].map((v) => new T.Vector2(...v)),
      12,
    ),
    oval: new T.TorusGeometry(0.433, 0.066, 8, 40),
    // Centred on the local X axis. Slope is controlled by the rotation
    // around local X; this makes a true inclined pane for the escalators.
    railPane: new T.PlaneGeometry().rotateY(Math.PI / 2),
  }
  const contact = contactMaterial(),
    bread = crustMaterial()
  const facets = new T.MeshPhongMaterial({ flatShading: true, specular: 0xf6f3ff, shininess: 56 })
  facets.onBeforeCompile = (shader) => {
    // A changing band of highlight across each cut, visible as the visitor
    // moves around the case. Keep the stone opaque to avoid sorting artifacts.
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
     vec3 r=reflect(-normalize(vViewPosition),normal);
     float edge=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.);
     float flash=pow(abs(sin(r.x*5.7+r.z*4.2+r.y*2.8)),13.);
     float band=pow(max(0.,cos(r.z*7.2+r.y*4.1)),8.);
     float crown=.68+.45*r.y+.25*r.z;
     outgoingLight=outgoingLight*crown+diffuseColor.rgb*(.74+edge*.66)+vec3(.92,.95,1.)*(1.08*flash+.37*edge)+vec3(1.03,.84,.58)*(.67*band);
     #include <opaque_fragment>`,
    )
  }
  const metalwork = new T.MeshPhongMaterial({ shininess: 64, specular: 0x98928a })
  const porcelain = new T.MeshPhongMaterial({ shininess: 21, specular: 0x383838 })
  const railing = new T.MeshPhongMaterial({
    color: 0x99c6d1,
    specular: 0xc8f0ff,
    transparent: true,
    opacity: 0.19,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const wing = new T.MeshPhongMaterial({
    color: 0x8cc7ca,
    specular: 0xb9f7ff,
    shininess: 77,
    transparent: true,
    opacity: 0.34,
    side: T.DoubleSide,
    depthWrite: false,
  })
  // Preserve bespoke shaders rather than coating all instanced displays as
  // brushed metal. In particular, the loaves and stones have different optics.
  const finishBatch = finishMaterials(blend, windows, art, [facets, bread, contact])
  const materials = {
    railPane: railing,
    wingPane: wing,
    bun: bread,
    shade: contact,
    jewel: facets,
    band: metalwork,
    lens: metalwork,
    bezel: metalwork,
    handset: metalwork,
    octagon: metalwork,
  }
  const matrix = new T.Matrix4(),
    quaternion = new T.Quaternion(),
    vector = new T.Vector3()
  const tint = new T.Color()
  return {
    reflect: windows.update,
    batch(parent) {
      const prints = collatePrints(parent, stock)
      let special
      const marks = (parent.userData.marks = [])
      const batch = lib.batch(parent)
      const instances = {}
      const side = [],
        color = [],
        triangles = [],
        coords = [],
        rgb = [],
        metric = [],
        faces = []
      function frame(x, z, a = 0, base = 0) {
        const f = batch.frame(x, z, a, base)

        function veneer(type, paint, t, y, s, w, h, b = 0) {
          if (w <= 0 || h <= 0) return
          const [X, Y, Z] = f.point(t, y, s)
          const start = coords.length / 3
          tint.set(paint)
          for (const [u, v] of [
            [-0.5, -0.5],
            [0.5, -0.5],
            [0.5, 0.5],
            [-0.5, 0.5],
          ]) {
            coords.push(X + w * u * Math.cos(a + b), Y + v * h, Z + w * u * Math.sin(a + b))
            rgb.push(tint.r, tint.g, tint.b)
            metric.push((u + 0.5) * w, Y + v * h, finishIndex[type] ?? 0)
          }
          faces.push(start, start + 1, start + 2, start, start + 2, start + 3)
        }
        function brand(name, t, y, s, w, h, b = 0, depth = 0) {
          const rect = art.rect(name)
          if (!rect) throw Error('Unknown shop sign ' + name)
          const ratio = signs[name][1] / 100
          w = Math.min(w, h * ratio)
          h = w / ratio
          if (w > 0.69 && h > 0.275 && y > 1.95) {
            const [X, Y, Z] = f.point(t, y, s)
            marks.push({ x: X, y: Y, z: Z, w, h, angle: a + b, rect })
          }
          const c = Math.cos(b),
            q = Math.sin(b)
          if (depth > 0) {
            if (!contours.has(name)) contours.set(name, profile(art.canvas, rect, scratch))
            const outline = contours.get(name)
            const [X, Y, Z] = f.point(t, y, s)
            const dx = Math.cos(a + b),
              dz = Math.sin(a + b)
            const light = signs[name][2].startsWith('#f')
            const edge = light ? 0.33 : 0.17
            const d = depth - 0.001
            for (let i = 0; i < outline.length; i += 4) {
              const l = outline[i] * w,
                r = outline[i + 2] * w
              const u = outline[i + 1] * h,
                v = outline[i + 3] * h
              const j = side.length / 3
              const shine = (0.45 + (0.55 * Math.abs(v - u)) / Math.hypot(r - l, v - u)) * edge
              const a1 = X + dx * l,
                a2 = X + dx * r,
                z1 = Z + dz * l,
                z2 = Z + dz * r
              side.push(
                a1,
                Y + u,
                z1,
                a2,
                Y + v,
                z2,
                a2 - dz * d,
                Y + v,
                z2 + dx * d,
                a1 - dz * d,
                Y + u,
                z1 + dx * d,
              )
              for (const k of [0.24, 0.24, 0.95, 0.95])
                color.push(shine * k * 0.91, shine * k, shine * k * 1.04)
              triangles.push(j, j + 1, j + 2, j, j + 2, j + 3)
            }
            f.card(rect, t - 0.003 * q, y - depth * 0.36, s + 0.003 * c, w, h, b, 0x4b423b, true)
          }
          f.card(rect, t - depth * q, y, s + depth * c, w, h, b, 0xffffff, true)
          return [w, h]
        }
        function detail(kind, c, t, y, s, w, h, d, b = 0, tilt = 0) {
          quaternion.setFromEuler(new T.Euler(tilt, -a - b, 0, 'YXZ'))
          matrix.compose(vector.set(...f.point(t, y, s)), quaternion, new T.Vector3(w, h, d))
          ;(instances[kind] ??= []).push([matrix.clone(), c])
        }
        const regular = prints.at(f, a)
        let graphic
        function print(id, ...values) {
          if (stock.frames.has(id)) return regular(id, ...values)
          catalogue ??= shopArt()
          special ??= collatePrints(parent, catalogue)
          graphic ??= special.at(f, a)
          graphic(id, ...values)
        }
        return { ...f, brand, veneer, detail, print }
      }
      function put(positions, tints, indices, mat, uv) {
        if (!indices.length) return
        const g = new T.BufferGeometry()
        g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
        g.setAttribute('color', new T.Float32BufferAttribute(tints, 3))
        g.setIndex(indices)
        if (uv) {
          g.setAttribute('metric', new T.Float32BufferAttribute(uv, 3))
          g.computeVertexNormals()
        }
        const mesh = new T.Mesh(g, mat)
        mesh.receiveShadow = !!uv
        parent.add(mesh)
      }
      function finish() {
        batch.finish()
        for (const [kind, parts] of Object.entries(instances)) {
          const mesh = new T.InstancedMesh(shapes[kind], materials[kind] ?? porcelain, parts.length)
          parts.forEach(([matrix, c], i) => {
            mesh.setMatrixAt(i, matrix)
            mesh.setColorAt(i, tint.set(c))
          })
          if (kind === 'shade') mesh.renderOrder = -2
          mesh.receiveShadow = kind !== 'railPane' && kind !== 'shade'
          parent.add(mesh)
        }
        prints.finish()
        special?.finish()
        finishBatch(parent)
        put(side, color, triangles, metal)
        put(coords, rgb, faces, facingMaterial, metric)
      }
      return { frame, finish, beam: batch.beam }
    },
  }
}
