import * as T from 'three'

const vec = (...xyz) => new T.Vector3(...xyz)
const up = vec(0, 1, 0)
const ball = new T.IcosahedronGeometry(1, 1),
  cube = new T.BoxGeometry().toNonIndexed()
const identity = new T.Quaternion()

export function part(material) {
  const positions = [],
    normals = [],
    colors = []
  const p = vec(),
    n = vec(),
    matrix = new T.Matrix4(),
    normalMatrix = new T.Matrix3()
  function put(geo, color, center, scale, q = identity) {
    const c = new T.Color(color)
    const a = geo.attributes.position,
      b = geo.attributes.normal
    matrix.compose(center, q, scale)
    normalMatrix.getNormalMatrix(matrix)
    for (let i = 0; i < a.count; i++) {
      p.fromBufferAttribute(a, i).applyMatrix4(matrix)
      n.fromBufferAttribute(b, i).applyNormalMatrix(normalMatrix)
      positions.push(p.x, p.y, p.z)
      normals.push(n.x, n.y, n.z)
      const value = 0.9 + 0.1 * n.y
      colors.push(value * c.r, value * c.g, value * c.b)
    }
  }
  function oval(c, x, y, z, rx, ry, rz, q, shape = ball) {
    put(shape, c, vec(x, y, z), vec(rx, ry, rz), q)
  }
  function box(c, x, y, z, w, h, d, q) {
    put(cube, c, vec(x, y, z), vec(w, h, d), q)
  }
  function link(c, a, b, width, thick = width) {
    const delta = b.clone().sub(a)
    const half = delta.length() / 2
    put(
      ball,
      c,
      a.clone().lerp(b, 0.5),
      vec(width, half + width * 0.6, thick),
      new T.Quaternion().setFromUnitVectors(up, delta.normalize()),
    )
  }
  function build(parent, x = 0, y = 0, z = 0) {
    const g = new T.BufferGeometry()
    for (const [name, array] of [
      ['position', positions],
      ['normal', normals],
      ['color', colors],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(array, 3))
    const obj = new T.Mesh(g, material)
    obj.position.set(x, y, z)
    parent.add(obj)
    return obj
  }
  return { oval, box, link, put, build }
}
