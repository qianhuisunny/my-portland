import * as T from 'three'
import { district, stops, shops, blocks, navigation, lookingAt, follow, cameraFor } from './map.js'
import { surfaces } from './shell.js'
import { pedestrians } from '../city/pedestrians.js'
import { WALK } from '../terrain.js'
import { streetscape } from './district.js'

function paint(map, pos, yaw) {
  const ctx = map.getContext('2d'),
    size = map.width,
    w = size / 2
  ctx.save()
  ctx.fillStyle = '#ece6d6'
  ctx.fillRect(0, 0, size, size)
  ctx.translate(w, w)
  ctx.scale(size / 124, size / 124)
  ctx.translate(-pos.x, -pos.z)
  function line(path, color, width) {
    ctx.beginPath()
    for (const p of path) ctx.lineTo(...p)
    if (width) {
      ctx.lineWidth = width
      ctx.lineJoin = 'round'
      ctx.strokeStyle = color
      ctx.stroke()
    } else {
      ctx.fillStyle = color
      ctx.fill()
    }
  }
  for (const path of district.streets) line(path, '#fffdf6', 8.7)
  for (const b of blocks)
    if (Math.abs(b.x - pos.x) < 114 && Math.abs(b.z - pos.z) < 114)
      line(b.ring, b.retail ? '#a1b4a5' : '#ccccc1')
  line(district.route, '#da703b', 2.31)
  ctx.translate(pos.x, pos.z)
  ctx.rotate(-yaw)
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.arc(0, 0, 6.34, 0, Math.PI * 2)
  ctx.fill()
  line(
    [
      [0, -5.5],
      [4.69, 4],
      [0, 2],
      [-4.69, 4],
    ],
    '#244b41',
  )
  ctx.restore()
}

