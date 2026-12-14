import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { add, canvas } from './assets.js'
import { finishCoffee } from './surface.js'
import { dollars } from './menu.js'

const pi = Math.PI
const profile = (points) =>
  new T.LatheGeometry(
    points.map(([x, y]) => new T.Vector2(x, y)),
    64,
  )
const gloss = (color) =>
  new T.MeshPhongMaterial({ color, specular: 0x66605a, side: T.DoubleSide, shininess: 67 })
function ring(cup, material, radius, z, width) {
  add(cup, new T.TorusGeometry(radius, width, 8, 64), material, 0, z, 0).rotation.x = -pi / 2
}

function hot(cup, drink, foam) {
  const china = gloss(drink.vessel)
  add(
    cup,
    profile([
      [0, 0],
      [0.034, 0],
      [0.034, 0.005],
      [0.044, 0.009],
      [0.054, 0.021],
      [0.061, 0.047],
      [0.065, 0.086],
      [0.064, 0.09],
      [0.061, 0.091],
    ]),
    china,
    0,
    0,
    0,
  )
  add(
    cup,
    profile([
      [0.061, 0.091],
      [0.059, 0.089],
      [0.056, 0.046],
      [0.05, 0.026],
      [0.041, 0.017],
      [0.027, 0.013],
      [0, 0.013],
    ]),
    gloss(0xfff7ec),
    0,
    0,
    0,
  )
  const ear = new T.CatmullRomCurve3(
    [
      [0.062, 0.071],
      [0.086, 0.075],
      [0.095, 0.059],
      [0.084, 0.036],
      [0.055, 0.027],
    ].map(([x, y]) => new T.Vector3(x, y, 0)),
  )
  add(cup, new T.TubeGeometry(ear, 32, 0.0064, 12), china, 0, 0, 0)
  const trim = gloss(drink.trim)
  ring(cup, trim, 0.064, 0.079, 0.0014)
  ring(cup, trim, 0.0634, 0.075, 0.00046)
  ring(cup, trim, 0.042, 0.0084, 0.00069)
  const liquid = add(
    cup,
    finishCoffee(new T.CircleGeometry(0.059, 64), drink),
    new T.MeshBasicMaterial({ map: foam.clone() }),
    0,
    0.083,
    0,
  )
  liquid.rotation.x = -pi / 2
  // Wisps feather to transparent at either end. Don't draw an opaque
  // particle in white study mode.
  const texture = canvas(64, 128, (g) => {
    for (let row = 0; row < 128; row++) {
      const x = 32 + 9 * Math.sin(row * 0.071),
        w = 4 + (128 - row) * 0.094
      const grad = g.createLinearGradient(x - w, 0, x + w, 0)
      grad.addColorStop(0, '#fff9e800')
      grad.addColorStop(0.5, '#fff9e8')
      grad.addColorStop(1, '#fff9e800')
      g.globalAlpha = Math.sin((row / 128) * pi)
      g.fillStyle = grad
      g.fillRect(0, row, 64, 1)
    }
  })
  const wisps = Array.from({ length: 3 }, () =>
    add(
      cup,
      new T.PlaneGeometry(0.047, 0.104),
      new T.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, side: T.DoubleSide }),
      0,
      0,
      0,
    ),
  )
  return (time, fraction, styled) => {
    liquid.visible = fraction > 0
    liquid.position.y = 0.017 + 0.066 * fraction
    liquid.scale.setScalar(0.755 + 0.245 * Math.sqrt(fraction))
    wisps.forEach((p, i) => {
      const t = (time * 0.44 + i / 3) % 1
      p.visible = styled && fraction > 0
      p.position.set(0.023 * Math.sin(i * 4.26 + 1.4 * t), 0.123 + t * 0.096, 0.008 * Math.cos(i * 3))
      p.rotation.z = 0.14 * Math.cos(time * 2 + 0.97 * i)
      p.material.opacity = 0.31 * Math.sin(t * pi)
    })
  }
}

