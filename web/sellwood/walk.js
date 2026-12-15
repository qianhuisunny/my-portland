import * as T from 'three'
import {
  stops,
  startPoints,
  directoryByKey,
  blocks,
  shops,
  map,
  trail,
  open,
  guide,
  nearestLine,
  rise,
  footHeight,
  facing,
} from './district.js'
import { terrain } from './ground.js'
import { exterior } from './exterior.js'

const $ = (s) => document.querySelector(s)
const directions = {
  tacoma: 'Tacoma 向西通往河边，沿 13th 向北是古董街。往东看，旧剧院的雨棚就在人行道上方。',
  umatilla: '路口西南角是一栋斜切转角的砖楼。从这里向北，先经过 Old Sellwood Square 的小院，再走到 Tenino。',
}
function read(key, valid) {
  try {
    return new Set(
      JSON.parse(localStorage.getItem('sellwood.' + key) || '[]').filter((k) => Object.hasOwn(valid, k)),
    )
  } catch {
    return new Set()
  }
}
function save(key, set, k) {
  set.add(k)
  try {
    localStorage.setItem('sellwood.' + key, JSON.stringify([...set]))
  } catch {}
}
function chart() {
  const base = document.createElement('canvas')
  base.width = 1800
  base.height = 2400
  const g = base.getContext('2d')
  g.setTransform(2.5, 0, 0, 2.5, 900, 1560)
  g.fillStyle = '#deded1'
  g.fillRect(-360, -624, 720, 960)
  function area(p, fill) {
    g.beginPath()
    for (const r of p) {
      g.moveTo(...r[0])
      for (const q of r) g.lineTo(...q)
      g.closePath()
    }
    g.fillStyle = fill
    g.fill('evenodd')
  }
  for (const [k, c] of [
    ['green', '#b5c7a3'],
    ['lots', '#c7c6bc'],
    ['asphalt', '#a5b3b3'],
    ['pavement', '#f5ebd7'],
  ])
    for (const a of map[k]) area(a, c)
  for (const b of blocks) area([b.p], b.edges.some((e) => e.shops) ? '#91ac9e' : '#faf9f4')
  g.beginPath()
  for (const p of trail) g.lineTo(...p)
  g.lineCap = g.lineJoin = 'round'
  g.strokeStyle = '#fff5e2'
  g.lineWidth = 5
  g.stroke()
  g.strokeStyle = '#d9783c'
  g.lineWidth = 2.76
  g.stroke()
  for (const s of shops) {
    g.fillStyle = '#225455'
    g.beginPath()
    g.arc(s.x, s.z, 1.35, 0, 7)
    g.fill()
  }
  return (canvas, pos, yaw, full) => {
    const ctx = canvas.getContext('2d'),
      s = full ? 1.24 : 2.5
    const cx = full ? 430 : 150 - s * pos.x,
      cy = full ? 770 : 150 - s * pos.z
    ctx.setTransform(s, 0, 0, s, cx, cy)
    ctx.fillStyle = '#dde0d5'
    ctx.fillRect(-450, -740, 900, 1200)
    ctx.drawImage(base, -360, -624, 720, 960)
    if (full) {
      ctx.font = 'bold 17px Arial'
      ctx.lineWidth = 4
      ctx.strokeStyle = '#fffbee'
      ctx.fillStyle = '#143a39'
      for (const [key, name, x, z] of stops) {
        const l = ['market', 'collective', 'cycle', 'bakery', 'gino', 'vinyl', 'umatilla'].includes(key)
        ctx.textAlign = l ? 'right' : 'left'
        const X = x + (l ? -15 : 15)
        const Y = z + 6 + (key === 'columbia' ? -29 : key === 'tacoma' ? 9 : 0)
        ctx.strokeText(name, X, Y)
        ctx.fillText(name, X, Y)
      }
      ctx.textAlign = 'center'
      for (const [name, x, z] of [
        ['SE Tacoma St', 230, 6],
        ['SE 13th Ave', 0, -443],
        ['SE 11th Ave', -155, -435],
        ['SE 15th Ave', 155, -435],
        ['SE Miller St', 143, -233],
        ['SE Tenino St', 229, 112],
      ]) {
        ctx.strokeText(name, x, z)
        ctx.fillText(name, x, z)
      }
    }
    ctx.translate(pos.x, pos.z)
    ctx.rotate(-yaw)
    ctx.scale(full ? 1.53 : 1, full ? 1.53 : 1)
    ctx.beginPath()
    ctx.moveTo(0, -11)
    ctx.lineTo(7, 7)
    ctx.lineTo(0, 4)
    ctx.lineTo(-7, 7)
    ctx.closePath()
    ctx.lineWidth = 1.45
    ctx.strokeStyle = '#fff4db'
    ctx.stroke()
    ctx.fillStyle = '#d4481c'
    ctx.fill()
  }
}

