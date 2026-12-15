import * as T from 'three'

// Reflect the physical signs in their correct positions. We already have a
// lettering atlas, so nearby displays need no second scene or cubemap renders.
// Only light sources and signs participate. It is not a mirror of the room.
const count = 8
const vectors = () => Array.from({ length: count }, () => new T.Vector4())
export function glazing(blend) {
  const planes = vectors(),
    axes = vectors(),
    crops = vectors()
  const uniforms = {
    letters: { value: null },
    planes: { value: planes },
    axes: { value: axes },
    crops: { value: crops },
    inside: blend,
    activeCount: { value: 0 },
  }
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: `
   varying vec3 point, outward;
   varying vec2 pane, span;
   void main(){
     mat4 object=modelMatrix*instanceMatrix;
     vec4 p=object*vec4(position,1.);
     point=p.xyz;
     outward=normalize(object[2].xyz);
     pane=uv;
     span=vec2(length(object[0].xyz),length(object[1].xyz));
     gl_Position=projectionMatrix*viewMatrix*p;
   }`,
    fragmentShader: `
   varying vec3 point, outward;
   varying vec2 pane, span;
   uniform float inside;
   uniform int activeCount;
   uniform sampler2D letters;
   uniform vec4 planes[${count}], axes[${count}], crops[${count}];
   void main(){
    vec3 v=normalize(cameraPosition-point);
    vec3 ray=reflect(-v,outward);
    float f=pow(1.-clamp(dot(v,outward),0.,1.),4.);
    float horizon=smoothstep(-.07,.21,ray.y);
    vec3 sky=mix(vec3(.09,.146,.159),vec3(.66,.79,.91),horizon);
    sky+=vec3(.9,.54,.23)*pow(max(dot(ray,normalize(vec3(-.6,.32,.7))),.0),27.);
    vec2 edge=min(pane,1.-pane)*span;
    float seam=1.-smoothstep(.001,.008,min(edge.x,edge.y));
    vec3 base=mix(sky,mix(vec3(.098,.127,.132),vec3(.292,.351,.364),horizon),inside);
    vec3 highlights=vec3(0.);
    float strength=.052+.025*horizon+.17*f;
    if(inside>.03&&span.y>1.13){
     // Rays intersecting opposite fascia. Project in metres before applying
     // UV bounds; the reversal is supplied by the ray, never by flipping text.
     for(int i=0;i<${count};i++){
       if(i>=activeCount)break;
       vec2 tangent=axes[i].xy;
       vec2 n=vec2(-tangent.y,tangent.x);
       float a=-dot(ray.xz,n);
       if(a<.15)continue;
       vec3 delta=point-planes[i].xyz;
       float dist=dot(delta.xz,n)/a;
       if(dist<.31||dist>23.)continue;
       vec3 hit=delta+ray*dist;
       vec2 xy=vec2(dot(hit.xz,tangent),hit.y)*axes[i].zw+.5;
       if(any(greaterThan(abs(xy-.5),vec2(.5))))continue;
       vec4 mark=textureLod(letters,crops[i].xy+crops[i].zw*xy,1.0);
       float k=mark.a*(1.-smoothstep(12.,23.,dist))*.125;
       highlights+=mark.rgb*k;
       strength+=k;
     }
     float ceiling=point.y>5.15?10.41:(point.x< -62.?6.08:5.66);
     float t=(ceiling-point.y)/max(.05,ray.y);
     vec2 q=point.xz+ray.xz*t;
     vec2 repeat=vec2(2.13,2.83);
     vec2 d=mod(q+.5*repeat,repeat)-.5*repeat;
     float lamp=exp(-dot(d,d)*58.)+.17*exp(-dot(d,d)*4.8);
     lamp*=smoothstep(.09,.47,ray.y);
     float cove=1.-smoothstep(.047,.227,abs(abs(dot(outward.xz,ray.xz)*t)-1.55));
     float glare=lamp*.48+cove*.096*smoothstep(.16,.7,ray.y);
     highlights+=vec3(1.,.932,.792)*glare;
     strength+=glare*.45;
    }
    strength=clamp(strength,.01,.61);
    vec3 color=base+highlights*inside/max(.05,strength);
    gl_FragColor=vec4(mix(color,vec3(.153,.319,.326),seam),mix(strength,.42,seam));
    #include <colorspace_fragment>
   }`,
  })
  function bind(map) {
    uniforms.letters.value = map
  }
  function update(root, pos) {
    const close = []
    root.traverseVisible((obj) => {
      if (!obj.userData.marks) return
      for (const light of obj.userData.marks) {
        const { x, y, z } = light
        const distance = (x - pos.x) ** 2 + (z - pos.z) ** 2
        if (distance < 27 ** 2 && Math.abs(pos.h + 3.5 - y) < 2.55) close.push([distance, light])
      }
    })
    close.sort((a, b) => a[0] - b[0])
    const n = Math.min(count, close.length)
    uniforms.activeCount.value = n
    for (let i = 0; i < n; i++) {
      const { x, y, z, angle, w, h, rect } = close[i][1]
      planes[i].set(x, y, z, 0)
      axes[i].set(Math.cos(angle), Math.sin(angle), 1 / w, 1 / h)
      crops[i].set(rect[0] / 4096, 1 - (rect[1] + rect[3]) / 4096, rect[2] / 4096, rect[3] / 4096)
    }
  }
  return { material, update, bind }
}
