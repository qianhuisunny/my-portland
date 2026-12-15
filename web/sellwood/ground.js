import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { dem, map, rise } from './district.js'
import { seeded } from './shapes.js'

// Split on each DEM triangle edge, including the diagonal. Long narrow
// markings then interpolate on the very same plane as the pavement.
function project(poly, axis, h, out) {
  for (; axis < 3; axis++) {
    const values = poly.map(([x, z]) => (axis === 0 ? x : axis === 1 ? z : x - z))
    const step = dem.step,
      edge = (Math.floor((Math.min(...values) + 1e-6) / step) + 1) * step
    if (edge >= Math.max(...values) - 1e-6) continue
    const left = [],
      right = []
    for (let i = 0; i < poly.length; i++) {
      const j = (i + 1) % poly.length,
        p = poly[i],
        q = poly[j],
        a = values[i] - edge,
        b = values[j] - edge
      if (a <= 0) left.push(p)
      if (a >= 0) right.push(p)
      if (a * b < 0) {
        const mid = p.map((value, k) => value + ((q[k] - value) * a) / (a - b))
        left.push(mid)
        right.push(mid)
      }
    }
    project(left, axis + 1, h, out)
    project(right, axis, h, out)
    return
  }
  for (let i = 2; i < poly.length; i++)
    for (const [x, z] of [poly[0], poly[i - 1], poly[i]]) out.push(x, rise(x, z) + h, z)
}
function triangles(areas, h) {
  const out = []
  for (const area of areas) {
    const rings = area.map((r) => r.map((p) => new T.Vector2(...p)))
    const faces = T.ShapeUtils.triangulateShape(rings[0], rings.slice(1))
    const pts = rings.flat()
    for (const [i, j, k] of faces) project([pts[i].toArray(), pts[k].toArray(), pts[j].toArray()], 0, h, out)
  }
  return out
}
function geometry(points) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.computeVertexNormals()
  return g
}
function noise() {
  const rnd = seeded(153)
  const tex = new T.DataTexture(
    Uint8Array.from({ length: 256 * 256 * 4 }, () => rnd() * 256),
    256,
    256,
  )
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.generateMipmaps = true
  tex.minFilter = T.LinearMipMapLinearFilter
  tex.magFilter = T.LinearFilter
  tex.needsUpdate = true
  return tex
}

const skyShader = `
uniform sampler2D grain;
varying vec3 direction;
void main(){
 vec3 v=normalize(direction);
 float y=max(v.y,0.);
 vec2 uv=.021*v.xz/(.14+y);
 float cloud=texture2D(grain,uv).r*.55+texture2D(grain,uv*2.7).g*.30+texture2D(grain,uv*5.).b*.15;
 vec3 sun=normalize(vec3(-.68,.54,1.));
 vec3 sky=mix(vec3(1.,.69,.43),vec3(.155,.35,.57),smoothstep(.025,.57,y));
 sky=mix(sky,mix(vec3(1.,.88,.74),vec3(.64,.71,.83),y),smoothstep(.38,.74,cloud)*.85);
 sky+=vec3(1.,.71,.46)*pow(max(0.,dot(sun,v)),20.)*.88;
 gl_FragColor=vec4(sky,1.);
 #include <colorspace_fragment>
}`

