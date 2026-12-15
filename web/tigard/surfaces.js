import * as T from 'three'

// A local material extension for the Washington Square instance batches.
// UV1 remains reserved for the indirect pass. The extra detail uses metres
// derived from the instance transform and is independent of the camera.
const fragment = `
 varying vec3 squarePoint;
 varying vec3 fromCenter, boxExtent;
 varying vec3 worldFacing;
 uniform float indoorBlend;
 float noiseAt(vec2 pos){
   vec3 p=fract(pos.xyx*vec3(.1031,.1030,.0973));
   p+=dot(p,p.yzx+33.33);
   return fract((p.x+p.y)*p.z);
 }
 float cloud(vec2 pos){
   vec2 i=floor(pos),p=fract(pos);
   p=p*p*(3.-2.*p);
   return mix(mix(noiseAt(i),noiseAt(i+vec2(1.,0.)),p.x),
              mix(noiseAt(i+vec2(0.,1.)),noiseAt(i+vec2(1.)),p.x),p.y);
 }
 float lampRow(vec2 pos,vec2 period,float width){
   vec2 d=mod(pos+period*.5,period)-period*.5;
   return exp(-width*dot(d,d));
 }
`
const effect = `
 vec3 nDir=normalize(worldFacing);
 vec2 surface=squarePoint.xz;
 float altitude=squarePoint.y;
 float upness=abs(nDir.y);
 float panel=1.-smoothstep(.28,.84,upness);
 vec2 local=upness>.55?surface:vec2(abs(nDir.x)>.67?surface.y:surface.x,altitude);
 float grit=cloud(local*92.);
 float mottle=cloud(local*1.34);
 float grain=cloud(local*vec2(3.,132.));
 float illumination=1.;
 vec3 bounceTint=vec3(1.);
 float center=abs(surface.y);
 if(indoorBlend>.002) {
   float base=altitude;
   bool balcony=surface.x>10.8&&surface.x<71.&&center<19.;
   if(balcony&&base>5.14)base-=5.15;
   float pools=lampRow(surface,vec2(3.21,2.77),1.04);
   float topGlow=lampRow(surface+vec2(.1,.75),vec2(4.21,4.79),.36);
   float wallPool=lampRow(vec2(local.x,base)-vec2(.36,2.61),vec2(2.65,4.38),1.43);
   illumination=mix(.495,.695,smoothstep(0.,1.57,base))+.118*mottle;
   illumination+=.321*mix(pools,wallPool,panel)+.115*topGlow;
   // Wall wash near the high clerestories. The two high-traffic corridors
   // have shorter, differently spaced soffit runs than the centre court.
   float strips=abs(fract(local.x/2.131)-.5);
   float cone=exp(-strips*strips*(7.+12.*smoothstep(1.,4.,base)));
   illumination+=panel*cone*.213*exp(-pow(abs(base-3.246),2.)*.81);
   if(surface.x< -9.7 && surface.x> -29.4 && abs(surface.y-109.8)<7.8){
      illumination*=.912;
      bounceTint*=vec3(1.026,1.,.923);
   }
   illumination*=mix(.53,1.,smoothstep(.044,.388,base));
   if(nDir.y<-.74){
    vec2 grid=local*.82;
    vec2 seams=abs(fract(grid)-.5);
    vec2 joint=smoothstep(vec2(.497)-fwidth(grid)*.41,vec2(.501)+fwidth(grid)*.64,seams);
    illumination*=.95+.245*topGlow-.153*max(joint.x,joint.y);
   }
   if (balcony){
    float cove=1.-smoothstep(.0,1.43,abs(center-4.49));
    illumination+=cove*.391*smoothstep(3.7,4.55,base);
   }
   bounceTint*=mix(vec3(.918,.956,1.056),vec3(1.189,1.04,.842),.42+pools*.33+wallPool*.22);
   if(surface.x< -79.&&abs(surface.y+50.5)<7.62)bounceTint=vec3(.961,.989,1.058);
 }
 outgoingLight*=mix(vec3(1.),bounceTint*illumination,indoorBlend);
 outgoingLight*=.917+.072*grit+.045*grain+.056*mottle;
 #ifdef GALLERY_EDGES
   vec3 edgeDistance=boxExtent-abs(fromCenter);
   float d=min(min(edgeDistance.x,edgeDistance.y),edgeDistance.z);
   float f=max(.0015,fwidth(d));
   float rim=1.-smoothstep(.001,.0045+f*.27,d);
   float occlusion=1.-smoothstep(.004,.062,d);
   outgoingLight*=1.-.10*occlusion;
   outgoingLight+=vec3(.047,.044,.041)*rim*smoothstep(.2,.84,abs(nDir.y)+abs(nDir.x)*.7);
 #endif
 #ifdef GALLERY_METAL
   // Long reflected highlights in the circular brushed aluminium posts.
   if(altitude>0. && length(diffuseColor.rgb-vec3(diffuseColor.r))<.094){
    vec3 eye=normalize(cameraPosition-squarePoint);
    vec3 mirror=reflect(-eye,nDir);
    float strip=pow(abs(cos(3.14*mirror.x+1.1*mirror.z)),9.);
    float band=pow(max(.0,1.-abs(mirror.y-.31)*2.8),2.2);
    outgoingLight*=.82+.14*grain;
    outgoingLight+=vec3(.83,.88,.95)*(.021+.104*strip+.213*strip*band);
   }
 #endif
`

