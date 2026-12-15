import { rise } from '../city/grade.js'
import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'

// Tileable multiscale noise. Red is aggregate, green is mottling, blue is moisture.
export function grain(random) {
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
        (at(x, z) * (1 - a) + at(x + 1, z) * a) * (1 - b) + (at(x, z + 1) * (1 - a) + at(x + 1, z + 1) * a) * b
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
uniform sampler2D ambientMap;
uniform vec4 skyBounds;
uniform bool watson;
varying vec3 here;
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
float footprint(vec2 p){return !watson ? 0. : 1.-smoothstep(33.,48.,max(abs(p.x-68.),abs(p.y+46.)));}
vec2 grid(vec2 p){return !watson ? p : mat2(.989,-.147,.147,.989)*p;}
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
 vec3 siding=wallData.rgb;
 float clarity=1.-smoothstep(20.,60.,length(cameraPosition-here));
 clay=clay*(.22+.78*siding/vec3(.29,.09,.051));
 float plaster=step(1.5,wallData.w);
 float course=fract(p.y*5.5);
 float plank=1.-.24*(1.-smoothstep(.015,.125,course))*clarity;
 float shade=wallData.w<2.5?plank:.94+.06*noise;

 clay=mix(clay,siding*shade,plaster);
 vec3 albedo=mix(clay,vec3(.39,.30,.23),seams*.54*(1.-plaster));
 if(diffuseColor.r<.61)albedo=vec3(.095,.086,.078);
 if(abs(n.y)>.6)albedo=vec3(.13,.136,.142);
 diffuseColor.rgb=mix(diffuseColor.rgb,albedo*(.85+.15*noise),amount);
`
const street = `
 vec2 p=grid(here.xz);
 vec3 g=texture2D(fleck,p*.34).rgb;
 float damp=texture2D(fleck,p*.071).b;
 float L=dot(diffuseColor.rgb,vec3(.33));
 vec3 albedo=diffuseColor.rgb;
 if(abs(localY-.045)<.001){
   albedo=vec3(.069,.078,.085)*(.52+g.r*.59+g.g*.36)*mix(1.,.48,smoothstep(.34,.62,damp));
 }else if(localY>.049 && localY<.059){
   albedo*=.61+.25*g.r-.36*smoothstep(.58,.92,g.g);
 }else if(localY>.058 && localY<.22 && L>.37){
   vec2 tile=p/vec2(1.56,1.47);
   if(watson && here.x>22.&&here.x<272.&&here.z>200.&&here.z<280.){
     tile=p/vec2(.32,.17);
     tile.x+=.5*mod(floor(tile.y),2.);
   }
   vec2 edge=abs(fract(tile)-.5);
   vec2 aa=min(fwidth(tile)*.45,vec2(.09));
   vec2 line=smoothstep(.492-aa,.499+aa,edge);
   float joint=max(line.x,line.y);
   float adjacent=hash(floor(tile));
   albedo=vec3(.34,.31,.27)*(.32+.21*adjacent+.31*g.r+.5*g.g+.17*damp)*(1.-joint*.58);
   albedo=mix(albedo,vec3(.089,.115,.032),smoothstep(.51,.67,damp)*joint*.62);
 }else if(localY<.05 || abs(localY-.195)<.001){
   if(localY<.002){
     float moss=smoothstep(.29,.72,damp+g.g*.4-.16);
     float urban=step(-185.,here.x)*step(here.x,318.)*step(-312.,here.z)*step(here.z,48.);
     float retail=step(476.,here.x)*step(here.x,737.)*step(-695.,here.z)*step(here.z,-406.);
     float paved=watson ? max(urban,retail) : 0.;
     vec3 verge=mix(vec3(.155,.14,.089),vec3(.111,.168,.056),moss);
     albedo=mix(verge,vec3(.285,.257,.224),paved)*(.59+.41*g.g+.34*g.r);
     if(paved>.5){
        vec2 cell=abs(fract(p/1.62)-.5);
        albedo*=1.-.36*smoothstep(.488,.499,max(cell.x,cell.y))*(1.-smoothstep(8.,23.,distance(here,cameraPosition)));
     }
   }else if(abs(localY-.024)<.001||abs(localY-.195)<.001){
     albedo=vec3(.13,.213,.068)*(.23+.6*g.g+.37*g.r+.52*damp);
   }else if(abs(localY-.039)<.0004){
     vec2 line=abs(fract(p/.92)-.5);
     float edge=smoothstep(.478,.499,max(line.x,line.y));
     albedo=vec3(.145,.177,.19)*(.63+g.g*.51+damp*.29)*mix(1.,.5,edge);
   }else if(abs(localY-.031)<.0005||abs(localY-.026)<.0005){
     albedo=vec3(.061,.137,.152)*(.4+g.g+g.r*.37);
     if(!watson && abs(localY-.026)<.0005){
       float ripples=texture2D(fleck,p*vec2(.43,.072)+g.b*.021).g;
       float sky=1.-smoothstep(.02,.32,normalize(cameraPosition-here).y);
       albedo=mix(vec3(.037,.131,.158),vec3(.128,.24,.29),sky)*(.63+.76*ripples);
       albedo+=vec3(.52,.38,.26)*smoothstep(.61,.82,ripples)*sky;
     }
   }else if(localY<.02){
     albedo=vec3(.098,.102,.109)*(.42+.58*g.g+.3*g.r+.35*damp);
   }else albedo*=.64+.36*g.r;

 }else albedo*=.66+.24*g.r+.23*g.g;
 diffuseColor.rgb=mix(diffuseColor.rgb,albedo,amount);
`
function styleTiles(original, role, textures) {
  const material = original.clone()
  material.customProgramCacheKey = () => role
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, textures)
    const attribute = role === 'walls' ? 'vec4' : 'float'
    const name = role === 'walls' ? 'wallData' : 'localY'
    const varying = 'varying ' + attribute + ' ' + name + ';\n'
    shader.vertexShader =
      'attribute ' +
      attribute +
      ' finish;\n' +
      varying +
      'varying vec3 here; varying vec3 hereN;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
    #include <begin_vertex>
    here=position;hereN=normal; ${name}=finish;`,
      )
    shader.fragmentShader =
      varying +
      common +
      'varying vec3 hereN;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
    #include <color_fragment>
    float amount=1.;
    ${role === 'walls' ? masonry : street}`,
      )
    // Replace the ambient component only. Directional sun and its shadows stay live.
    if (role === 'ground' && textures.ambientMap.value)
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <envmap_fragment>',
        `
    vec2 uvBake=(vec2(here.x,-here.z)-vec2(20.,-2.))/96.;
    vec3 ir=texture2D(spill,uvBake).rgb;
    vec3 ambient=diffuseColor.rgb*ir*ir*3.0;
    float ao=texture2D(ambientMap,(vec2(here.x,-here.z)-skyBounds.xy)/skyBounds.zw).r;
    outgoingLight=reflectedLight.directDiffuse+mix(reflectedLight.indirectDiffuse*mix(.36,1.,ao),ambient,footprint(here.xz));
    #include <envmap_fragment>`,
      )
  }
  return material
}