export function explore() {
  const street = $('#street'),
    mobile = matchMedia('(pointer:coarse)').matches
  const renderer = new T.WebGLRenderer({
    canvas: street,
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.3 : 1.65))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(64, 1, 0.08, 345),
    pos = cam.position
  const sun = new T.DirectionalLight(0xffca86, 3.19),
    hemi = new T.HemisphereLight(0xd2e1ff, 0xffbc86, 1.93)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(mobile ? 1024 : 2048)
  Object.assign(sun.shadow.camera, { left: -50, right: 50, top: 50, bottom: -50, near: 2, far: 220 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias = -0.00023
  sun.shadow.normalBias = 0.029
  sun.shadow.radius = 2.65
  scene.add(sun, sun.target, hemi)
  let changed = true,
    styled = true
  const refresh = () => {
    changed = true
    renderer.shadowMap.needsUpdate = true
  }
  const paint = chart(),
    floor = terrain(scene, mobile),
    update = exterior(scene, refresh)
  const info = $('#info'),
    story = $('#story'),
    plan = $('#plan'),
    menu = $('#stops'),
    auto = $('#auto'),
    pad = $('#pad')
  const photo = $('#postcard'),
    mini = $('#mini'),
    area = $('#area')
  const paused = () => story.open || plan.open || photo.open
  const visited = read('visited', startPoints),
    saved = read('shops', directoryByKey),
    keys = new Set()
  let yaw = 0,
    pitch = 0,
    metres = 0,
    selected = null,
    path = null,
    drag,
    stick = [0, 0]
  const mouse = (dx, dz) => Math.atan2(-dx, -dz)
  function mode(gold) {
    styled = gold
    floor(gold)
    scene.background = new T.Color(gold ? 0xf0d1ad : 0xe6e9ea)
    scene.fog = new T.Fog(scene.background, gold ? 43 : 69, 183)
    sun.color.setHex(gold ? 0xffca86 : 0xfff7e8)
    sun.intensity = gold ? 3.15 : 1.72
    hemi.color.setHex(gold ? 0xd2e1ff : 0xfbfbff)
    hemi.groundColor.setHex(gold ? 0xffbc86 : 0xfff7ec)
    for (const b of document.querySelectorAll('[data-look]'))
      b.setAttribute('aria-pressed', String(gold === (b.dataset.look === 'gold')))
    refresh()
  }
  for (const b of document.querySelectorAll('[data-look]')) b.onclick = () => mode(b.dataset.look === 'gold')
  function progress() {
    $('#progress').textContent = visited.size + ' / ' + stops.length
    for (const button of menu.querySelectorAll('button'))
      button.classList.toggle('visited', visited.has(button.dataset.place))
  }
  const title = $('#route').textContent,
    planHint = plan.querySelector('p').textContent
  function showMenu(on, message = title) {
    menu.hidden = !on
    $('#choose').setAttribute('aria-expanded', String(on))
    $('#route').textContent = message
  }
  function walk(next) {
    path = next
    auto.textContent = path ? '暂停漫步' : '沿线漫步'
    auto.setAttribute('aria-pressed', String(!!path))
    changed = true
  }
  auto.onclick = () => {
    if (path) return walk(null)
    const next = guide(pos.x, pos.z)
    if (!next) return showMenu(true, '离路线较远，请先选一个起点')
    showMenu(false)
    walk(next)
    pitch = -0.023
  }
  $('#choose').onclick = () => showMenu(menu.hidden)
  function reset() {
    keys.clear()
    stick = [0, 0]
    drag = null
  }
  function land(x, z, u, v) {
    if (!open(x, z)) return false
    for (const dialog of [story, plan, photo]) if (dialog.open) dialog.close()
    reset()
    showMenu(false)
    walk(null)
    pos.set(x, rise(x, z) + footHeight(x, z) + 1.65, z)
    yaw = mouse(u, v)
    pitch = 0.017
    metres = 0
    refresh()
    return true
  }
  function jump(k) {
    if (Object.hasOwn(startPoints, k)) return land(...startPoints[k].slice(2, 6))
    const s = directoryByKey[k.replace(/^shop-/, '')]
    if (!s?.id) return false
    const u = Math.sin(s.a),
      v = -Math.cos(s.a)
    for (const d of [3.1, 2.3, 1.65, 1.1, 0.7, 4, 5, 6, 7])
      if (land(s.x - u * d, s.z - v * d, u, v)) return true
    return false
  }
  for (const b of menu.querySelectorAll('button'))
    b.onclick = () => {
      const key = b.dataset.place
      history.replaceState(null, '', '#' + key)
      jump(key)
    }
  window.onhashchange = () => jump(location.hash.slice(1))
  function showPlan() {
    if (paused()) return
    reset()
    showMenu(false)
    plan.querySelector('p').textContent = planHint
    paint(area, pos, yaw, true)
    plan.showModal()
  }
  $('#back').onclick = mini.onclick = showPlan
  area.onclick = (e) => {
    const b = area.getBoundingClientRect(),
      x = (((e.clientX - b.left) / b.width) * area.width - 430) / 1.24,
      z = (((e.clientY - b.top) / b.height) * area.height - 770) / 1.24
    const closest = stops.find((row) => Math.hypot(row[2] - x, row[3] - z) < 10)
    if (closest) return jump(closest[0])
    const { point, i, seg } = map.streets
      .map(([, , seg]) => ({ ...nearestLine(x, z, seg), seg }))
      .sort((a, b) => a.d - b.d)[0]
    const dx = seg[i][0] - seg[i - 1][0],
      dz = seg[i][1] - seg[i - 1][1]
    if (!land(...point, dx, dz))
      plan.querySelector('p').textContent = '这里超出了步行范围，请点靠近 13th 的街道。'
  }
  info.onclick = () => {
    if (!selected || paused()) return
    reset()
    showMenu(false)
    const { key, name, note, address, source } = selected
    if (address) save('shops', saved, key)
    story.querySelector('small').textContent = address
      ? 'SELLWOOD　/　已发现 ' + saved.size + ' 处'
      : 'MY PORTLAND　/　街区手记'
    $('#story-title').textContent = name
    story.querySelector('p').textContent =
      note +
      (address ? '\n' + address + ' · Portland, OR' : '') +
      (address && !source ? '\n地图记录，店名待复核。' : '')
    $('#source').hidden = !source
    $('#source').href = source || ''
    $('#find-shop').hidden = !address
    $('#find-shop').href =
      'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(name + ', ' + address + ', Portland OR')
    story.showModal()
  }
  function hud() {
    for (const [k, , x, z] of stops) {
      if (Math.hypot(pos.x - x, pos.z - z) < 17 && !visited.has(k)) {
        save('visited', visited, k)
        progress()
      }
    }
    selected = styled ? facing(pos.x, pos.z, yaw) : null
    const closest = stops
      .map(([key, name, x, z]) => ({ key, name, d: Math.hypot(x - pos.x, z - pos.z) }))
      .sort((a, b) => a.d - b.d)[0]
    if (!selected && closest.d < 16 && directions[closest.key])
      selected = { ...closest, note: directions[closest.key] }
    const road = map.streets
      .map(([name, , p]) => ({ name, d: nearestLine(pos.x, pos.z, p).d }))
      .sort((a, b) => a.d - b.d)[0]
    info.disabled = !selected
    $('#where').textContent = selected?.name || (closest.d < 20 ? closest.name : road.name || 'Sellwood')
    $('#meters').textContent = '已走 ' + metres.toFixed(1) + ' m' + (selected && !mobile ? ' · E 手记' : '')
    paint(mini, pos, yaw, false)
  }
  function resize() {
    renderer.setSize(innerWidth, innerHeight)
    cam.aspect = innerWidth / innerHeight
    cam.fov = innerWidth < innerHeight ? 78 : 64
    cam.updateProjectionMatrix()
    changed = true
  }
  window.onresize = resize
  window.onblur = reset
  window.onkeydown = (e) => {
    if (paused() || e.metaKey || e.altKey || e.ctrlKey) return
    const k = e.key.toLowerCase()
    if (['w', 'a', 's', 'd', 'shift', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      e.preventDefault()
      keys.add(k)
      if (k !== 'shift') {
        walk(null)
        showMenu(false)
      }
    }
    if (e.repeat) return
    if (k === 'escape') {
      e.preventDefault()
      if (menu.hidden) showPlan()
      else showMenu(false)
    }
    if (k === 'e') info.click()
    if (k === 'v') {
      walk(null)
      yaw -= Math.PI / 2
      pitch = 0
      changed = true
    }
    if (k === 'b') mode(!styled)
    if (k === 'h') $('main').classList.toggle('clean')
    if (k === 'p') {
      reset()
      renderer.render(scene, cam)
      $('#save').href = photo.querySelector('img').src = street.toDataURL('image/jpeg', 0.95)
      photo.showModal()
    }
  }
  window.onkeyup = (e) => keys.delete(e.key.toLowerCase())
  street.onpointerdown = (e) => {
    street.setPointerCapture(e.pointerId)
    drag = [e.clientX, e.clientY]
    showMenu(false)
    walk(null)
  }
  street.onpointermove = (e) => {
    if (!drag || !street.hasPointerCapture(e.pointerId)) return
    yaw -= (e.clientX - drag[0]) * 0.005
    pitch = T.MathUtils.clamp(pitch - (e.clientY - drag[1]) * 0.004, -1.31, 1.31)
    drag = [e.clientX, e.clientY]
    changed = true
  }
  street.onlostpointercapture = () => (drag = null)
  pad.onpointerdown = (e) => {
    walk(null)
    pad.setPointerCapture(e.pointerId)
    pad.onpointermove(e)
  }
  pad.onpointermove = (e) => {
    if (!pad.hasPointerCapture(e.pointerId)) return
    const b = pad.getBoundingClientRect()
    stick = [(e.clientX - b.left - b.width / 2) / 28, (e.clientY - b.top - b.height / 2) / 28]
    if (Math.hypot(...stick) < 0.15) stick = [0, 0]
  }
  pad.onlostpointercapture = () => (stick = [0, 0])
  let last = performance.now()
  const profile = location.search.includes('profile') ? document.createElement('output') : null
  if (profile) {
    profile.style.cssText = 'position:fixed;top:0;left:0;background:#000;color:#fff;font:11px monospace'
    document.body.append(profile)
  }
  let first = 0,
    frames = 0,
    start = 0,
    lastFrame = 0
  function draw(now) {
    requestAnimationFrame(draw)
    const dt = Math.min(0.06, (now - last) / 1000)
    last = now
    if (paused()) return
    const k = (s) => Number(keys.has(s)),
      speed = k('shift') ? 4 : path ? 2.25 : 1.5
    const { x, z } = pos
    if (path) {
      const [a, b] = path[0],
        dx = a - x,
        dz = b - z,
        d = Math.hypot(dx, dz),
        t = Math.min(1, (dt * speed) / (d || 1))
      if (d > 0.08) {
        const delta = mouse(dx, dz) - yaw
        yaw += Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-dt * 6))
      }
      if (open(x + dx * t, z + dz * t)) {
        pos.x = x + dx * t
        pos.z = z + dz * t
        if (d <= dt * speed) {
          path.shift()
          if (!path.length) walk(null)
        }
      } else walk(null)
      changed = true
    } else if (keys.size || stick[0] || stick[1]) {
      yaw += 1.7 * dt * (k('arrowleft') - k('arrowright'))
      const v = new T.Vector3(
        k('d') - k('a') + stick[0],
        0,
        k('s') - k('w') + k('arrowdown') - k('arrowup') + stick[1],
      )
      v.clampLength(0, 1)
        .applyAxisAngle(new T.Vector3(0, 1, 0), yaw)
        .multiplyScalar(dt * speed)
      if (open(x + v.x, z)) pos.x += v.x
      if (open(pos.x, z + v.z)) pos.z += v.z
      changed = true
    }
    const dy = rise(pos.x, pos.z) + footHeight(pos.x, pos.z) + 1.65 - pos.y
    if (Math.abs(dy) > 0.001) {
      pos.y += dy * (1 - Math.exp(-18 * dt))
      changed = true
    }
    if (!changed) return
    metres += Math.hypot(pos.x - x, pos.z - z)
    cam.rotation.set(pitch, yaw, 0, 'YXZ')
    if (update(pos, styled) || sun.target.position.distanceTo(pos) > 9 || renderer.shadowMap.needsUpdate) {
      sun.target.position.copy(pos)
      sun.position.copy(pos).add(styled ? new T.Vector3(-55, 46, 84) : new T.Vector3(-52, 83, 39))
      renderer.shadowMap.needsUpdate = true
    }
    renderer.render(scene, cam)
    hud()
    changed = false
    if (profile) {
      const t = performance.now()
      if (!first) {
        first = Math.round(t)
        start = t
      }
      if (t - lastFrame > 180) {
        frames = 0
        start = t
      }
      lastFrame = t
      if (t - start > 1000) {
        profile.textContent = [
          first + 'ms',
          Math.round((frames * 1000) / (t - start)) + 'fps',
          renderer.info.render.calls + ' draws',
          renderer.info.render.triangles + ' tris',
        ].join(' · ')
        start = t
        frames = 0
      }
      frames++
    }
  }
  resize()
  progress()
  mode(true)
  if (!jump(location.hash.slice(1))) jump('collective')
  requestAnimationFrame(draw)
}
