import * as T from 'three'
import { MapControls } from 'three/addons/controls/MapControls.js'
import { places, placeById, shops, shopById } from '../../world/pearl-chinatown/places.js'
import { guidedWalk } from '../city/guide.js'
import { map, visibleShop, windows, storefrontView, track } from './district.js'
import { environment } from './render.js'
import { minimap } from './minimap.js'
import { onPlan, surveyPlan } from './survey-plan.js'
import { profile } from './profile.js'

const el = (id) => document.getElementById(id)
const all = (s) => document.querySelectorAll(s)
const prefix = 'my-portland.pearl-chinatown.'
function saved(key, valid) {
  let keys
  try {
    keys = JSON.parse(localStorage.getItem(prefix + key))
  } catch {}
  return new Set(Array.isArray(keys) ? keys.filter((k) => valid.has(k)) : [])
}
function remember(set, key, id) {
  if (set.has(id)) return false
  set.add(id)
  try {
    localStorage.setItem(prefix + key, JSON.stringify([...set]))
  } catch {}
  return true
}

export function start(journey) {
  const main = document.querySelector('main'),
    canvas = el('world')
  const renderer = new T.WebGLRenderer({ canvas, antialias: true })
  const measure = profile(renderer)
  const coarse = matchMedia('(pointer:coarse)').matches
  renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.35 : 1.75))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  const eye = new T.PerspectiveCamera(52, 1, 0.105, 400),
    pos = eye.position
  const overview = new T.OrthographicCamera(-1, 1, 1, -1, 1, 4200)
  const controls = new MapControls(overview, canvas)
  controls.maxPolarAngle = 1.19
  controls.minZoom = 0.64
  controls.maxZoom = 8
  controls.enabled = false
  let dirty = true,
    walking = true,
    mode = 'gold',
    pitch = 0,
    yaw = 0,
    total = 0,
    remain = 0,
    drag = null
  const refresh = () => {
    dirty = true
  }
  const { height, open, render, advance, occupied } = environment(renderer, refresh)
  const blocked = (x, z) => mode === 'gold' && occupied(x, z)
  const clear = (x, z) => open(x, z) && !blocked(x, z)
  const auto = journey.guide(guidedWalk(pos, open, blocked, track), pos, open, blocked),
    mini = minimap(el('mini'), journey)
  const visited = saved('visits', placeById),
    found = saved('shops', shopById)
  const keys = new Set(),
    stick = new T.Vector2()
  const story = el('story'),
    photo = el('postcard'),
    menu = el('stops')
  const survey = el('survey')
  const showPlan = surveyPlan(survey)
  el('ruler').onclick = () => {
    release()
    choose(false)
    showPlan()
  }
  const paused = () => photo.open || story.open || survey.open
  const mapWidth = () => Math.min(innerWidth, innerHeight * 1.34)
  let reading, nearest
  function resized() {
    renderer.setSize(innerWidth, innerHeight, false)
    eye.aspect = innerWidth / innerHeight
    // Keep the shop across a narrow street at a natural viewing angle,
    // including on wide desktop monitors. The world scale stays 1 m.
    eye.fov = T.MathUtils.clamp(T.MathUtils.radToDeg(2 * Math.atan(0.81 / eye.aspect)), 42, 59)
    eye.updateProjectionMatrix()
    const k = 530 / mapWidth()
    Object.assign(overview, {
      left: -innerWidth * k,
      right: innerWidth * k,
      top: innerHeight * k,
      bottom: -innerHeight * k,
    })
    overview.updateProjectionMatrix()
    refresh()
  }
  resized()
  window.addEventListener('resize', resized)
  controls.addEventListener('change', refresh)

  function progress() {
    el('progress').textContent = visited.size + ' / ' + places.length
    el('journal').textContent =
      '橱窗手记 · 已发现 ' + found.size + ' / ' + shops.length + ' · 走近后按 E 或点店名'
    for (const b of all('#stops button')) {
      const id = b.dataset.jump
      b.classList.toggle('visited', visited.has(id) || found.has(id.slice(5)))
    }
  }
  progress()
  function choose(on) {
    menu.hidden = !on
    el('choose').setAttribute('aria-expanded', String(on))
    if (on)
      menu.querySelector('p').textContent =
        '选择起点 · 橙线全长 ' + (track.metres / 1000).toFixed(2) + ' 公里'
  }
  el('choose').onclick = () => choose(menu.hidden)
  function guide() {
    el('auto').textContent = auto.active ? '暂停漫步' : '沿线漫步'
    el('auto').setAttribute('aria-pressed', String(auto.active))
    refresh()
  }
  function stopGuide() {
    auto.stop()
    guide()
  }
  el('auto').onclick = () => {
    if (auto.active) return stopGuide()
    if (!auto.start()) {
      if (journey.entry) return
      choose(true)
      menu.querySelector('p').textContent = '离橙线较远，请先选一个沿线起点。'
      return
    }
    choose(false)
    pitch = 0.026
    guide()
  }
  function look(s) {
    mode = s
    for (const b of all('[data-look]')) b.setAttribute('aria-pressed', String(b.dataset.look === s))
    refresh()
  }
  for (const b of all('[data-look]')) b.onclick = () => look(b.dataset.look)
  look('gold')
  function release() {
    keys.clear()
    stick.set(0, 0)
    drag = null
    el('pad').removeAttribute('style')
  }
  function place(x, z, dx, dz, p = 0.055) {
    if (!open(x, z)) return false
    if (paused()) {
      story.close()
      photo.close()
      survey.close()
    }
    release()
    stopGuide()
    choose(false)
    controls.enabled = false
    main.classList.add('walking')
    main.classList.remove('clean')
    walking = true
    pos.set(x, height(x, z) + 1.65, z)
    yaw = Math.atan2(-dx, -dz)
    pitch = p
    total = 0
    stride = swing = 0
    return true
  }
  function land(id) {
    if (id) journey.leave()
    if (id === 'map') return aerial()
    if (placeById.has(id)) return place(...placeById.get(id).view)
    if (id === 'shop-powells') {
      look('gold')
      return place(...placeById.get('powells').view)
    }
    if (id.startsWith('shop-')) {
      const fronts = windows.filter((f) => f.shop.id === id.slice(5))
      if (fronts.length) look('gold')
      for (const w of fronts) {
        const start = storefrontView(w, open, height)
        if (start && place(...start)) return true
      }
    }
    return false
  }
  function jump(id) {
    if (land(id)) history.replaceState(null, '', '#' + id)
  }
  for (const b of all('[data-jump]')) b.onclick = () => jump(b.dataset.jump)
  el('begin').onclick = () => jump('powells')
  window.addEventListener('hashchange', () => land(location.hash.slice(1)))

  function frameMap(x, z, size) {
    controls.target.set(x, 0, z)
    overview.position.set(x + 133, 1210, z + 714)
    overview.zoom = 1060 / size
    overview.updateProjectionMatrix()
    controls.update()
    refresh()
  }
  function aerial() {
    release()
    stopGuide()
    choose(false)
    main.classList.remove('walking', 'clean')
    walking = false
    controls.enabled = true
    frameMap(pos.x, pos.z, 490)
    return true
  }
  el('back').onclick = () => jump('map')
  el('north').onclick = () => {
    overview.position.copy(controls.target).add(new T.Vector3(0, 1360, 14))
    controls.update()
  }
  for (const [id, r] of [
    ['plus', 1.42],
    ['minus', 1 / 1.42],
  ])
    el(id).onclick = () => {
      overview.zoom = T.MathUtils.clamp(overview.zoom * r, 0.64, 8)
      overview.updateProjectionMatrix()
      refresh()
    }
  const areas = { west: [-222, -34, 519], east: [368, -72, 468], all: [50, -64, 1160] }
  for (const b of all('[data-area]')) b.onclick = () => frameMap(...areas[b.dataset.area])
  function dropHere() {
    if (place(pos.x, pos.z, -Math.sin(yaw), -Math.cos(yaw), pitch))
      history.replaceState(null, '', location.pathname + location.search)
    else jump('powells')
  }
  function drop(x, z) {
    history.replaceState(null, '', location.pathname + location.search)
    for (let d = 0; d < 65; d += 0.8) {
      for (let k = 0; k < 24; k++) {
        if (place(x + d * Math.cos((k * Math.PI) / 12), z + d * Math.sin((k * Math.PI) / 12), 0, -1)) return
      }
    }
    jump('powells')
  }
  el('walk').onclick = () => drop(controls.target.x, controls.target.z)
  canvas.ondblclick = (e) => {
    if (walking) return
    const ray = new T.Raycaster()
    ray.setFromCamera({ x: (e.clientX * 2) / innerWidth - 1, y: 1 - (e.clientY * 2) / innerHeight }, overview)
    const p = new T.Vector3()
    for (let i = 0; i < 4; i++)
      ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -height(p.x, p.z)), p)
    drop(p.x, p.z)
  }
  function labels() {
    const used = []
    for (const pin of all('.pin')) {
      const p = placeById.get(pin.dataset.jump)
      const [x, z] = p.view
      const v = new T.Vector3(x, height(x, z), z).project(overview)
      const X = ((v.x + 1) * innerWidth) / 2,
        Y = ((1 - v.y) * innerHeight) / 2,
        r = pin.offsetWidth / 2 + 4
      const hide =
        X < r ||
        X > innerWidth - r ||
        Y < 60 ||
        Y > innerHeight - 92 ||
        (X - r < 290 && Y < 220) ||
        (X + r > innerWidth - 80 && Y < 210) ||
        used.some(([a, b, c]) => Math.abs(a - X) < r + c && Math.abs(b - Y) < 52)
      pin.style.visibility = hide ? 'hidden' : 'visible'
      if (!hide) {
        used.push([X, Y, r])
        pin.style.left = X + 'px'
        pin.style.top = Y + 'px'
      }
    }
    const scale = (canvas.clientWidth * overview.zoom) / (overview.right - overview.left)
    const m = [10, 20, 50, 100, 200, 500].find((m) => m * scale > 42) ?? 500
    document.querySelector('aside').style.width = m * scale + 'px'
    document.querySelector('aside').textContent = m + ' m'
    el('needle').style.transform = 'rotate(' + controls.getAzimuthalAngle() + 'rad)'
  }
  el('info').onclick = () => {
    if (!reading || paused()) return
    release()
    choose(false)
    const shop = !!reading.address
    if (shop && remember(found, 'shops', reading.id)) progress()
    story.querySelector('small').textContent = shop
      ? 'MY PORTLAND　/　已发现 ' + found.size + ' 家店'
      : 'MY PORTLAND　/　街区手记'
    el('story-title').textContent = reading.name
    story.querySelector('p').textContent =
      reading.note + '\n' + (reading.address ? reading.address + ' · Portland, OR' : reading.subtitle)
    const link = el('find-shop')
    link.hidden = !shop
    link.href =
      'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(reading.name + ', ' + reading.address + ', Portland OR')
    story.showModal()
  }
  el('dismiss').onclick = () => photo.close()
  function snapshot() {
    release()
    drawStreet()
    el('save').download = 'Portland-' + nearest.id + '.jpg'
    photo.querySelector('img').src = el('save').href = canvas.toDataURL('image/jpeg', 0.94)
    photo.showModal()
  }
  function hud() {
    const { x, z } = pos
    let distance = Infinity
    for (const place of places) {
      const [u, v] = place.view,
        d = Math.hypot(u - x, v - z)
      if (d < distance) {
        nearest = place
        distance = d
      }
      if (d < 16 && remember(visited, 'visits', place.id)) progress()
    }
    el('ruler').hidden = !onPlan(x, z)
    const shop = mode === 'gold' && visibleShop(x, z, yaw)
    reading = shop || (distance < 27 ? nearest : null)
    el('info').disabled = !reading
    el('where').textContent = reading?.name ?? (x < 90 ? 'Pearl District' : 'Old Town Chinatown')
    el('meters').textContent =
      '已走 ' + total.toFixed(1) + ' m' + (auto.active ? ' · 余 ' + Math.round(remain) + ' m' : '')
    mini(x, z, yaw, visited)
  }
  canvas.onpointerdown = (e) => {
    if (!walking || drag) return
    choose(false)
    stopGuide()
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId }
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return
    yaw -= (e.clientX - drag.x) * 0.005
    pitch = T.MathUtils.clamp(pitch - (e.clientY - drag.y) * 0.004, -1.32, 1.32)
    drag.x = e.clientX
    drag.y = e.clientY
    refresh()
  }
  canvas.onlostpointercapture = (e) => {
    if (drag?.id === e.pointerId) drag = null
  }
  const pad = el('pad')
  pad.onpointerdown = (e) => {
    pad.setPointerCapture(e.pointerId)
    pad.onpointermove(e)
  }
  pad.onpointermove = (e) => {
    if (!pad.hasPointerCapture(e.pointerId)) return
    const r = pad.getBoundingClientRect()
    stick.set((e.clientX - r.left - 45) / 30, (e.clientY - r.top - 45) / 30).clampLength(0, 1)
    if (stick.length() < 0.15) stick.set(0, 0)
    pad.style.setProperty('--dx', 45 + stick.x * 26 + 'px')
    pad.style.setProperty('--dy', 45 + stick.y * 26 + 'px')
  }
  pad.onlostpointercapture = () => {
    stick.set(0, 0)
    pad.removeAttribute('style')
  }
  window.addEventListener('blur', release)
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()))
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.altKey || e.ctrlKey || paused()) return
    const key = e.key.toLowerCase()
    keys.add(key)
    if (e.repeat) return
    if (!walking) {
      if (key === 'escape') dropHere()
      return
    }
    if (key === 'escape') menu.hidden ? jump('map') : choose(false)
    if (key === 'e') el('info').click()
    if (key === 'b') look(mode === 'gold' ? 'white' : 'gold')
    if (key === 'p') snapshot()
    if (key === 'h') main.classList.toggle('clean')
    if (key === 'v') {
      stopGuide()
      yaw -= Math.PI / 2
      pitch = 0.026
    }
  })
  // Step length is a physical distance. A small rise and fall at
  // footfall comes to rest when you stop, including on guided walks.
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let stride = 0,
    swing = 0
  function walkView(dt, metres) {
    stride = (stride + (metres * Math.PI) / 0.765) % (4 * Math.PI)
    const moving =
      mode === 'gold' && !reduceMotion.matches ? Math.min(1, metres / Math.max(0.0001, dt * 1.45)) : 0
    swing += (moving - swing) * (1 - Math.exp(-dt * 10.8))
    if (swing < 0.002) swing = 0
    else refresh()
  }
  function drawStreet() {
    const x = pos.x,
      y = pos.y,
      z = pos.z
    const sway = swing * 0.012 * Math.sin(stride * 0.5)
    pos.set(x + Math.cos(yaw) * sway, y - Math.cos(stride * 2) * swing * 0.013, z - Math.sin(yaw) * sway)
    eye.rotation.set(pitch, yaw, 0, 'YXZ')
    render(eye, mode, x, z)
    pos.set(x, y, z)
  }
  const entry = journey.entry
  if (entry && place(entry.x, entry.z, entry.dx, entry.dz, entry.pitch)) el('auto').click()
  else {
    if (location.hash === '#map') land('powells')
    if (!land(location.hash.slice(1))) land('powells')
  }
  if (!walking) frameMap(...areas.all)
  const k = (key) => Number(keys.has(key))
  let last = performance.now()
  function draw(now) {
    requestAnimationFrame(draw)
    const dt = Math.min(0.067, (now - last) / 1000)
    last = now
    if (paused() || journey.browsing) return
    if (!walking) {
      controls.target.x = T.MathUtils.clamp(controls.target.x, map.limits[0], map.limits[2])
      controls.target.z = T.MathUtils.clamp(controls.target.z, map.limits[1], map.limits[3])
      controls.update()
      if (dirty) {
        render(overview, 'map', controls.target.x, controls.target.z)
        labels()
        dirty = false
      }
      return
    }
    if (mode === 'gold' && advance(dt, pos.x, pos.z, yaw, pitch)) refresh()
    const lastTotal = total
    const vector = new T.Vector3(
      k('d') - k('a') + stick.x,
      0,
      k('s') - k('w') + k('arrowdown') - k('arrowup') + stick.y,
    )
    const turn = k('arrowleft') - k('arrowright')
    if (turn || vector.lengthSq()) {
      if (auto.active) stopGuide()
      yaw += turn * 1.75 * dt
      vector
        .clampLength(0, 1)
        .applyAxisAngle(new T.Vector3(0, 1, 0), yaw)
        .multiplyScalar(dt * (k('shift') ? 4 : 1.48))
      const { x, z } = pos
      if (clear(x + vector.x, z)) pos.x += vector.x
      if (clear(pos.x, z + vector.z)) pos.z += vector.z
      total += Math.hypot(pos.x - x, pos.z - z)
      refresh()
    } else if (auto.active) {
      const step = auto.move(dt * (k('shift') ? 4 : journey.speed(2.25)))
      total += step.traveled
      if (auto.active) {
        remain = step.remain
        const d = step.yaw - yaw
        yaw += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-dt * 5))
      } else guide()
      refresh()
    }
    walkView(dt, total - lastTotal)
    const dy = height(pos.x, pos.z) + 1.65 - pos.y
    if (Math.abs(dy) > 0.001) {
      pos.y += dy * (1 - Math.exp(-dt * 17))
      refresh()
    }
    if (dirty) {
      drawStreet()
      hud()
      measure()
      dirty = false
    }
  }
  requestAnimationFrame(draw)
}
