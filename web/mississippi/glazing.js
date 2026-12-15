import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { shops } from './district.js'

// One reprojection shared across co-planar panes. The physical display cases,
// lettering and transoms remain separate meshes on either side of the sheet.
export function chooseWindow(x, z, yaw) {
  const dx = -Math.sin(yaw),
    dz = -Math.cos(yaw)
  let best = 23,
    pick
  for (const s of shops) {
    if (s.kind === 'cart' || s.kind === 'landmark') continue
    const rx = s.x - x,
      rz = s.z - z
    const nx = -Math.sin(s.a),
      nz = Math.cos(s.a)
    const distance = -rx * nx - rz * nz,
      cosine = -dx * nx - dz * nz
    if (cosine < 0.145 || distance < 0.31 || distance > 19) continue
    const depth = rx * dx + rz * dz
    if (depth < -0.2) continue
    const side = Math.max(0, Math.abs(rx * dz - rz * dx) - s.w * 0.43)
    const score = distance + side * 1.94 + Math.hypot(rx, rz) * 0.16
    if (score >= best) continue
    best = score
    pick = s
  }
  return pick
}

const vertexShader = `
  varying vec3 place, outward;
  varying vec2 inside;
  void main(){
    mat4 objectToWorld=modelMatrix*instanceMatrix;
    vec4 at=objectToWorld*vec4(position,1.);
    place=at.xyz;
    inside=uv;
    outward=normalize(mat3(objectToWorld)*normal);
    gl_Position=projectionMatrix*viewMatrix*at;
  }
`
const fragmentShader = `
  uniform sampler2D viewMap, film;
  uniform vec4 facing;
  uniform mat4 project;
  uniform float enabled;
  varying vec3 place, outward;
  varying vec2 inside;
  void main(){
    vec3 n=normalize(outward);
    vec3 v=normalize(cameraPosition-place);
    vec3 ray=reflect(-v,n);
    vec2 panel=vec2(dot(place.xz,vec2(n.z,-n.x)),place.y);
    vec2 edge=min(inside,1.-inside);
    float frame=1.-smoothstep(.004,.042,min(edge.x,edge.y));
    vec3 wear=texture2D(film,panel*vec2(.43,.094)).rgb;
    vec2 drops=texture2D(film,panel*vec2(1.1,.91)).rg;
    float fresnel=pow(1.-clamp(dot(n,v),0.,1.),3.55);
    float horizon=smoothstep(-.064,.352,ray.y);
    vec3 base=mix(vec3(.054,.097,.107),vec3(.50,.67,.81),horizon);
    base+=vec3(.94,.636,.368)*pow(max(dot(ray,normalize(vec3(-.65,.52,1.))),0.),56.);
    float separation=dot(vec4(place,1.),facing);
    float gain=enabled*smoothstep(.955,.999,dot(n,facing.xyz))*(1.-smoothstep(.28,1.35,abs(separation)));
    vec4 proj=project*vec4(place-facing.xyz*separation,1.);
    vec2 q=proj.xy/max(.01,proj.w);
    vec2 clip=min(q,1.-q);
    gain*=smoothstep(.0,.04,min(clip.x,clip.y))*step(.01,proj.w);
    vec2 ripple=.0033*(wear.gb-.5)+.0052*(drops-.5)*smoothstep(.54,.77,wear.g);
    vec3 live=texture2D(viewMap,q+ripple).rgb;
    vec3 image=mix(base,.013+live*vec3(.929,.987,1.),.983*gain);
    image=mix(image,vec3(.13,.221,.209),.47*frame);
    float sun=pow(max(dot(ray,normalize(vec3(-.65,.52,1.))),0.),198.);
    float coat=.087+.091*gain+.069*horizon+.498*fresnel;
    float dust=.057*(wear.r-.42)+.052*(wear.g-.39);
    gl_FragColor=vec4(image+vec3(.79,.424,.216)*sun,clamp(coat+frame*.136+dust,.045,.798));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export function glazing(scene, group, small) {
  const street = group.children.find((node) => node.isReflector)
  const tex = street.material.uniforms.fleck.value
  const mirror = new Reflector(new T.PlaneGeometry(), {
    textureWidth: small ? 320 : 704,
    textureHeight: small ? 240 : 432,
    multisample: 0,
    clipBias: 0.00035,
  })
  const cache = new T.Matrix4()
  const facing = new T.Vector4()
  const uniforms = {
    enabled: { value: 0 },
    facing: { value: facing },
    project: { value: new T.Matrix4() },
    viewMap: { value: mirror.getRenderTarget().texture },
    film: { value: tex },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader,
    fragmentShader,
  })
  // Never schedule a second nested reflection from the other side of the road.
  // Both passes reuse the latest shadow map and a modest resolution target.
  const wet = street.onBeforeRender
  let tick = 0,
    lastWet = -1,
    prev,
    lastAngle = 0,
    lastSample = new T.Vector3(Infinity, Infinity, Infinity)
  street.onBeforeRender = function (renderer, world, cam) {
    if (lastWet === tick) return
    if ((!small || tick % 2 === 0 || lastWet < 0) && cam === current) {
      wet.call(this, renderer, world, cam)
      lastWet = tick
    }
  }
  let current
  function reflect(renderer, camera, yaw, changed) {
    current = camera
    tick++
    const p = camera.position
    const s = chooseWindow(p.x, p.z, yaw)
    uniforms.enabled.value = s ? 1 : 0
    if (!s) {
      prev = undefined
      return
    }
    // A stationary observer still sees pedestrians, at a lower refresh rate.
    if (!changed && prev === s && tick % (small ? 15 : 9) !== 0) {
      const stationary = lastSample.distanceToSquared(p) < 0.0005 && Math.abs(yaw - lastAngle) < 0.004
      if (stationary || tick % (small ? 3 : 2) !== 0) return
    }
    prev = s
    lastAngle = yaw
    lastSample.copy(p)
    const nx = -Math.sin(s.a),
      nz = Math.cos(s.a)
    mirror.position.set(s.x + nx * 0.251, p.y, s.z + nz * 0.251)
    mirror.rotation.y = -s.a
    mirror.updateMatrixWorld()
    facing.set(nx, 0, nz, -nx * mirror.position.x - nz * mirror.position.z)
    camera.updateMatrixWorld()
    const wetVisible = street.visible
    const glVisible = material.visible
    try {
      street.visible = false
      material.visible = false
      mirror.onBeforeRender(renderer, scene, camera)
      uniforms.project.value
        .copy(mirror.material.uniforms.textureMatrix.value)
        .multiply(cache.copy(mirror.matrixWorld).invert())
    } finally {
      street.visible = wetVisible
      material.visible = glVisible
    }
  }
  function dispose() {
    mirror.dispose()
    mirror.geometry.dispose()
    material.dispose()
    tex.dispose()
    street.dispose()
    street.geometry.dispose()
  }
  return { material, reflect, dispose, tex }
}
