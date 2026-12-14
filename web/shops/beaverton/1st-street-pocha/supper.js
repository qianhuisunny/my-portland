import * as T from 'three'

// Recipe dimensions in millimetres. Bake each fixed dish, removable bite and
// utensil into its own vertex-coloured mesh so a full meal costs 3–4 draws.
const { sin, cos, PI } = Math
const bread = 0xffeac0, honey = 0xc86c21, red = 0xb42c12, green = 0x619344
const ink = 0x302b36, steel = 0xc0bcc0, white = 0xfff3d6, chili = 0xe4421a
const box = new T.BoxGeometry()
const ball = new T.IcosahedronGeometry(1, 1)
const crumb = new T.IcosahedronGeometry(1, 0)
const circle = new T.CylinderGeometry(1, 1, 1, 36)
const hoop = new T.TorusGeometry(1, 0.029, 6, 42)
const vector = (...args) => new T.Vector3(...args)

function batch() {
  const points = [], normals = [], colors = []
  const point = vector(), normal = vector(), tint = new T.Color()
  const matrix = new T.Matrix4(), axes = new T.Matrix3()
  const rotation = new T.Quaternion(), euler = new T.Euler()
  function add(shape, color, x, y, z, w, h, d, angle = 0, pitch = 0, roll = 0) {
    rotation.setFromEuler(euler.set(pitch, angle, roll, 'YXZ'))
    matrix.compose(point.set(x, y, z), rotation, normal.set(w, h, d))
    axes.getNormalMatrix(matrix)
    tint.set(color)
    const a = shape.attributes
    for (let i = 0; i < (shape.index?.count ?? a.position.count); i++) {
      const k = shape.index ? shape.index.getX(i) : i
      point.fromBufferAttribute(a.position, k).applyMatrix4(matrix)
      normal.fromBufferAttribute(a.normal, k).applyNormalMatrix(axes)
      const shade = 0.87 + 0.13 * normal.y
      points.push(point.x, point.y, point.z)
      normals.push(normal.x, normal.y, normal.z)
      colors.push(shade * tint.r, shade * tint.g, shade * tint.b)
    }
  }
  function mesh(parent, material) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    const obj = new T.Mesh(g, material)
    parent.add(obj)
    return obj
  }
  return { add, mesh }
}

function wing(add, x, y, z, spicy, a) {
  const glaze = spicy ? red : honey
  function chunk(shape, color, u, h, v, w, height, depth, spin = 0) {
    add(shape, color, x + u * cos(a) + v * sin(a), y + h, z - u * sin(a) + v * cos(a), w, height, depth, a + spin)
  }
  chunk(ball, 0xdeb47a, 30, 0, 0, 19, 7, 7)
  chunk(ball, bread, 45, 1, 0, 7, 8, 10)
  chunk(ball, glaze, -9, 0, 0, 36, 24, 26)
  chunk(ball, glaze, 17, 0, 0, 19, 15, 14)
  for (let j = 0; j < 27; j++) {
    const t = j * 2.4, r = Math.sqrt(j / 27)
    const h = 22 * Math.sqrt(1 - r * r)
    const c = j % 4 ? glaze : spicy ? chili : 0xffb248
    chunk(crumb, c, -8 + 32 * r * cos(t), h, 23 * r * sin(t), 7, 5, 7, t)
    if (j % 3 === 1) chunk(crumb, bread, -8 + 32 * r * cos(t), h + 5, 23 * r * sin(t), 3.1, 1.4, 1.4, t)
  }
  chunk(box, green, -7, 27, -4, 14, 3.5, 5, a + 0.6)
}

function wings(add) {
  // Oval enamel basket with a folded red-check paper liner.
  add(circle, 0x8a2322, 0, 24, 0, 172, 48, 102)
  add(hoop, chili, 0, 49, 0, 174, 104, 114, 0, PI / 2)
  add(circle, bread, 0, 49, 0, 166, 4, 98)
  for (let j = 0; j < 28; j++) {
    const a = j * PI / 14
    const x = 163 * sin(a), z = 96 * cos(a), rise = 12 + 8 * sin(5 * a)
    const turn = Math.atan2(96 * sin(a), 163 * cos(a))
    add(box, white, x, 50 + rise, z, 41, rise * 2 + 4, 2, turn, 0.45)
    add(box, 0xd45643, x + 2 * sin(turn), 50 + rise, z + 2 * cos(turn), 8, rise * 2 + 3, 1, turn, 0.45)
    add(box, 0xff8772, x + 4 * sin(turn), 54 + rise, z + 4 * cos(turn), 39, 4, 1, turn, 0.45)
  }
  for (const s of [-1, 1]) {
    wing(add, s * 105, 74, -25, s > 0, -0.62 * s)
    wing(add, s * 45, 76, -54, s > 0, 0.41 * s)
    wing(add, s * 108, 76, 34, s > 0, 0.65 * s)
  }
}

