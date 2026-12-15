import * as T from 'three'
import { MapControls } from 'three/addons/controls/MapControls.js'
import {
  site,
  courtIndex,
  upper,
  outsideRing,
  westBlock,
  upperRing,
  hoarding,
  islands,
  sephora,
  renovationIDs,
  angle,
} from '../../world/tigard/plan.js'
import beauty from '../../shops/washington-square-sephora/interactions.json'
import { rooms, roomAt, roomByID } from '../../world/tigard/rooms.js'
import { bindDirectory, cameraFor, frontage, landmarks } from './finder.js'
import { visits } from './visits.js'
import { visit } from './shop-path.js'
import { tour, stops, stepHeight, lookingAt, lift, sheltered, inBeauty } from './navigation.js'
import { photography } from './optics.js'
import { environment } from './scene.js'

const stopsByShop = {
  YETI: '西门在旁边。站在 YETI 和 Williams Sonoma 之间朝里看，可以沿通道一直望到中庭的扶梯。',
  'Williams Sonoma': '从西门外看橱窗里的厨具和红色柜台。回到室内，沿这侧向南走，下一家是 Pottery Barn。',
  LEGO: '在北廊找到红色方标，往东走会经过 BoxLunch 和 GameStop。到 JCPenney 前左转可以去公交站。',
  VANS: '斜对面能看到 LEGO 的红色方标。沿这一排向东找 Foot Locker 和 Lids，再往前是连接公交站的通道。',
  'Din Tai Fung': '看一看玻璃后叠放的竹蒸笼。想再找点甜食，可以沿主廊向北，在东南门转角找 85°C。',
  '85°C Bakery Café': '东南门边的烘焙店。想接着逛南翼，从这里经过 Portland Gear 和 J.Crew，一路走向鼎泰丰。',
  'MADE IN OREGON': '想找带有俄勒冈特色的礼物，可以从这里开始。顺着这侧橱窗往南，经 GARAGE 就到 Apple。',
  'Kiehl’s': '先找黑底白色的手写招牌，再看玻璃后的棕色瓶罐。沿着这一侧经过 Lids，尽头是 Nordstrom 的 Ebar。',
  OAKLEY: '在深灰门楣下找发光椭圆和镜架。转身看对面，可以辨认 Kiehl’s 和 Lids 两家店。',
  'See’s · Apple': '沿中岛任一侧绕过柜台看 Apple。顺着主通道往中庭走，可以找到 UNIQLO。',
  'Pottery Barn': '这间店沿西廊转向 Nordstrom。看过家居橱窗，沿同侧往西门会经过 Williams Sonoma。',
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
  const indoor = sheltered(x, z, pos.h)
  const k = indoor ? 3.45 : 2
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
  if (!indoor) {
    for (const [, , p] of site.roads)
      if (p.some(([a, b]) => Math.hypot(x - a, z - b) < 106)) line(p, '#c5c6bf', 3)
    for (const [, p] of site.decks) line(p, '#ded6c6')
  }
  for (const p of [...site.mall, ...site.blocks.map((b) => b[3])]) line(p, '#c3b7a4')
  line(outsideRing, '#fffefa')
  line(westBlock, '#c3b7a4')
  c.fillStyle = '#e1eee7'
  for (const room of rooms) for (const part of room.sections) line(part.corners, '#d7e9df')
  if (pos.h > upper / 2) {
    line(upperRing, '#e0be95')
    c.fillStyle = '#fffefa'
    c.fillRect(hoarding.start, -hoarding.side, hoarding.end - hoarding.start, hoarding.side * 2)
    c.fillStyle = '#bbaa92'
    c.fillRect(21.6, -4.5, 22.7, 9)
    c.fillRect(49, -2.6, 11, 5.2)
  } else
    for (const s of islands) {
      c.save()
      c.translate(s.x, s.z)
      c.rotate(s.a)
      c.fillStyle = '#a69680'
      c.fillRect(-s.w / 2, -s.d / 2, s.w, s.d)
      c.restore()
    }
  c.lineJoin = c.lineCap = 'round'
  line(trail, '#fff9ea', 4)
  line(trail, '#d3713b', 2.1)
  for (const [id, , u, v] of stops) {
    if (id === 'holiday' && !pos.holiday) continue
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
export function init(openDiary) {
  const filming = import.meta.env.DEV && new URLSearchParams(location.search).has('capture')
  let manual = false,
    loading = false
  if (filming) {
    T.DefaultLoadingManager.onStart = () => {
      loading = true
    }
    T.DefaultLoadingManager.onLoad = () => {
      loading = false
      refresh()
    }
  }
  const renderer = new T.WebGLRenderer({ antialias: true }),
    el = renderer.domElement
  $('main').prepend(el)
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6))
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
  const { update, render } = environment(scene, renderer, refresh)
  const capture = photography(renderer, false)
  const renderEye = () => render(eye, capture)
  const story = $('#story'),
    photo = $('#postcard'),
    info = $('#info')
  const directory = $('#directory')
  const paused = () => story.open || photo.open || directory.open || $('#shop-diary')?.open
  const openDirectory = bindDirectory(directory, link, found.has, visited.has)
  $('#map-search').onclick = () => $('#search').click()
  $('#search').onclick = () => {
    stop()
    reset()
    openDirectory()
  }
  const reset = () => {
    keys.clear()
    drag = null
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
  const modelling = import.meta.env.DEV && new URLSearchParams(location.search).has('model')
  white = modelling
  function sync() {
    if (guide.active) $('#auto').textContent = '暂停漫步'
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
    distance = 0
    Object.assign(pos, { x, z, h: y, holiday: false, photoSpot: false })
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
    if (key.startsWith('shop-') && renovationIDs.has(Number(key.slice(5)))) key = 'food'
    if (key.startsWith('shop-') || key.startsWith('anchor-')) {
      const pose = cameraFor(key, eye.aspect)
      if (pose && start(...pose)) return
    }
    if (import.meta.env.DEV && location.search.includes('reference')) {
      const room = rooms.find((r) => r.slug === key)
      if (room?.plan.cam) {
        const [t, d, focus] = room.plan.cam
        const [x, z] = room.point(t, d),
          [u, v] = room.point(focus, 0)
        if (start(x, z, u - x, v - z)) return
      }
    }
    if (import.meta.env.DEV && key === 'minis' && location.search.includes('reference')) {
      start(-82.56, -51.39, -7.14, 0.89)
      return
    }
    const target = stops.find((s) => s[0] === key) ?? stops.find((s) => s[0] === 'court')
    const [, , x, z, u, v, l] = target
    start(
      x,
      z,
      u,
      v,
      l * upper,
      { west: 0.337, court: 0.071, apple: 0, sephora: 0.026, minis: 0.091, nordstrom: -0.1, holiday: 0.058 }[
        key
      ] ?? 0.038,
    )
    pos.holiday = key === 'holiday'
    pos.photoSpot = key === 'nordstrom'
  }
  function leaveMemory() {
    if (!pos.holiday) return
    pos.holiday = false
    if (pos.h === 0.134) pos.h = 0
    if (location.hash === '#holiday') history.replaceState(null, '', '#court')
  }
  function overview() {
    reset()
    stop()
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
    else land(key || 'court')
  }
  for (const button of all('[data-jump]')) button.onclick = () => link(button.dataset.jump)
  window.addEventListener('hashchange', hash)
  $('#back').onclick = () => link('map')
  function walkTo(room, goal) {
    const way = visit(pos, room, goal)
    if (!way) return false
    reset()
    guide.follow(way)
    remain = 0
    sync()
    return true
  }
  $('#auto').onclick = () => {
    if (guide.active) {
      stop()
      return
    }
    leaveMemory()
    const room = roomByID.get(selected?.id)
    const data = visits[room?.slug]
    if (data) {
      const gap = ({ goal }) => {
        const [x, z] = room.point(...goal)
        return Math.hypot(pos.x - x, pos.z - z)
      }
      // Stay in the shop if its route fails. Never fall back to an unrelated
      // tour or lead the visitor outside via a nearby mall entrance.
      const goals = room.contains(pos.x, pos.z)
        ? [...data.exits].sort((a, b) => gap(a) - gap(b))
        : [{ goal: data.enter }]
      if (!goals.some(({ goal }) => walkTo(room, goal))) info.click()
      return
    }
    if (!guide.start()) {
      reset()
      openDirectory(true)
      return
    }
    pitch = 0.021
    sync()
  }
  function atIndex() {
    const dx = courtIndex.x - pos.x,
      dz = courtIndex.z - pos.z
    const r = Math.hypot(dx, dz)
    return walking && !white && pos.h === 0 && r < 2.92 && -Math.sin(yaw) * dx - Math.cos(yaw) * dz > 0.755 * r
  }
  function hud() {
    const { x, z, h } = pos
    let best = Infinity
    for (const p of stops) {
      if (p[0] === 'holiday' && !pos.holiday) continue
      const r = Math.hypot(p[2] - x, p[3] - z, 4 * (p[6] * upper - h))
      if (r < best) {
        best = r
        place = p
      }
      if (r < 6.2) visited.add(p[0])
    }
    const festive = pos.holiday && Math.hypot(x - 2.86, z) < 11.7
    if (festive) place = stops.find((s) => s[0] === 'holiday')
    const index = atIndex()
    selected = white || festive || index ? null : lookingAt(x, z, yaw, Number(h > upper / 2))
    const elevator = lift(x, z)
    info.disabled = !selected && best > 35 && !elevator
    $('#where').textContent = index
      ? '商场导览 · Directory'
      : elevator
        ? h
          ? '电梯 · 去一层'
          : '电梯 · 去二层'
        : selected?.name || (best < 35 ? place[1] : 'Washington Square')
    const room = roomByID.get(selected?.id)
    const action = visits[room?.slug]
    const inShop = room?.contains(x, z)
    const auto = $('#auto')
    const label = guide.active
      ? '暂停漫步'
      : action
        ? inShop
          ? '回到商场'
          : '走进店里'
        : guide.atCourt
          ? '步行去 Apple'
          : '沿线漫步'
    if (auto.textContent !== label) auto.textContent = label
    auto.title = action
      ? inShop
        ? '从较近的出口走回商场，按 WASD 接手'
        : '步行进店，按 WASD 接手'
      : '沿橙线步行，移动即可接手'
    const prompt = index
      ? 'E 查找商店'
      : action
        ? inShop
          ? room.slug === '85c'
            ? 'E 挑选面包'
            : 'E 看展品'
          : 'E 进店'
        : ''
    $('#meters').textContent =
      (pos.holiday ? '节日回忆 · ' : '') +
      (h > upper / 2 ? '2F' : '1F') +
      ' · 已走 ' +
      distance.toFixed(1) +
      ' m' +
      (guide.active ? ' · 余 ' + Math.round(remain) + ' m' : prompt ? ' · ' + prompt : '')
    minimap(pos, yaw, guide.route, visited)
  }
  info.onclick = () => {
    if (paused() || !walking || info.disabled) return
    stop()
    reset()
    if (atIndex()) return openDirectory()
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
    $('#frontage').textContent = selected ? frontage(selected) : ''
    if (selected) {
      const { name, kind } = selected
      found.add(name)
      const room = roomByID.get(selected.id)
      if (room && visits[room.slug]) {
        const inside = room.contains(pos.x, pos.z)
        openDiary({
          room,
          inside,
          x: pos.x,
          z: pos.z,
          redraw() {
            renderEye()
            refresh()
          },
          go: (goal) => walkTo(room, goal),
        })
        return
      }
      story.querySelector('small').textContent = 'WASHINGTON SQUARE　/　已发现 ' + found.size + ' 家店'
      $('#story-title').textContent = name
      const detail =
        kind === 'anchor'
          ? name === 'NORDSTROM' && selected.x > -60
            ? '面向门口，左侧是 Ebar 和通向 Lids 的橱窗，右侧是 Oakley。这里可以隔着门厅看陈列。'
            : '主力店的入口仅开放外部展示。转身可以继续逛商场主通道。'
          : selected === sephora
            ? inBeauty(pos.x, pos.z)
              ? pos.x < sephora.x - 19
                ? beauty.windows
                : pos.x < sephora.x - 6
                  ? beauty.service
                  : beauty.minis
              : beauty.note
            : {
                toy: '试着从侧面看展台上的玩具和后排货架。',
                dine: '留意玻璃后的小桌与吊灯。',
                camp: '贴着玻璃横移，看看展台前后的遮挡变化。',
                food: '顺着玻璃窗看看前后两排陈列。',
                wear: '从橱窗一侧走到另一侧，留意衣架与后方货架的距离。',
              }[kind] || '沿通道继续往前走，试试从另一侧回到中庭。'
      story.querySelector('p').textContent = stopsByShop[name] || detail
      a.href = 'https://www.shopwashingtonsquare.com/Map#/profile?location=' + selected.id
      a.textContent = '在商场导览中定位 ↗'
    }
    if (!selected && place[0] === 'holiday') {
      a.hidden = false
      a.href = 'https://www.shopwashingtonsquare.com/SantaPhotos'
      a.textContent = '查看商场活动地点 ↗'
    }
    story.showModal()
  }
  $('#dismiss').onclick = () => photo.close()
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.altKey || e.ctrlKey || paused()) return
    const key = e.key.toLowerCase()
    keys.add(key)
    if (e.repeat) return
    if (key === 'f') {
      e.preventDefault()
      $('#search').click()
      return
    }
    if (!walking) return
    if (key === 'escape') link('map')
    if (key === 'b' && modelling) {
      white = !white
      refresh()
    }
    if (key === 'h') $('main').classList.toggle('clean')
    if (key === 'e') info.click()
    if (key === 'v') {
      stop()
      yaw -= Math.PI / 2
      pitch = 0
    }
    if (key === 'p') {
      reset()
      renderEye()
      photo.querySelector('img').src = $('#save').href = el.toDataURL('image/jpeg', 0.96)
      photo.showModal()
    }
  })
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()))
  window.addEventListener('blur', reset)
  el.onpointerdown = (e) => {
    if (!walking) return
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
    land('court')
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
    for (const b of all('.pin')) {
      const { x, z } = landmarks.find((s) => s.key === b.dataset.jump),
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
    if (!manual) advance(dt)
  }
  function advance(dt) {
    if (paused()) return
    const vector = new T.Vector3(
      k('d') - k('a'),
      0,
      k('s') - k('w') + k('arrowdown') - k('arrowup'),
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
          pos.holiday,
        )
        if (h !== null) {
          pos[axis] += vector[axis]
          pos.h = h
        }
      }
      distance += Math.hypot(pos.x - x, pos.z - z)
      refresh()
    } else if (guide.active) {
      const step = guide.move(dt * (k('shift') ? 4 : guide.visiting ? 1.53 : 2.25))
      distance += step.traveled
      if (guide.active || step.pitch !== undefined) {
        const delta = step.yaw - yaw
        const blend = 1 - Math.exp(-(step.pitch !== undefined ? 6.1 : 5) * dt)
        yaw += Math.atan2(Math.sin(delta), Math.cos(delta)) * blend
        if (step.pitch !== undefined) pitch += (step.pitch - pitch) * blend
        remain = step.remain
      }
      if (!guide.active) sync()
      refresh()
    }
    if (!dirty) return
    if (pos.holiday && (Math.hypot(pos.x - 2.86, pos.z) > 18 || pos.h > upper - 0.31)) leaveMemory()
    // A narrower starting lens matches the recessed Nordstrom entrance.
    // Ease back to the standard walk lens outside the photo position.
    const zoom = pos.photoSpot && eye.aspect > 1.03 ? 15 * (1 - T.MathUtils.smoothstep(distance, 0.3, 4.4)) : 0
    const fov = 65 - zoom + (inBeauty(pos.x, pos.z) ? 0 : T.MathUtils.smoothstep(-pos.x, 107, 121) * 13)
    if (eye.fov !== fov) {
      eye.fov = fov
      eye.updateProjectionMatrix()
    }
    eye.position.set(pos.x, pos.h + 1.65, pos.z)
    eye.rotation.set(pitch, yaw, 0, 'YXZ')
    dirty = update(pos, white, dt)
    const stats = renderEye()
    hud()
    if (import.meta.env.DEV && location.search.includes('profile'))
      el.dataset.stats = [pos.x, pos.z, pos.h, yaw, stats.calls, stats.triangles].join(',')
  }
  // Desktop capture drives the regular renderer at a fixed step. The control
  // is absent from the production build. Reject any pose outside walkable space.
  if (import.meta.env.DEV && filming) {
    window.tigardTake = {
      get ready() {
        return !loading
      },
      resume() {
        manual = false
        refresh()
      },
      drive(dt = 1 / 30) {
        manual = true
        advance(dt)
        return { x: pos.x, z: pos.z, h: pos.h, bearing: yaw, tilt: pitch, fov: eye.fov, active: guide.active }
      },
      pose({ x, z, h = 0, bearing, tilt = 0, fov = 65, dt = 1 / 30, cut = false, save = false }) {
        const height = stepHeight(x, z, h)
        if (height === null || Math.abs(height - h) > 0.05)
          throw Error('Blocked camera at ' + [x, z, h].join(','))
        if (!walking || !Number.isFinite(bearing)) throw Error('Missing walking camera')
        if (cut) {
          reset()
          stop()
        }
        manual = true
        yaw = bearing
        pitch = tilt
        distance = cut ? 0 : distance + Math.hypot(x - pos.x, z - pos.z)
        Object.assign(pos, { x, z, h: height, holiday: false, photoSpot: false })
        eye.position.set(x, height + 1.65, z)
        eye.rotation.set(tilt, bearing, 0, 'YXZ')
        if (eye.fov !== fov) {
          eye.fov = fov
          eye.updateProjectionMatrix()
        }
        update(pos, false, cut ? 3 : dt)
        const stats = renderEye()
        if (!save || !$('main').classList.contains('clean')) hud()
        if (save) return el.toDataURL('image/jpeg', 0.964).split(',')[1]
        return { ...stats, loading, inside: roomAt(x, z)?.slug, where: $('#where').textContent }
      },
      audit() {
        const receivers = []
        scene.traverse((m) => {
          if (m.material?.lightMap?.channel === 1 && m.geometry.hasAttribute('uv1'))
            receivers.push([m.name, m.material.name, m.material.lightMapIntensity, !!m.material.map])
        })
        return { memory: renderer.info.memory, receivers }
      },
    }
  }
  overview()
  hash()
  setTimeout(() => ($('#hint').style.opacity = 0), 6800)
  requestAnimationFrame(frame)
}