export function wetAsphalt(tiles, tex, field) {
  // Reflect only the original road triangles. Curbs, crossings and paint stay above the film.
  const xyz = []
  for (const [mesh] of tiles) {
    if (mesh.userData.layer !== 'ground') continue
    const a = mesh.geometry.attributes.position.array,
      base = mesh.geometry.attributes.finish.array
    for (let i = 0; i < a.length; i += 9) {
      if ([i + 1, i + 4, i + 7].some((j) => Math.abs(base[(j - 1) / 3] - 0.045) > 0.0001)) continue
      for (let j = i; j < i + 9; j += 3) xyz.push(a[j], -a[j + 2], a[j + 1] - 0.045)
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
  puddle.frustumCulled = false
  // Move the mirror plane with the eye, keeping the film vertices draped.
  const reflect = puddle.onBeforeRender
  puddle.onBeforeRender = function (renderer, scene, camera) {
    const h = rise(camera.position.x, camera.position.z, field)
    this.position.y = h + 0.047
    this.updateMatrixWorld()
    mat.uniforms.groundY.value = h
    reflect.call(this, renderer, scene, camera)
  }
  const mat = puddle.material
  mat.uniforms.fleck = { value: tex }
  mat.uniforms.watson = { value: !field }
  mat.uniforms.groundY = { value: 0 }
  mat.transparent = true
  mat.depthWrite = false
  mat.side = T.DoubleSide
  mat.vertexShader = `
    uniform mat4 textureMatrix; uniform float groundY;
    varying vec4 proj;
    varying vec3 here;
    void main(){
      vec3 pt=position-vec3(0.,0.,groundY);
      here=(modelMatrix*vec4(pt,1.)).xyz;
      proj=textureMatrix*vec4(pt,1.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(pt,1.);
    }`
  mat.fragmentShader =
    common +
    `
    varying vec4 proj;
    uniform sampler2D tDiffuse;
    void main(){
      vec2 p=here.xz;
      float level=1.-smoothstep(13.,40.,distance(p,cameraPosition.xz));
      if(level<.001)discard;
      vec3 n=texture2D(fleck,grid(p)*.34).rgb;
      float wet=texture2D(fleck,grid(p)*.071).b;
      float puddle=smoothstep(.51,.615,wet+.31*(n.g-.5)+.15*(n.b-.5));
      vec2 uv=proj.xy/proj.w;
      vec2 warp=(n.rg-.5)*vec2(.013,.055)*(1.-.72*puddle);
      vec3 reflection=texture2D(tDiffuse,uv+warp).rgb;
      float angle=1.-normalize(cameraPosition-here).y;
      float opacity=(.029+.104*angle+.186*puddle)*level*(.88+.23*n.r);
      gl_FragColor=vec4(reflection,opacity);
      #include <colorspace_fragment>
    }`
  return puddle
}

export function skyDome(tex) {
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

export function surfaces(scene, group, random, light, skyMap, field) {
  const bounds = new T.Vector4(-864, -480, 1920, 1536)
  if (field) {
    const { x, z, step, grid } = field
    const depth = step * (grid.length - 1)
    bounds.set(x, -z - depth, step * (grid[0].length - 1), depth)
  }
  const tex = grain(random)
  const tiles = []
  const materials = {}
  for (const mesh of scene.children) {
    const role = mesh.userData.layer
    if (!role) continue

    materials[role] ??= styleTiles(mesh.material, role, {
      fleck: { value: tex },
      spill: { value: light },
      ambientMap: { value: skyMap },
      skyBounds: { value: bounds },
      watson: { value: !field },
    })
    tiles.push([mesh, mesh.material, materials[role]])
  }
  group.add(skyDome(tex), wetAsphalt(tiles, tex, field))
  return (active) => {
    for (const [mesh, raw, dressed] of tiles) mesh.material = active ? dressed : raw
  }
}
