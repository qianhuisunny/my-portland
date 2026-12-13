import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { library, freeBatch, half, randomStream } from '../city/kit.js'
import { grain, skyDome } from '../watson/surfaces.js'
import { shops, buses, site, upper } from '../../world/tigard/plan.js'
import { inHall, inStudio } from './navigation.js'
import { exterior, streets, surroundings, tiles } from './outside.js'
import { shell, publicSpace } from './halls.js'
import { atlas, storefront } from './retail.js'
import hall from '../../world/tigard/hall.png'
import display from '../../world/city/display.png'
import bus from '../../world/city/bus.glb?url'
import entry from '../../shops/washington-square-apple/exterior.glb?url'
import studio from '../../shops/washington-square-apple/interior.glb?url'
import bounce from '../../shops/washington-square-apple/lightmaps/bounce.png'

function floors(tex, inside) {
  const m = new T.MeshLambertMaterial({ color: 0xffffff })
  m.customProgramCacheKey = () => (inside ? 'terrazzo' : 'parking')
  m.onBeforeCompile = (s) => {
    s.uniforms.grain = { value: tex }
    s.vertexShader =
      'varying vec3 local;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nlocal=position;')
    s.fragmentShader =
      'varying vec3 local;uniform sampler2D grain;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        inside
          ? `
    vec2 p=local.xz;
    vec2 uv=p/.595;
    vec2 edge=smoothstep(vec2(.49)-fwidth(uv)*.45,vec2(.501)+fwidth(uv)*.6,abs(fract(uv)-.5));
    vec3 n=texture2D(grain,p*.125).rgb;
    float a=min(min(abs(p.x),abs(p.x+75.)),min(min(abs(p.y),abs(p.y+116.5)),abs(p.y-109.75)));
    float tone=fract(dot(floor(uv),vec2(.754877,.56984)));
    vec3 limestone=vec3(.82,.76,.66)*(.93+.061*tone+.07*n.g);
    vec3 red=vec3(.47,.209,.134)*(.74+.5*n.g+.28*n.r);
    vec3 stone=a<2.37?vec3(.146,.135,.121)*(1.+.15*n.g):a<3.07?red:limestone;
    if(abs(a-3.2)<.05||abs(a-2.31)<.043)stone=vec3(.56,.369,.19);
    if(p.x< -64.&&abs(p.y)>6.4)stone=mix(limestone,stone,.43);
    diffuseColor.rgb=stone*.71*(1.-.22*max(edge.x,edge.y));
    `
          : `
    vec3 n=texture2D(grain,local.xz*.13).rgb;
    diffuseColor.rgb=vec3(.102,.106,.105)*(.62+.43*n.g+.42*n.r);
    `,
      )
  }
  return m
}
function reflection(tex) {
  const plane = new Reflector(new T.PlaneGeometry(75, 75), {
    textureWidth: 480,
    textureHeight: 260,
    multisample: 0,
    clipBias: 0.002,
  })
  plane.rotation.x = -half
  const mat = plane.material
  mat.transparent = true
  mat.depthWrite = false
  const render = plane.onBeforeRender
  let last = 0
  plane.onBeforeRender = function (renderer, ...args) {
    if (performance.now() - last < 60) return
    last = performance.now()
    render.call(this, renderer, ...args)
  }
  mat.uniforms.noise = { value: tex }
  mat.uniforms.polish = { value: 0 }
  mat.fragmentShader = `
   varying vec4 vUv;
   uniform sampler2D tDiffuse,noise;
   uniform float polish;
   void main(){
     vec2 uv=vUv.xy/vUv.w;
     vec3 n=texture2D(noise,uv*vec2(6.,1.15)).rgb;
     vec2 shift=(n.rg-.5)*vec2(.003,.021);
     vec3 color=texture2D(tDiffuse,uv+shift).rgb;
     float strength=mix(.078+.16*smoothstep(.45,.63,n.b),.108,polish);
     gl_FragColor=vec4(color,strength);
     #include <colorspace_fragment>
   }`
  return plane
}
function release(group) {
  group.traverse((m) => {
    if (m.isMesh) {
      m.geometry.dispose()
      m.material.dispose()
    }
  })
  group.removeFromParent()
}
function sample(root, refresh) {
  const loader = new GLTFLoader()
  let state = null
  return (pos) => {
    const d = pos ? Math.hypot(pos.x - 7, pos.z + 50.5) : Infinity
    if (d > 104 && state) {
      state.userData.cancelled = true
      state.userData.map?.dispose()
      release(state)
      state = null
    }
    if (state || d > 81) return
    const g = (state = new T.Group())
    g.position.set(7, 0, -50.5)
    g.rotation.y = -half
    root.add(g)
    const map = new T.TextureLoader().load(bounce, refresh)
    map.flipY = false
    map.channel = 1
    map.colorSpace = T.SRGBColorSpace
    g.userData.map = map
    for (const uri of [entry, studio])
      loader.load(uri, ({ scene }) => {
        if (g.userData.cancelled) {
          release(scene)
          return
        }
        scene.traverse((m) => {
          if (!m.isMesh) return
          m.receiveShadow = true
          if (m.name === 'Receiver') {
            if (!m.geometry.hasAttribute('uv1')) throw Error('Missing bake UV1')
            m.material.lightMap = map
            m.material.lightMapIntensity = import.meta.env.DEV && location.search.includes('unbaked') ? 0 : 1.15
          }
        })
        g.add(scene)
        refresh()
      })
  }
}
export function environment(scene, renderer, refresh) {
  const tex = grain(randomStream(232))
  const marble = floors(tex, true)
  marble.lightMap = new T.TextureLoader().load(hall, refresh)
  marble.lightMap.channel = 1
  marble.lightMap.colorSpace = T.NoColorSpace
  marble.lightMapIntensity = 2.55
  const asphalt = floors(tex, false),
    sky = skyDome(tex),
    reflect = reflection(tex)
  const sunlight = new T.DirectionalLight(0xffcf91, 3.18)
  const hemi = new T.HemisphereLight(0xd7e4fc, 0xffc69a, 1.96)
  const fill = new T.PointLight(0xffecd4, 0, 17, 1.38)
  const cool = new T.PointLight(0xfffaff, 0, 18, 1.25)
  cool.position.set(11.5, 3.22, -50.5)
  const plain = new T.MeshLambertMaterial({ color: 0xf8f5ec, side: T.DoubleSide })
  const haze = new T.Fog(0xf0d4b6, 68, 184)
  scene.add(hemi, sunlight, sunlight.target, sky, reflect, fill, cool)
  sunlight.castShadow = true
  sunlight.shadow.mapSize.set(1536, 1536)
  sunlight.shadow.bias = -0.00027
  sunlight.shadow.normalBias = 0.025
  sunlight.shadow.radius = 2.8
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  const light = new T.TextureLoader().load(display, refresh)
  light.colorSpace = T.SRGBColorSpace
  const lib = library(light, atlas(), () => 0)
  const street = new T.Group(),
    outside = new T.Group(),
    facade = new T.Group(),
    indoor = new T.Group(),
    park = new T.Group(),
    displays = new T.Group()
  scene.add(street, outside, facade, indoor, park, displays)
  function batch(root, draw) {
    const b = lib.batch(root)
    draw(b)
    b.finish()
  }
  batch(street, (b) => streets(street, b, asphalt))
  batch(outside, (b) => exterior(outside, b))
  plain.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '')
  }
  batch(facade, (b) => shell(facade, b, marble))
  const apple = sample(indoor, refresh)
  const retail = tiles(displays, lib, (index) => {
    for (const s of shops) index(s.x, s.z, (b, near) => storefront(b, s, near))
  })
  const cars = tiles(park, lib, surroundings)
  let depot
  const neutral = new T.Color(0xe7e6df)
  let prev = null,
    amount = 0,
    extent = 0,
    clay = false,
    map = false
  return (pos, white, dt) => {
    const { x, z } = pos
    const walking = pos.h !== undefined
    const interior = walking && (inHall(x, z) || inStudio(x, z))
    const wasInside = amount
    const target = Number(interior)
    amount =
      prev && walking && Math.hypot(prev.x - x, prev.z - z) < 10
        ? T.MathUtils.lerp(amount, target, 1 - Math.exp(-6 * dt))
        : target
    if (Math.abs(amount - target) < 0.001) amount = target
    const change = !prev || white !== clay || walking !== map || Math.hypot(x - prev.x, z - prev.z) > 7
    if (change) {
      prev = { x, z }
      clay = white
      map = walking
      const near = walking && x > -187 && x < 226 && z > -208 && z < 251
      if (near && !indoor.children.length) batch(indoor, (b) => publicSpace(indoor, b, marble))
      if (!near && indoor.children.length) {
        apple(null)
        const slabs = indoor.children.filter((m) => m.material === marble)
        for (const m of slabs) {
          m.removeFromParent()
          m.geometry.dispose()
        }
        freeBatch(indoor)
        indoor.clear()
        scene.add(indoor)
      }
      apple(near ? pos : null)
      retail(near ? pos : null, freeBatch)
      street.visible = !interior || site.doors.some(([u, v]) => Math.hypot(x - u, z - v) < 56)
      cars(walking && street.visible ? pos : null, freeBatch)
      if (!depot && Math.hypot(x - 180, z + 248) < 192) {
        depot = new T.Group()
        outside.add(depot)
        new GLTFLoader().load(bus, ({ scene }) => {
          for (const [x, z] of buses) {
            const obj = scene.clone()
            obj.position.set(x, 0, z)
            obj.rotation.y = -half
            depot.add(obj)
          }
          refresh()
        })
      }
      renderer.shadowMap.needsUpdate = true
    }
    scene.overrideMaterial = white ? plain : null
    // Keep alpha cutouts and glass out of the opaque white model pass.
    if (white || change)
      scene.traverse((m) => {
        if (m.material?.transparent || m.material?.alphaTest > 0) m.visible = !white
      })
    sky.visible = walking && !white
    reflect.visible = walking && !white && pos.h < 0.1
    reflect.position.set(x, interior ? 0.018 : -0.041, z)
    reflect.material.uniforms.polish.value = amount
    scene.background = white ? neutral : haze.color
    scene.fog = walking ? haze : null
    haze.color.setHex(white ? 0xebe8de : 0xf4d8ba)
    const range = walking ? 53 : 515
    if (change || extent !== range) {
      extent = range
      const camera = sunlight.shadow.camera
      Object.assign(camera, {
        left: -range,
        right: range,
        top: range,
        bottom: -range,
        near: 0.3,
        far: range * 5,
      })
      camera.updateProjectionMatrix()
      sunlight.target.position.set(x, 0, z)
      sunlight.position
        .set(-1.24, walking ? 0.84 : 2.35, 0.83)
        .multiplyScalar(range)
        .add(sunlight.target.position)
      sunlight.shadow.normalBias = walking ? 0.023 : 0.28
    }
    sunlight.intensity = white ? 1.64 : walking ? 3.12 : 1.81
    hemi.intensity = white ? 2.05 : 2.16 + amount * 0.74
    hemi.groundColor.setHex(white ? 0xfffaf0 : amount > 0.5 ? 0xffe1bf : 0xffc18c)
    fill.position.set(x, (pos.h || 0) + 3.78, z)
    fill.intensity = white ? 0 : amount * 2.6
    cool.intensity = white ? 0 : amount * 4.1
    return amount !== target || wasInside !== amount
  }
}
