import * as T from 'three'
import { person } from '../player/profile.js'
import { movement, walkInput } from '../player/movement.js'
import { firstPerson } from '../player/view.js'
import displayUrl from '../../world/city/display.png'

const keysForMovement = new Set([
  'w',
  'a',
  's',
  'd',
  'arrowup',
  'arrowdown',
  'arrowright',
  'arrowleft',
  'shift',
])
export function createTour({ lookingAt, renderStreet, navigation, maps, skyUrl, start }) {
  const { trail, guide, startFor, locate } = navigation
  const { mapSheet, miniMap, fullMap } = maps
  return async function startTour(canvas, mini, stick, events) {
    const { journey } = events
    const mobile = matchMedia('(pointer:coarse)').matches || innerWidth < 640
    const loader = new T.TextureLoader()
    const [display, sky] = await Promise.all([loader.loadAsync(displayUrl), loader.loadAsync(skyUrl)])
    display.colorSpace = T.SRGBColorSpace
    const model = renderStreet(canvas, trail.path, display, sky, mobile)
    const { pos, open } = model,
      auto = journey.guide(guide(pos, open), pos, open),
      sheet = mapSheet()
    const keys = new Set()
    const motion = movement(pos, {
      open,
      terrain: model.terrain,
      decor: model.decor,
      report: journey.setCruise,
    })
    const player = firstPerson(model.scene, model.camera, model.height)
    let yaw = 0,
      pitch = 0,
      metres = 0,
      remain = 0,
      day = true,
      paused = false,
      active = false
    let pad = [0, 0],
      pointer,
      changed = true
    const controller = new AbortController()
    function listen(el, type, fn) {
      el.addEventListener(type, fn, { signal: controller.signal })
    }
    function halt() {
      auto.stop()
      events.walking(false)
      changed = true
    }
    function release() {
      motion.reset()
      keys.clear()
      pad = [0, 0]
      pointer = null
      stick.firstElementChild.style.transform = ''
    }
    function land(target) {
      if (!target || !open(target.x, target.z)) return false
      halt()
      release()
      const { x, z, dx, dz } = target
      pos.set(x, model.height(x, z) + person.eye, z)
      player.reset()
      yaw = Math.atan2(-dx, -dz)
      pitch = target.pitch ?? 0.038
      metres = 0
      active = true
      return true
    }
    function go(key) {
      const entry = startFor(key, model)
      if (!land(entry)) return false
      journey.leave()
      const url = new URL(location.href)
      url.hash = key
      history.replaceState(null, '', url)
      return true
    }
    function hash() {
      if (location.hash) journey.leave()
      if (!land(startFor(location.hash.slice(1), model)) && !active) land(startFor(start, model))
    }
    if (journey.entry && land(journey.entry)) toggle()
    else hash()
    listen(window, 'hashchange', hash)
    listen(window, 'resize', () => {
      model.resize()
      changed = true
    })
    listen(window, 'blur', release)
    listen(canvas, 'pointerdown', (e) => {
      if (paused || pointer) return
      halt()
      canvas.setPointerCapture(e.pointerId)
      pointer = { id: e.pointerId, x: e.clientX, y: e.clientY }
    })
    listen(canvas, 'pointermove', (e) => {
      if (pointer?.id !== e.pointerId) return
      yaw -= (e.clientX - pointer.x) * 0.005
      pitch = T.MathUtils.clamp(pitch - (e.clientY - pointer.y) * 0.004, -1.51, 1.35)
      pointer.x = e.clientX
      pointer.y = e.clientY
      changed = true
    })
    listen(canvas, 'lostpointercapture', () => {
      pointer = null
    })
    function steer(e) {
      if (!stick.hasPointerCapture(e.pointerId)) return
      const rect = stick.getBoundingClientRect()
      const x = (e.clientX - rect.left - rect.width / 2) / 30,
        y = (e.clientY - rect.top - rect.height / 2) / 30
      const r = Math.hypot(x, y)
      pad = r < 0.16 ? [0, 0] : [x / Math.max(1, r), y / Math.max(1, r)]
      stick.firstElementChild.style.transform = 'translate(' + pad[0] * 26 + 'px,' + pad[1] * 26 + 'px)'
    }
    listen(stick, 'pointerdown', (e) => {
      halt()
      stick.setPointerCapture(e.pointerId)
      steer(e)
    })
    listen(stick, 'pointermove', steer)
    listen(stick, 'lostpointercapture', () => {
      pad = [0, 0]
      stick.firstElementChild.style.transform = ''
    })
    function toggle() {
      motion.reset()
      if (auto.active) return halt()
      if (!auto.start()) return journey.entry ? undefined : events.offRoute()
      pitch = 0.018
      events.walking(true)
    }
    function look(gold) {
      day = gold
      model.mode(gold)
      events.gold(gold)
      changed = true
    }
    listen(window, 'keydown', (e) => {
      if (paused || journey.browsing || e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return
      const key = e.key.toLowerCase()
      if (keysForMovement.has(key)) {
        keys.add(key)
        e.preventDefault()
        if (auto.active && key !== 'shift') halt()
      }
      if (e.repeat) return
      if (key === 'b') look(!day)
      if (key === 'e') events.read()
      if (key === 'h') events.clean()
      if (key === 'p') events.photo()
      if (key === 'escape' || key === 'm') events.places()
      if (key === 'g') {
        halt()
        motion.toggle(yaw, keys)
      }
      if (key === 'v') {
        motion.reset()
        halt()
        yaw -= Math.PI / 2
        pitch = 0.025
      }
    })
    listen(window, 'keyup', (e) => keys.delete(e.key.toLowerCase()))
    let previous = performance.now(),
      frames = 0,
      begin = previous,
      first,
      raf
    const profile = import.meta.env.DEV && new URLSearchParams(location.search).has('profile')
    function frame(now) {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.065, Math.max(0, (now - previous) / 1000))
      previous = now
      if (paused || journey.browsing || document.hidden) {
        motion.reset()
        if (keys.size || pad[0] || pad[1]) release()
        begin = now
        frames = 0
        return
      }
      const input = walkInput(keys, pad[0], pad[1])
      if (input.active && auto.active) halt()
      if (auto.active) {
        const step = auto.move(motion.guidedDistance(dt, input.fast, journey.speed(person.walk)))
        metres += step.traveled
        if (auto.active) {
          const a = step.yaw - yaw
          yaw += Math.atan2(Math.sin(a), Math.cos(a)) * (1 - Math.exp(-dt * 5))
          remain = step.remain
        } else halt()
        changed = true
      } else {
        yaw += dt * person.turn * input.turn
        const distance = motion.move(dt, yaw, input)
        metres += distance
        if (distance || input.turn) changed = true
      }
      pos.y += (model.height(pos.x, pos.z) + person.eye - pos.y) * (1 - Math.exp(-dt * 17))
      player.track(dt, yaw, { cruising: motion.cruising })
      player.draw(yaw, pitch, day, () => model.draw(yaw, pitch, dt))
      if (changed) {
        const place = locate(pos.x, pos.z)
        const shop = day && lookingAt(pos.x, pos.z, yaw, model.clear)
        events.position({
          ...place,
          shop,
          metres: metres.toFixed(1),
          left: auto.active ? Math.round(remain) : 0,
        })
        miniMap(mini, sheet, pos, yaw, journey)
        changed = false
      }
      if (!first) {
        first = Math.round(performance.now())
        events.ready()
      }
      frames++
      if (profile && now - begin > 1100) {
        const { renderer } = model
        const info = renderer.info.render
        events.profile(
          [
            innerWidth + '×' + innerHeight,
            'DPR ' + renderer.getPixelRatio(),
            first + ' ms',
            Math.round((1000 * frames) / (now - begin)) + ' fps',
            info.calls + ' draws',
            Math.round(info.triangles / 1000) + 'k tris',
            pos.x.toFixed(1) + ' / ' + pos.z.toFixed(1),
          ].join(' · '),
        )
        frames = 0
        begin = now
      }
    }
    raf = requestAnimationFrame(frame)
    return {
      go,
      toggle,
      look,
      position: () => ({ x: pos.x, z: pos.z }),
      overview: (canvas, seen, options) => fullMap(canvas, sheet, pos, seen, options),
      pause(on) {
        paused = on
        release()
        changed = true
      },
      photo() {
        player.draw(yaw, pitch, day, () => model.draw(yaw, pitch, 0))
        return canvas.toDataURL('image/jpeg', 0.95)
      },
      dispose() {
        player.dispose()
        controller.abort()
        cancelAnimationFrame(raf)
        halt()
        display.dispose()
        sky.dispose()
        if (model.dispose) model.dispose()
        else model.renderer.dispose()
      },
    }
  }
}