function reflection(road, tex, mobile) {
  const points = []
  for (let i = 0; i < road.length; i += 3) points.push(road[i], -road[i + 2], road[i + 1])
  const mirror = new Reflector(geometry(points), {
    textureWidth: mobile ? 320 : 640,
    textureHeight: mobile ? 240 : 384,
    multisample: 0,
    clipBias: 0.001,
  })
  mirror.rotation.x = -Math.PI / 2
  mirror.frustumCulled = false
  const m = mirror.material
  m.transparent = true
  m.depthWrite = false
  m.side = T.DoubleSide
  m.uniforms.grain = { value: tex }
  m.uniforms.level = { value: 0 }
  const draw = mirror.onBeforeRender
  mirror.onBeforeRender = function (renderer, scene, cam) {
    const y = rise(cam.position.x, cam.position.z) + 0.038
    this.position.y = y
    this.updateMatrixWorld()
    m.uniforms.level.value = y
    draw.call(this, renderer, scene, cam)
  }
  m.vertexShader = `
 uniform mat4 textureMatrix;
 uniform float level;
 varying vec4 projected;
 varying vec3 pt;
 void main(){
  vec4 p=vec4(position.xy,position.z-level+.002,1.);
  pt=(modelMatrix*p).xyz;
  projected=textureMatrix*p;
  gl_Position=projectionMatrix*modelViewMatrix*p;
 }`
  m.fragmentShader = `
 uniform sampler2D grain,tDiffuse;
 varying vec4 projected;
 varying vec3 pt;
 void main(){
  float fade=1.-smoothstep(13.,38.,length(cameraPosition.xz-pt.xz));
  if(fade<.001)discard;
  vec3 n=texture2D(grain,pt.xz*.153).rgb;
  float puddle=smoothstep(.48,.72,texture2D(grain,pt.xz*.004).g+.22*(n.b-.5));
  vec2 warp=(n.rg-.5)*vec2(.018,.075)*(1.-.77*puddle);
  vec3 color=texture2D(tDiffuse,projected.xy/projected.w+warp).rgb;
  gl_FragColor=vec4(color,fade*(.065+.24*puddle)*(1.-.68*normalize(cameraPosition-pt).y));
  #include <colorspace_fragment>
 }`
  return mirror
}

