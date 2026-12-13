import * as T from 'three'
import { grain, skyDome, wetAsphalt } from '../watson/surfaces.js'
import { randomStream } from '../city/kit.js'
import { drape } from '../city/grade.js'
import { ROAD, WALK } from '../terrain.js'
import { blocks, district, rise } from './map.js'

// The ground follows exactly the same DEM triangles used by the walker.
// Additional surface attributes select wet paving, masonry or clapboard.
const prelude = `
  varying vec3 positionM, normalM;
  uniform sampler2D aggregate;
  varying float surface;
  float fleck(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
  float noise(vec2 p) {
    vec2 q=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(fleck(q),fleck(q+vec2(1.,0.)),f.x),
               mix(fleck(q+vec2(0.,1.)),fleck(q+1.),f.x),f.y);
  }
  float seam(vec2 cell, vec2 thickness) {
    vec2 aa=clamp(fwidth(cell)*.44,.0001,.1);
    vec2 edge=smoothstep(.5-thickness-aa,.5-thickness+aa,abs(fract(cell)-.5));
    return max(edge.x,edge.y);
  }
`
function material(texture) {
  const m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  m.onBeforeCompile = (shader) => {
    shader.uniforms.aggregate = { value: texture }
    shader.vertexShader =
      'attribute float layer; varying vec3 positionM, normalM; varying float surface;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      positionM=position;normalM=normal;surface=layer;`,
      )
    shader.fragmentShader =
      prelude +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
      #include <color_fragment>
      vec3 viewRay=cameraPosition-positionM;
      vec2 p=mat2(.99966,.0259,-.0259,.99966)*positionM.xz;
      float dist=length(viewRay);
      float grain=texture2D(aggregate,p*.42).r-.5;
      float wet=smoothstep(.33,.74,texture2D(aggregate,p*.081).b);
      float fade=1.-smoothstep(16.,57.,dist);
      float shine=0.;
      if (surface==1.) {
        diffuseColor.rgb*=(1.+grain*.56+.26*(texture2D(aggregate,p*.46).g-.5))*(1.-.59*wet);
        shine=.04+wet*.22;
      } else if(surface==2.){
        vec2 tile=p/vec2(1.51,1.48);
        diffuseColor.rgb*= (.83+.24*fleck(floor(tile))+.25*grain)*(1.-.42*wet);
        diffuseColor.rgb*=1.-.61*seam(tile,vec2(.006))*fade;
        shine=wet*.44;
      } else if(surface==3.){
        diffuseColor.rgb*=.76+noise(p*2.)*.38+.46*grain;
      } else if(surface>=4.){
        vec2 uv=vec2(dot(positionM.xz,vec2(normalM.z,-normalM.x)),positionM.y);
        if(surface==4.){
          vec2 cell=uv/vec2(.246,.087);
          cell.x+=.5*mod(floor(cell.y),2.);
          float mortar=seam(cell,vec2(.019,.048));
          diffuseColor.rgb*=.77+.4*fleck(floor(cell));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.33,.27),mortar*.55*fade);
        } else if(surface==5.){
          diffuseColor.rgb*=1.-.36*fade*(1.-smoothstep(0.,.145,fract(uv.y*5.45)));
        } else {
          diffuseColor.rgb*=1.-.28*fade*seam(uv/vec2(1.45,.69),vec2(.003,.005));
        }
        diffuseColor.rgb*=.89+.16*noise(uv*1.83)+.08*grain;
      }`,
        )
        .replace(
          '#include <opaque_fragment>',
          `
        if(shine>0.){
          vec3 ray=reflect(-normalize(viewRay),normalize(normalM));
          float fresnel=pow(1.-abs(ray.y),3.);
          float glint=pow(max(dot(ray,normalize(vec3(-.53,.46,.91))),0.),26.);
          outgoingLight+=shine*(.18+.82*fresnel)*(.5+.5*noise(p*vec2(3.,15.)))*
            (vec3(.22,.27,.32)+vec3(1.,.62,.3)*glint);
        }
        #include <opaque_fragment>`,
        )
  }
  return m
}

