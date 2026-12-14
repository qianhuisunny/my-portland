import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { plan, angle } from './layout.js'
import { blocks } from '../../../city/blocks.js'
import { drinks, dollars } from './menu.js'
import { displayBakery, caseItems, trayX } from './food.js'
import pastries from '../../../../assets/shops/beaverton/lionheart/bakery.glb?url'
import crema from '../../../../assets/shops/beaverton/lionheart/textures/crema.webp?url'
import outside from '../../../../assets/shops/beaverton/lionheart/exterior.glb?url'
import room from '../../../../assets/shops/beaverton/lionheart/interior.glb?url'
import light from '../../../../assets/shops/beaverton/lionheart/lightmaps/daylight.png?url'

export const floor = blocks.find((b) => b.id === plan.building).base + plan.floor
const soot = 0x202022
const grain = `
float hash21(vec2 st) {
  vec3 p=fract(vec3(st.xyx)*.1031);
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float fleck(vec2 p){
  vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),
             mix(hash21(i+vec2(0,1)),hash21(i+1.),f.x),f.y);
}
`
const brick = `
vec2 cell=vec2(dot(wp.xz,normalize(vec2(wn.z,-wn.x)+.00001)),wp.y)/vec2(.262,.093);
cell.x+=mod(floor(cell.y),2.)*.5;
vec2 seam=smoothstep(vec2(.467,.424)-fwidth(cell)*.35,vec2(.477,.449)+fwidth(cell)*.36,abs(fract(cell)-.5));
diffuseColor.rgb=mix(diffuseColor.rgb*(.53+.71*hash21(floor(cell))+.24*fleck(cell*6.)),vec3(.536,.411,.323),.78*max(seam.x,seam.y));
`
const wood = `
vec2 st=abs(wn.y)>.6 ? wp.xz : vec2(wp.y,wp.x+wp.z);
st.x+=.013*fleck(st*vec2(6.,1.5))+.002*sin(st.y*6.+st.x*37.);
float knot=fleck(st*vec2(52.,3.));
float line=sin(670.*st.x+5.*knot);
diffuseColor.rgb*=.798+.265*knot+.064*line+.095*fleck(st*vec2(257.,18.));
`
// A two-texel footprint stays within each four-texel UV gutter. Fixed LOD
// avoids cross-island mip bleed. Only static diffuse light is filtered.
const softLight = `
vec4 lightMapTexel = vec4(0.);
for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){
  vec2 uv = vLightMapUv + vec2(float(a),float(b))*1.62/vec2(textureSize(lightMap,0));
  lightMapTexel += textureLod(lightMap,uv,0.)/9.;
}
lightMapTexel.rgb = .81*lightMapTexel.rgb/(.82+.66*lightMapTexel.rgb);
`
const stone = `
float mottle=fleck(wp.xz*2.)*.18+fleck(wp.xz*14.)*.21+fleck(wp.xz*98.)*.19;
diffuseColor.rgb*=.71+mottle;
`
function finish(mesh, bake) {
  const { name, color } = mesh.material
  const baked = mesh.name.startsWith('room_')
  const m =
    name === 'lamp'
      ? new T.MeshBasicMaterial({ color: 0xfff6dc })
      : name === 'glass'
        ? new T.MeshPhongMaterial({
            color: 0xbde4ec,
            transparent: true,
            opacity: 0.094,
            depthWrite: false,
            shininess: 94,
          })
        : baked
          ? new T.MeshBasicMaterial({ color, lightMap: bake, lightMapIntensity: Math.PI * 1.62 })
          : new T.MeshPhongMaterial({
              color,
              shininess: name === 'steel' ? 72 : 22,
              specular: name === 'steel' ? 0x848484 : 0x252425,
            })
  m.side = T.DoubleSide
  if (baked && !mesh.geometry.attributes.uv1) throw Error('Missing lightmap UVs on ' + mesh.name)
  if (baked || name === 'brick' || name === 'glass' || name === 'maple') {
    const treatment =
      name === 'brick' ? brick : name === 'stone' ? stone : /^(oak|maple|fir|ash)$/.test(name) ? wood : ''
    const extra = baked
      ? `
      outgoingLight+=diffuseColor.rgb*.043;
      float v=1.-abs(dot(normalize(cameraPosition-wpos),normalize(worldN)));
      outgoingLight+=pow(v,4.)*vec3(.085,.067,.051);
      `
      : name === 'glass'
        ? `
      diffuseColor.a+=.31*pow(1.-abs(dot(normalize(cameraPosition-wpos),normalize(worldN))),3.);`
        : ''
    m.customProgramCacheKey = () => mesh.name
    m.onBeforeCompile = (shader) => {
      const vary = 'varying vec3 wp,wn,wpos,worldN;\n'
      shader.vertexShader =
        vary +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
        wp=position; wn=normal; wpos=(modelMatrix*vec4(position,1.)).xyz; worldN=mat3(modelMatrix)*normal;`,
        )
      if (baked)
        shader.fragmentShader = shader.fragmentShader.replace(
          'vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );',
          softLight,
        )
      shader.fragmentShader =
        vary +
        grain +
        shader.fragmentShader
          .replace('#include <color_fragment>', '#include <color_fragment>\n' + treatment)
          .replace('#include <opaque_fragment>', extra + '\n#include <opaque_fragment>')
    }
  }
  mesh.material = m
  mesh.receiveShadow = !baked
  mesh.castShadow = mesh.name.startsWith('front_') && name !== 'glass'
}
export function add(group, geo, material, x, y, z) {
  const mesh = new T.Mesh(geo, material)
  group.add(mesh)
  mesh.position.set(x, y, z)
  return mesh
}
function door(root) {
  const hinge = new T.Group(),
    frame = new T.MeshPhongMaterial({ color: soot })
  root.add(hinge)
  hinge.position.set(plan.door[0] - 0.64, 0, -plan.door[1])
  const box = (x, y, z, w, h, d, m = frame) => add(hinge, new T.BoxGeometry(w, h, d), m, x, y, z)
  for (const x of [0.043, 1.237]) box(x, 1.15, 0, 0.086, 2.3, 0.082)
  for (const y of [0.124, 1.02, 2.236]) box(0.64, y, 0, 1.223, y < 0.2 ? 0.248 : 0.128, 0.081)
  box(
    0.64,
    1.146,
    0,
    1.182,
    2.151,
    0.017,
    new T.MeshPhongMaterial({ color: 0x8ab8c9, transparent: true, opacity: 0.19, depthWrite: false }),
  )
  const chrome = new T.MeshPhongMaterial({ color: 0xd9cdb6 })
  for (const s of [-1, 1]) {
    for (const y of [0.897, 1.369]) box(1.124, y, s * 0.082, 0.025, 0.025, 0.086, chrome)
    box(1.124, 1.131, s * 0.118, 0.029, 0.507, 0.03, chrome)
  }
  const plaque = canvas(512, 236, (g) => {
    g.fillStyle = '#faeee1'
    g.shadowColor = '#1c1513'
    g.shadowBlur = 5
    g.font = 'italic bold 108px "Brush Script MT", Georgia,serif'
    g.fillText('Lionheart', 256, 80, 485)
    g.font = 'bold 22px Arial'
    g.fillText('C O F F E E   C O M P A N Y', 256, 166)
    g.fillRect(158, 208, 196, 3)
  })
  add(
    hinge,
    new T.PlaneGeometry(0.782, 0.36),
    new T.MeshBasicMaterial({ map: plaque, transparent: true, depthWrite: false }),
    0.64,
    1.584,
    0.015,
  ).renderOrder = 2
  return hinge
}
export function canvas(width, height, paint) {
  const el = document.createElement('canvas')
  el.width = width
  el.height = height
  const ctx = el.getContext('2d')
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  paint(ctx)
  const tex = new T.CanvasTexture(el)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
function lettering(root) {
  function sign(map, x, y, z, w, h, turn = 0) {
    const m = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
    add(root, new T.PlaneGeometry(w, h), m, x, y, z).rotation.y = turn
  }
  // Small original prints on the wall above the bench, in the cafe's
  // wood / charcoal / muted green palette. The images are drawn locally.
  ;[-2.35, -1.64, 0.57].forEach((x, i) => {
    const print = canvas(340, 440, (g) => {
      g.fillStyle = '#e1d4bc'
      g.fillRect(0, 0, 340, 440)
      g.fillStyle = ['#bb7549', '#e2ad64', '#c48456'][i]
      g.beginPath()
      g.arc(112 + 49 * i, 150 - i * 31, 56, 0, Math.PI * 2)
      g.fill()
      ;['#b0aa97', '#778b7b', '#416357', '#223e3c'].forEach((ink, k) => {
        g.beginPath()
        g.moveTo(0, 440)
        for (let u = 0; u <= 340; u += 4) {
          const w = u + i * 340
          const v = 174 + k * 54 + Math.sin(w * 0.016 + 3.2 * k) * 42 + Math.sin(w * 0.057 + 6 * k) * 9
          g.lineTo(u, v)
          if (k > 1 && u % 12 === 0) {
            const h = 18 + 22 * (1 + Math.sin(w * 3))
            g.lineTo(u + 5, v - h)
            g.lineTo(u + 9, v + 1)
          }
        }
        g.lineTo(340, 440)
        g.fillStyle = ink
        g.fill()
      })
    })
    sign(print, x, 1.827, -10.241, 0.458, 0.598)
  })
  caseItems.forEach(({ en, priceCents }, i) => {
    sign(
      canvas(384, 240, (g) => {
        g.fillStyle = '#fff6e3'
        g.fillRect(0, 0, 384, 240)
        g.fillStyle = '#35574d'
        g.font = 'bold 20px Arial'
        g.fillText('L I O N H E A R T', 192, 41)
        g.fillStyle = '#432718'
        g.font = 'bold italic 36px Georgia'
        const words = en.split(' ')
        g.fillText(words.slice(0, -1).join(' '), 192, 93, 360)
        g.fillText(words.at(-1), 192, 133, 360)
        g.font = 'bold 37px Georgia'
        g.fillText(dollars(priceCents), 192, 193)
      }),
      trayX(i),
      1.153,
      -3.558,
      0.139,
      0.085,
    )
  })
  const wordmark = canvas(896, 280, (g) => {
    g.fillStyle = '#211e20'
    g.save()
    g.translate(448, 116)
    g.rotate(-0.079)
    g.font = 'bold italic 194px "Brush Script MT","Snell Roundhand",Georgia,serif'
    g.fillText('Lionheart', 0, 0, 874)
    g.restore()
    g.font = '900 38px Arial'
    g.fillText('C O F F E E   C O M P A N Y', 508, 244)
  })
  sign(wordmark, 5.34, 0.519, -3.489, 1.944, 0.62)
  sign(wordmark, -2.646, 3.442, 0.032, 2.058, 0.671, -0.38)
  sign(
    canvas(256, 288, (g) => {
      g.fillStyle = '#252124'
      g.fillRect(0, 0, 256, 288)
      g.fillStyle = '#f8e7c2'
      g.font = 'italic bold 46px Georgia'
      g.fillText('Lionheart', 128, 72)
      g.font = '25px Georgia'
      g.fillText('W A T S O N', 128, 139)
      g.font = 'bold 52px Arial'
      g.fillText('OPEN', 128, 215)
    }),
    0.115,
    1.654,
    -0.566,
    0.29,
    0.36,
    Math.PI / 2,
  )
  sign(
    canvas(128, 512, (g) => {
      g.fillStyle = '#252327'
      g.font = 'bold 91px Georgia'
      for (const [i, n] of [...'4590'].entries()) g.fillText(n, 64, 64 + i * 128)
    }),
    2.134,
    1.515,
    0.134,
    0.17,
    0.68,
  )
  sign(
    canvas(512, 310, (g) => {
      g.fillStyle = '#fdf8e9'
      g.fillRect(0, 0, 512, 310)
      g.fillStyle = '#31312d'
      g.font = 'italic bold 58px Georgia'
      g.fillText('Lionheart', 256, 81)
      g.font = 'bold 19px Arial'
      g.fillText('C O F F E E   C O M P A N Y', 256, 145)
      g.fillStyle = '#b9522d'
      g.font = 'bold 30px Arial'
      g.fillText('ORDER HERE', 256, 238)
    }),
    6.354,
    1.253,
    -3.763,
    0.389,
    0.237,
  )
  const menuFrame = new T.MeshPhongMaterial({ color: 0x282522 })
  add(root, new T.BoxGeometry(0.583, 0.398, 0.027), menuFrame, 7.19, 1.193, -3.789)
  add(root, new T.BoxGeometry(0.603, 0.033, 0.166), menuFrame, 7.19, 0.989, -3.789)
  sign(
    canvas(768, 512, (g) => {
      g.fillStyle = '#262d2d'
      g.fillRect(0, 0, 768, 512)
      g.strokeStyle = '#edca98'
      g.lineWidth = 3
      g.strokeRect(12, 12, 744, 488)
      g.fillStyle = '#efd4a8'
      g.font = 'bold 32px Arial'
      g.fillText('E S P R E S S O', 384, 58)
      drinks.forEach(({ en, priceCents }, i) => {
        g.fillStyle = '#fff9e8'
        g.font = 'italic 39px Georgia'
        g.textAlign = 'left'
        g.fillText(en, 72, 120 + i * 49)
        g.textAlign = 'right'
        g.font = '33px Georgia'
        g.fillStyle = '#efd4a8'
        g.fillText(dollars(priceCents), 696, 120 + i * 49)
      })
    }),
    7.19,
    1.193,
    -3.773,
    0.559,
    0.373,
  )
}
export function release(group) {
  const list = new Set()
  group.traverse((o) => {
    if (!o.isMesh) return
    if (o.isInstancedMesh) list.add(o)
    for (const r of [
      o.geometry,
      o.material,
      o.material.map,
      o.material.lightMap,
      o.userData.finish,
      o.userData.finish?.map,
      o.userData.finish?.lightMap,
    ])
      if (r) list.add(r)
  })
  for (const r of list) r.dispose()
  group.removeFromParent()
}
export async function buildCafe() {
  const loader = new GLTFLoader()
  const [a, b, bake, food, foam] = await Promise.all([
    loader.loadAsync(outside),
    loader.loadAsync(room),
    new T.TextureLoader().loadAsync(light),
    loader.loadAsync(pastries),
    new T.TextureLoader().loadAsync(crema),
  ])
  bake.colorSpace = T.SRGBColorSpace
  bake.flipY = false
  bake.channel = 1
  bake.anisotropy = 4
  const group = new T.Group()
  group.position.set(plan.origin[0], floor, plan.origin[1])
  group.rotation.y = -angle
  group.add(a.scene, b.scene)
  group.traverse((m) => {
    if (m.isMesh) finish(m, bake)
  })
  foam.colorSpace = T.SRGBColorSpace
  foam.anisotropy = 4
  const bakery = displayBakery(group, food.scene)
  lettering(group)
  const hinge = door(group)
  const white = new T.MeshLambertMaterial({ color: 0xf2f0e8, side: T.DoubleSide })
  let warm = true
  return {
    group,
    hinge,
    bakery,
    foam,
    look(on, force = false) {
      if (warm === on && !force) return
      warm = on
      group.traverse((m) => {
        if (!m.isMesh) return
        if (m.material.transparent) {
          if (m.material.map && m.material.map.isCanvasTexture) m.visible = on
          return
        }
        m.userData.finish ??= m.material
        m.material = warm ? m.userData.finish : white
      })
    },
  }
}
