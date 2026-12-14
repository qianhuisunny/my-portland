import * as T from 'three'
import { pastries } from './menu.js'
import { plan } from './layout.js'

// Trays are indexed from the customer's left. This also controls the
// position of the physical price tag and the inspection camera.
export const caseItems = [pastries[1], pastries[2], pastries[0]]
export const trayX = (i) => 4.47 + 0.56 * i

// Lean in from the aisle side, so the physical price card stays clear
// of the centre of each tray.
export const caseStop = (index) => [trayX(index) + [0.324, 0.09, -0.325][index], plan.caseDepth]

const pi = Math.PI
function crumbsMaterial() {
  const m = new T.MeshPhongMaterial({
    vertexColors: true,
    shininess: 14,
    specular: 0x23170c,
    side: T.DoubleSide,
  })
  // Scale the crumb grain in object space. Draw calls are shared per tray,
  // not one per flake, chip, pepita, or sugar crystal.
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 crumb;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ncrumb=position;')
    s.fragmentShader =
      'varying vec3 crumb;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec3 seed = fract(floor(crumb*1170.) * vec3(.1031,.11369,.13787));
      seed += dot(seed,seed.yzx+19.19);
      float noise = fract((seed.x+seed.y)*seed.z);
      float detail = 1.-smoothstep(.001,.004,length(fwidth(crumb)));
      diffuseColor.rgb *= (.88+.24*(noise-.5)*detail) * (.52+.48*smoothstep(.0,.014,crumb.y));
      `,
      )
  }
  return m
}

function penumbra() {
  const shade = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, color: 0x3c1808 })
  shade.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec2 st;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nst=uv*2.-1.;')
    s.fragmentShader =
      'varying vec2 st;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        'diffuseColor.a*=.55*(1.-smoothstep(.15,1.,length(st)));\n#include <opaque_fragment>',
      )
  }
  return shade
}

function batch(parent, geometry, material, poses) {
  const group = new T.InstancedMesh(geometry, material, poses.length)
  const object = new T.Object3D()
  poses.forEach(([x, y, z, r, w, h = w, d = w], i) => {
    object.position.set(x, y, z)
    object.rotation.y = r
    object.scale.set(w, h, d)
    object.updateMatrix()
    group.setMatrixAt(i, object.matrix)
  })
  parent.add(group)
  return group
}

export function displayBakery(parent, scene) {
  const models = new Map()
  scene.traverse((m) => {
    if (m.isMesh) models.set(m.name, m.geometry)
  })
  const display = new T.Group()
  parent.add(display)
  const shade = [],
    cookies = [
      [-1.66, 0.772, -5.22, 0.47, 0.88],
      [0.46, 0.765, -9.23, 1.2, 0.92],
    ]
  const mat = crumbsMaterial()
  for (const [index, pastry] of caseItems.entries()) {
    const rolls = index === 2
    const poses = []
    const rows = rolls ? 3 : 2,
      cols = rolls ? 2 : 3
    for (let i = 0; i < rows * cols; i++) {
      // A few items have already sold. Leave holes instead of a rigid grid.
      if ((rolls && i === 3) || (index === 0 && i === 0) || (index === 1 && i === 1)) continue
      const x =
        trayX(index) +
        ((i % cols) - (cols - 1) / 2) * (rolls ? 0.235 : 0.151) +
        0.015 * Math.sin(i * 4 + 0.9 * index)
      const z =
        -3.82 + 0.012 * Math.cos(i * 2.6) - (Math.floor(i / cols) - (rows - 1) / 2) * (rolls ? 0.134 : 0.187)
      const spin = rolls ? 0.265 * Math.sin(i * 3.69 + 0.73) + (i === 4 ? pi : 0) : i * 2.4
      const size = 0.933 + 0.067 * Math.sin(i * 4.65 - 0.5 + index)
      poses.push([x, 1.05, z, spin, size])
    }
    if (index === 1) poses.push(...cookies)
    if (index === 0) poses.push([1.889, 1.065, -7.07, 0.31, 0.86])
    for (const [x, y, z, spin, s] of poses)
      shade.push([x + 0.002, y + 0.001, z, spin, s * (rolls ? 0.211 : 0.181), 1, s * (rolls ? 0.131 : 0.165)])
    const geometry = models.get(pastry.id)
    if (!geometry?.attributes.color) throw Error('Missing pastry ' + pastry.id)
    batch(display, geometry, mat, poses)
  }
  batch(display, new T.PlaneGeometry(1, 1).rotateX(-pi / 2), penumbra(), shade)
  return { display, models }
}

// Compress the removed side onto a scalloped, ragged cross-section rather
// than clipping the mesh open. The display's original mesh is never changed.
export function bite(geometry, id) {
  const { position, color } = geometry.attributes
  const crumb = new T.Color(id === 'pumpkin-muffin' ? 0xe3a444 : 0xffcf83)
  const center = new T.Color(0x391807)
  const roll = id === 'chocolate-croissant'
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i)
    const wave = Math.sin(y * 1072 + z * 798)
    const lip = 0.001 * wave + 0.007 * Math.sin(z * 109 + y * 19) + 0.001 * Math.cos(y * 570 - z * 45)
    if (x < lip) continue
    position.setX(i, lip + 0.0017 * Math.cos(x * 681))
    if (x < lip + 0.002) continue
    const chocolate = roll && Math.hypot(z + 0.01, (y - 0.027) * 1.3) < 0.011
    const c = chocolate ? center : crumb
    const k = 0.59 + 0.16 * wave + 0.155 * Math.sin(z * 1156 + y * 822 + x * 722)
    color.setXYZ(i, c.r * k, c.g * k, c.b * k)
  }
  position.needsUpdate = color.needsUpdate = true
  geometry.computeVertexNormals()
}

export function servePastry(parent, models, item) {
  const plate = new T.Group(),
    food = new T.Group()
  parent.add(plate, food)
  const geometry = models.get(item.id).clone()
  food.add(new T.Mesh(geometry, crumbsMaterial()))
  const china = new T.MeshPhongMaterial({ color: 0xfff3db, shininess: 56, side: T.DoubleSide })
  const profile = [
    [0, 0],
    [0.067, 0],
    [0.071, 0.004],
    [0.097, 0.009],
    [0.113, 0.016],
    [0.113, 0.019],
    [0.11, 0.02],
    [0.103, 0.018],
    [0.076, 0.009],
    [0, 0.009],
  ]
  plate.add(
    new T.Mesh(
      new T.LatheGeometry(
        profile.map((p) => new T.Vector2(...p)),
        64,
      ),
      china,
    ),
  )
  const trim = new T.Mesh(
    new T.TorusGeometry(0.106, 0.0013, 6, 56),
    new T.MeshPhongMaterial({ color: 0x265643 }),
  )
  trim.rotation.x = -pi / 2
  trim.position.y = 0.0187
  plate.add(trim)
  const shadow = new T.Mesh(new T.PlaneGeometry(0.297, 0.29).rotateX(-pi / 2), penumbra())
  shadow.position.y = 0.001
  plate.add(shadow)
  const under = new T.Mesh(new T.PlaneGeometry(0.186, 0.141).rotateX(-pi / 2), penumbra())
  under.position.y = 0.0106
  plate.add(under)
  const specks = Array.from({ length: 22 }, (_, i) => {
    const r = 0.045 + Math.sin(i * 5.51) * 0.025
    const a = i * 2.62
    return [Math.cos(a) * r, 0.0105, Math.sin(a) * r, a, 0.0012 + (i % 4) * 0.00056, 0.0013, 0.0025]
  })
  const crumbs = batch(
    plate,
    new T.IcosahedronGeometry(1),
    new T.MeshPhongMaterial({ color: 0xbd7331 }),
    specks,
  )
  return {
    plate,
    food,
    take() {
      bite(geometry, item.id)
    },
    update(atMouth, bites, parked) {
      food.visible = plate.visible && bites > 0
      crumbs.visible = bites < 2
      under.visible = bites > 0
      under.scale.x = bites < 2 ? 0.58 : 1
      under.position.x = bites < 2 ? -0.03 : 0
      under.material.opacity = 1 - atMouth
      shadow.visible = parked
    },
  }
}