export function walk(canvas, mini, stick, report, callbacks) {
  const world = new T.Scene(),
    camera = new T.PerspectiveCamera(66, 1, 0.065, 426)
  const coarse = matchMedia('(pointer:coarse)').matches
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.35 : 1.65))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.type = T.PCFShadowMap
  const hemi = new T.HemisphereLight(),
    sun = new T.DirectionalLight()
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(coarse ? 1024 : 2048)
  Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 158 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = 0.024
  sun.shadow.bias = -0.00023
  sun.shadow.radius = 3
  world.add(hemi, sun, sun.target)
  const { open, map, height } = navigation()
  const weather = surfaces(world, map)
  const people = new T.Group()
  world.add(people)
  const animate = pedestrians(
    people,
    district.route,
    height,
    (x, z) => map.height(x, z) === WALK && open(x, z),
  )
  let dirty = true,
    lighting = true,
    white = false,
    paused = false,
    focus = false,
    current,
    stop,
    drag,
    raf
  let yaw = 0,
    pitch = 0,
    stickX = 0,
    stickY = 0,
    remain,
    prevReport = '',
    last = 0
  const pos = camera.position,
    guide = follow(pos, open),
    held = new Set()
  const root = new T.Group()
  world.add(root)
  const update = streetscape(root, () => {
    dirty = lighting = true
  })
  const paper = new T.MeshLambertMaterial({ color: 0xf5f3eb, side: T.DoubleSide })
  // Three's instance colours also multiply override materials.
  paper.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', '')
  }
  function look(on) {
    weather.visible = people.visible = !on
    white = on
    world.overrideMaterial = on ? paper : null
    world.background = new T.Color(on ? 0xdce8ed : 0xf0d3b6)
    world.fog = new T.Fog(world.background, 43, 194)
    hemi.color.setHex(on ? 0xf5faff : 0xd2e1ff)
    hemi.groundColor.setHex(on ? 0xfff8ed : 0xffbe8b)
    hemi.intensity = on ? 1.79 : 1.92
    sun.color.setHex(on ? 0xfff9ed : 0xffce8b)
    sun.intensity = on ? 1.74 : 3.29
    lighting = dirty = true
  }
  function resetStick() {
    stickX = stickY = 0
    stick.firstElementChild.style.transform = ''
  }
  function release() {
    held.clear()
    drag = null
    resetStick()
  }
  function land([x, z, u, v]) {
    if (!open(x, z)) return
    release()
    guide.stop()
    pos.set(x, height(x, z) + 1.65, z)
    yaw = u
    pitch = v
    lighting = dirty = true
    paused = false
  }
  function fromHash() {
    const key = location.hash.slice(1)
    const shop = shops.find(
      (s) => key === 'shop-' + s.id || key === 'shop-' + s.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    )
    const target = shop && cameraFor(shop, open)
    const stop = stops.find((t) => t.key === key)
    land(target || stop?.view || [-4.48, -305.84, -2.39, 0.085])
    callbacks.close()
  }
  function toggle() {
    if (guide.active) guide.stop()
    else if (!guide.start()) return callbacks.menu(true)
    else pitch = 0.017
    dirty = true
  }
  function size() {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(innerWidth, innerHeight, false)
    dirty = true
  }
  const events = new AbortController()
  const on = (el, name, fn) => el.addEventListener(name, fn, { signal: events.signal })
  on(window, 'resize', size)
  on(window, 'hashchange', fromHash)
  on(window, 'blur', release)
  on(window, 'keyup', (e) => held.delete(e.key.toLowerCase()))
  on(window, 'keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey || paused) return
    const k = e.key.toLowerCase()
    if (['w', 's', 'a', 'd', 'shift', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(k)) {
      held.add(k)
      e.preventDefault()
    }
    if (e.repeat) return
    if (k === 'b') look(!white)
    if (k === 'h') {
      focus = !focus
      dirty = true
    }
    if (k === 'e' && current) callbacks.discover(current)
    if (k === 'v') {
      yaw -= Math.PI / 2
      pitch = 0.019
      dirty = true
    }
    if (k === ' ' && e.target === document.body) {
      e.preventDefault()
      toggle()
    }
    if (k === 'escape') callbacks.menu()
  })
  on(canvas, 'pointerdown', (e) => {
    if (paused) return
    canvas.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId }
  })
  on(canvas, 'pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId || paused) return
    yaw -= (e.clientX - drag.x) * 0.0045
    pitch = T.MathUtils.clamp(pitch - (e.clientY - drag.y) * 0.0043, -1.24, 1.23)
    drag.x = e.clientX
    drag.y = e.clientY
    dirty = true
  })
  on(canvas, 'lostpointercapture', () => {
    drag = null
  })
  const steer = (e) => {
    if (!stick.hasPointerCapture(e.pointerId)) return
    const r = stick.getBoundingClientRect()
    const x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2
    const m = Math.max(32, Math.hypot(x, y))
    stickX = x / m
    stickY = y / m
    stick.firstElementChild.style.transform = 'translate(' + stickX * 32 + 'px,' + stickY * 32 + 'px)'
  }
  on(stick, 'pointerdown', (e) => {
    stick.setPointerCapture(e.pointerId)
    steer(e)
  })
  on(stick, 'pointermove', steer)
  on(stick, 'lostpointercapture', resetStick)
  const input = (k) => Number(held.has(k))
  function move(dt) {
    const dx = input('d') - input('a') + stickX
    const dz = input('s') + input('arrowdown') - input('w') - input('arrowup') + stickY
    const turn = input('arrowleft') - input('arrowright')
    if (turn) {
      yaw += dt * 1.72 * turn
      dirty = true
    }
    if (dx || dz) {
      guide.stop()
      const stride = (dt * (held.has('shift') ? 5.8 : 2.68)) / Math.max(1, Math.hypot(dx, dz))
      const steps = Math.max(1, Math.ceil(stride / 0.102))
      const x = ((Math.cos(yaw) * dx + Math.sin(yaw) * dz) * stride) / steps
      const z = ((Math.cos(yaw) * dz - Math.sin(yaw) * dx) * stride) / steps
      for (let i = 0; i < steps; i++) {
        if (open(pos.x + x, pos.z, pos)) pos.x += x
        if (open(pos.x, pos.z + z, pos)) pos.z += z
      }
      dirty = true
    } else if (guide.active) {
      const frame = guide.move(dt * 3.26)
      if (frame) {
        const a = frame.yaw - yaw
        if (!drag) yaw += Math.atan2(Math.sin(a), Math.cos(a)) * (1 - Math.exp(-dt * 5.7))
        remain = Math.ceil(frame.remain)
      }
      dirty = true
    }
    const dy = height(pos.x, pos.z) + 1.65 - pos.y
    if (Math.abs(dy) > 0.002) {
      pos.y += dy * (1 - Math.exp(-dt * 17))
      dirty = true
    }
  }
  function draw(now) {
    raf = requestAnimationFrame(draw)
    const dt = Math.min(0.08, (now - last) / 1000)
    last = now
    if (!paused) {
      move(dt)
      if (!white && animate(pos, dt)) dirty = true
    }
    if (!dirty) return
    const changed = update(pos)
    if (changed || lighting || sun.target.position.distanceTo(pos) > 7) {
      sun.target.position.copy(pos)
      sun.position.set(-42, 49, 63).add(pos)
      renderer.shadowMap.needsUpdate = true
      root.traverse((m) => {
        if (m.isMesh && (m.material.alphaTest || m.material.transparent)) m.visible = !white
      })
      lighting = false
    }
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    renderer.render(world, camera)
    paint(mini, pos, yaw)
    stop = stops.reduce((p, q) => (Math.abs(q.z - pos.z) < Math.abs(p.z - pos.z) ? q : p))
    current = lookingAt(pos, yaw, pitch)
    const summary = [stop.key, current?.id, white, focus, guide.active, guide.active && remain].join('/')
    if (summary !== prevReport) {
      report({ stop, current, white, focus, walking: guide.active, remain })
      prevReport = summary
    }
    if (import.meta.env.DEV && location.search.includes('profile')) {
      canvas.dataset.pose = JSON.stringify([pos.x, pos.y, pos.z, yaw, pitch])
      canvas.dataset.stats = JSON.stringify([renderer.info.render.calls, renderer.info.render.triangles])
    }
    dirty = false
  }
  size()
  look(false)
  fromHash()
  draw(performance.now())
  return {
    toggle,
    look,
    pause(on) {
      paused = on
      release()
      dirty = true
    },
    jump(key) {
      if (location.hash === '#' + key) fromHash()
      else location.hash = key
    },
    dispose() {
      events.abort()
      cancelAnimationFrame(raf)
      world.traverse((m) => {
        if (m.isMesh) {
          m.geometry.dispose()
          m.material.dispose()
          m.dispose?.()
        }
      })
      renderer.dispose()
    },
  }
}
