import { local as cafeLocal } from '../shops/beaverton/lionheart/layout.js'
import { rise } from '../city/grade.js'
import * as T from 'three'
import layout from '../../world/watson/facades.json'

const tau = Math.PI * 2
const up = new T.Vector3(0, 1, 0)
function texture(paint) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  paint(canvas.getContext('2d'))
  return new T.CanvasTexture(canvas)
}
function batch(parent, geo, material, items, shadows = true) {
  const mesh = new T.InstancedMesh(geo, material, items.length)
  items.forEach(([matrix, color], i) => {
    mesh.setMatrixAt(i, matrix)
    mesh.setColorAt(i, color)
  })
  mesh.castShadow = mesh.receiveShadow = shadows
  parent.add(mesh)
}
function beam(items, a, b, radius, color) {
  const d = b.clone().sub(a)
  const matrix = new T.Matrix4().compose(
    a.clone().lerp(b, 0.5),
    new T.Quaternion().setFromUnitVectors(up, d.clone().normalize()),
    new T.Vector3(radius, d.length(), radius),
  )
  items.push([matrix, new T.Color(color)])
}

export function autumn(group, random, terrain) {
  const branches = [],
    leaves = [],
    fall = []
  const leafTex = texture((ctx) => {
    for (let i = 0; i < 50; i++) {
      const a = tau * random(),
        r = 49 * Math.sqrt(random())
      ctx.save()
      ctx.translate(64 + r * Math.cos(a), 64 + r * Math.sin(a))
      ctx.rotate(a)
      ctx.fillStyle = 'hsl(0,0%,' + (69 + 31 * random()) + '%)'
      ctx.beginPath()
      ctx.moveTo(-15, 0)
      ctx.lineTo(-6, -6)
      ctx.lineTo(0, -4)
      ctx.lineTo(10, -8)
      ctx.lineTo(7, -2)
      ctx.lineTo(15, 3)
      ctx.lineTo(4, 5)
      ctx.lineTo(-5, 7)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }
  })
  const hues = [0.092, 0.047, 0.112, 0.075, 0.028, 0.105]
  layout.trees.forEach(([x, z, h], i) => {
    const hue = hues[i % hues.length]
    const base = new T.Vector3(x, rise(x, z) + 0.12, z)
    const fork = new T.Vector3(x + 0.14, rise(x, z) + h * 0.47, z - 0.07)
    beam(branches, base, fork, h * 0.023, 0x50392d)
    for (let j = 0; j < 13; j++) {
      const a = j * 2.4 + i,
        b = (j + 0.5) / 13
      const origin = base.clone().lerp(fork, 0.63 + b * 0.37)
      const reach = (1 - b * 0.62) * h * (0.16 + 0.14 * random())
      const end = new T.Vector3(
        fork.x + Math.cos(a) * reach,
        rise(x, z) + h * (0.54 + b * 0.39),
        fork.z + Math.sin(a) * reach,
      )
      const knee = origin.clone().lerp(end, 0.49)
      knee.y += 0.29
      beam(branches, origin, knee, h * 0.012, 0x54382a)
      beam(branches, knee, end, h * 0.006, 0x614537)
      for (let k = 0; k < 38; k++) {
        const dir = new T.Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize()
        const pt = end.clone().addScaledVector(dir, h * 0.133 * Math.cbrt(random()))
        const size = h * (0.085 + random() * 0.112)
        const q = new T.Quaternion().setFromEuler(new T.Euler(random() * tau, random() * tau, random() * tau))
        const color = new T.Color().setHSL(
          hue + 0.036 * (random() - 0.5),
          0.86,
          0.24 + 0.32 * b + random() * 0.18,
          T.SRGBColorSpace,
        )
        // Prune overhang at the Watson glazing after drawing the random
        // values so this local edit doesn't move any other tree.
        const [u, d] = cafeLocal(pt.x, pt.z)
        const radius = size * 0.71
        if (u + radius > -3.34 && u < 0 && d > 1.6 && d < 10.63 && pt.y - radius < 3.16) continue
        leaves.push([new T.Matrix4().compose(pt, q, new T.Vector3(size, size, 1)), color])
      }
    }
    for (let j = 0; j < 164; j++) {
      const a = tau * random(),
        r = 1 + random() ** 2 * h * 0.95,
        X = x + r * Math.cos(a),
        Z = z + r * Math.sin(a)
      const size = 0.065 + random() * 0.111
      const y = rise(X, Z) + terrain.height(X, Z) + 0.012
      const color = new T.Color().setHSL(hue + random() * 0.04, 0.77, 0.28 + 0.27 * random(), T.SRGBColorSpace)
      fall.push([
        new T.Matrix4()
          .makeRotationFromEuler(new T.Euler(-Math.PI / 2, 0, a))
          .scale(new T.Vector3(size, 0.72 * size, 1))
          .setPosition(X, y, Z),
        color,
      ])
    }
  })
  batch(group, new T.CylinderGeometry(0.52, 1, 1, 7), new T.MeshStandardMaterial({ roughness: 0.93 }), branches)
  batch(
    group,
    new T.PlaneGeometry(),
    new T.MeshLambertMaterial({ map: leafTex, alphaTest: 0.41, side: T.DoubleSide }),
    leaves,
  )
  batch(group, new T.CircleGeometry(0.5, 5), new T.MeshLambertMaterial({ side: T.DoubleSide }), fall, false)
}

export function lighting(group) {
  const lamps = [],
    wires = []
  const tex = texture((ctx) => {
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [position, alpha] of [
      [0, 1],
      [0.09, 0.68],
      [0.24, 0.28],
      [0.55, 0.067],
      [1, 0],
    ])
      gradient.addColorStop(position, 'rgba(255,183,86,' + alpha + ')')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 128, 128)
  })
  const glow = new T.SpriteMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  function bulb(point, radius) {
    lamps.push([
      new T.Matrix4().makeScale(radius, radius * 1.29, radius).setPosition(point),
      new T.Color(0xffedb0),
    ])
    const sprite = new T.Sprite(glow)
    sprite.position.copy(point)
    sprite.scale.setScalar(radius * 8)
    group.add(sprite)
  }
  for (const [x, z] of layout.lamps) bulb(new T.Vector3(x, rise(x, z) + 5.58, z), 0.234)
  // Low catenaries along the pedestrian block, clear of the traffic lanes.
  for (let j = 0; j < 4; j++) {
    let prev
    for (let i = 0; i <= 18; i++) {
      const t = i / 18,
        x = 75 + j * 10 + t * 5,
        z = -46 + (x - 64) * 0.149 + 14 * (j % 2 ? 0.5 - t : t - 0.5)
      const pt = new T.Vector3(x, rise(x, z) + 5.04 - 2.95 * t * (1 - t), z)
      if (prev) beam(wires, prev, pt, 0.018, 0x29251f)
      if (i === 0 || i === 18) beam(wires, new T.Vector3(x, rise(x, z), z), pt, 0.05, 0x34453d)
      if (i % 2 === 1) bulb(pt.clone().add(new T.Vector3(0, -0.064, 0)), 0.081)
      prev = pt
    }
  }
  batch(group, new T.SphereGeometry(1, 10, 8), new T.MeshBasicMaterial(), lamps, false)
  batch(group, new T.CylinderGeometry(1, 1, 1, 5), new T.MeshLambertMaterial(), wires, false)
}