export function terrain(scene, mobile) {
  const tex = noise()
  const sky = new T.Mesh(
    new T.SphereGeometry(315, 32, 15),
    new T.ShaderMaterial({
      uniforms: { grain: { value: tex } },
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 direction; void main(){direction=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
      fragmentShader: skyShader,
    }),
  )
  sky.frustumCulled = false
  const materials = []
  function surface(pts, c, pale, style = '') {
    const gold = new T.MeshLambertMaterial({ color: c, side: T.DoubleSide })
    const white = new T.MeshLambertMaterial({ color: pale, side: T.DoubleSide })
    if (style) {
      gold.customProgramCacheKey = () => style
      gold.onBeforeCompile = (s) => {
        s.uniforms.grain = { value: tex }
        s.vertexShader =
          'varying vec3 loc;\n' +
          s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nloc=position;')
        s.fragmentShader =
          'varying vec3 loc; uniform sampler2D grain;\n' +
          s.fragmentShader.replace(
            '#include <color_fragment>',
            `
     #include <color_fragment>
     vec2 p=loc.xz;
     vec3 n=texture2D(grain,p*.21).rgb;
     float variation=.54+.52*n.g+.24*texture2D(grain,p*.0032).r+.10*texture2D(grain,p*.057).r;
     ${
       style === 'walk'
         ? `vec2 edge=abs(fract(p/1.48)-.5);
      variation*=1.-.36*smoothstep(.487,.499,max(edge.x,edge.y))*(1.-smoothstep(10.,31.,distance(loc,cameraPosition)));`
         : ''
     }
     diffuseColor.rgb*=variation;`,
          )
      }
    }
    const mesh = new T.Mesh(geometry(pts), gold)
    mesh.receiveShadow = true
    scene.add(mesh)
    materials.push([mesh, gold, white])
  }
  const base = []
  for (let z = -704; z < 448; z += 64)
    for (let x = -384; x < 384; x += 64) {
      for (const [u, v] of [
        [0, 0],
        [0, 64],
        [64, 64],
        [0, 0],
        [64, 64],
        [64, 0],
      ])
        base.push(x + u, rise(x + u, z + v) - 0.018, z + v)
    }
  surface(base, 0x84905b, 0xd8dfd1, 'lawn')
  surface(triangles(map.green, 0.003), 0x74864a, 0xbdcdb4, 'grass')
  surface(triangles(map.lots, 0.014), 0x686767, 0xbcbeba, 'lot')
  const road = triangles(map.asphalt, 0.035)
  surface(road, 0x51565a, 0xaeb6b7, 'road')
  surface(triangles(map.pavement, 0.155), 0xb0a79b, 0xe9e4db, 'walk')
  const kerb = [],
    kerbEdge = [],
    white = [],
    yellow = []
  function strip(arr, x, z, a, length, width, h = 0.047) {
    const u = Math.cos(a),
      v = Math.sin(a)
    project(
      [
        [-1, -1],
        [-1, 1],
        [1, 1],
        [1, -1],
      ].map(([i, j]) => [x + (u * i * length - v * j * width) / 2, z + (v * i * length + u * j * width) / 2]),
      0,
      h,
      arr,
    )
  }
  for (const area of map.pavement)
    for (const ring of area)
      for (let i = 0; i < ring.length; i++) {
        const [x, z] = ring[i],
          [X, Z] = ring[(i + 1) % ring.length],
          h = rise(x, z),
          H = rise(X, Z)
        kerb.push(
          x,
          h - 0.04,
          z,
          X,
          H - 0.04,
          Z,
          X,
          H + 0.155,
          Z,
          x,
          h - 0.04,
          z,
          X,
          H + 0.155,
          Z,
          x,
          h + 0.155,
          z,
        )
      }
  surface(kerb, 0x938777, 0xc5c5c0)
  for (const [wide, p] of map.paint)
    for (let i = 1; i < p.length; i++) {
      const [x, z] = p[i - 1],
        [X, Z] = p[i],
        a = Math.atan2(Z - z, X - x),
        d = Math.hypot(X - x, Z - z)
      for (const offset of [-0.115, 0.115])
        strip(yellow, (x + X) / 2 - Math.sin(a) * offset, (z + Z) / 2 + Math.cos(a) * offset, a, d, 0.096)
      if (wide)
        for (const side of [-1, 1])
          for (let t = 0; t < d; t += 6) {
            const len = Math.min(2.2, d - t)
            strip(
              white,
              x + (t + len / 2) * Math.cos(a) - 3.3 * side * Math.sin(a),
              z + (t + len / 2) * Math.sin(a) + 3.3 * side * Math.cos(a),
              a,
              len,
              0.115,
            )
          }
    }
  for (const [x, z, width, vertical] of map.crossings) {
    const a = vertical ? 0 : Math.PI / 2
    for (let t = 0.55 - width / 2; t < width / 2; t += 1.12)
      strip(white, x + (vertical ? 0 : t), z + (vertical ? t : 0), a, 2.38, 0.55)
    for (const side of [-1, 1])
      strip(
        white,
        x + (vertical ? side * 1.33 : 0),
        z + (vertical ? 0 : side * 1.33),
        a + Math.PI / 2,
        width,
        0.107,
      )
  }
  for (const [x, z] of map.stalls) strip(white, x - 1.33, z, Math.PI / 2, 5.04, 0.097, 0.023)
  for (const p of map.curbs)
    for (let i = 1; i < p.length; i++) {
      const [x, z] = p[i - 1],
        [X, Z] = p[i]
      strip(
        kerbEdge,
        (x + X) / 2,
        (z + Z) / 2,
        Math.atan2(Z - z, X - x),
        Math.hypot(X - x, Z - z),
        0.17,
        0.164,
      )
    }
  surface(kerbEdge, 0xcebfaa, 0xf8f6ef)
  surface(white, 0xe5dfc9, 0xffffff)
  surface(yellow, 0xeab44a, 0xf2f1e8)
  const wet = reflection(road, tex, mobile)
  scene.add(sky, wet)
  return (styled) => {
    sky.visible = wet.visible = styled
    for (const [mesh, gold, white] of materials) mesh.material = styled ? gold : white
  }
}