export function finishMaterials(blend, glazing, art, specialised = []) {
  const done = new WeakSet(specialised)
  function coat(m) {
    const mat = m.material
    if (!mat) return
    if (m.isInstancedMesh && mat.isShaderMaterial && mat.transparent) {
      m.material = glazing.material
      return
    }
    if (done.has(mat)) return
    if (mat.map?.image === art.canvas) {
      done.add(mat)
      glazing.bind(mat.map)
      mat.alphaToCoverage = true
      mat.map.anisotropy = 8
      mat.customProgramCacheKey = () => 'tigard-letters'
      mat.onBeforeCompile = (s) => {
        s.fragmentShader = s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
         float face=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
         float white=smoothstep(.62,.96,min(outgoingLight.r,min(outgoingLight.g,outgoingLight.b)));
         outgoingLight*=1.+.33*smoothstep(.46,.92,face)+.887*white;
         #include <opaque_fragment>
        `,
        )
      }
      return
    }
    if (!m.isInstancedMesh || mat.transparent || mat.map || mat.emissiveMap) return
    if (mat.isMeshBasicMaterial) {
      done.add(mat)
      mat.customProgramCacheKey = () => 'tigard-diffusers'
      mat.onBeforeCompile = (s) => {
        s.fragmentShader = s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
       float diode=smoothstep(.57,.85,dot(outgoingLight,vec3(.3,.55,.15)));
       outgoingLight*=1.+diode*1.36;
       #include <opaque_fragment>
     `,
        )
      }
      return
    }
    if (!mat.isMeshLambertMaterial && !mat.isMeshPhongMaterial) return
    done.add(mat)
    const sculpted = mat.isMeshPhongMaterial
    mat.customProgramCacheKey = () => (sculpted ? 'tigard-sculpted' : 'tigard-cases')
    mat.onBeforeCompile = (s) => {
      s.uniforms.indoorBlend = blend
      s.vertexShader =
        `
     varying vec3 squarePoint;
     varying vec3 worldFacing;
     varying vec3 fromCenter, boxExtent;
    ` +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          `
      #include <begin_vertex>
      mat4 transform=modelMatrix*instanceMatrix;
      vec3 scale=vec3(length(transform[0].xyz),length(transform[1].xyz),length(transform[2].xyz));
      squarePoint=(transform*vec4(transformed,1.)).xyz;
      worldFacing=normalize(mat3(transform)*(normal/max(scale*scale,vec3(.00001))));
      fromCenter=position*scale;
      boxExtent=.5*scale+abs(normal);
    `,
        )
      s.fragmentShader =
        (sculpted ? '#define GALLERY_METAL\n' : '#define GALLERY_EDGES\n') +
        fragment +
        s.fragmentShader.replace('#include <opaque_fragment>', effect + '\n#include <opaque_fragment>')
    }
  }
  return (group) => group.children.forEach(coat)
}