function iced(cup, drink) {
  const glass = new T.MeshPhongMaterial({
    color: 0xdaf7fd,
    transparent: true,
    opacity: 0.17,
    depthWrite: false,
    specular: 0xffffff,
    shininess: 91,
    side: T.DoubleSide,
  })
  const rim = glass.clone()
  rim.opacity = 0.52
  add(
    cup,
    profile([
      [0, 0],
      [0.034, 0],
      [0.036, 0.003],
      [0.046, 0.155],
      [0.0455, 0.156],
      [0.044, 0.156],
      [0.043, 0.155],
      [0.033, 0.011],
      [0.032, 0.008],
      [0, 0.008],
    ]),
    glass,
    0,
    0,
    0,
  )
  ring(cup, rim, 0.0447, 0.155, 0.0018)
  ring(cup, rim, 0.034, 0.004, 0.002)
  // Milk to espresso gradient, with rippling boundaries around the glass.
  const body = profile(Array.from({ length: 36 }, (_, j) => [0.033 + (0.009 * j) / 35, (j / 35) * 0.134]))
  const { position } = body.attributes
  const colors = []
  for (let i = 0; i < position.count; i++) {
    const k = position.getY(i) / 0.134,
      a = Math.atan2(position.getX(i), position.getZ(i))
    const t = k + 0.12 * Math.sin(4 * a + 4 * k) + 0.07 * Math.cos(a * 9 + 3 * k)
    const c = new T.Color(0xffddb0).lerp(new T.Color(drink.color), T.MathUtils.smoothstep(t, 0.12, 0.71))
    c.lerp(new T.Color(0x763417), T.MathUtils.smoothstep(t, 0.62, 1.06))
    colors.push(...c.toArray())
  }
  body.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const milk = add(
    cup,
    body,
    new T.MeshPhongMaterial({ vertexColors: true, side: T.DoubleSide }),
    0,
    0.009,
    0,
  )
  const top = add(cup, new T.CircleGeometry(0.042, 64), gloss(0xac5b2b), 0, 0.143, 0)
  top.rotation.x = -pi / 2
  if (drink.id === 'iced-caramel-latte') {
    const amber = gloss(0xaa551f)
    for (let i = 0; i < 3; i++) {
      const pts = Array.from({ length: 105 }, (_, j) => {
        const t = j / 104,
          a = t * pi * 2 + i * 0.65
        const h =
          0.135 -
          0.027 * i -
          0.018 * t +
          0.002 * Math.sin(6 * a) -
          0.017 * Math.max(0, Math.sin(4 * a + 1.79 * i)) ** 16
        const r = 0.0337 + h * 0.067
        return new T.Vector3(r * Math.cos(a), h, r * Math.sin(a))
      })
      add(cup, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 104, 0.00143, 6), amber, 0, 0, 0)
    }
  }
  const frost = new T.MeshPhongMaterial({
    color: 0xfff6d9,
    transparent: true,
    opacity: 0.7,
    specular: 0xffffff,
    shininess: 48,
  })
  const cubes = new T.InstancedMesh(new RoundedBoxGeometry(0.022, 0.022, 0.022, 2, 0.0043), frost, 8)
  const drops = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), rim, 95)
  cup.add(cubes, drops)
  const dot = new T.Object3D()
  for (let i = 0; i < 95; i++) {
    const h = 0.022 + 0.118 * (0.5 + 0.5 * Math.sin(11.21 * i))
    const r = 0.036 + h * 0.065,
      a = i * 2.39996,
      w = 0.0007 + 0.00053 * Math.sin(i * 0.9)
    dot.position.set(r * Math.cos(a), h, r * Math.sin(a))
    dot.scale.set(w, w * 1.3, w)
    dot.updateMatrix()
    drops.setMatrixAt(i, dot.matrix)
  }
  dot.scale.setScalar(1)
  for (let i = 0; i < 8; i++) {
    const a = (i * 2 * pi) / 7,
      r = i === 7 ? 0 : 0.028
    dot.position.set(r * Math.cos(a), 0.003 * Math.sin(i * 1.9), r * Math.sin(a))
    dot.rotation.set(0.4 * Math.cos(i), i, 0.31 * Math.sin(i * 9))
    dot.updateMatrix()
    cubes.setMatrixAt(i, dot.matrix)
  }
  return (time, fraction) => {
    milk.visible = top.visible = fraction > 0
    milk.scale.y = Math.max(0.01, fraction)
    milk.scale.x = milk.scale.z = top.scale.x = top.scale.y = 0.801 + 0.199 * fraction
    top.position.y = 0.009 + 0.134 * fraction
    cubes.position.y = Math.max(0.022, top.position.y + 0.002 * Math.sin(time * 1.7))
    cubes.rotation.y = 0.073 * Math.sin(time * 0.83)
    cubes.scale.setScalar(0.76 + 0.24 * fraction)
  }
}