function riceCake(add, x, y, z, a) {
  add(circle, 0xffb570, x, y, z, 12, 54, 12, a, 0, PI / 2)
  for (const s of [-1, 1]) add(ball, 0xffbf85, x + s * 27 * cos(a), y, z - s * 27 * sin(a), 6, 12, 12)
  add(ball, 0xffdab2, x, y + 10, z, 23, 3, 5, a)
  add(box, green, x, y + 13, z, 13, 3, 5, a + 1.2)
}

function riceCakes(add) {
  add(circle, ink, 0, 28, 0, 134, 56, 120)
  add(hoop, 0x745441, 0, 56, 0, 134, 120, 134, 0, PI / 2)
  add(circle, 0xe06335, 0, 55, 0, 128, 4, 114)
  for (const s of [-1, 1]) add(box, ink, 149 * s, 48, 0, 43, 14, 44)
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) * PI * 2 / 9
    riceCake(add, 91 * cos(t), 58, 81 * sin(t), -t + PI / 2 + 0.34 * cos(6 * t))
    add(ball, 0xb0381e, 58 * cos(t), 58, 53 * sin(t), 16, 7, 13)
    add(ball, 0xf59768, 58 * cos(t), 62, 53 * sin(t), 13, 4, 10)
    add(box, green, 108 * cos(t), 59, 91 * sin(t), 17, 4, 5, t)
  }
  for (let j = 0; j < 10; j++) add(box, bread, 23 * sin(j), 60 + j, 25 * cos(j), 56, 5, 6, j * 2.4)
}

function dish(parent, material, chicken) {
  const tray = new T.Group()
  tray.visible = false
  parent.add(tray)
  const base = batch()
  if (chicken) wings(base.add)
  else riceCakes(base.add)
  // Pickled radish and a dipping sauce sit beside the player's portion.
  for (const s of [-1, 1]) {
    const x = s * 237
    base.add(circle, white, x, 21, 18, 49, 42, 49)
    base.add(circle, s < 0 ? 0xffdc79 : 0x8d2617, x, 42, 18, 43, 2, 43)
    for (let i = 0; i < 6; i++) {
      const t = i * 1.047
      if (s < 0) base.add(box, white, x + 25 * cos(t), 46, 18 + 25 * sin(t), 20, 18, 22, t)
      else base.add(crumb, bread, x + 14 * cos(t), 44, 18 + 14 * sin(t), 3, 1.3, 1.6, t)
    }
  }
  base.mesh(tray, material)
  const bites = [-1, 1].map((s) => {
    const food = batch()
    if (chicken) wing(food.add, 0, 0, 0, s > 0, s * 0.31)
    else riceCake(food.add, 0, 0, 0, -0.59)
    const obj = food.mesh(tray, material)
    obj.position.set(s * (chicken ? 43 : 22), chicken ? 92 : 81, chicken ? 23 : s * -15)
    return { obj, rest: obj.position.clone() }
  })
  const tool = batch()
  if (chicken) {
    for (const s of [-1, 1]) tool.add(box, 0xebbb74, s * 21, 0, 112, 6, 6, 232, s * 0.046)
  } else {
    tool.add(box, steel, 0, 0, 113, 13, 5, 165)
    tool.add(box, steel, 0, 0, 30, 26, 4, 14)
    for (let i = -1; i <= 1; i++) tool.add(box, steel, i * 10, 0, 11, 4, 4, 36)
  }
  const utensil = tool.mesh(tray, material)
  utensil.visible = false
  return { tray, bites, utensil }
}

export function supper(group) {
  const place = new T.Group()
  place.name = 'Pocha supper'
  place.position.set(-1.61, 0.751, -3.991)
  place.scale.setScalar(0.001)
  group.add(place)
  const mat = new T.MeshPhongMaterial({ vertexColors: true, shininess: 28, specular: 0x39322d })
  const dishes = { wings: dish(place, mat, true), 'rice-cakes': dish(place, mat, false) }
  const mouth = vector(8, 339, 392)
  let last = 0, held = 0
  return {
    update(time, id, bites = 0, tasting = 0) {
      const meal = dishes[id]
      dishes.wings.tray.visible = meal === dishes.wings
      dishes['rice-cakes'].tray.visible = meal === dishes['rice-cakes']
      if (!meal || !last) held = bites
      const returning = tasting > 0 && tasting < last
      last = meal ? tasting : 0
      if (!meal) return
      const { utensil } = meal
      utensil.visible = tasting > 0 && held < 2
      for (const [i, { obj, rest }] of meal.bites.entries()) {
        obj.visible = i >= bites && !(returning && i === held)
        const t = i === held ? tasting : 0
        obj.position.lerpVectors(rest, mouth, t)
        obj.position.y += 72 * sin(PI * t)
        obj.position.x += (26 + 4 * sin(time * 7)) * sin(PI * t)
        obj.rotation.set(0.23 * t, -0.2 * t, 0.19 * sin(PI * t))
        if (i === held) {
          utensil.position.copy(obj.position)
          utensil.rotation.set(-0.46 + 0.64 * t, 0.59 + 0.25 * t, 0.05)
        }
      }
    },
  }
}
