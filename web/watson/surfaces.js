import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'

// Tileable multiscale noise. Red is aggregate, green is mottling, blue is moisture.
function grain(random) {
  const size = 256,
    pixels = new Uint8Array(size * size * 4)
  const octaves = [4, 8, 16, 32, 64].map((n) => {
    const field = Float32Array.from({ length: n * n }, random)
    const at = (x, z) => field[(x % n) + n * (z % n)]
    return (s, t) => {
      const x = Math.floor(s * n),
        z = Math.floor(t * n),
        a = s * n - x,
        b = t * n - z
      return (
        (at(x, z) * (1 - a) + at(x + 1, z) * a) * (1 - b) +
        (at(x, z + 1) * (1 - a) + at(x + 1, z + 1) * a) * b
      )
    }
  })
  for (let z = 0; z < size; z++)
    for (let x = 0; x < size; x++) {
      const [a, b, c, d, e] = octaves.map((f) => f(x / size, z / size))
      pixels.set(
        [
          random() * 255,
          (b + c + d + e) * 64,
          (a * 0.54 + b * 0.24 + c * 0.13 + d * 0.06 + e * 0.03) * 255,
          255,
        ],
        4 * (x + z * size),
      )
    }
  const tex = new T.DataTexture(pixels, size, size)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

const common = `
uniform sampler2D fleck;
uniform sampler2D spill;
varying vec3 here;
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
float footprint(vec2 p){return 1.-smoothstep(33.,48.,max(abs(p.x-68.),abs(p.y+46.)));}
vec2 grid(vec2 p){return mat2(.989,-.147,.147,.989)*p;}
`
const masonry = `
 vec3 n=normalize(hereN);
 vec2 p=vec2(dot(here.xz,normalize(vec2(n.z,-n.x)+.00001)),here.y);
 vec2 unit=p/vec2(.265,.092);
 unit.x+=.5*mod(floor(unit.y),2.);
 vec2 edge=abs(fract(unit)-.5);
 vec2 border=vec2(.024,.057);
 vec2 mortar=smoothstep(.5-border-fwidth(unit)*.4,.5-border+fwidth(unit)*.4+.001,edge);
 float seams=max(mortar.x,mortar.y);
 float noise=texture2D(fleck,p*.64).r;
 float brick=hash(floor(unit));
 vec3 clay=mix(vec3(.135,.045,.026),vec3(.37,.113,.048),brick*.84+noise*.16);
 float plaster=step(-42.,here.z)*step(66.,here.x);
 clay=mix(clay,vec3(.53,.42,.29)*(.86+noise*.2),plaster);
 vec3 albedo=mix(clay,vec3(.39,.30,.23),seams*.54*(1.-plaster));
 if(here.y<.38)albedo=vec3(.095,.086,.078);
 if(abs(n.y)>.6)albedo=vec3(.13,.136,.142);
 diffuseColor.rgb=mix(diffuseColor.rgb,albedo*(.68+.32*smoothstep(.0,1.2,here.y)),amount);
`
const street = `
 vec2 p=grid(here.xz);
 vec3 g=texture2D(fleck,p*.34).rgb;
 float damp=texture2D(fleck,p*.071).b;
 float L=dot(diffuseColor.rgb,vec3(.33));
 vec3 albedo=diffuseColor.rgb;
 if(abs(here.y-.045)<.001){
   albedo=vec3(.062,.073,.088)*(.52+g.r*.59+g.g*.36)*mix(1.,.48,smoothstep(.34,.62,damp));
 }else if(here.y>.049 && here.y<.059){
   albedo*=.61+.25*g.r-.36*smoothstep(.58,.92,g.g);
 }else if(here.y>.058 && here.y<.22 && L>.37){
   vec2 tile=p/vec2(1.56,1.47);
   vec2 edge=abs(fract(tile)-.5);
   vec2 aa=min(fwidth(tile)*.45,vec2(.09));
   vec2 line=smoothstep(.492-aa,.499+aa,edge);
   float joint=max(line.x,line.y);
   float adjacent=hash(floor(tile));
   albedo=vec3(.34,.31,.27)*(.32+.21*adjacent+.31*g.r+.5*g.g+.17*damp)*(1.-joint*.58);
 }else if(here.y<.05){
   albedo=vec3(.23,.215,.19)*(.42+.58*g.g+.3*g.r);
 }else albedo*=.66+.24*g.r+.23*g.g;
 diffuseColor.rgb=mix(diffuseColor.rgb,albedo,amount);
`
function styleTiles(original, role, textures) {
  const material = original.clone()
  material.customProgramCacheKey = () => role
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, textures)
    shader.vertexShader =
      'varying vec3 here; varying vec3 hereN;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
    #include <begin_vertex>
    here=position;hereN=normal;`,
      )
    shader.fragmentShader =
      common +
      'varying vec3 hereN;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
    #include <color_fragment>
    float amount=footprint(here.xz);
    ${role === 'walls' ? masonry : street}`,
      )
    // Replace the ambient component only. Directional sun and its shadows stay live.
    if (role === 'ground')
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <envmap_fragment>',
        `
    vec2 uvBake=(vec2(here.x,-here.z)-vec2(20.,-2.))/96.;
    vec3 ir=texture2D(spill,uvBake).rgb;
    vec3 ambient=diffuseColor.rgb*ir*ir*3.0;
    outgoingLight=mix(outgoingLight,reflectedLight.directDiffuse+ambient,amount);
    #include <envmap_fragment>`,
      )
  }
  return material
}