export function surfaces(scene, terrain) {
  const data = new Map(),
    colors = new Map()
  let shell = false
  function triangle(c, layer, ...points) {
    const [x, , z] = points[0]
    const key = (shell ? 100000 : 0) + Math.floor(x / 80) * 100 + Math.floor(z / 80)
    if (!data.has(key)) data.set(key, { xyz: [], rgb: [], layers: [], shell })
    const { xyz, rgb, layers } = data.get(key)
    if (!colors.has(c)) colors.set(c, new T.Color(c).toArray())
    for (const [u, y, v] of points) {
      xyz.push(u, shell ? y : y + rise(u, v), v)
      rgb.push(...colors.get(c))
      layers.push(layer)
    }
  }
  function face(color, layer, ...pts) {
    if (!shell) return drape(pts, (...tri) => triangle(color, layer, ...tri), district.grade.step)
    triangle(color, layer, ...pts.slice(0, 3))
    if (pts.length === 4) triangle(color, layer, pts[0], pts[2], pts[3])
  }
  function surface(rings, y, color, layer, curb = false) {
    const paths = rings.map((r) => r.map(([x, z]) => new T.Vector2(x, z)))
    const tris = T.ShapeUtils.triangulateShape(paths[0], paths.slice(1))
    const vertices = paths.flat().map((p) => [p.x, y, p.y])
    for (const [a, b, c] of tris) {
      const pts = [vertices[a], vertices[c], vertices[b]]
      if (!shell) terrain.triangle(...pts)
      face(color, layer, ...pts)
    }
    if (curb)
      for (const ring of rings)
        ring.forEach(([x, z], i) => {
          const [u, v] = ring[(i + 1) % ring.length]
          face(0x928e84, 0, [x, 0, z], [x, y, z], [u, y, v], [u, 0, v])
          const d = Math.hypot(u - x, v - z)
          if (d > 0.01)
            strip((x + u) / 2, (z + v) / 2, Math.atan2(v - z, u - x), d, 0.115, 0, 0xc9bcab, y + 0.003)
        })
  }
  function strip(x, z, a, w, d, off, c, y = ROAD + 0.014) {
    const u = Math.cos(a),
      v = Math.sin(a)
    const p = (t, s) => [x + t * u - (s + off) * v, y, z + t * v + (s + off) * u]
    face(c, 0, p(-w / 2, -d / 2), p(-w / 2, d / 2), p(w / 2, d / 2), p(w / 2, -d / 2))
  }
  surface(
    [
      [
        [-209, -535],
        [-209, 438],
        [214, 438],
        [214, -535],
      ],
    ],
    0,
    0x74814d,
    3,
  )
  for (const r of district.green) surface(r, 0.016, 0x647b43, 3)
  for (const r of district.parking) surface(r, 0.029, 0x666364, 1)
  for (const r of district.asphalt) surface(r, ROAD, 0x454c53, 1)
  for (const r of district.walk) surface(r, WALK, 0xb9ae9b, 2, true)
  for (const lane of district.lanes) strip(...lane, 0xe0b258)
  for (const [x, z, a, w] of district.bars) {
    for (let t = -w / 2 + 0.5; t < w / 2 - 0.15; t += 0.91)
      strip(x + Math.cos(a) * t, z + Math.sin(a) * t, a, 0.423, 2.36, 0, 0xe8e1ce, 0.067)
  }
  for (const [x, z, a] of district.bays) {
    for (const side of [-1, 1])
      strip(x + side * 2.57 * Math.cos(a), z + side * 2.57 * Math.sin(a), a, 0.076, 2.19, 0, 0xdad1b8, 0.055)
  }
  for (const [x, z, side, name] of district.bulbs) {
    for (let i = -2; i <= 2; i++) {
      const color = name === 'Irving' ? 0x588ca3 : [0xb26b40, 0x508484, 0xc1925b][(i + 2) % 3]
      strip(x, z + i * 0.62, -0.026, 1.25, 0.62, 0, color, 0.065)
    }
    strip(x - side * 0.67, z, 1.545, 3.1, 0.125, 0, 0xeadfcb, 0.066)
  }
  for (const track of district.tracks)
    track.slice(1).forEach(([x, z], i) => {
      const [u, v] = track[i],
        a = Math.atan2(z - v, x - u)
      for (const side of [-0.7175, 0.7175])
        for (const [w, c, y] of [
          [0.19, 0x22282b, 0.073],
          [0.085, 0xa6a8a3, 0.08],
        ])
          strip((x + u) / 2, (z + v) / 2, a, Math.hypot(x - u, z - v) + 0.056, w, side, c, y)
    })
  shell = true
  for (const b of blocks) {
    surface([b.ring], b.high, 0x554f47, 0)
    const layer = ['brick', 'bay'].includes(b.style) ? 4 : ['house', 'wood'].includes(b.style) ? 5 : 6
    for (const e of b.edges) {
      const { ax, az, bx, bz, fronts } = e
      const band = (p, q, lo, hi, c, t) =>
        face(c, t, [p[0], lo, p[1]], [p[0], hi, p[1]], [q[0], hi, q[1]], [q[0], lo, q[1]])
      if (fronts.length) {
        const bottom = Math.min(...fronts.map((s) => s.base))
        for (const s of fronts) {
          const dx = (Math.cos(s.a) * s.w) / 2,
            dz = (Math.sin(s.a) * s.w) / 2
          const p = [s.x - dx, s.z - dz],
            q = [s.x + dx, s.z + dz]
          const stacked = b.id === 368050880 || (b.id === 376023654 && s.x === fronts[0].x)
          if (!stacked || s.lift === 0) band(p, q, bottom - 1.35, s.base + s.lift + 0.08, 0x69625c, 0)
          if (!stacked || s.lift > 0) band(p, q, s.base + s.lift + s.h - 0.025, b.high, b.color, layer)
        }
      } else {
        band([ax, az], [bx, bz], Math.min(rise(ax, az), rise(bx, bz)) - 1.55, b.high, b.color, layer)
      }
    }
  }
  const texture = grain(randomStream(1953))
  const mat = material(texture),
    roads = []
  for (const { xyz, rgb, layers, shell } of data.values()) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
    geo.setAttribute('layer', new T.Float32BufferAttribute(layers, 1))
    geo.computeVertexNormals()
    const mesh = new T.Mesh(geo, mat)
    mesh.receiveShadow = true
    mesh.castShadow = shell
    if (!shell && layers.includes(1)) {
      geo.setAttribute(
        'finish',
        new T.Float32BufferAttribute(
          layers.map((i) => (i === 1 ? ROAD : 0)),
          1,
        ),
      )
      mesh.userData.layer = 'ground'
      roads.push([mesh])
    }
    scene.add(mesh)
  }
  const weather = new T.Group()
  weather.add(skyDome(texture), wetAsphalt(roads, texture, district.grade))
  scene.add(weather)
  return weather
}
