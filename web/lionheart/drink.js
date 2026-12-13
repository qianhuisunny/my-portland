import * as T from 'three'
import { add, canvas } from './assets.js'
import { plan } from './layout.js'

export function makeCup(parent, index) {
  const drink = plan.drinks[index]
  const cup = new T.Group()
  parent.add(cup)
  const china = new T.MeshPhongMaterial({
    color: 0xfff9e9,
    side: T.DoubleSide,
    shininess: 65,
    specular: 0x777777,
  })
  const lathe = (pts) =>
    add(
      cup,
      new T.LatheGeometry(
        pts.map(([r, h]) => new T.Vector2(r, h)),
        48,
      ),
      china,
      0,
      0,
      0,
    )
  lathe([
    [0, 0],
    [0.034, 0],
    [0.034, 0.005],
    [0.044, 0.009],
    [0.054, 0.021],
    [0.061, 0.047],
    [0.065, 0.086],
    [0.064, 0.09],
    [0.061, 0.091],
    [0.059, 0.089],
    [0.056, 0.046],
    [0.05, 0.026],
    [0.041, 0.017],
    [0.027, 0.013],
    [0, 0.013],
  ])
  const handle = add(cup, new T.TorusGeometry(0.026, 0.006, 10, 32), china, 0.066, 0.052, 0)
  handle.scale.y = 1.09
  const trim = new T.MeshPhongMaterial({ color: 0x325c56 })
  add(cup, new T.TorusGeometry(0.064, 0.0017, 6, 48), trim, 0, 0.079, 0).rotation.x = Math.PI / 2
  const decal = canvas(256, 256, (g) => {
    const crema = g.createRadialGradient(128, 124, 10, 128, 128, 132)
    crema.addColorStop(0, drink.color)
    crema.addColorStop(0.79, drink.color)
    crema.addColorStop(0.96, index === 2 ? '#a66835' : '#f0bc7b')
    crema.addColorStop(1, '#744328')
    g.fillStyle = crema
    g.fillRect(0, 0, 256, 256)
    if (index === 2) return
    g.fillStyle = '#fff2d6'
    g.translate(128, 130)
    if (index === 1) {
      g.beginPath()
      g.arc(0, 0, 106, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = '#bd7133'
    }
    for (let i = 0; i < 6; i++)
      for (const sign of [-1, 1]) {
        g.beginPath()
        g.ellipse(sign * (44 - i * 5), 39 - i * 20, 47 - i * 4, 8.4, sign * (-0.28 - i * 0.046), 0, 2 * Math.PI)
        g.fill()
      }
    g.beginPath()
    g.moveTo(0, 88)
    g.quadraticCurveTo(-13, 9, -1, -76)
    g.quadraticCurveTo(6, -19, 0, 88)
    g.fill()
  })
  const liquid = add(cup, new T.CircleGeometry(0.059, 48), new T.MeshBasicMaterial({ map: decal }), 0, 0.084, 0)
  liquid.rotation.x = -Math.PI / 2
  const puffs = Array.from({ length: 4 }, () =>
    add(
      cup,
      new T.SphereGeometry(0.009, 6, 5),
      new T.MeshBasicMaterial({ transparent: true, color: 0xfff9ef, depthWrite: false }),
      0,
      0,
      0,
    ),
  )
  const shade = canvas(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 12, 64, 64, 64)
    r.addColorStop(0, '#271708cc')
    r.addColorStop(0.32, '#37251366')
    r.addColorStop(1, '#301d0f00')
    g.fillStyle = r
    g.fillRect(0, 0, 128, 128)
  })
  const contact = add(
    cup,
    new T.PlaneGeometry(0.229, 0.213),
    new T.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false }),
    0.008,
    0.002,
    0,
  )
  contact.rotation.x = -Math.PI / 2
  cup.scale.setScalar(drink.size)
  return {
    cup,
    update(time, fraction, parked) {
      contact.visible = parked
      liquid.visible = fraction > 0
      liquid.position.y = 0.017 + 0.066 * fraction
      liquid.scale.setScalar(0.755 + 0.245 * Math.sqrt(fraction))
      puffs.forEach((p, i) => {
        const t = (time * 0.51 + i * 0.25) % 1
        p.visible = fraction > 0
        p.position.set(Math.sin(10 * t + i) * 0.018, 0.094 + t * 0.134, Math.cos(i) * 0.015)
        p.scale.set(0.5 + t * 1.4, 1.4 + t * 1.9, 0.5 + t * 1.4)
        p.material.opacity = Math.sin(t * Math.PI) * 0.063
      })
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
