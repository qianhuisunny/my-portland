import * as T from 'three'
import { MapControls } from 'three/addons/controls/MapControls.js'
import { site, upper, halls, angle } from '../../world/tigard/plan.js'
import directory from '../../world/tigard/directory.json'
import apple from '../../shops/washington-square-apple/interactions.json'
import { tour, stops, stepHeight, lookingAt, lift, inHall, inStudio, length } from './navigation.js'
import { environment } from './scene.js'

const stopsByShop = {
  YETI: '西门在旁边。站在 YETI 和 Williams Sonoma 之间朝里看，可以沿通道一直望到中庭的扶梯。',
  'Williams Sonoma': '从西门外看橱窗里的厨具和红色柜台。回到室内，沿这侧向南走，下一家是 Pottery Barn。',
  LEGO: '黄色店面的对面是 VANS。逛完积木橱窗可以顺着走廊向东，在 JCPenney 前左转去公交站。',
  VANS: '回头能看到 LEGO 的黄框橱窗。沿这一排向东找 Foot Locker 和 Lids，再往前是连接公交站的通道。',
  'Din Tai Fung': '看一看玻璃后叠放的竹蒸笼。想再找点甜食，可以沿主廊向北，在东南门转角找 85°C。',
  '85°C Bakery Café': '东南门边的烘焙店。想接着逛南翼，从这里经过 Portland Gear 和 J.Crew，一路走向鼎泰丰。',
  'MADE IN OREGON': '想找带有俄勒冈特色的礼物，可以从这里开始。顺着这侧橱窗往南，经 GARAGE 就到 Apple。',
  'PANDA EXPRESS': '沿柜台转角找 Sbarro，回程可以从挑空旁的宽楼梯下到东门。',
  UNIQLO: '门口就是中庭。走上斜向扶梯，可以俯瞰一层的主廊和铜色螺旋吊饰。',
  'GEN Korean BBQ': '通往东南门的横廊在这里接上主廊。面朝西走，远处两根圆柱之间就是 Nordstrom。',
}
const $ = (s) => document.querySelector(s)
const all = (s) => [...document.querySelectorAll(s)]
function saved(key) {
  let set = new Set()
  try {
    set = new Set(JSON.parse(localStorage.getItem('tigard.' + key) || '[]'))
  } catch {}
  return {
    has: (k) => set.has(k),
    get size() {
      return set.size
    },
    add(k) {
      if (set.has(k)) return
      set.add(k)
      try {
        localStorage.setItem('tigard.' + key, JSON.stringify([...set]))
      } catch {}
    },
  }
}
function minimap(pos, yaw, trail, visited) {
  const c = $('#mini').getContext('2d'),
    { x, z } = pos
  const k = inHall(x, z) ? 3.45 : 2
  c.setTransform(k, 0, 0, k, 150 - x * k, 150 - z * k)
  c.fillStyle = '#efece2'
  c.fillRect(x - 80, z - 80, 160, 160)
  function line(p, color, width) {
    c.beginPath()
    for (const a of p) c.lineTo(...a)
    if (width) {
      c.strokeStyle = color
      c.lineWidth = width
      c.stroke()
    } else {
      c.fillStyle = color
      c.fill()
    }
  }
  if (!inHall(x, z)) {
    for (const [, , p] of site.roads)
      if (p.some(([a, b]) => Math.hypot(x - a, z - b) < 106)) line(p, '#c5c6bf', 3)
    for (const [, p] of site.decks) line(p, '#ded6c6')
  }
  for (const p of [...site.mall, ...site.blocks.map((b) => b[3])]) line(p, '#c3b7a4')
  c.fillStyle = '#fffefa'
  for (const [l, t, r, b] of halls) c.fillRect(l, t, r - l, b - t)
  if (pos.h > upper / 2) c.fillRect(11, -15, 54, 30)
  c.lineJoin = c.lineCap = 'round'
  line(trail, '#fff9ea', 4)
  line(trail, '#d3713b', 2.1)
  for (const [id, , u, v] of stops) {
    c.beginPath()
    c.fillStyle = visited.has(id) ? '#275f54' : '#cf8139'
    c.arc(u, v, 2.22, 0, Math.PI * 2)
    c.fill()
  }
  c.setTransform(1, 0, 0, 1, 150, 150)
  c.rotate(-yaw)
  line(
    [
      [0, -20],
      [16, 15],
      [0, 9],
      [-16, 15],
      [0, -20],
    ],
    '#fff',
    6,
  )
  line(
    [
      [0, -20],
      [16, 15],
      [0, 9],
      [-16, 15],
    ],
    '#c54521',
  )
}
export function init() {
  const renderer = new T.WebGLRenderer({ antialias: true }),
    el = renderer.domElement
  $('main').prepend(el)
  const coarse = matchMedia('(pointer:coarse)').matches
  renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.32 : 1.6))
  const scene = new T.Scene(),
    eye = new T.PerspectiveCamera(65, 1, 0.065, 421)
  const map = new T.OrthographicCamera(-1, 1, 1, -1, 1, 3000)
  const controls = new MapControls(map, el)
  controls.minZoom = 0.57
  controls.maxZoom = 6
  controls.maxPolarAngle = 1.36
  controls.minPolarAngle = 0.015
  let dirty = true,
    walking = false,
    white = false,
    yaw = 0,
    pitch = 0,
    drag,
    stick = [0, 0],
    distance = 0,
    selected,
    place,
    remain = 0
  const pos = { x: 0, z: 0, h: 0 },
    keys = new Set(),
    guide = tour(pos)
  const visited = saved('visited'),
    found = saved('shops')
  const refresh = () => {
    dirty = true
  }
  const update = environment(scene, renderer, refresh)
  const story = $('#story'),
    photo = $('#postcard'),
    info = $('#info'),
    menu = $('#stops')
  const paused = () => story.open || photo.open
  const reset = () => {
    keys.clear()
    drag = null
    stick = [0, 0]
  }
  function resize() {
    const s = 280 / Math.min(innerWidth, innerHeight)
    Object.assign(map, {
      left: -innerWidth * s,
      right: innerWidth * s,
      top: innerHeight * s,
      bottom: -innerHeight * s,
    })
    eye.aspect = innerWidth / innerHeight
    eye.updateProjectionMatrix()
    map.updateProjectionMatrix()
    renderer.setSize(innerWidth, innerHeight)
    refresh()
  }
  resize()
  window.addEventListener('resize', resize)
  function choose(open) {
    if (!open) menu.querySelector('p').textContent = '选择步行起点 · 西门环线 ' + Math.round(length) + ' 米'
    menu.hidden = !open
    $('#choose').setAttribute('aria-expanded', String(open))
    if (open)
      for (const b of menu.querySelectorAll('button'))
        b.classList.toggle('visited', visited.has(b.dataset.jump))
  }
  function select(on) {
    white = on
    for (const b of all('[data-look]'))
      b.setAttribute('aria-pressed', String(white === (b.dataset.look === 'white')))
    refresh()
  }
  for (const b of all('[data-look]')) b.onclick = () => select(b.dataset.look === 'white')
  select(false)
  function sync() {
    $('#auto').textContent = guide.active ? '暂停漫步' : '沿线漫步'
    $('#auto').setAttribute('aria-pressed', String(guide.active))
    refresh()
  }
  function stop() {
    guide.stop()
    sync()
  }
  function start(x, z, dx, dz, h = 0, tilt = 0) {
    const y = stepHeight(x, z, h)
    if (y === null) return false
    reset()
    stop()
    choose(false)
    distance = 0
    Object.assign(pos, { x, z, h: y })
    yaw = Math.atan2(-dx, -dz)
    pitch = tilt
    controls.enabled = false
    walking = true
    $('main').classList.add('walking')
    eye.position.set(x, y + 1.65, z)
    refresh()
    return true
  }
  function land(key) {
    const target = stops.find((s) => s[0] === key)
    if (!target) return
    const [, , x, z, u, v, l] = target
    start(x, z, u, v, l * upper, key === 'west' ? 0.337 : key === 'court' ? 0.12 : key === 'apple' ? 0 : 0.038)
  }
  function overview() {
    reset()
    stop()
    choose(false)
    walking = false
    controls.enabled = true
    $('main').classList.remove('walking', 'clean')
    controls.target.set(28, 0, -17)
    map.position.set(-368, 814, 451).add(controls.target)
    map.zoom = 1
    map.updateProjectionMatrix()
    controls.update()
    refresh()
  }
  function link(key) {
    if (key === 'map') overview()
    else land(key)
    history.replaceState(null, '', '#' + key)
  }
  function hash() {
    const key = location.hash.slice(1)
    if (key === 'map') overview()
    else land(key || 'west')
  }
  for (const button of all('[data-jump]')) button.onclick = () => link(button.dataset.jump)
  window.addEventListener('hashchange', hash)
  $('#back').onclick = () => link('map')
  $('#choose').onclick = () => choose(menu.hidden)
  $('#auto').onclick = () => {
    if (guide.active) {
      stop()
      return
    }
    if (!guide.start()) {
      menu.querySelector('p').textContent = '离路线较远，选择一个起点回到橙线'
      choose(true)
      return
    }
    choose(false)
    pitch = 0.021
    sync()
  }
  function hud() {
    const { x, z, h } = pos
    let best = Infinity
    for (const p of stops) {
      const r = Math.hypot(p[2] - x, p[3] - z, 4 * (p[6] * upper - h))
      if (r < best) {
        best = r
        place = p
      }
      if (r < 6.2) visited.add(p[0])
    }
    $('#progress').textContent = visited.size + ' / ' + stops.length
    selected = white ? null : lookingAt(x, z, yaw, Number(h > upper / 2))
    const elevator = lift(x, z)
    info.disabled = !selected && best > 35 && !elevator
    $('#where').textContent = elevator
      ? h
        ? '电梯 · 去一层'
        : '电梯 · 去二层'
      : selected?.name || (best < 35 ? place[1] : 'Washington Square')
    $('#meters').textContent =
      (h > upper / 2 ? '2F' : '1F') +
      ' · 已走 ' +
      distance.toFixed(1) +
      ' m' +
      (guide.active ? ' · 余 ' + Math.round(remain) + ' m' : '')
    minimap(pos, yaw, guide.route, visited)
  }
  info.onclick = () => {
    if (paused() || !walking || info.disabled) return
    stop()
    reset()
    choose(false)
    if (lift(pos.x, pos.z)) {
      pos.h = upper - pos.h
      eye.position.y = pos.h + 1.65
      yaw = -Math.PI / 2
      pitch = 0
      refresh()
      return
    }
    const a = $('#find-shop')
    a.hidden = !selected
    story.querySelector('small').textContent = 'MY PORTLAND　/　TIGARD'
    $('#story-title').textContent = place[1]
    story.querySelector('p').textContent = place[8]
    if (selected) {
      const { name, kind, level } = selected
      found.add(name)
      story.querySelector('small').textContent = 'WASHINGTON SQUARE　/　已发现 ' + found.size + ' 家店'
      $('#story-title').textContent = name
      const detail =
        kind === 'studio'
          ? inStudio(pos.x, pos.z)
            ? apple.table
            : apple.note
          : level
            ? '餐饮层 · 柜台展示。沿座位区找中央玻璃电梯，或从东面的宽楼梯下楼。'
            : {
                toy: '试着从侧面看展台上的玩具和后排货架。',
                dine: '留意玻璃后的小桌与吊灯。',
                camp: '贴着玻璃横移，看看展台前后的遮挡变化。',
                food: '顺着玻璃窗看看前后两排陈列。',
                wear: '从橱窗一侧走到另一侧，留意衣架与后方货架的距离。',
              }[kind] || '沿通道继续往前走，试试从另一侧回到中庭。'
      story.querySelector('p').textContent =
        (stopsByShop[name] || detail) +
        '\n' +
        (kind === 'studio' ? apple.address : level ? '2F · Summit Food Court' : '1F · 橱窗展示')
      a.href =
        kind === 'studio'
          ? apple.url
          : 'https://www.shopwashingtonsquare.com/Map#/profile?location=' + directory[name]
      a.textContent = kind === 'studio' ? '查看门店信息 ↗' : '在商场导览中定位 ↗'
    }
    story.showModal()
  }
  $('#dismiss').onclick = () => photo.close()
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.altKey || e.ctrlKey || paused()) return
    const key = e.key.toLowerCase()
    keys.add(key)
    if (!walking || e.repeat) return
    if (key === 'escape') menu.hidden ? link('map') : choose(false)
    if (key === 'b') select(!white)
    if (key === 'h') $('main').classList.toggle('clean')
    if (key === 'e') info.click()
    if (key === 'v') {
      stop()
      yaw -= Math.PI / 2
      pitch = 0
    }
    if (key === 'p') {
      reset()
      renderer.render(scene, eye)
      photo.querySelector('img').src = $('#save').href = el.toDataURL('image/jpeg', 0.96)
      photo.showModal()
    }
  })
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()))
  window.addEventListener('blur', reset)
  el.onpointerdown = (e) => {
    if (!walking) return
    choose(false)
    stop()
    drag = [e.clientX, e.clientY, e.pointerId]
    el.setPointerCapture(e.pointerId)
  }
  el.onpointermove = (e) => {
    if (!drag || drag[2] !== e.pointerId) return
    yaw -= (e.clientX - drag[0]) * 0.005
    pitch = T.MathUtils.clamp(pitch - (e.clientY - drag[1]) * 0.004, -1.42, 1.42)
    drag = [e.clientX, e.clientY, e.pointerId]
    refresh()
  }
  el.onlostpointercapture = () => (drag = null)
  const pad = $('#pad')
  pad.onpointerdown = (e) => {
    pad.setPointerCapture(e.pointerId)
    pad.onpointermove(e)
  }
  pad.onpointermove = (e) => {
    if (!pad.hasPointerCapture(e.pointerId)) return
    const r = pad.getBoundingClientRect()
    stick = [(e.clientX - r.left - r.width / 2) / 30, (e.clientY - r.top - r.height / 2) / 30]
    if (Math.hypot(...stick) < 0.12) stick = [0, 0]
  }
  pad.onlostpointercapture = () => (stick = [0, 0])
  controls.addEventListener('change', refresh)
  $('#north').onclick = () => {
    map.position.copy(controls.target).add(new T.Vector3(-Math.sin(angle) * 21, 900, Math.cos(angle) * 21))
    controls.update()
  }
  for (const [id, k] of [
    ['#plus', 1.4],
    ['#minus', 1 / 1.4],
  ])
    $(id).onclick = () => {
      map.zoom = T.MathUtils.clamp(map.zoom * k, 0.57, 6)
      map.updateProjectionMatrix()
      refresh()
    }
  function drop(x, z) {
    if (start(x, z, 1, 0)) return
    for (let r = 0.5; r < 40; r += 0.65)
      for (let i = 0; i < 16; i++)
        if (start(x + Math.cos(i * 0.393) * r, z + Math.sin(i * 0.393) * r, 1, 0)) return
    land('west')
  }
  $('#walk').onclick = () => drop(controls.target.x, controls.target.z)
  el.ondblclick = (e) => {
    if (walking) return
    const ray = new T.Raycaster()
    ray.setFromCamera({ x: (e.clientX / innerWidth) * 2 - 1, y: 1 - (e.clientY / innerHeight) * 2 }, map)
    const p = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3())
    if (p) drop(p.x, p.z)
  }
  function pins() {
    $('#needle').style.transform = 'rotate(' + (controls.getAzimuthalAngle() + angle) + 'rad)'
    const used = []
    for (const [i, b] of all('.pin').entries()) {
      const [, , x, z] = stops[i],
        p = new T.Vector3(x, 10, z).project(map)
      const a = ((p.x + 1) * innerWidth) / 2,
        v = ((1 - p.y) * innerHeight) / 2
      const w = b.offsetWidth / 2
      const hide =
        a - w < 0 ||
        a + w > innerWidth ||
        v < 92 ||
        v > innerHeight - 80 ||
        used.some(([u, z, r]) => Math.abs(u - a) < r + w + 6 && Math.abs(v - z) < 53)
      b.style.visibility = hide ? 'hidden' : 'visible'
      if (!hide) {
        b.style.left = a + 'px'
        b.style.top = v + 'px'
        used.push([a, v, w])
      }
    }
  }
  let last = performance.now()
  const k = (key) => Number(keys.has(key))
  function frame(now) {
    requestAnimationFrame(frame)
    const dt = Math.min(0.06, (now - last) / 1000)
    last = now
    if (paused()) return
    const vector = new T.Vector3(
      k('d') - k('a') + stick[0],
      0,
      k('s') - k('w') + stick[1] + k('arrowdown') - k('arrowup'),
    ).clampLength(0, 1)
    if (!walking) {
      if (vector.lengthSq()) {
        vector
          .applyAxisAngle(new T.Vector3(0, 1, 0), controls.getAzimuthalAngle())
          .multiplyScalar((245 * dt) / map.zoom)
        map.position.add(vector)
        controls.target.add(vector)
        refresh()
      }
      controls.update()
      if (!dirty) return
      update(controls.target, false, dt)
      renderer.render(scene, map)
      pins()
      dirty = false
      return
    }
    const turn = k('arrowleft') - k('arrowright')
    if (turn || vector.lengthSq()) {
      if (guide.active) stop()
      yaw += turn * dt * 1.76
      vector.applyAxisAngle(new T.Vector3(0, 1, 0), yaw).multiplyScalar(dt * (k('shift') ? 4 : 1.56))
      const { x, z } = pos
      for (const axis of ['x', 'z']) {
        const h = stepHeight(
          pos.x + (axis === 'x' ? vector.x : 0),
          pos.z + (axis === 'z' ? vector.z : 0),
          pos.h,
        )
        if (h !== null) {
          pos[axis] += vector[axis]
          pos.h = h
        }
      }
      distance += Math.hypot(pos.x - x, pos.z - z)
      refresh()
    } else if (guide.active) {
      const step = guide.move(dt * (k('shift') ? 4 : 2.25))
      distance += step.traveled
      if (guide.active) {
        const delta = step.yaw - yaw
        yaw += Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-5 * dt))
        remain = step.remain
      } else sync()
      refresh()
    }
    if (!dirty) return
    const fov = 65 + T.MathUtils.smoothstep(-pos.x, 107, 121) * 13
    if (eye.fov !== fov) {
      eye.fov = fov
      eye.updateProjectionMatrix()
    }
    eye.position.set(pos.x, pos.h + 1.65, pos.z)
    eye.rotation.set(pitch, yaw, 0, 'YXZ')
    dirty = update(pos, white, dt)
    renderer.render(scene, eye)
    hud()
    if (import.meta.env.DEV && location.search.includes('profile'))
      el.dataset.stats = [
        pos.x,
        pos.z,
        pos.h,
        yaw,
        renderer.info.render.calls,
        renderer.info.render.triangles,
      ].join(',')
  }
  overview()
  hash()
  setTimeout(() => ($('#hint').style.opacity = 0), 6800)
  requestAnimationFrame(frame)
}
