import * as T from 'three'
import { loadPart } from '../../model.js'
import { street } from '../../../choban/street.js'
import { start, open, toDoor } from './layout.js'
import { plan, fresh, conversation, choose } from './order.js'
import { counter } from './counter.js'
import { signs } from './signs.js'
import exterior from '../../../../assets/shops/beaverton/coffee-cup-choban/exterior.glb?url'
import interior from '../../../../assets/shops/beaverton/coffee-cup-choban/interior.glb?url'
import daylight from '../../../../assets/shops/beaverton/coffee-cup-choban/lightmaps/daylight.png?url'

const { sin, cos, hypot, atan2 } = Math
const point = (p) => [p.x, p.z]
const set = (p, [x, z]) => p.set(x, p.y, z)
const ease = (t) => T.MathUtils.smoothstep(t, 0, 1)
function step(p, path, amount) {
  const [x, z] = path[0],
    dx = x - p.x,
    dz = z - p.z,
    d = hypot(dx, dz)
  if (d <= amount) set(p, path.shift())
  else {
    p.x += (dx * amount) / d
    p.z += (dz * amount) / d
  }
  return atan2(dx, dz)
}
export async function visit(canvas, render) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const camera = new T.PerspectiveCamera(57, 1, 0.026, 235)
  const scene = new T.Scene()
  scene.background = new T.Color(0xc1d8e3)
  scene.fog = new T.FogExp2(0xe2d7c3, 0.009)
  const sun = new T.DirectionalLight(0xffdbac, 2.15)
  sun.position.set(-17, 21, 12)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -14, right: 14, bottom: -13, top: 13, near: 2, far: 58 })
  sun.shadow.normalBias = 0.012
  sun.shadow.bias = -0.0002
  scene.add(sun, new T.HemisphereLight(0xfff8f2, 0xd5c3bb, 1.84))
  const site = street(scene)
  const [house, room] = await Promise.all([loadPart(exterior), loadPart(interior, daylight)])
  house.traverse((o) => {
    if (o.isMesh && !o.material.transparent) o.castShadow = o.receiveShadow = true
  })
  room.traverse((o) => {
    if (o.material?.lightMap) o.material.lightMapIntensity = Math.PI * 0.62
  })
  scene.add(house, room)
  signs(house)
  const { barista, pose, serve } = counter(scene)
  const p = camera.position,
    host = barista.position
  p.y = 1.62
  set(p, start)
  set(host, plan.host)
  let yaw = atan2(p.x + 3, p.z),
    pitch = 0.036,
    order = { stage: 'explore' },
    elapsed = 0,
    time = 0
  let path = [],
    escort = [],
    returning = [],
    drag,
    close = false
  const keys = new Set()
  const free = (x, z) => open(x, z) && !site.blocked(x, z) && hypot(x - host.x, z - host.z) > 0.56
  const show = () => render(order, action, close, returning.length > 0)
  function change(next) {
    order = next
    elapsed = 0
    keys.clear()
    show()
  }
  function leave() {
    path = []
    if (escort.length || host.x > -7.55 || host.z > 0) {
      returning = host.x > -7.55 ? [[-7.46, 0.53], plan.host] : [plan.host]
    }
    escort = []
    change({ stage: 'explore' })
  }
  function action(id) {
    if (id === 'cancel') {
      if (order.stage === 'explore') return
      return leave()
    }
    if (order.stage === 'explore') {
      if (returning.length) return
      path = toDoor(point(p), free)
      if (!path) return change({ stage: 'explore', blocked: true })
      return change({ stage: 'approach' })
    }
    const next = choose(order, id)
    if (order === next) return
    if (next.stage === 'walk') {
      escort = [[-7.58, 0.09], [-7.51, 0.4], [-7.3, 0.59], [-7.04, 0.63], plan.windowHost]
      path = [plan.pickup]
      try {
        localStorage.setItem(
          'beaverton.coffee-cup-choban',
          JSON.stringify({
            pastry: order.pastry,
            bagel: order.bagel,
            cream: order.cream,
            tomato: order.tomato,
          }),
        )
      } catch {}
    }
    if (next.stage === 'leave') return leave()
    change(next)
  }
  function resize() {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(innerWidth, innerHeight, false)
  }
  resize()
  addEventListener('resize', resize)
  addEventListener('keydown', (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.repeat) return
    if (e.key === 'Escape') return action('cancel')
    if (order.stage === 'explore' && e.code !== 'KeyE') return keys.add(e.code)
    const index = e.code === 'KeyE' ? 0 : Number(e.key) - 1
    if (!(index >= 0)) return
    if (order.stage === 'explore') action('meet')
    else {
      const option = conversation(order)?.options[index]
      if (option) action(option[0])
    }
  })
  addEventListener('keyup', (e) => keys.delete(e.code))
  addEventListener('blur', () => keys.clear())
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    drag = [e.clientX, e.clientY]
  }
  canvas.onpointermove = (e) => {
    if (order.stage === 'explore' && drag) {
      yaw -= e.movementX * 0.0034
      pitch -= e.movementY * 0.0034
    }
  }
  canvas.onpointerup = (e) => {
    if (drag && hypot(e.clientX - drag[0], e.clientY - drag[1]) < 5 && order.stage === 'explore') {
      const ray = new T.Raycaster()
      ray.setFromCamera({ x: (e.clientX / innerWidth) * 2 - 1, y: 1 - (e.clientY / innerHeight) * 2 }, camera)
      if (ray.intersectObject(barista).length) action('meet')
    }
    drag = null
  }
  canvas.onwheel = (e) => {
    if (order.stage === 'explore') {
      yaw -= e.deltaX * 0.0021
      pitch -= e.deltaY * 0.0021
    }
  }
  function face(x, y, z, speed) {
    const diff = atan2(p.x - x, p.z - z) - yaw
    yaw += atan2(sin(diff), cos(diff)) * speed
    pitch += (atan2(y - p.y, hypot(p.x - x, p.z - z)) - pitch) * speed
  }
  let previous = performance.now()
  function frame(now) {
    const dt = Math.min(0.08, Math.max(0, (now - previous) / 1000))
    previous = now
    elapsed += dt
    time += dt
    const { stage } = order
    const f = 1 - Math.exp(-dt * 4.6)
    let turn = atan2(p.x - host.x, p.z - host.z),
      moving = false
    if (returning.length) {
      const [x, z] = returning[0]
      const approaching = (x - host.x) * (p.x - host.x) + (z - host.z) * (p.z - host.z) > 0
      if (!approaching || hypot(host.x - p.x, host.z - p.z) > 0.6) {
        turn = step(host, returning, dt * 1.48)
        moving = true
      }
      if (!returning.length) show()
    }
    if (stage === 'explore') {
      const k = (c) => Number(keys.has(c))
      yaw += (k('ArrowLeft') - k('ArrowRight')) * dt * 1.62
      pitch += (k('ArrowUp') - k('ArrowDown')) * dt * 1.04
      const dx = k('KeyD') - k('KeyA'),
        dz = k('KeyS') - k('KeyW')
      const speed = (dt * 1.84) / Math.max(1, hypot(dx, dz))
      const x = p.x + (cos(yaw) * dx + sin(yaw) * dz) * speed,
        z = p.z + (cos(yaw) * dz - sin(yaw) * dx) * speed
      if (free(x, p.z)) p.x = x
      if (free(p.x, z)) p.z = z
      const nearby = hypot(host.x - p.x, host.z - p.z) < 2.6
      if (nearby !== close || (order.blocked && (dx || dz))) {
        close = nearby
        order = { stage: 'explore' }
        show()
      }
    } else if (stage === 'approach') {
      if (path.length) step(p, path, dt * 1.66)
      face(host.x, 1.52, host.z, f)
      if (!path.length) change(fresh())
    } else if (stage === 'walk') {
      if (escort.length) {
        turn = step(host, escort, dt * 1.48)
        moving = true
      }
      if (path.length && elapsed > 1.89) step(p, path, dt * 1.42)
      face(host.x + 0.32, 1.51, host.z, f * 0.7)
      if (!path.length && !escort.length) change({ ...order, stage: 'serve' })
    } else if (['serve', 'ready', 'taste'].includes(stage)) {
      face(0, 1, 0.32, f * 0.7)
      if (stage === 'serve' && elapsed > 1.38) change({ ...order, stage: 'ready' })
      if (stage === 'taste' && elapsed > 1.3)
        change({ ...order, stage: 'ready', tasted: [...order.tasted, order.bite] })
    } else face(host.x, 1.52, host.z, f)
    const delta = turn - barista.rotation.y
    barista.rotation.y += atan2(sin(delta), cos(delta)) * Math.min(1, dt * 7)
    pose(time, moving, stage === 'serve' ? sin(Math.PI * ease(elapsed / 1.38)) : 0)
    serve(
      order,
      stage === 'serve' ? elapsed / 1.18 : ['ready', 'taste'].includes(stage) ? 1 : 0,
      stage === 'taste' ? order.bite : null,
      elapsed / 1.3,
    )
    pitch = T.MathUtils.clamp(pitch, -1.32, 1.18)
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    renderer.render(scene, camera)
  }
  show()
  renderer.setAnimationLoop(frame)
}
