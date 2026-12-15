import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { library, freeBatch, half, randomStream } from '../city/kit.js'
import { grain, skyDome } from '../watson/surfaces.js'
import { shops, returns, islands, buses, site, upper, sephora } from '../../world/tigard/plan.js'
import { sheltered, inBeauty } from './navigation.js'
import { rooms, roomAt, roomFor } from '../../world/tigard/rooms.js'
import { exterior, streets, surroundings, tiles } from './outside.js'
import { shell, publicSpace } from './halls.js'
import { timberFinish } from './joinery.js'
import { shopView } from './shop-view.js'
import { lightStrips } from '../../shops/washington-square-apple/lighting.js'
import { trims } from './finish.js'
import { atlas, storefront, kiosk } from './retail.js'
import hall from '../../world/tigard/hall.png'
import display from '../../world/city/display.png'
import bus from '../../world/city/bus.glb?url'
// Eager URL resolution is *not* a network request. A model and its maps
// enter the loading manager together as the walker approaches the unit.
const shopFiles = import.meta.glob(
  [
    '../../shops/washington-square-*/exterior.glb',
    '../../shops/washington-square-*/interior.glb',
    '../../shops/washington-square-*/lightmaps/bounce.png',
    '../../shops/washington-square-*/textures/surface.png',
  ],
  { eager: true, query: '?url', import: 'default' },
)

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
    // Limestone field, warm grey bands, black rectangular inserts and
    // intersecting red marble circles. The grout remains in metre space.
    vec2 uv=(p+vec2(.152,.285))/.454;
    vec2 unit=fract(uv);
    vec2 edge=smoothstep(vec2(.493)-fwidth(uv)*.52,vec2(.501)+fwidth(uv)*.62,abs(unit-.5));
    vec3 n=texture2D(grain,p*.158).rgb;
    vec2 tile=floor(uv);
    float tone=fract(dot(tile,vec2(.754877,.56984)));
    vec2 shifted=p+vec2(tone,tone*.314);
    float veins=texture2D(grain,shifted*vec2(.156,.338)).r;
    float waviness=texture2D(grain,shifted*.794).g;
    float vein=smoothstep(.74,.96,abs(sin(dot(p,vec2(-2.19,4.15))+veins*4.28+waviness*2.3)));
    vec3 limestone=vec3(.808,.76,.644)*(.896+.142*tone+.104*n.g-.058*vein);
    vec3 smoke=vec3(.401,.385,.34)*(.845+.226*tone+.151*n.g);
    vec2 crevasse=p*vec2(8.3,13.6);
    float calcite=abs(sin(dot(crevasse,vec2(-.708,1.23))+sin(p.x*5.64)+sin(p.y*9.1)+tone*1.3+veins*6.1));
    float streak=smoothstep(.864,.997,calcite)*(.31+.41*vein)*smoothstep(.08,.7,waviness);
    vec3 claret=mix(vec3(.328,.099,.061)*(.518+.68*n.g+.327*n.r),vec3(.67,.607,.568),streak);
    vec3 black=vec3(.047,.041,.038)*(.879+.198*n.g);
    vec2 south=vec2(p.x+18.063,p.y-109.8);
    bool spur=p.x<.01 && abs(south.y)<7.4;
    bool west=p.x< -63.&&p.y<59.;
    bool jc=p.x>7.&&abs(p.y+116.5)<12.8;
    vec2 axis=spur?south:jc?vec2(p.x-89.4,p.y+116.5):
        west?vec2(p.y,p.x+75.1):abs(p.y)<5.3?vec2(p.x,p.y):p.y>97.&&p.y<123.&&p.x>=0.?
        vec2(p.x,p.y-109.8):vec2(p.y,p.x);
    float along=abs(mod(axis.x+6.81,13.62)-6.81);
    float across=abs(axis.y);
    float radius=length(vec2(along,across));
    vec3 stone=limestone;
    if(across<1.38 && along<4.021) stone=smoke;
    if(across>2.269 && across<3.164) stone=smoke;
    if(radius<3.48)stone=claret;
    if(along<2.141&&across<2.131)stone=black;
    if(along>5.014&&along<5.469&&across<4.57)stone=black;
    if(abs(axis.y)>4.6)stone=limestone;
    if(p.x>10.9&&p.x<69.&&abs(p.y)<17.5)
      stone=abs(p.y)<2.24||abs(p.y)>11.3?smoke:limestone;
    if(p.x< -103.&&abs(p.y)<7.6)stone=limestone;
    // Glossy black cross-bands and semicircular inlays meet the lounge.
    if(spur&&across<6.9){
      stone=smoke;
      if(across>1.32&&across<2.23)stone=limestone;
      if(along>2.21&&along<3.64||across>3.56)stone=limestone;
      if(along>4.93&&along<5.39&&across<5.8)stone=black;
      if(radius<3.52)stone=claret;
      if(along<2.13&&across<2.13)stone=black;
      if(along<1.34&&across>2.13&&across<3.24)stone=smoke;
    }
    float lighting=.812+.233*pow(abs(cos(axis.x*1.39+.781)),2.)*exp(-pow(abs(across-2.77),2.)*.314);
    // Shadow pools under the cushioned seats and along the storefront sills.
    if(spur){
      vec2 seat=max(abs(vec2(south.x+1.737,across-3.1))-vec2(1.856,.42),0.);
      lighting*=1.-.664*exp(-dot(seat,seat)*2.38);
      lighting*=mix(.61,1.,smoothstep(0.,1.34,7.4-across));
    }
    diffuseColor.rgb=stone*lighting*.649*(1.-.416*max(edge.x,edge.y));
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
    textureWidth: 624,
    textureHeight: 352,
    multisample: 0,
    clipBias: 0.002,
  })
  plane.rotation.x = -half
  const mat = plane.material
  mat.transparent = true
  mat.depthWrite = false
  const fixed = import.meta.env.DEV && new URLSearchParams(location.search).has('capture')
  const render = plane.onBeforeRender
  let last = 0
  plane.onBeforeRender = function (renderer, ...args) {
    if (!fixed && performance.now() - last < 60) return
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
     vec2 shift=(n.rg-.5)*mix(vec2(.002,.012),vec2(.0016,.004),polish);
     vec2 A=uv+shift;
     vec2 blur=vec2(.0014,.0023);
     vec3 color=.32*texture2D(tDiffuse,A).rgb;
     color+=.17*(texture2D(tDiffuse,A+blur).rgb+texture2D(tDiffuse,A-blur).rgb+
       texture2D(tDiffuse,A+vec2(blur.x,-blur.y)).rgb+texture2D(tDiffuse,A+vec2(-blur.x,blur.y)).rgb);
     float strength = mix(.078+.16*smoothstep(.45,.63,n.b),.168,polish);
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
function sample(root, refresh, room) {
  const shop = room.unit
  const asset = (name) => shopFiles['../../shops/washington-square-' + room.slug + '/' + name]
  const front = asset('exterior.glb'),
    inside = asset('interior.glb'),
    lightmap = asset('lightmaps/bounce.png'),
    surface = asset('textures/surface.png')
  if (!front || !inside || !lightmap || (room.plan.cam && !surface))
    throw Error('Missing room assets for ' + room.slug)
  const loader = new GLTFLoader()
  let state = null
  return (pos) => {
    const d = pos ? Math.hypot(pos.x - shop.x, pos.z - shop.z) : Infinity
    if (d > 93 && state) {
      state.userData.cancelled = true
      state.userData.map.dispose()
      state.userData.surface?.dispose()
      release(state)
      state = null
    }
    if (state || d > 68) return
    const g = (state = new T.Group())
    g.userData.slug = room.slug
    g.position.set(shop.x, 0, shop.z)
    g.rotation.y = -shop.a
    root.add(g)
    const map = new T.TextureLoader().load(lightmap, refresh)
    map.flipY = false
    map.channel = 1
    map.colorSpace = T.SRGBColorSpace
    g.userData.map = map
    if (surface) {
      const finish = new T.TextureLoader().load(surface, refresh)
      finish.flipY = false
      finish.wrapS = finish.wrapT = T.RepeatWrapping
      finish.colorSpace = T.SRGBColorSpace
      finish.anisotropy = 8
      g.userData.surface = finish
    }
    for (const uri of [front, inside])
      loader.load(uri, ({ scene }) => {
        if (g.userData.cancelled) {
          release(scene)
          return
        }
        scene.traverse((m) => {
          if (!m.isMesh) return
          m.receiveShadow = true
          timberFinish(m.material)
          // Multi-material exports put floor and wall primitives under Receiver.
          if (m.name === 'Receiver' || m.parent?.name === 'Receiver') {
            if (m.material.name === 'Paving') {
              if (!m.geometry.hasAttribute('uv') || !g.userData.surface)
                throw Error('Missing floor UV0 or finish')
              m.material.map = g.userData.surface
            }
            if (!m.geometry.hasAttribute('uv1')) throw Error('Missing bake UV1')
            m.material.lightMap = map
            const unbaked = import.meta.env.DEV && location.search.includes('unbaked')
            m.material.lightMapIntensity = unbaked ? 0 : 0.99
            if (!unbaked && surface) {
              // Alpha is a linear 1.52 m Cycles visibility pass in the same UV1.
              // Reuse Three's texel to avoid a second texture read and only
              // attenuate ambient light. Real-time fill lights remain additive.
              m.material.onBeforeCompile = (shader) => {
                shader.fragmentShader = shader.fragmentShader.replace(
                  '#include <aomap_fragment>',
                  `
                  #include <aomap_fragment>
                  #if defined(USE_LIGHTMAP) && defined(RE_IndirectDiffuse)
                    reflectedLight.indirectDiffuse*=mix(.21,1.,pow(lightMapTexel.a,1.46));
                  #endif
                `,
                )
              }
              m.material.customProgramCacheKey = () => 'baked-contact-1'
              if (room.slug === 'apple') lightStrips(m.material, room.plan)
            }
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
  marble.lightMapIntensity = 2.033
  const asphalt = floors(tex, false),
    sky = skyDome(tex),
    reflect = reflection(tex)
  const sunlight = new T.DirectionalLight(0xffcf91, 3.18)
  const hemi = new T.HemisphereLight(0xd7e4fc, 0xffc69a, 1.96)
  const fill = new T.PointLight(0xffecd4, 0, 17, 1.38)
  const cool = new T.PointLight(0xfffaff, 0, 18, 1.25)
  const studio = roomFor('apple').unit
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
  const art = atlas(renderer.capabilities.maxTextureSize < 4096 ? 2048 : 4096)
  const blend = { value: 0 }
  const lib = trims(
    library(light, art, () => 0),
    art,
    blend,
  )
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
  const shops3D = rooms.map((room) => sample(indoor, refresh, room))
  const shopCells = new Map(rooms.map((r) => [r.unit.id, []]))
  const retail = tiles(
    displays,
    lib,
    (index) => {
      for (const s of [...shops, ...returns]) {
        const cell = index(s.x, s.z, (b, near) => storefront(b, s, near))
        shopCells.get(s.id)?.push(cell)
      }
      for (const s of islands) index(s.x, s.z, (b, near) => kiosk(b, s, near))
    },
    25,
    46,
    146,
  )
  const cars = tiles(park, lib, surroundings)
  // Optional vignette. It has neither a standing directory pin nor any
  // render cost on an ordinary walk. Handle leaving while JS is in flight.
  let memory = null,
    buildMemory = null,
    loading = false
  function season(requested) {
    if (!requested && memory) {
      memory.userData.metal.dispose()
      freeBatch(memory)
      memory = null
      return true
    }
    if (!requested || memory) return false
    if (!buildMemory) {
      if (!loading) {
        loading = true
        import('./holiday.js')
          .then(({ holiday }) => {
            buildMemory = holiday
            refresh()
          })
          .catch((error) => {
            loading = false
            console.error('Santa HQ', error)
          })
      }
      return false
    }
    memory = new T.Group()
    scene.add(memory)
    batch(memory, (b) => buildMemory(memory, b))
    return true
  }
  let depot
  const neutral = new T.Color(0xe7e6df)
  let prev = null,
    amount = 0,
    extent = 0,
    clay = false,
    map = false
  const enclosed = shopView(rooms)
  const hidden = []
  function omit(obj) {
    if (!obj.visible) return
    obj.visible = false
    hidden.push(obj)
  }
  const publicArea = [reflect, sky, street, park, outside, facade]
  function render(eye, capture) {
    // Keep every caster for a shadow update. Temporarily omit only geometry
    // behind opaque walls. Restore visibility even if the renderer fails.
    const draw = () => capture(scene, eye, clay, amount)
    if (
      clay ||
      renderer.shadowMap.needsUpdate ||
      (import.meta.env.DEV && location.search.includes('fullScene'))
    )
      return draw()
    const room = roomAt(eye.position.x, eye.position.z)
    if (eye.position.y > 2 || !enclosed(eye, room)) return draw()
    const model = indoor.children.find((o) => o.userData.slug === room.slug)
    const cells = shopCells.get(room.unit.id)
    if (model?.children.length !== 2 || !cells[0]?.group) return draw()
    try {
      for (const obj of publicArea) omit(obj)
      for (const obj of indoor.children) if (obj !== model) omit(obj)
      for (const obj of displays.children) if (!cells.some((c) => c.group === obj)) omit(obj)
      return draw()
    } finally {
      for (const obj of hidden) obj.visible = true
      hidden.length = 0
    }
  }
  function update(pos, white, dt) {
    const { x, z } = pos
    const walking = pos.h !== undefined
    const room = walking && pos.h < 0.1 ? roomAt(x, z) : undefined
    const interior = walking && sheltered(x, z, pos.h)
    const wasInside = amount
    const target = Number(interior)
    amount =
      prev && walking && Math.hypot(prev.x - x, prev.z - z) < 10
        ? T.MathUtils.lerp(amount, target, 1 - Math.exp(-6 * dt))
        : target
    if (Math.abs(amount - target) < 0.001) amount = target
    const change =
      season(walking && pos.holiday) ||
      !prev ||
      prev.beauty !== inBeauty(x, z) ||
      white !== clay ||
      walking !== map ||
      Math.hypot(x - prev.x, z - prev.z) > 7
    if (change) {
      prev = { x, z, beauty: inBeauty(x, z) }
      clay = white
      map = walking
      const near = walking && x > -187 && x < 226 && z > -208 && z < 251
      if (near && !indoor.children.length) batch(indoor, (b) => publicSpace(indoor, b, marble))
      if (!near && indoor.children.length) {
        for (const update of shops3D) update(null)
        const slabs = indoor.children.filter((m) => m.material === marble)
        for (const m of slabs) {
          m.removeFromParent()
          m.geometry.dispose()
        }
        freeBatch(indoor)
        indoor.clear()
        scene.add(indoor)
      }
      if (near) for (const update of shops3D) update(pos)
      retail(near ? pos : null, freeBatch)
      street.visible = !interior || inBeauty(x, z) || site.doors.some(([u, v]) => Math.hypot(x - u, z - v) < 56)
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
      if (near) lib.reflect(scene, pos)
      renderer.shadowMap.needsUpdate = true
    }
    blend.value = amount
    scene.userData.indoor = amount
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
    hemi.intensity = white ? 2.05 : 2.16 + amount * 0.036
    hemi.groundColor.setHex(white ? 0xfffaf0 : amount > 0.5 ? 0xf4f1ee : 0xffc18c)
    fill.position.set(x, (pos.h || 0) + 2.927, z)
    // Fade the walker's fill over the first metre of either entrance.
    // Indirect wall and floor illumination comes from the Cycles atlas.
    const edge = room
      ? Math.min(room.depthAt(x, z), room.plan.sideDoor ? room.transverse(x, z) + room.unit.w / 2 : Infinity)
      : 0
    const inside = T.MathUtils.smoothstep(edge, 0, 1.35)
    const warm = room?.slug === '85c' || room?.slug === 'made-in-oregon'
    fill.color.setHex(warm ? 0xffe1b6 : 0xffecd4)
    fill.intensity = white ? 0 : amount * T.MathUtils.lerp(1.87, warm ? 0.85 : 0.32, inside)
    cool.color.setHex(warm ? 0xffddae : room?.slug === 'swarovski' ? 0xffe6f2 : 0xfafaff)
    const [cx, cz] = room
      ? room.point(room.transverse(x, z), room.depthAt(x, z) + 1.9)
      : [studio.x + 6, studio.z]
    cool.position.set(cx, 2.89, cz)
    cool.intensity = white ? 0 : amount * (room ? 0.51 * inside : 0.587)
    return amount !== target || wasInside !== amount
  }
  return { update, render }
}
