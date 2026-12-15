// Use metre-scale mesh coordinates before the per-shop transform. Grain
// remains stable on the bevels and at different distances from the table.
import * as T from 'three'

const timber = new Set(['Maple', 'Lacquer', 'Butternut', 'Alder', 'Walnut'])

export function timberFinish(material) {
  if (!timber.has(material.name)) return
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 board;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
    #include <begin_vertex>
    board=position;
   `,
      )
    shader.fragmentShader =
      `
    varying vec3 board;
    float grainHash(vec2 q){
      vec3 s=fract(vec3(q.xyx)*vec3(.1031,.1030,.0973));
      s+=dot(s,s.yzx+33.33);
      return fract((s.x+s.y)*s.z);
    }
    float figure(vec2 p){
      vec2 c=floor(p),f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(grainHash(c),grainHash(c+vec2(1.,0.)),f.x),mix(grainHash(c+vec2(0.,1.)),grainHash(c+1.),f.x),f.y);
    }
    float fibres(vec2 p){
       vec2 cell=vec2(p.x*7.4,p.y*.46);
       float block=floor(cell.x);
       float offset=grainHash(vec2(block,12.6))-.5;
       float u=cell.x+offset*3.14+.14*figure(cell)+.032*figure(cell*vec2(5.,4.))+.007*figure(cell*vec2(24.,10.));
       float a=figure(vec2(u*8.,p.y*1.15));
       float b=figure(vec2(u*43.,p.y*4.4));
       float v=abs(fract(cell.x)-.5);
       // Low-pass thin lines to prevent flicker in the distance.
       float bw=max(.002,fwidth(cell.x));
       float hair=(b-.49)*(1.-smoothstep(.014,.056,bw));
       float seam=1.-smoothstep(0.,bw+.004,.5-v);
       return .115*offset+.139*(a-.5)+.166*hair-.15*seam*(.006/(.006+bw));
    }
   ` +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec3 n=abs(normalize(cross(dFdx(board),dFdy(board))));
      float grain=mix(fibres(vec2(board.x+board.z,board.y)),fibres(board.xz),n.y);
      diffuseColor.rgb*=vec3(1.039,1.026,1.01)+vec3(.92,1.08,1.27)*grain;
   `,
      )
  }
  material.customProgramCacheKey = () => 'tigard-timber-1'
}

// Geometry below the displayed item blocks some diffuse fill even at
// subpixel distances where the screen-space depth pass loses contact.
export function contactMaterial() {
  const material = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec2 footprint;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      footprint=(uv-.5)*2.;
   `,
      )
    shader.fragmentShader =
      'varying vec2 footprint;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
       vec2 q=abs(footprint);
       float r=length(max(q-.39,0.))/.61;
       diffuseColor.a=(1.-smoothstep(.18,1.,r))*.38;
       #include <opaque_fragment>
   `,
      )
  }
  return material
}

// Simulate browning from the oven with subtler highlights than the
// display handles. Object-space noise stays on each loaf as the camera moves.
export function crustMaterial() {
  const material = new T.MeshPhongMaterial({ specular: 0x412617, shininess: 14 })
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 oven;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
     #include <begin_vertex>
     oven=position;
     float seed=fract(dot(instanceMatrix[3].xyz,vec3(2.891,5.27,14.336)));
     transformed.xz*=(.981+seed*.05+.023*sin(23.*position.z+seed*6.)*sin(17.*position.x+3.));
     transformed.y+=(position.y+.5)*(.14*seed-.067);
   `,
      )
    shader.fragmentShader =
      `
     varying vec3 oven;
     float pores(vec2 p){
        vec3 s=fract(p.xyx*vec3(.1031,.1030,.0973));
        s+=dot(s,s.yzx+33.33);
        return fract((s.x+s.y)*s.z);
     }
   ` +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
     vec2 p=oven.xz+oven.y*vec2(.34,.21);
     float pore=(pores(floor(p*119.))-.5)*(1.-smoothstep(.009,.025,length(fwidth(p))));
     float mark=sin(oven.x*28.+oven.z*16.)*sin(oven.y*14.+oven.x*12.);
     float glaze=.48+smoothstep(-.38,.52,oven.y+mark*.038);
     float crust=smoothstep(.19,.52,oven.y+mark*.04+pore*.07);
     outgoingLight=(outgoingLight+.46*diffuseColor.rgb)*(glaze+.08*mark+pore*.18)*mix(vec3(1.,1.06,1.14),vec3(.76,.58,.62),crust)
        +vec3(.05,.026,.009)*glaze;
     #include <opaque_fragment>
   `,
      )
  }
  return material
}
