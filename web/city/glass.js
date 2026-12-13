import * as T from 'three'

// A single outward-facing sheet per bay. Fresnel falloff preserves the
// view through the window at walking height and catches sky at grazing angles.
export function shopGlass() {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
     varying vec3 viewDir, outward;
     void main(){
       mat4 m=modelMatrix*instanceMatrix;
       vec4 p=m*vec4(position,1.);
       viewDir=cameraPosition-p.xyz;
       outward=normalize(mat3(m)*normal);
       gl_Position=projectionMatrix*viewMatrix*p;
     }`,
    fragmentShader: `
     varying vec3 viewDir, outward;
     void main(){
       vec3 v=normalize(viewDir);
       vec3 ray=reflect(-v,outward);
       float f=pow(1.-clamp(dot(v,outward),0.,1.),3.);
       float horizon=smoothstep(-.09,.24,ray.y);
       vec3 reflected=mix(vec3(.084,.14,.16),vec3(.72,.82,.9),horizon);
       reflected+=vec3(.89,.57,.29)*pow(max(dot(ray,normalize(vec3(-.6,.32,.7))),0.),22.);
       gl_FragColor=vec4(reflected,.076+.08*horizon+.41*f);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`,
  })
}