function wetAsphalt(tiles, tex) {
  // Reflect only the original road triangles. Curbs, crossings and paint stay above the film.
  const xyz = []
  for (const [mesh] of tiles) {
    if (mesh.userData.layer !== 'ground') continue
    const a = mesh.geometry.attributes.position.array
    for (let i = 0; i < a.length; i += 9) {
      if ([i + 1, i + 4, i + 7].some((j) => Math.abs(a[j] - 0.045) > 0.0001)) continue
      for (let j = i; j < i + 9; j += 3) xyz.push(a[j] - 68, -46 - a[j + 2], 0)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  const puddle = new Reflector(geo, {
    textureWidth: 640,
    textureHeight: 400,
    multisample: 0,
    clipBias: 0.001,
  })
  puddle.rotation.x = -Math.PI / 2
  puddle.position.set(68, 0.047, -46)
  const mat = puddle.material
  mat.uniforms.fleck = { value: tex }
  mat.transparent = true
  mat.depthWrite = false
  mat.side = T.DoubleSide
  mat.vertexShader = `
    uniform mat4 textureMatrix;
    varying vec4 proj;
    varying vec3 here;
    void main(){
      here=(modelMatrix*vec4(position,1.)).xyz;
      proj=textureMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`
  mat.fragmentShader =
    common +
    `
    varying vec4 proj;
    uniform sampler2D tDiffuse;
    void main(){
      vec2 p=here.xz;
      float level=footprint(p);
      if(level<.001)discard;
      vec3 n=texture2D(fleck,grid(p)*.34).rgb;
      float wet=texture2D(fleck,grid(p)*.071).b;
      float puddle=smoothstep(.51,.615,wet+.31*(n.g-.5)+.15*(n.b-.5));
      vec2 uv=proj.xy/proj.w;
      vec2 warp=(n.rg-.5)*vec2(.013,.055)*(1.-.72*puddle);
      vec3 reflection=texture2D(tDiffuse,uv+warp).rgb;
      float angle=1.-normalize(cameraPosition-here).y;
      float opacity=(.038+.145*angle+.24*puddle)*level*(.88+.23*n.r);
      gl_FragColor=vec4(reflection,opacity);
      #include <colorspace_fragment>
    }`
  return puddle
}

function skyDome(tex) {
  const material = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { fleck: { value: tex } },
    vertexShader: `varying vec3 d;
   void main(){
     d=position;
     gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
   }`,
    fragmentShader: `varying vec3 d; uniform sampler2D fleck;
   void main(){
    vec3 v=normalize(d);
    float y=max(.0,v.y);
    vec2 q=v.xz/(y+.09)*vec2(.105,.065);
    float n=texture2D(fleck,q).b*.77+texture2D(fleck,q*3.2).g*.23;
    float sun=pow(max(dot(v,normalize(vec3(-.65,.52,1.))),0.),22.);
    vec3 col=mix(vec3(1.,.64,.38),vec3(.135,.35,.65),smoothstep(-.05,.47,y));
    col=mix(col,mix(vec3(1.,.86,.7),vec3(.65,.69,.74),y),smoothstep(.37,.72,n)*.85);
    col+=vec3(1.,.76,.4)*sun*.86;
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`,
  })
  const dome = new T.Mesh(new T.SphereGeometry(365, 32, 20), material)
  dome.frustumCulled = false
  return dome
}

export function surfaces(scene, group, random, light) {
  const tex = grain(random)
  const tiles = []
  const materials = {}
  for (const mesh of scene.children) {
    const role = mesh.userData.layer
    if (!role) continue
    mesh.geometry.computeBoundingBox()
    const { min, max } = mesh.geometry.boundingBox
    if (min.x > 116 || min.z > 2 || max.x < 20 || max.z < -94) continue
    materials[role] ??= styleTiles(mesh.material, role, { fleck: { value: tex }, spill: { value: light } })
    tiles.push([mesh, mesh.material, materials[role]])
  }
  group.add(skyDome(tex), wetAsphalt(tiles, tex))
  return (active) => {
    for (const [mesh, raw, dressed] of tiles) mesh.material = active ? dressed : raw
  }
}
