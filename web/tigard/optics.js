import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

// Retain the real depth buffer for contact shadows. No extra scene draw,
// material override or hidden normal pass. Lighting is composed in linear RGB.
const vertexShader = `
  varying vec2 at;
  void main(){
    at=uv;
    gl_Position=vec4(position.xy,0.,1.);
  }`

const shading = `
  varying vec2 at;
  uniform sampler2D distances;
  uniform vec2 tangent,screen;
  uniform float nearClip,farClip;
  float depth(vec2 p) {
    float raw=texture2D(distances,p).r;
    return nearClip*farClip/(farClip-raw*(farClip-nearClip));
  }
  vec3 reconstruct(vec2 p) {
    return vec3((2.*p-1.)*tangent,-1.)*depth(p);
  }
  void main(){
    vec3 P=reconstruct(at);
    if(-P.z>82.){gl_FragColor=vec4(1.);return;}
    vec2 tx=1./screen;
    vec3 l=P-reconstruct(at-vec2(tx.x,0.));
    vec3 r=reconstruct(at+vec2(tx.x,0.))-P;
    vec3 d=P-reconstruct(at-vec2(0.,tx.y));
    vec3 u=reconstruct(at+vec2(0.,tx.y))-P;
    vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(d.z)<abs(u.z)?d:u));
    float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    vec2 dir=vec2(cos(6.2832*seed),sin(6.2832*seed));
    float occ=0.;
    vec2 extent=vec2(.57)/(tangent*max(.8,-P.z));
    for(int i=0;i<14;i++){
      float j=(float(i)+.53)/14.;
      vec2 offset=dir*(1.33*tx+extent*j*j);
      vec3 V=reconstruct(at+offset)-P;
      float D=length(V);
      float contact=clamp((dot(V,n)-.007)/max(.001,D)-.049,0.,1.);
      occ+=contact*(1.-smoothstep(.16,1.62,D));
      dir=mat2(-.73737,-.67549,.67549,-.73737)*dir;
    }
    gl_FragColor=vec4(vec3(exp(-.228*occ)),1.);
  }`

const finish = `
 varying vec2 at;
 uniform sampler2D image,distances,shadow;
 uniform vec2 screen;
 uniform float interior;
 float brightness(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
 vec3 spill(vec2 p,float level){
   vec3 c=textureLod(image,p,level).rgb;
   return max(vec3(0.),c-.687)*smoothstep(.61,1.15,brightness(c));
 }
 float blurShadow(){
   float origin=texture2D(distances,at).r;
   vec2 texel=1.33/screen;
   float sum=0., weight=0.;
   for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
     vec2 inc=vec2(float(i),float(j));
     vec2 q=at+texel*inc;
     float w=1./(1.+abs(origin-texture2D(distances,q).r)*3200.+.23*dot(inc,inc));
     sum+=w*texture2D(shadow,q).r;
     weight+=w;
   }
   return sum/weight;
 }
 void main(){
  vec3 c=texture2D(image,at).rgb;
  vec3 glare=spill(at,2.)*.128+spill(at,3.)*.19+spill(at,4.)*.187+spill(at,5.)*.17;
  float ao=blurShadow();
  c*=mix(1.,ao,.89);
  c+=glare;
  c=mix(vec3(brightness(c)),c,1.074);
  // A soft shoulder maintains detail on luminous faces and ivory ceilings.
  c=max(vec3(0.),c)*mix(1.02,1.145,interior);
  vec3 high=max(c-vec3(.58),vec3(0.));
  c=min(c,vec3(.58))+high/(1.+high/.422);
  c=mix(c,c*c*(3.-2.*c),vec3(.116));
  vec2 p=at-.5;
  c*=1.-.286*dot(p,p);
  c+=vec3(.002,.0022,.0031);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`

function quad(uniforms, fragmentShader) {
  return new FullScreenQuad(
    new T.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
    }),
  )
}

export function photography(renderer, coarse) {
  const screen = new T.Vector2()
  const tangent = new T.Vector2()
  const hdr = renderer.extensions.has('EXT_color_buffer_float')
  const depthTexture = new T.DepthTexture(1, 1, T.UnsignedIntType)
  const sceneColor = new T.WebGLRenderTarget(1, 1, {
    depthTexture,
    samples: coarse ? 0 : Math.min(4, renderer.capabilities.maxSamples),
    type: hdr ? T.HalfFloatType : T.UnsignedByteType,
    minFilter: T.LinearMipmapLinearFilter,
    generateMipmaps: true,
  })
  const ambient = new T.WebGLRenderTarget(1, 1, { depthBuffer: false })
  const shared = { distances: { value: depthTexture }, screen: { value: screen } }
  const pass = quad(
    { ...shared, tangent: { value: tangent }, nearClip: { value: 0 }, farClip: { value: 0 } },
    shading,
  )
  const composite = quad(
    {
      ...shared,
      interior: { value: 0 },
      image: { value: sceneColor.texture },
      shadow: { value: ambient.texture },
    },
    finish,
  )
  return (scene, camera, clay, indoors) => {
    if (clay || (import.meta.env.DEV && location.search.includes('raw'))) {
      renderer.render(scene, camera)
      return renderer.info.render
    }
    renderer.getDrawingBufferSize(screen)
    sceneColor.setSize(screen.x, screen.y)
    const scale = coarse ? 0.5 : 0.81
    ambient.setSize(Math.round(screen.x * scale), Math.round(screen.y * scale))
    const { elements } = camera.projectionMatrix
    tangent.set(1 / elements[0], 1 / elements[5])
    pass.material.uniforms.nearClip.value = camera.near
    pass.material.uniforms.farClip.value = camera.far
    composite.material.uniforms.interior.value = indoors
    renderer.setRenderTarget(sceneColor)
    renderer.render(scene, camera)
    const { calls, triangles } = renderer.info.render
    renderer.setRenderTarget(ambient)
    pass.render(renderer)
    renderer.setRenderTarget(null)
    composite.render(renderer)
    return { calls: calls + 2, triangles: triangles + 2 }
  }
}
