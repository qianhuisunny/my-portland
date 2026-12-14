import * as T from 'three'

// Instance coordinates give boards, window stops and aluminum mullions a
// constant grain scale in metres. The highlight rolls around the nearest
// edge, without thousands of extra bevel loops on thin rails.
const varying = `
  varying vec3 worldPoint,localPoint,panelHalf;
  varying mat3 basis;
  varying vec3 panelFace;
`
const vertex = `
  #include <begin_vertex>
  mat4 inst=modelMatrix*instanceMatrix;
  panelHalf=vec3(length(inst[0].xyz),length(inst[1].xyz),length(inst[2].xyz))*.5;
  basis=mat3(normalize(inst[0].xyz),normalize(inst[1].xyz),normalize(inst[2].xyz));
  panelFace=normal;
  worldPoint=(inst*vec4(position,1.)).xyz;
  localPoint=position*panelHalf*2.;
`
const shade = `
  #include <color_fragment>
  vec3 axes=abs(panelFace);
  vec2 uvPlane=axes.y>.5 ? localPoint.xz : axes.z>.5 ? localPoint.xy : localPoint.zy;
  vec2 thick=axes.y>.5 ? panelHalf.xz : axes.z>.5 ? panelHalf.xy : panelHalf.zy;
  vec2 along=thick.x>thick.y ? uvPlane:uvPlane.yx;
  along+=.387*worldPoint.yx+.024*worldPoint.zz;
  float detailStrength=1.-smoothstep(19.,52.,length(cameraPosition-worldPoint));
  vec3 tint=diffuseColor.rgb;
  float timber=smoothstep(.015,.114,tint.r-tint.b)*smoothstep(.018,.063,tint.g-tint.b);
  vec3 fiber=texture2D(finishGrain,along*vec2(.24,2.28)).rgb;
  vec3 patina=texture2D(finishGrain,along*vec2(.61,.68)).rgb;
  float ring=sin(along.y*336.+fiber.b*12.+patina.b*6.)*max(0.,1.-fwidth(along.y)*69.);
  float lumber=(fiber.g-.5)*.48+(fiber.b-.5)*.27+.034*ring;
  float weather=(patina.r-.5)*.104+(patina.g-.5)*.224+(patina.b-.5)*.183;
  float damp=smoothstep(.34,.93,fiber.b+patina.g*.091);
  diffuseColor.rgb*=mix(1.,1.+weather+lumber*timber-.124*damp,detailStrength);
`
const bevel = `
  #include <normal_fragment_begin>
  float r=min(.017,min(min(panelHalf.x,panelHalf.y),panelHalf.z)*.201);
  vec3 interior=max(panelHalf-vec3(r),vec3(0.));
  vec3 rounded=normalize(localPoint-clamp(localPoint,-interior,interior)+panelFace*.00021);
  vec3 curve=normalize(basis * mix(panelFace,rounded,.84*detailStrength));
  normal=normalize(mat3(viewMatrix)*curve);
`
const light = `
  #include <envmap_fragment>
  vec3 E=normalize(cameraPosition-worldPoint);
  vec3 L=normalize(vec3(-.65,.52,1.));
  vec3 H=normalize(L+E);
  float sunGloss=pow(max(dot(H,curve),0.),mix(46.,77.,damp));
  float metal=(1.-timber)*smoothstep(.029,.128,tint.b)*(1.-smoothstep(.35,.76,tint.g));
  float edgeGloss=pow(1.-clamp(dot(E,curve),0.,1.),3.);
  vec3 img=reflectedLight.directDiffuse;
  float lit=clamp((img.r+img.g+img.b)/max(.01,tint.r+tint.g+tint.b)*3.,0.,1.);
  float occ=texture2D(skyVisibility,(vec2(worldPoint.x,-worldPoint.z)-bakeRect.xy)/bakeRect.zw).r;
  // Only modulate indirect light. Painted products stay bright at the shelf.
  outgoingLight-=reflectedLight.indirectDiffuse*(1.-occ)*.29;
  outgoingLight+=detailStrength*(vec3(1.,.793,.526)*sunGloss*lit*(.074+.17*metal)+vec3(.076,.101,.121)*edgeGloss*(.312+metal));
`

// The shared sheet reserves row two for foliage. Apply the breeze only to
// the leaf masks. Window lettering in the same geometry must remain still.
function leaves(material, tex, clock) {
  material.customProgramCacheKey = () => 'north-canopy'
  material.onBeforeCompile = (shader) => {
    shader.uniforms.pulse = clock
    shader.uniforms.leafLight = { value: tex }
    shader.vertexShader =
      'uniform float pulse; varying vec3 here;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        here=position;
        if(uv.y>.75&&uv.y<.875){
          float amount=clamp((uv.y-.75)*8.,0.,1.);
          float swing=.052*sin(position.x*1.27+position.z*.74+pulse*1.68)+.019*cos(pulse*2.77+position.y*1.89);
          transformed.xz+=vec2(swing,swing*.38)*amount;
        }
      `,
      )
    shader.fragmentShader =
      'uniform sampler2D leafLight; varying vec3 here;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
        #include <color_fragment>
        if(vMapUv.y>.75&&vMapUv.y<.875) {
          float canopy=(vMapUv.y-.75)*8.;
          vec3 patina=texture2D(leafLight,(here.xz+vec2(1.23,-1.91)*here.y)*.195).rgb;
          float sunfleck=smoothstep(.32,.681,patina.b*.52+patina.g*.48+.38*(canopy-.57));
          diffuseColor.rgb*=mix(vec3(.369,.449,.414),vec3(1.28,1.19,1.044),sunfleck);
          diffuseColor.rgb+=vec3(.045,.036,.009)*sunfleck;
        }
      `,
      )
  }
}

export function finishes(glass, sky, grade) {
  const { grid, step, x, z } = grade,
    side = step * (grid.length - 1)
  const surfaces = new T.MeshLambertMaterial()
  surfaces.customProgramCacheKey = () => 'millwork-3'
  surfaces.onBeforeCompile = (shader) => {
    shader.uniforms.finishGrain = { value: glass.tex }
    shader.uniforms.skyVisibility = { value: sky }
    shader.uniforms.bakeRect = { value: new T.Vector4(x, -z - side, side, side) }
    shader.vertexShader = varying + shader.vertexShader.replace('#include <begin_vertex>', vertex)
    shader.fragmentShader =
      varying +
      'uniform sampler2D finishGrain, skyVisibility; uniform vec4 bakeRect;\n' +
      shader.fragmentShader
        .replace('#include <color_fragment>', shade)
        .replace('#include <normal_fragment_begin>', bevel)
        .replace('#include <envmap_fragment>', light)
  }
  const pulse = { value: 0 }
  let branches
  function apply(tile) {
    for (const mesh of tile.children) {
      if (
        !branches &&
        mesh.material.isMeshBasicMaterial &&
        mesh.material.map &&
        mesh.material.side === T.DoubleSide
      ) {
        branches = mesh.material
        leaves(branches, glass.tex, pulse)
      }
      if (!mesh.isInstancedMesh) continue
      const { material, geometry } = mesh
      if (material.isShaderMaterial && material.transparent) mesh.material = glass.material
      else if (material.isMeshLambertMaterial && geometry.type === 'BoxGeometry') mesh.material = surfaces
    }
  }
  return { apply, pulse, dispose: () => surfaces.dispose() }
}