export function makeCup(parent, drink, foam) {
  const cup = new T.Group()
  parent.add(cup)
  const fill = drink.iced ? iced(cup, drink) : hot(cup, drink, foam)
  return {
    cup,
    update(time, fraction, styled) {
      fill(time, fraction, styled)
    },
  }
}

// A small in-world table slip is printed from the same cents as the menu.
// It and the saucer stay on the table while the cup is lifted.
export function placeSetting(parent, drink, pastry, receipt) {
  const setting = new T.Group()
  parent.add(setting)
  const ink = canvas(384, 568, (g) => {
    const paper = g.createLinearGradient(0, 0, 0, 568)
    paper.addColorStop(0, '#fff9e9')
    paper.addColorStop(0.49, '#fffbef')
    paper.addColorStop(0.53, '#e4daca')
    paper.addColorStop(0.55, '#fffbed')
    paper.addColorStop(1, '#fffbef')
    g.fillStyle = paper
    g.fillRect(0, 0, 384, 568)
    g.fillStyle = '#274638'
    g.font = 'bold italic 64px Georgia'
    g.fillText('Lionheart', 192, 63, 340)
    g.font = 'bold 23px monospace'
    g.fillText('4590 SW WATSON AVE', 192, 123)
    g.font = '21px monospace'
    g.fillText('BEAVERTON  ·  OREGON', 192, 159)
    g.strokeStyle = '#514537'
    g.setLineDash([10, 7])
    for (const y of [192, 352]) {
      g.beginPath()
      g.moveTo(20, y)
      g.lineTo(364, y)
      g.stroke()
    }
    g.fillStyle = '#372d26'
    for (const [i, item] of [drink, pastry].filter(Boolean).entries()) {
      g.textAlign = 'left'
      g.font = 'bold 24px monospace'
      g.fillText(item.en, 17, 237 + i * 62, 245)
      g.textAlign = 'right'
      g.fillText(dollars(item.priceCents), 365, 237 + i * 62)
    }
    g.font = 'bold 37px monospace'
    g.textAlign = 'left'
    g.fillText('USD', 18, 403)
    g.textAlign = 'right'
    g.fillText(dollars(receipt.totalCents), 365, 403)
    g.textAlign = 'center'
    g.font = 'italic 39px Georgia'
    g.fillText('Thank you!', 192, 481)
    g.font = 'bold 18px monospace'
    g.fillText('MY PORTLAND   /   IN GAME', 192, 536)
  })
  const geo = new T.PlaneGeometry(0.09, 0.134, 1, 16)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const t = (pos.getY(i) / 0.067 + 1) * 0.5
    pos.setZ(i, 0.0009 + 0.006 * t ** 6 + 0.003 * (1 - t) ** 5)
  }
  geo.rotateX(-pi / 2)
  geo.computeVertexNormals()
  const slip = add(setting, geo, new T.MeshLambertMaterial({ map: ink, side: T.DoubleSide }), 0, 0, 0)
  const saucer = new T.Group()
  setting.add(saucer)
  const height = drink.iced ? 0.004 : 0.006 * drink.size
  if (drink.iced) {
    add(saucer, new T.CylinderGeometry(0.063, 0.063, 0.004, 40), gloss(0xad6d42), 0, 0.002, 0)
  } else {
    add(
      saucer,
      profile([
        [0, 0],
        [0.048, 0],
        [0.074, 0.003],
        [0.09, 0.009],
        [0.094, 0.014],
        [0.092, 0.016],
        [0.08, 0.014],
        [0.066, 0.009],
        [0.04, 0.006],
        [0, 0.006],
      ]),
      gloss(drink.vessel),
      0,
      0,
      0,
    )
    ring(saucer, gloss(drink.trim), 0.085, 0.015, 0.0012)
    saucer.scale.setScalar(drink.size)
  }
  const shade = canvas(96, 96, (g) => {
    const r = g.createRadialGradient(48, 48, 9, 48, 48, 48)
    r.addColorStop(0, '#35240d91')
    r.addColorStop(0.49, '#39200966')
    r.addColorStop(1, '#39200900')
    g.fillStyle = r
    g.fillRect(0, 0, 96, 96)
  })
  const contact = add(
    saucer,
    new T.PlaneGeometry(0.264, 0.233),
    new T.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false }),
    0.005,
    0.001,
    0,
  )
  contact.rotation.x = -pi / 2
  return {
    setting,
    height,
    update(seat, onBar, styled, pose, ready) {
      setting.visible = ready
      if (!ready) return
      contact.visible = styled
      saucer.position.copy(pose.cup)
      saucer.scale.setScalar((drink.iced ? 1 : drink.size) * pose.size)
      slip.visible = !!(seat || onBar)
      if (!slip.visible) return
      const [u, v, angle] = seat?.slip || [3.31, 3.78, -0.3]
      slip.position.set(u, (seat?.cup[2] ?? 0.974) + 0.001, -v)
      slip.rotation.y = angle
    },
  }
}

