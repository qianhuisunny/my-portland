import * as T from 'three'

// The effect runs only after both mirrors have finished. Use the main camera
// depth to recover view-space distances in metres. This limits the penumbra
// around a bench foot or a windowsill independently of distance to the lens.
const fragmentShader = `
uniform sampler2D colorTex, zTex;
uniform vec2 stepPx, lens, clipRange;
varying vec2 st;
vec3 pointAt(vec2 pos){
  float z=texture2D(zTex,pos).r;
  float d=clipRange.x*clipRange.y/(clipRange.y-z*(clipRange.y-clipRange.x));
  return vec3((pos-.5)*lens*d,-d);
}
vec3 tangentAt(vec2 axis,vec3 P){
  vec3 a=pointAt(st+axis)-P,b=P-pointAt(st-axis);
  return abs(a.z)<abs(b.z) ? a : b;
}
float occlusion(vec3 P){
  vec3 n=normalize(cross(tangentAt(vec2(stepPx.x,0.),P),tangentAt(vec2(0.,stepPx.y),P)));
  float visible=1.-smoothstep(11.,34.,-P.z);
  float pixel=max(.0005,-P.z*lens.y*stepPx.y);
  float bias=min(.032,max(.004,pixel*.61));
  float sum=0.;
  vec2 dir=vec2(.949,.315);
  mat2 spin=mat2(-.737369,.67549,-.67549,-.737369);
  for(int i=0;i<12;i++){
    float t=(float(i)+.8)/12.;
    vec2 tap=st+dir*stepPx*(1.02+min(52.,.612/pixel)*t*t);
    vec3 diff=pointAt(tap)-P;
    float dist=length(diff)+.0001;
    float cosTheta=max(0.,(dot(n,diff)-bias)/dist-.103);
    sum+=cosTheta*(1.-smoothstep(.04,.701,dist));
    dir=spin*dir;
  }
  return min(.692,sum*.201)*visible;
}
void main(){
  vec3 P=pointAt(st);
  vec3 color=texture2D(colorTex,st).rgb;
  float ao=-P.z<34. ? occlusion(P) : 0.;
  color*=1.-ao*vec3(.948,.887,.807);
  vec3 gleam=vec3(0.);
  for(int i=0;i<4;i++) {
    vec2 dir=i<2 ? vec2(1.,1.) : vec2(-1.,1.);
    vec3 sampleCol=texture2D(colorTex,st+dir*stepPx*(mod(float(i),2.)-.5)*6.).rgb;
    gleam+=max(vec3(0.),sampleCol-.682);
  }
  color+=gleam*.067;
  color*=.947+.126*smoothstep(vec3(.037),vec3(.414),color);
  vec2 d=st-.5;
  color*=1.-.192*dot(d,d);
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
}
`
export function contactPass(renderer, camera, lowPower) {
  const direct = (scene) => renderer.render(scene, camera)
  if (lowPower || renderer.capabilities.maxSamples < 2) return { draw: direct, dispose() {} }
  const depth = new T.DepthTexture(1, 1, T.UnsignedIntType)
  const target = new T.WebGLRenderTarget(1, 1, {
    depthTexture: depth,
    samples: 2,
    colorSpace: T.SRGBColorSpace,
    stencilBuffer: false,
  })
  const uniforms = {
    colorTex: { value: target.texture },
    zTex: { value: depth },
    stepPx: { value: new T.Vector2() },
    lens: { value: new T.Vector2() },
    clipRange: { value: new T.Vector2(camera.near, camera.far) },
  }
  const composite = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms,
    vertexShader: 'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader,
  })
  const screen = new T.Scene(),
    quad = new T.Mesh(new T.PlaneGeometry(2, 2), composite)
  const ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
  quad.frustumCulled = false
  screen.add(quad)
  function draw(scene, enabled) {
    const { width: w, height: h } = renderer.domElement
    if (!enabled || w * h > 3700000) return direct(scene)
    target.setSize(w, h)
    uniforms.stepPx.value.set(1 / w, 1 / h)
    const m = camera.projectionMatrix.elements
    uniforms.lens.value.set(2 / m[0], 2 / m[5])
    renderer.setRenderTarget(target)
    direct(scene)
    renderer.setRenderTarget(null)
    renderer.render(screen, ortho)
  }
  return {
    draw,
    dispose() {
      quad.geometry.dispose()
      composite.dispose()
      target.dispose()
    },
  }
}
