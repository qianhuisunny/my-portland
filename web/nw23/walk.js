import * as T from 'three'
import { person } from '../player/profile.js'
import { movement, walkInput } from '../player/movement.js'
import { firstPerson } from '../player/view.js'
import { district, stops, shops, navigation, lookingAt, follow, cameraFor } from './map.js'
import { surfaces } from './shell.js'
import { pedestrians } from '../city/pedestrians.js'
import { WALK } from '../terrain.js'
import { streetscape } from './district.js'
import { paint } from './plan.js'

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
  const { open, map, height, step } = navigation()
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
    guide = callbacks.journey.guide(follow(pos, open), pos, open),
    held = new Set()
  const motion = movement(pos, { terrain: map, open, step, report: callbacks.journey.setCruise })
  const player = firstPerson(world, camera, height)
  const root = new T.Group()
  world.add(root)
  const update = streetscape(
    root,
    () => {
      dirty = lighting = true
    },
    height,
  )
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
    motion.reset()
    held.clear()
    drag = null
    resetStick()
  }
  function land([x, z, u, v]) {
    if (!open(x, z)) return
    release()
    guide.stop()
    pos.set(x, height(x, z) + person.eye, z)
    player.reset()
    yaw = u
    pitch = v
    lighting = dirty = true
    paused = false
  }
  function fromHash() {
    const key = location.hash.slice(1)
    if (key) callbacks.journey.leave()
    const shop = shops.find(
      (s) => key === 'shop-' + s.id || key === 'shop-' + s.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    )
    const target = shop && cameraFor(shop, open)
    const stop = stops.find((t) => t.key === key)
    land(target || stop?.view || [-4.48, -305.84, -2.39, 0.085])
    callbacks.close()
  }
  function toggle() {
    motion.reset()
    if (guide.active) guide.stop()
    else if (!guide.start()) return callbacks.journey.entry ? undefined : callbacks.menu(true)
    else pitch = 0.017
    dirty = true
  }
  let miniX = Infinity,
    miniZ = Infinity,
    miniYaw = Infinity
  function size() {
    miniX = Infinity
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
    if (e.ctrlKey || e.altKey || e.metaKey || paused || callbacks.journey.browsing || e.isComposing) return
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
    if (k === 'g') {
      guide.stop()
      motion.toggle(yaw, held)
      dirty = true
    }
    if (k === 'v') {
      motion.reset()
      if (callbacks.journey.entry) guide.stop()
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
    if (callbacks.journey.entry) guide.stop()
    canvas.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId }
  })
  on(canvas, 'pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId || paused) return
    yaw -= (e.clientX - drag.x) * 0.0045
    pitch = T.MathUtils.clamp(pitch - (e.clientY - drag.y) * 0.0043, -1.51, 1.23)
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
  function move(dt) {
    const input = walkInput(held, stickX, stickY)
    if (input.active && guide.active) guide.stop()
    if (guide.active) {
      const frame = guide.move(motion.guidedDistance(dt, input.fast, callbacks.journey.speed(person.walk)))
      if (!guide.active) miniX = Infinity
      if (frame && guide.active) {
        const a = frame.yaw - yaw
        if (!drag) yaw += Math.atan2(Math.sin(a), Math.cos(a)) * (1 - Math.exp(-dt * 5.7))
        remain = Math.ceil(frame.remain)
      }
      dirty = true
    } else {
      yaw += dt * person.turn * input.turn
      if (motion.move(dt, yaw, input) || input.turn) dirty = true
    }
    if (player.track(dt, yaw, { cruising: motion.cruising })) dirty = true
    const dy = height(pos.x, pos.z) + person.eye - pos.y
    if (Math.abs(dy) > 0.002) {
      pos.y += dy * (1 - Math.exp(-dt * 17))
      dirty = true
    }
  }
  function draw(now) {
    raf = requestAnimationFrame(draw)
    const dt = Math.min(0.08, (now - last) / 1000)
    last = now
    if (callbacks.journey.browsing || document.hidden) {
      motion.reset()
      if (held.size || stickX || stickY) release()
      return
    }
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
    player.draw(yaw, pitch, !white, () => renderer.render(world, camera))
    // Pedestrians can animate while the map remains completely still.
    if (!focus && (Math.hypot(pos.x - miniX, pos.z - miniZ) > 0.09 || Math.abs(yaw - miniYaw) > 0.012)) {
      paint(mini, pos, yaw, callbacks.journey)
      miniX = pos.x
      miniZ = pos.z
      miniYaw = yaw
    }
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
  const entry = callbacks.journey.entry
  if (entry) {
    land([entry.x, entry.z, Math.atan2(-entry.dx, -entry.dz), entry.pitch])
    toggle()
  } else fromHash()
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
