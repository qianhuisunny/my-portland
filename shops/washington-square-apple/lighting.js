// The fixed lightmap contains indirect diffuse light. Approximate the
// ceiling's broad direct contribution and soft moving highlights without
// adding fifteen shadowless lights to the rest of the concourse.
export function lightStrips(material, plan) {
  const floor = material.name === 'Paving'
  if (!floor && material.name !== 'Satin') return
  const prior = material.onBeforeCompile
  const { start, spacing, count, length } = plan.ceiling
  material.onBeforeCompile = (shader, renderer) => {
    prior.call(material, shader, renderer)
    // Store assets use rigid transforms and metre-scale GLTF coordinates.
    shader.vertexShader =
      'varying vec3 localSurface, localEye;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      localSurface=position;
      localEye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix);
    `,
      )
    shader.fragmentShader =
      'varying vec3 localSurface, localEye;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      float contact = smoothstep(.12,.98,lightMapTexel.a);
      ${
        floor
          ? `
       vec3 incident=localSurface-localEye;
       vec2 hit=localSurface.xz+incident.xz*((${(plan.height - 0.048).toFixed(3)}-localSurface.y)/max(.08,-incident.y));
       float row=(-hit.y-${start})/${spacing};
       float border=max(abs(hit.x)-${length / 2},max(-row,row-${(count - 1).toFixed(1)}));
       float falloff=1.-smoothstep(.0,.72,border);
       float delta=abs(fract(row+.5)-.5);
       float lobe=exp(-16.*delta*delta)*falloff;
       vec3 direct=vec3(.494,.414,.316)*diffuseColor.rgb;
       outgoingLight+=contact*(direct+vec3(.082,.078,.071)*lobe);
      `
          : `
       float edge=smoothstep(1.38,3.78,localSurface.y);
       outgoingLight+=vec3(.296,.287,.269)*diffuseColor.rgb*(.69+.46*edge)*contact;
      `
      }
      #include <opaque_fragment>
    `,
      )
  }
  material.customProgramCacheKey = () => (floor ? 'apple-stone-v1' : 'apple-satin-v1')
}