// An original stylised barista in the same scale and palette as the street crowd.
export function staff(parent) {
  const figure = new T.Group()
  const head = new T.Group()
  parent.add(figure)
  figure.add(head)
  head.position.set(0, 1.616, 0)
  const amber = 0xbc6a2e,
    coat = 0x394f56,
    skin = 0xbb7750,
    hair = 0x312321
  const ball = new T.IcosahedronGeometry(1, 1)
  function oval(group, color, x, y, z, a, b, c) {
    const o = add(group, ball, new T.MeshLambertMaterial({ color, flatShading: true }), x, y, z)
    o.scale.set(a, b, c)
    return o
  }
  oval(figure, coat, 0, 1.181, 0, 0.247, 0.389, 0.162)
  oval(figure, amber, 0, 1.109, 0.057, 0.237, 0.374, 0.141)
  oval(figure, skin, 0, 1.482, 0, 0.083, 0.111, 0.075)
  oval(head, skin, 0, 0, 0, 0.118, 0.15, 0.125)
  oval(head, hair, 0, 0.054, -0.042, 0.139, 0.152, 0.135)
  oval(head, hair, 0.02, 0.175, -0.112, 0.094, 0.099, 0.097)
  oval(head, hair, -0.025, 0.108, 0.064, 0.112, 0.058, 0.056).rotation.z = 0.32
  oval(head, skin, 0, -0.009, 0.122, 0.018, 0.021, 0.017)
  oval(head, 0x783828, 0, -0.061, 0.112, 0.026, 0.005, 0.004)
  const arms = []
  for (const i of [-1, 1]) {
    oval(head, hair, i * 0.046, 0.008, 0.111, 0.009, 0.013, 0.008)
    oval(head, 0xd5a949, i * 0.117, -0.046, 0.012, 0.012, 0.014, 0.009)
    oval(figure, amber, i * 0.124, 1.388, 0.117, 0.021, 0.116, 0.029).rotation.z = i * -0.32
    oval(figure, coat, i * 0.212, 1.295, 0.006, 0.079, 0.189, 0.086).rotation.z = i * 0.188
    const arm = new T.Group()
    figure.add(arm)
    arm.position.set(i * 0.238, 1.156, 0.041)
    oval(arm, skin, 0, 0, 0.119, 0.052, 0.056, 0.161)
    oval(arm, skin, 0, 0, 0.267, 0.056, 0.049, 0.065)
    arms.push(arm)
    oval(figure, coat, i * 0.1, 0.515, 0, 0.091, 0.508, 0.095)
  }
  return (time, progress) => {
    const t = Math.sin(progress * Math.PI)
    figure.position.set(6.55 - t * 2.43, Math.sin(time * 2) * 0.006, -4.76 - t * 0.62)
    figure.rotation.y = -0.32 - 0.93 * t
    head.rotation.x = 0.098 + t * 0.41 + Math.sin(time * 1.2) * 0.056
    arms.forEach((a, i) => {
      a.rotation.set(0.19 + 0.35 * t * Math.sin(time * 8 + i), i ? -0.46 : 0.49, 0)
    })
  }
}
