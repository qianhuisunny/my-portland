import * as T from 'three'

// Two shared, original meshes for the cars in front of the display windows.
// The envelope and axles match the existing parked-car footprint. Forward = +X.
const paints = [0x8e3529, 0xa49782, 0xe3dfd6, 0x2a3949, 0x525b5a, 0xc8c6bb, 0x304c5f, 0x355451]
const sides = [-1, 1]
const tire = 0x1c1b1c,
  trim = 0x22262a,
  alloy = 0xb6bdbe,
  windowTint = 0x273338
const paint = 0xffffff
const finish = new T.MeshPhongMaterial({
  side: T.DoubleSide,
  vertexColors: true,
  specular: 0x33312e,
  shininess: 46,
})
finish.customProgramCacheKey = () => 'mississippi-coachwork'
finish.onBeforeCompile = (shader) => {
  shader.vertexShader =
    'attribute float coating; varying float sheen;\n' +
    shader.vertexShader.replace(
      '#include <color_vertex>',
      `
      #include <color_vertex>
      // Keep the rubber, lenses and glass independent of the paint colour.
      if(coating!=1.) vColor.rgb=color;
      sheen=coating;
    `,
    )
  shader.fragmentShader =
    'varying float sheen;\n' +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      vec3 beam=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      vec3 reflected=mix(vec3(.039,.029,.025),vec3(.145,.196,.226),smoothstep(-.39,.04,beam.y));
      reflected=mix(reflected,vec3(.842,.693,.512),smoothstep(.05,.27,beam.y));
      reflected=mix(reflected,vec3(.29,.48,.758),smoothstep(.27,.86,beam.y));
      float grazing=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),4.);
      float amount=sheen>1.5 ? .2+.46*grazing : sheen*(.052+.188*grazing);
      outgoingLight=mix(outgoingLight,reflected,amount);
      #include <opaque_fragment>
    `,
    )
}

function coachwork(wagon) {
  const position = [],
    color = [],
    coating = [],
    indices = []
  const rgb = new T.Color()
  function vertex(tint, p) {
    rgb.setHex(tint)
    position.push(...p)
    color.push(rgb.r, rgb.g, rgb.b)
    coating.push(tint === paint ? 1 : tint === windowTint ? 2 : 0)
    return coating.length - 1
  }
  // Share vertices along each folded panel only, keeping hard seams at the trim.
  function strip(c, edges) {
    for (let i = 0; i < edges.length; i++) {
      const [a, b] = edges[i],
        j = vertex(c, a)
      vertex(c, b)
      if (i) indices.push(j - 2, j, j - 1, j - 1, j, j + 1)
    }
  }
  const face = (c, a, b, d, e) =>
    strip(c, [
      [a, b],
      [e, d],
    ])
  function slab(c, x, y, z, w, h, d) {
    const edge = (k) => sides.map((s) => [x + (k * w) / 2, y + (s * h) / 2, z - d / 2])
    const cycle = [
      ...sides.map(edge),
      ...[1, -1].map((k) => edge(k).map(([u, v]) => [u, v, z + d / 2])),
      edge(-1),
    ]
    for (let i = 1; i < cycle.length; i++) strip(c, cycle.slice(i - 1, i + 1))
    for (const j of [0, 1]) face(c, ...cycle.slice(0, 4).map((e) => e[j]))
  }
  const wheelX = 1.329,
    axle = 0.335
  const stations = [
    [-2.144, 0.339],
    [-2.113, 0.244],
    [-2.014, 0.207],
    [-1.81, 0.181],
  ]
  for (const k of sides) {
    const x = k * wheelX
    stations.push([x - 0.397, 0.175])
    for (let j = 0; j <= 12; j++) {
      const a = (j / 12) * Math.PI
      stations.push([x - 0.391 * Math.cos(a), axle + 0.39 * Math.sin(a)])
    }
    stations.push([x + 0.397, 0.175])
  }
  stations.push([1.823, 0.18], [2.028, 0.205], [2.118, 0.237], [2.144, 0.345])
  const width = (x) => 0.893 - 0.154 * Math.pow(Math.max(0, (Math.abs(x) - 1.708) / 0.436), 2)
  const belt = (x) =>
    (wagon ? 1.032 : 0.991) -
    0.018 * x -
    0.157 * Math.pow(Math.max(0, (x - 1.025) / 1.12), 2) -
    0.048 * Math.max(0, -x - 1.84)
  const bottom = (x, y) => Math.min(0.78, y + 0.068)
  // Sheet metal turns under the rocker and runs around an actual wheel opening.
  for (const k of sides) {
    const row = (x, y) => {
      const r = width(x),
        h = belt(x)
      return [
        [x, y, k * (r - 0.051)],
        [x, bottom(x, y), k * r],
        [x, h - 0.139, k * (r + 0.012)],
        [x, h - 0.055, k * (r - 0.019)],
        [x, h, k * (r - 0.073)],
      ]
    }
    for (let i = 0; i < 4; i++)
      strip(
        i === 0 ? trim : paint,
        stations.map(([x, y]) => row(x, y).slice(i, i + 2)),
      )
    // Side sills, door handles and panel gaps.
    slab(trim, 0, 0.234, k * 0.882, 1.839, 0.09, 0.045)
    slab(0x777f80, 0, 0.248, k * 0.909, 1.836, 0.012, 0.01)
    for (const x of [-0.917, -0.133, 0.935]) {
      const u = x + (x > 0 ? 0.066 : -0.042)
      face(
        0x3e3a39,
        [x - 0.007, 0.271, k * 0.898],
        [x + 0.007, 0.271, k * 0.898],
        [u + 0.007, belt(x) - 0.13, k * 0.907],
        [u - 0.007, belt(x) - 0.13, k * 0.907],
      )
    }
    for (const x of [-0.71, 0.069]) {
      slab(trim, x, 0.805, k * 0.91, 0.193, 0.043, 0.017)
      slab(0xb8b2a9, x, 0.818, k * 0.924, 0.169, 0.026, 0.023)
    }
  }
  slab(0x191c1f, 0, 0.343, 0, 3.981, 0.296, 1.368)
  for (const k of sides) {
    const h = belt(k * 2.144)
    const rim = stations.map(([x]) => [x, belt(x), k * (width(x) - 0.073)])
    strip(
      paint,
      rim.map(([x, y, z]) => [
        [x, y, z],
        [x, y + 0.035, 0],
      ]),
    )
    // Recessed grille, bumper, lights, and a deliberately unnumbered plate.
    for (const [lo, hi, c, delta] of [
      [0.21, 0.417, trim, 0.248],
      [0.417, 0.611, paint, 0.079],
      [0.611, h, paint, 0],
    ]) {
      strip(
        c,
        [-1, -0.77, 0.77, 1].map((t) => [
          [k * (2.144 - delta), lo, t * width(2.144)],
          [k * 2.144, hi, t * width(2.144)],
        ]),
      )
    }
    if (k > 0) {
      slab(trim, 2.146, 0.595, 0, 0.012, 0.293, 0.887)
      for (let i = 0; i < 5; i++) slab(0x63666c, 2.155, 0.486 + i * 0.049, 0, 0.017, 0.014, 0.841)
    } else {
      slab(trim, -2.15, 0.725, 0, 0.018, 0.064, 1.39)
      slab(alloy, -2.154, 0.783, 0, 0.023, 0.018, 0.988)
    }
    slab(0xd8d4c7, k * 2.164, 0.555, 0, 0.028, 0.151, 0.32)
    slab(0x4b6459, k * 2.179, 0.538, 0, 0.003, 0.023, 0.23)
    for (const s of sides) {
      const c = k > 0 ? 0xe6e4cb : 0xa3221b
      const front = (x, y, z) => [x * k, y, z * s]
      face(
        c,
        front(2.15, h - 0.164, 0.427),
        front(2.15, h - 0.067, 0.462),
        front(2.15, h - 0.029, 0.734),
        front(2.15, h - 0.182, 0.727),
      )
      face(
        c,
        front(2.15, h - 0.182, 0.727),
        front(2.15, h - 0.029, 0.734),
        front(1.872, belt(k * 1.872) - 0.051, 0.863),
        front(1.929, h - 0.104, 0.884),
      )
      slab(k > 0 ? 0xfaf4d5 : 0xf47b41, k * 2.157, h - 0.114, s * 0.594, 0.017, 0.021, 0.258)
    }
  }

  const rear = wagon ? -1.919 : -1.749,
    rearTop = wagon ? -1.641 : -0.989,
    apex = wagon ? 1.671 : 1.465
  const base = wagon ? 1.03 : 0.999
  // Continuous windscreen and roof. Each row is a transverse section.
  const sections = [
    [rear, base + 0.038, 0.807],
    [rearTop - 0.092, apex - 0.043, 0.741],
    [rearTop, apex, 0.721],
    [-0.401, apex + 0.035, 0.731],
    [0.369, apex, 0.718],
    [0.526, apex - 0.046, 0.735],
    [1.18, base - 0.01, 0.806],
  ]
  for (let i = 0; i < sections.length - 1; i++) {
    const [p, q] = sections.slice(i, i + 2)
    strip(
      i === 0 || i === 5 ? windowTint : paint,
      [-1, -0.896, -0.51, 0, 0.51, 0.896, 1].map((t) =>
        [p, q].map(([x, y, z]) => [x, y + 0.044 * (1 - t * t), z * t]),
      ),
    )
  }
  for (const k of sides) {
    const point = (x, y, z) => [x, y, k * z]
    const bl = point(rear, base + 0.033, 0.816),
      tl = point(rearTop, apex, 0.732),
      tr = point(0.492, apex - 0.01, 0.741),
      br = point(1.18, base - 0.013, 0.814)
    face(paint, bl, tl, tr, br)
    const line = (u, v) => {
      const p = new T.Vector3(...bl).lerp(new T.Vector3(...br), u)
      const q = new T.Vector3(...tl).lerp(new T.Vector3(...tr), u)
      p.lerp(q, v)
      return [p.x, p.y, p.z + k * 0.017]
    }
    face(trim, line(0.063, 0), line(0.073, 0.964), line(0.966, 0.964), line(0.977, 0))
    for (const [a, b] of [
      [0.083, 0.217],
      [0.239, 0.555],
      [0.591, 0.954],
    ]) {
      const lifted = (u, v) => {
        const p = line(u, v)
        p[2] += k * 0.007
        return p
      }
      face(windowTint, lifted(a, 0.062), lifted(a, 0.874), lifted(b, 0.874), lifted(b, 0.062))
    }
    slab(trim, 0.88, base + 0.06, k * 0.873, 0.157, 0.065, 0.172)
    slab(paint, 0.86, base + 0.112, k * 0.961, 0.197, 0.118, 0.156)
    slab(0x75858d, 0.756, base + 0.109, k * 0.961, 0.013, 0.091, 0.137)
    if (wagon) slab(trim, -0.563, apex + 0.071, k * 0.613, 1.925, 0.059, 0.055)
    for (const s of sides) {
      const pt = (i, n, r, d) => [
        s * wheelX + r * Math.cos((2 * Math.PI * i) / n),
        axle + r * Math.sin((2 * Math.PI * i) / n),
        k * d,
      ]
      const ring = (c, r, z, r2, z2) =>
        strip(
          c,
          Array.from({ length: 21 }, (_, i) => [pt(i, 20, r, z), pt(i, 20, r2, z2)]),
        )
      ring(tire, 0.321, 0.685, 0.329, 0.878)
      ring(tire, 0.329, 0.878, 0.305, 0.909)
      ring(0x2e2c2b, 0.305, 0.909, 0.218, 0.914)
      ring(alloy, 0.218, 0.914, 0.197, 0.917)
      ring(trim, 0.197, 0.917, 0.001, 0.904)
      ring(0x777d7e, 0.078, 0.923, 0, 0.929)
      for (let j = 0; j < 6; j++) {
        face(
          alloy,
          pt(j - 0.31, 6, 0.051, 0.92),
          pt(j - 0.113, 6, 0.202, 0.921),
          pt(j + 0.09, 6, 0.202, 0.922),
          pt(j + 0.32, 6, 0.051, 0.921),
        )
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(color, 3))
  g.setAttribute('coating', new T.Float32BufferAttribute(coating, 1))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

const templates = []
export function park(parent, rows) {
  for (const body of [0, 1]) {
    const subset = rows.filter(([i]) => Number(i % 3 === 0) === body)
    if (!subset.length) continue
    const geometry = (templates[body] ??= coachwork(body))
    const cars = new T.InstancedMesh(geometry, finish, subset.length)
    cars.name = body ? 'Wagon' : 'Sedan'
    cars.castShadow = cars.receiveShadow = true
    const matrix = new T.Matrix4(),
      paintwork = new T.Color()
    subset.forEach(([index, x, y, z, a], i) => {
      cars.setMatrixAt(i, matrix.makeRotationY(-a).setPosition(x, y, z))
      cars.setColorAt(i, paintwork.setHex(paints[index % paints.length]))
    })
    parent.add(cars)
  }
}
